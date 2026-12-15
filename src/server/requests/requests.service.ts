import { and, eq, inArray, like, sql } from 'drizzle-orm';
import { formatReference } from '@/features/requests/request-reference';
import {
  type CreatedRequest,
  type CreateRequestInput,
  createdRequestSchema,
} from '@/features/requests/requests.schema';
import { db } from '../db/client';
import { products, requestItems, requestStatusHistory, requests } from '../db/schema';
import { logger } from '../logger';
import { publishRequestChange } from './request-events';

type RequestUser = {
  id: string;
  role: 'customer' | 'sales' | 'admin';
  customerId: number | null;
};

function isReferenceConflict(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  if (
    'code' in error &&
    error.code === '23505' &&
    'constraint' in error &&
    error.constraint === 'requests_reference_unique'
  ) {
    return true;
  }

  if ('cause' in error && error.cause !== error) {
    return isReferenceConflict(error.cause);
  }

  return false;
}

export async function createRequest(
  user: RequestUser,
  input: CreateRequestInput,
): Promise<CreatedRequest> {
  const customerId = user.customerId;

  if (user.role !== 'customer' || customerId === null) {
    throw Response.json({ error: 'forbidden' }, { status: 403 });
  }

  const productIds = input.items.map((item) => item.productId);

  if (new Set(productIds).size !== productIds.length) {
    throw Response.json({ error: 'invalid_input' }, { status: 400 });
  }

  if (productIds.some((id) => id > 2147483647)) {
    throw Response.json({ error: 'product_unavailable' }, { status: 422 });
  }

  async function insertRequest(linkedCustomerId: number): Promise<CreatedRequest> {
    return db.transaction(async (tx) => {
      const now = new Date();

      const year = Number(
        new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/Santo_Domingo',
          year: 'numeric',
        }).format(now),
      );

      const lockKey = `${input.type}-${year}`;

      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${lockKey}))`);

      const availableProducts = await tx
        .select({
          id: products.id,
          name: products.name,
          referencePrice: products.referencePrice,
        })
        .from(products)
        .where(and(inArray(products.id, productIds), eq(products.active, true)));

      if (availableProducts.length !== productIds.length) {
        throw Response.json({ error: 'product_unavailable' }, { status: 422 });
      }

      const prefix = input.type === 'quote' ? 'COT' : 'PED';

      const [lastReference] = await tx
        .select({
          sequence: sql<number>`
            coalesce(
              max(
                cast(
                  split_part(${requests.reference}, '-', 3)
                  as bigint
                )
              ),
              0
            )
          `.mapWith(Number),
        })
        .from(requests)
        .where(and(eq(requests.type, input.type), like(requests.reference, `${prefix}-${year}-%`)));

      const sequence = (lastReference?.sequence ?? 0) + 1;

      const reference = formatReference(input.type, year, sequence);

      const [created] = await tx
        .insert(requests)
        .values({
          reference,
          customerId: linkedCustomerId,
          createdBy: user.id,
          type: input.type,
          status: 'pending',
          comment: input.comment || null,
          createdAt: now,
          updatedAt: now,
        })
        .returning({
          id: requests.id,
          reference: requests.reference,
          createdAt: requests.createdAt,
        });

      if (!created) {
        throw new Error('Request creation failed');
      }

      const items = input.items.map((item) => {
        const product = availableProducts.find((entry) => entry.id === item.productId);

        if (!product) {
          throw Response.json({ error: 'product_unavailable' }, { status: 422 });
        }

        return {
          requestId: created.id,
          productId: product.id,
          productName: product.name,
          referencePrice: product.referencePrice,
          quantity: item.quantity,
        };
      });

      await tx.insert(requestItems).values(items);

      await tx.insert(requestStatusHistory).values({
        requestId: created.id,
        fromStatus: null,
        toStatus: 'pending',
        changedBy: user.id,
        note: null,
      });

      return createdRequestSchema.parse({
        id: created.id,
        reference: created.reference,
        createdAt: created.createdAt.toISOString(),
      });
    });
  }

  let result: CreatedRequest;

  try {
    result = await insertRequest(customerId);
  } catch (error) {
    if (!isReferenceConflict(error)) {
      throw error;
    }

    result = await insertRequest(customerId);
  }

  logger.info(
    {
      requestId: result.id,
      reference: result.reference,
      itemCount: input.items.length,
    },
    'request created',
  );

  return result;
}

import { canTransition } from '@/features/requests/request-status';
import { type ChangeStatusInput, changeStatusSchema } from '@/features/requests/requests.schema';

export async function changeStatus(
  user: RequestUser,
  input: ChangeStatusInput,
  notify?: (requestId: number) => Promise<void>,
) {
  const { requestId, to, note } = changeStatusSchema.parse(input);
  if (user.role !== 'customer' && !note)
    throw Response.json({ error: 'invalid_input' }, { status: 400 });
  const { from, customerId } = await db.transaction(async (tx) => {
    const [row] = await tx.select().from(requests).where(eq(requests.id, requestId)).for('update');
    if (
      !row ||
      (user.role === 'customer' &&
        (row.customerId !== user.customerId || row.createdBy !== user.id))
    )
      throw Response.json({ error: 'not_found' }, { status: 404 });
    if (!canTransition(row.status, to, user.role, row.type))
      throw Response.json({ error: 'invalid_transition' }, { status: 409 });
    await tx
      .update(requests)
      .set({ status: to, updatedAt: new Date() })
      .where(eq(requests.id, requestId));
    await tx.insert(requestStatusHistory).values({
      requestId,
      fromStatus: row.status,
      toStatus: to,
      changedBy: user.id,
      note: note || null,
    });
    return { from: row.status, customerId: row.customerId };
  });
  publishRequestChange(customerId, requestId);
  logger.info({ requestId, from, to }, 'request status changed');
  try {
    await notify?.(requestId);
  } catch {
    logger.warn({ requestId }, 'status notification failed');
  }
}
