import { and, asc, count, desc, eq } from 'drizzle-orm';
import { canTransition } from '@/features/requests/request-status';
import {
  type RequestDetail,
  type RequestListSearch,
  type RequestPage,
  requestDetailSchema,
  requestPageSchema,
} from '@/features/requests/requests.schema';
import { db } from '../db/client';
import { products, requestItems, requestStatusHistory, requests, users } from '../db/schema';
import { mediaUrl } from '../storage/media';

const PAGE_SIZE = 20;

const requestSelection = {
  id: requests.id,
  reference: requests.reference,
  type: requests.type,
  status: requests.status,
  createdAt: requests.createdAt,
  updatedAt: requests.updatedAt,
  itemCount: count(requestItems.id),
};

type RequestRow = {
  id: number;
  reference: string;
  type: (typeof requests.$inferSelect)['type'];
  status: (typeof requests.$inferSelect)['status'];
  itemCount: number;
  createdAt: Date;
  updatedAt: Date;
};

function toRequestSummary(row: RequestRow) {
  return {
    id: row.id,
    reference: row.reference,
    type: row.type,
    status: row.status,
    itemCount: row.itemCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listCustomerRequests(
  customerId: number,
  search: RequestListSearch,
): Promise<RequestPage> {
  const page = search.page ?? 1;

  const conditions = and(
    eq(requests.customerId, customerId),
    search.status ? eq(requests.status, search.status) : undefined,
  );

  const [result] = await db.select({ total: count() }).from(requests).where(conditions);

  const total = result?.total ?? 0;
  const pageCount = Math.ceil(total / PAGE_SIZE);

  if (page > pageCount) {
    return requestPageSchema.parse({
      items: [],
      total,
      page,
      pageCount,
    });
  }

  const rows = await db
    .select(requestSelection)
    .from(requests)
    .leftJoin(requestItems, eq(requestItems.requestId, requests.id))
    .where(conditions)
    .groupBy(requests.id)
    .orderBy(desc(requests.createdAt), desc(requests.id))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  return requestPageSchema.parse({
    items: rows.map(toRequestSummary),
    total,
    page,
    pageCount,
  });
}

export async function findCustomerRequest(
  customerId: number,
  id: number,
  actorId?: string,
): Promise<RequestDetail | null> {
  const [row] = await db
    .select({
      ...requestSelection,
      createdBy: requests.createdBy,
      comment: requests.comment,
    })
    .from(requests)
    .leftJoin(requestItems, eq(requestItems.requestId, requests.id))
    .where(and(eq(requests.id, id), eq(requests.customerId, customerId)))
    .groupBy(requests.id)
    .limit(1);

  if (!row) {
    return null;
  }

  const [items, history] = await Promise.all([
    db
      .select({
        productId: requestItems.productId,
        imageKey: products.imageKey,
        productName: requestItems.productName,
        referencePrice: requestItems.referencePrice,
        quantity: requestItems.quantity,
      })
      .from(requestItems)
      .leftJoin(products, eq(products.id, requestItems.productId))
      .where(eq(requestItems.requestId, row.id))
      .orderBy(asc(requestItems.id)),

    db
      .select({
        fromStatus: requestStatusHistory.fromStatus,
        toStatus: requestStatusHistory.toStatus,
        changedByName: users.name,
        note: requestStatusHistory.note,
        createdAt: requestStatusHistory.createdAt,
      })
      .from(requestStatusHistory)
      .innerJoin(users, eq(requestStatusHistory.changedBy, users.id))
      .where(eq(requestStatusHistory.requestId, row.id))
      .orderBy(asc(requestStatusHistory.createdAt), asc(requestStatusHistory.id)),
  ]);

  return requestDetailSchema.parse({
    ...toRequestSummary(row),
    canCancel:
      row.createdBy === actorId && canTransition(row.status, 'cancelled', 'customer', row.type),
    comment: row.comment ?? '',
    items: items.map(({ imageKey, ...item }) => ({
      imageUrl: imageKey ? mediaUrl(imageKey) : null,
      ...item,
      referencePrice: Number(item.referencePrice),
    })),
    history: history.map((entry) => ({
      ...entry,
      createdAt: entry.createdAt.toISOString(),
    })),
  });
}

import { ilike, or } from 'drizzle-orm';
import type { StaffSearch } from '@/features/requests/requests.schema';
import { customers } from '../db/schema';

export async function findStaffRequests({ q, status, page = 1 }: StaffSearch) {
  const term = q ? `%${q.replace(/[\\%_]/g, '\\$&')}%` : undefined;
  const rows = await db
    .select({
      id: requests.id,
      reference: requests.reference,
      businessName: customers.businessName,
      status: requests.status,
      type: requests.type,
      createdAt: requests.createdAt,
    })
    .from(requests)
    .innerJoin(customers, eq(customers.id, requests.customerId))
    .where(
      and(
        status ? eq(requests.status, status) : undefined,
        term ? or(ilike(requests.reference, term), ilike(customers.businessName, term)) : undefined,
      ),
    )
    .orderBy(asc(requests.createdAt), asc(requests.id))
    .offset((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE + 1);
  return { items: rows.slice(0, PAGE_SIZE), hasNext: rows.length > PAGE_SIZE };
}
export async function findStaffRequest(id: number) {
  const [row] = await db
    .select({ customerId: requests.customerId })
    .from(requests)
    .where(eq(requests.id, id));
  return row ? findCustomerRequest(row.customerId, id) : null;
}
