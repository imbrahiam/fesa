import { eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createdRequestSchema } from '@/features/requests/requests.schema';
import { postRequestResponse } from '@/routes/api/v1/requests';
import { auth } from '../auth/auth';
import { db } from '../db/client';
import {
  accounts,
  categories,
  customers,
  products,
  requestItems,
  requestStatusHistory,
  requests,
  sessions,
  users,
} from '../db/schema';
import { changeStatus, createRequest } from './requests.service';

const testId = crypto.randomUUID();
const password = 'Fesa-test-2026!';
const customerEmail = `customer-${testId}@example.com`;
const salesEmail = `sales-${testId}@example.com`;
const unlinkedEmail = `unlinked-${testId}@example.com`;

let categoryId: number;
let customerId: number;
let productId: number;
let inactiveProductId: number;
let customerUserId: string;
let salesUserId: string;

let customerCookie: string;
let salesCookie: string;
let unlinkedCookie: string;

const userIds: string[] = [];

async function createTestUser(
  email: string,
  role: 'customer' | 'sales',
  linkedCustomerId: number | null,
) {
  const result = await auth.api.signUpEmail({
    body: {
      name: 'Test user',
      email,
      password,
    },
  });

  userIds.push(result.user.id);

  await db
    .update(users)
    .set({
      role,
      customerId: linkedCustomerId,
    })
    .where(eq(users.id, result.user.id));

  const response = await auth.api.signInEmail({
    body: { email, password },
    asResponse: true,
  });

  if (!response.ok) {
    throw new Error('Test sign-in failed');
  }

  const cookie = response.headers
    .getSetCookie()
    .map((value) => value.split(';')[0])
    .join('; ');

  if (!cookie) {
    throw new Error('Session cookie was not returned');
  }

  return {
    id: result.user.id,
    cookie,
  };
}

function validInput() {
  return {
    type: 'quote' as const,
    comment: 'Integration test',
    items: [
      {
        productId,
        quantity: 2,
      },
    ],
  };
}

function post(body: unknown, cookie?: string) {
  const headers = new Headers({
    'Content-Type': 'application/json',
  });

  if (cookie) {
    headers.set('Cookie', cookie);
  }

  return postRequestResponse(
    new Request('http://localhost:3000/api/v1/requests', {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    }),
  );
}

async function customerRequests() {
  return db.select().from(requests).where(eq(requests.customerId, customerId));
}

beforeAll(async () => {
  const [category] = await db
    .insert(categories)
    .values({
      slug: `test-${testId}`,
      name: 'Test request category',
    })
    .returning();

  if (!category) {
    throw new Error('Category creation failed');
  }

  categoryId = category.id;

  const taxId = Array.from(crypto.getRandomValues(new Uint8Array(11)), (value) =>
    String(value % 10),
  ).join('');

  const [customer] = await db
    .insert(customers)
    .values({
      businessName: 'Test request customer',
      taxId,
    })
    .returning();

  if (!customer) {
    throw new Error('Customer creation failed');
  }

  customerId = customer.id;

  const [activeProduct] = await db
    .insert(products)
    .values({
      sku: `ACT-${testId}`,
      name: 'Test active product',
      categoryId,
      referencePrice: 125.5,
      active: true,
    })
    .returning();

  const [inactiveProduct] = await db
    .insert(products)
    .values({
      sku: `INA-${testId}`,
      name: 'Test inactive product',
      categoryId,
      referencePrice: 50,
      active: false,
    })
    .returning();

  if (!activeProduct || !inactiveProduct) {
    throw new Error('Product creation failed');
  }

  productId = activeProduct.id;
  inactiveProductId = inactiveProduct.id;

  const customerUser = await createTestUser(customerEmail, 'customer', customerId);

  customerUserId = customerUser.id;
  customerCookie = customerUser.cookie;

  const salesUser = await createTestUser(salesEmail, 'sales', null);

  salesUserId = salesUser.id;
  salesCookie = salesUser.cookie;

  const unlinkedUser = await createTestUser(unlinkedEmail, 'customer', null);

  unlinkedCookie = unlinkedUser.cookie;
}, 30000);

afterAll(async () => {
  if (customerId) {
    const rows = await customerRequests();
    const ids = rows.map((row) => row.id);

    if (ids.length > 0) {
      await db.delete(requestStatusHistory).where(inArray(requestStatusHistory.requestId, ids));

      await db.delete(requestItems).where(inArray(requestItems.requestId, ids));

      await db.delete(requests).where(inArray(requests.id, ids));
    }
  }

  if (userIds.length > 0) {
    await db.delete(sessions).where(inArray(sessions.userId, userIds));

    await db.delete(accounts).where(inArray(accounts.userId, userIds));

    await db.delete(users).where(inArray(users.id, userIds));
  }

  if (categoryId) {
    await db.delete(products).where(eq(products.categoryId, categoryId));

    await db.delete(categories).where(eq(categories.id, categoryId));
  }

  if (customerId) {
    await db.delete(customers).where(eq(customers.id, customerId));
  }
}, 30000);

describe('POST /api/v1/requests', () => {
  it('returns 401 without a session', async () => {
    const response = await post(validInput());

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({
      error: 'unauthenticated',
    });
  });

  it('returns 403 for a sales user', async () => {
    const response = await post(validInput(), salesCookie);

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({
      error: 'forbidden',
    });
  });

  it('returns 403 for a customer without a company', async () => {
    const response = await post(validInput(), unlinkedCookie);

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({
      error: 'forbidden',
    });
  });

  it('returns 400 for invalid input', async () => {
    const response = await post(
      {
        ...validInput(),
        items: [],
      },
      customerCookie,
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: 'invalid_input',
    });
  });

  it('returns 400 for duplicate products', async () => {
    const response = await post(
      {
        ...validInput(),
        items: [
          { productId, quantity: 1 },
          { productId, quantity: 2 },
        ],
      },
      customerCookie,
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: 'invalid_input',
    });
  });

  it('returns 422 for a missing product without saving a request', async () => {
    const before = await customerRequests();

    const response = await post(
      {
        ...validInput(),
        items: [
          { productId, quantity: 1 },
          { productId: 2147483647, quantity: 1 },
        ],
      },
      customerCookie,
    );

    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({
      error: 'product_unavailable',
    });

    expect(await customerRequests()).toHaveLength(before.length);
  });

  it('returns 422 for an inactive product without saving a request', async () => {
    const before = await customerRequests();

    const response = await post(
      {
        ...validInput(),
        items: [
          { productId, quantity: 1 },
          { productId: inactiveProductId, quantity: 1 },
        ],
      },
      customerCookie,
    );

    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({
      error: 'product_unavailable',
    });

    expect(await customerRequests()).toHaveLength(before.length);
  });

  it('returns 201 and saves the request, snapshots and initial history', async () => {
    const response = await post(validInput(), customerCookie);

    expect(response.status).toBe(201);

    const created = createdRequestSchema.parse(await response.json());

    expect(created.reference).toMatch(/^COT-\d{4}-\d{4,}$/);

    const [saved] = await db.select().from(requests).where(eq(requests.id, created.id));

    expect(saved).toMatchObject({
      customerId,
      createdBy: customerUserId,
      type: 'quote',
      status: 'pending',
      comment: 'Integration test',
    });

    const items = await db
      .select()
      .from(requestItems)
      .where(eq(requestItems.requestId, created.id));

    expect(items).toHaveLength(1);

    expect(items[0]).toMatchObject({
      productId,
      productName: 'Test active product',
      referencePrice: 125.5,
      quantity: 2,
    });

    const history = await db
      .select()
      .from(requestStatusHistory)
      .where(eq(requestStatusHistory.requestId, created.id));

    expect(history).toHaveLength(1);

    expect(history[0]).toMatchObject({
      fromStatus: null,
      toStatus: 'pending',
      changedBy: customerUserId,
      note: null,
    });
  });
});

describe('createRequest concurrency', () => {
  it('generates ten unique and consecutive references', async () => {
    const results = await Promise.all(
      Array.from({ length: 10 }, () =>
        createRequest(
          {
            id: customerUserId,
            role: 'customer',
            customerId,
          },
          {
            ...validInput(),
            type: 'order',
          },
        ),
      ),
    );

    const references = results.map((result) => result.reference);

    expect(new Set(references).size).toBe(10);

    for (const reference of references) {
      expect(reference).toMatch(/^PED-\d{4}-\d{4,}$/);
    }

    const sequences = references
      .map((reference) => Number(reference.split('-')[2]))
      .sort((a, b) => a - b);

    expect(sequences).toEqual(
      Array.from({ length: 10 }, (_, index) => Math.min(...sequences) + index),
    );
  }, 30000);
});

it('serializes concurrent changes and records only committed transitions', async () => {
  const owner = { id: customerUserId, customerId, role: 'customer' as const };
  const staff = { id: salesUserId, customerId: null, role: 'sales' as const };
  const { id } = await createRequest(owner, {
    type: 'order',
    items: [{ productId, quantity: 1 }],
    comment: '',
  });
  const input = { requestId: id, to: 'in_review' as const, note: 'Checked' };
  await expect(changeStatus(staff, { ...input, note: ' ' })).rejects.toMatchObject({ status: 400 });
  await expect(
    changeStatus({ ...owner, customerId: -1 }, { ...input, to: 'cancelled' }),
  ).rejects.toMatchObject({ status: 404 });
  const attempts = await Promise.allSettled([
    changeStatus(staff, input),
    changeStatus(staff, input),
  ]);
  expect(attempts.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
  await expect(changeStatus(owner, { ...input, to: 'cancelled' })).rejects.toMatchObject({
    status: 409,
  });
  const rows = await db
    .select()
    .from(requestStatusHistory)
    .where(eq(requestStatusHistory.requestId, id));
  expect(rows).toHaveLength(2);
  expect(rows).toContainEqual(
    expect.objectContaining({
      fromStatus: 'pending',
      toStatus: 'in_review',
      changedBy: salesUserId,
      note: 'Checked',
    }),
  );
});

import { pushTokens } from '../db/schema';
import { notifyStatusChange } from '../notifications/push.service';

it('sends only to linked customers, discards expired devices and keeps committed changes', async () => {
  const { id } = await createRequest(
    { id: customerUserId, customerId, role: 'customer' },
    { type: 'order', items: [{ productId, quantity: 1 }], comment: '' },
  );
  const token = `ExponentPushToken[${testId}]`;
  await db.insert(pushTokens).values([
    { userId: customerUserId, token, platform: 'ios' },
    { userId: salesUserId, token: `ExponentPushToken[sales-${testId}]`, platform: 'android' },
  ]);
  const sent: string[] = [];
  await changeStatus(
    { id: salesUserId, role: 'sales', customerId: null },
    { requestId: id, to: 'in_review', note: 'Reviewed' },
    async (requestId) =>
      notifyStatusChange(requestId, async (message) => {
        sent.push(message.to);
        throw new Error('Offline');
      }),
  );
  expect(sent).toEqual([token]);
  expect(
    await db.select({ status: requests.status }).from(requests).where(eq(requests.id, id)),
  ).toEqual([{ status: 'in_review' }]);
  await notifyStatusChange(id, async (message) => {
    sent.push(message.to);
    return { status: 'error', details: { error: 'DeviceNotRegistered' } };
  });
  expect(sent).toEqual([token, token]);
  expect(await db.select().from(pushTokens).where(eq(pushTokens.token, token))).toHaveLength(0);
});

it('allows only the creator to cancel a pending request once', async () => {
  const owner = { role: 'customer' as const, id: customerUserId, customerId };
  const { id } = await createRequest(owner, {
    type: 'quote',
    comment: '',
    items: [{ productId, quantity: 1 }],
  });
  const cancellation = { requestId: id, to: 'cancelled' as const, note: '' };
  await expect(
    changeStatus({ ...owner, id: crypto.randomUUID() }, cancellation),
  ).rejects.toMatchObject({ status: 404 });
  await changeStatus(owner, cancellation);
  await expect(changeStatus(owner, cancellation)).rejects.toMatchObject({ status: 409 });
  const entries = await db
    .select()
    .from(requestStatusHistory)
    .where(eq(requestStatusHistory.requestId, id));
  expect(entries).toHaveLength(2);
  expect(entries).toContainEqual(
    expect.objectContaining({ fromStatus: 'pending', toStatus: 'cancelled', changedBy: owner.id }),
  );
});
