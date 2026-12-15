import { eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { requestDetailSchema, requestPageSchema } from '@/features/requests/requests.schema';
import { getRequestsResponse } from '@/routes/api/v1/requests';
import { getRequestDetailResponse } from '@/routes/api/v1/requests.$requestId';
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

const testId = crypto.randomUUID();
const password = 'Fesa-test-2026!';

const customerIds: number[] = [];
const userIds: string[] = [];
const requestIds: number[] = [];

let categoryId: number;
let productId: number;

let customerAId: number;
let customerBId: number;

let customerACookie: string;
let customerBCookie: string;
let salesCookie: string;
let adminCookie: string;
let unlinkedCookie: string;

let customerARequestId: number;
let customerBRequestId: number;

const customerARequestIds: number[] = [];

function randomTaxId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(11)), (value) => String(value % 10)).join(
    '',
  );
}

async function createTestCustomer(name: string) {
  const [customer] = await db
    .insert(customers)
    .values({
      businessName: name,
      taxId: randomTaxId(),
    })
    .returning();

  if (!customer) {
    throw new Error('Test customer creation failed');
  }

  customerIds.push(customer.id);

  return customer.id;
}

async function createTestUser(
  name: string,
  label: string,
  role: 'customer' | 'sales' | 'admin',
  customerId: number | null,
) {
  const email = `${label}-${testId}@example.com`;

  const result = await auth.api.signUpEmail({
    body: {
      name,
      email,
      password,
    },
  });

  userIds.push(result.user.id);

  await db.update(users).set({ role, customerId }).where(eq(users.id, result.user.id));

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

async function insertTestRequest(
  customerId: number,
  userId: string,
  sequence: number,
  status: 'pending' | 'in_review',
  createdAt: Date,
  comment: string | null = null,
) {
  const reference = `T-${testId.slice(0, 12)}-${sequence}`;

  const [request] = await db
    .insert(requests)
    .values({
      reference,
      customerId,
      createdBy: userId,
      type: 'quote',
      status,
      comment,
      createdAt,
      updatedAt: createdAt,
    })
    .returning();

  if (!request) {
    throw new Error('Test request creation failed');
  }

  requestIds.push(request.id);

  await db.insert(requestItems).values({
    requestId: request.id,
    productId,
    productName: 'Test product snapshot',
    referencePrice: 125.5,
    quantity: 3,
  });

  await db.insert(requestStatusHistory).values({
    requestId: request.id,
    fromStatus: null,
    toStatus: 'pending',
    changedBy: userId,
    note: null,
    createdAt,
  });

  return request.id;
}

function getList(query = '', cookie?: string) {
  const headers = new Headers();

  if (cookie) {
    headers.set('Cookie', cookie);
  }

  return getRequestsResponse(
    new Request(`http://localhost:3000/api/v1/requests${query}`, { headers }),
  );
}

function getDetail(id: string, cookie?: string) {
  const headers = new Headers();

  if (cookie) {
    headers.set('Cookie', cookie);
  }

  return getRequestDetailResponse(
    new Request(`http://localhost:3000/api/v1/requests/${id}`, { headers }),
    id,
  );
}

beforeAll(async () => {
  const [category] = await db
    .insert(categories)
    .values({
      slug: `requests-${testId}`,
      name: 'Test requests category',
    })
    .returning();

  if (!category) {
    throw new Error('Test category creation failed');
  }

  categoryId = category.id;

  const [product] = await db
    .insert(products)
    .values({
      sku: `REQ-${testId}`,
      name: 'Current product name',
      categoryId,
      referencePrice: 200,
      active: true,
    })
    .returning();

  if (!product) {
    throw new Error('Test product creation failed');
  }

  productId = product.id;

  customerAId = await createTestCustomer('Test company A');
  customerBId = await createTestCustomer('Test company B');

  const customerA = await createTestUser('Customer A', 'customer-a', 'customer', customerAId);

  const customerB = await createTestUser('Customer B', 'customer-b', 'customer', customerBId);

  const sales = await createTestUser('Sales user', 'sales', 'sales', null);

  const admin = await createTestUser('Admin user', 'admin', 'admin', null);

  const unlinked = await createTestUser('Unlinked customer', 'unlinked', 'customer', null);

  customerACookie = customerA.cookie;
  customerBCookie = customerB.cookie;
  salesCookie = sales.cookie;
  adminCookie = admin.cookie;
  unlinkedCookie = unlinked.cookie;

  const baseDate = Date.UTC(2026, 0, 1);

  for (let index = 0; index < 21; index += 1) {
    const id = await insertTestRequest(
      customerAId,
      customerA.id,
      index + 1,
      index === 20 ? 'in_review' : 'pending',
      new Date(baseDate + index * 60000),
      index === 20 ? 'Test request comment' : null,
    );

    customerARequestIds.push(id);
  }

  const latestRequestId = customerARequestIds[20];

  if (latestRequestId === undefined) {
    throw new Error('Latest test request was not created');
  }

  customerARequestId = latestRequestId;

  customerBRequestId = await insertTestRequest(
    customerBId,
    customerB.id,
    22,
    'pending',
    new Date(baseDate),
  );

  const [secondProduct] = await db
    .insert(products)
    .values({
      sku: `IMG-${testId}`,
      name: 'Second product',
      categoryId,
      referencePrice: 40,
      imageKey: 'products/second.webp',
    })
    .returning();
  if (!secondProduct) throw new Error('Second test product creation failed');
  await db.insert(requestItems).values({
    requestId: customerBRequestId,
    productId: secondProduct.id,
    productName: secondProduct.name,
    referencePrice: 40,
    quantity: 5,
  });

  const reviewDate = new Date(baseDate + 21 * 60000);

  await db.insert(requestStatusHistory).values({
    requestId: customerARequestId,
    fromStatus: 'pending',
    toStatus: 'in_review',
    changedBy: sales.id,
    note: 'Request reviewed',
    createdAt: reviewDate,
  });

  await db
    .update(requests)
    .set({ updatedAt: reviewDate })
    .where(eq(requests.id, customerARequestId));
}, 30000);

afterAll(async () => {
  if (requestIds.length > 0) {
    await db
      .delete(requestStatusHistory)
      .where(inArray(requestStatusHistory.requestId, requestIds));

    await db.delete(requestItems).where(inArray(requestItems.requestId, requestIds));

    await db.delete(requests).where(inArray(requests.id, requestIds));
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

  if (customerIds.length > 0) {
    await db.delete(customers).where(inArray(customers.id, customerIds));
  }
}, 30000);

describe('GET /api/v1/requests', () => {
  it('returns 401 without a session', async () => {
    const response = await getList();

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({
      error: 'unauthenticated',
    });
  });

  it('returns 403 for sales and admin users', async () => {
    for (const cookie of [salesCookie, adminCookie]) {
      const response = await getList('', cookie);

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        error: 'forbidden',
      });
    }
  });

  it('returns 403 for an unlinked customer', async () => {
    const response = await getList('', unlinkedCookie);

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({
      error: 'forbidden',
    });
  });

  it('returns only requests belonging to company A', async () => {
    const response = await getList('', customerACookie);

    expect(response.status).toBe(200);

    const page = requestPageSchema.parse(await response.json());

    expect(page.total).toBe(21);
    expect(page.items).toHaveLength(20);

    for (const item of page.items) {
      expect(customerARequestIds).toContain(item.id);
      expect(item.id).not.toBe(customerBRequestId);
      expect(item.itemCount).toBe(1);
    }
  });

  it('returns only requests belonging to company B', async () => {
    const response = await getList('', customerBCookie);

    expect(response.status).toBe(200);

    const page = requestPageSchema.parse(await response.json());

    expect(page.total).toBe(1);
    expect(page.items.map((item) => item.id)).toEqual([customerBRequestId]);
  });

  it('ignores a customer ID supplied by the client', async () => {
    const response = await getList(`?customerId=${customerBId}`, customerACookie);

    expect(response.status).toBe(200);

    const page = requestPageSchema.parse(await response.json());

    expect(page.total).toBe(21);
    expect(page.items.map((item) => item.id)).not.toContain(customerBRequestId);
  });

  it('filters requests by status', async () => {
    const response = await getList('?status=in_review', customerACookie);

    expect(response.status).toBe(200);

    const page = requestPageSchema.parse(await response.json());

    expect(page.total).toBe(1);
    expect(page.items[0]).toMatchObject({
      id: customerARequestId,
      status: 'in_review',
    });
  });

  it('returns an empty page when no status matches', async () => {
    const response = await getList('?status=delivered', customerACookie);

    expect(response.status).toBe(200);

    const page = requestPageSchema.parse(await response.json());

    expect(page).toEqual({
      items: [],
      total: 0,
      page: 1,
      pageCount: 0,
    });
  });

  it('paginates requests with the newest first', async () => {
    const firstResponse = await getList('?page=1', customerACookie);
    const secondResponse = await getList('?page=2', customerACookie);

    expect(firstResponse.status).toBe(200);
    expect(secondResponse.status).toBe(200);

    const first = requestPageSchema.parse(await firstResponse.json());
    const second = requestPageSchema.parse(await secondResponse.json());

    expect(first.page).toBe(1);
    expect(first.pageCount).toBe(2);
    expect(first.items).toHaveLength(20);

    expect(second.page).toBe(2);
    expect(second.pageCount).toBe(2);
    expect(second.items).toHaveLength(1);

    expect([...first.items, ...second.items].map((item) => item.id)).toEqual(
      [...customerARequestIds].reverse(),
    );
  });

  it('returns an empty page beyond the available pages', async () => {
    const response = await getList('?page=3', customerACookie);

    expect(response.status).toBe(200);

    const page = requestPageSchema.parse(await response.json());

    expect(page).toEqual({
      items: [],
      total: 21,
      page: 3,
      pageCount: 2,
    });
  });

  it.each(['?status=unknown', '?page=0', '?page=-1', '?page=abc', '?page=1.5'])(
    'returns 400 for invalid search %s',
    async (query) => {
      const response = await getList(query, customerACookie);

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        error: 'invalid_input',
      });
    },
  );
});

describe('GET /api/v1/requests/:id', () => {
  it('returns 401 without a session', async () => {
    const response = await getDetail(String(customerARequestId));

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({
      error: 'unauthenticated',
    });
  });

  it('returns 403 for sales and admin users', async () => {
    for (const cookie of [salesCookie, adminCookie]) {
      const response = await getDetail(String(customerARequestId), cookie);

      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({
        error: 'forbidden',
      });
    }
  });

  it('returns 403 for an unlinked customer', async () => {
    const response = await getDetail(String(customerARequestId), unlinkedCookie);

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({
      error: 'forbidden',
    });
  });

  it('returns the request detail, snapshots and chronological history', async () => {
    const response = await getDetail(String(customerARequestId), customerACookie);

    expect(response.status).toBe(200);

    const detail = requestDetailSchema.parse(await response.json());

    expect(detail).toMatchObject({
      id: customerARequestId,
      status: 'in_review',
      comment: 'Test request comment',
      itemCount: 1,
    });

    expect(detail.items).toEqual([
      {
        productId,
        productName: 'Test product snapshot',
        imageUrl: null,
        referencePrice: 125.5,
        quantity: 3,
      },
    ]);

    expect(detail.canCancel).toBe(false);
    expect(detail.history).toHaveLength(2);

    const [initialEntry, reviewEntry] = detail.history;

    if (!initialEntry || !reviewEntry) {
      throw new Error('Expected two history entries');
    }

    expect(initialEntry).toMatchObject({
      fromStatus: null,
      toStatus: 'pending',
      changedByName: 'Customer A',
      note: null,
    });

    expect(reviewEntry).toMatchObject({
      fromStatus: 'pending',
      toStatus: 'in_review',
      changedByName: 'Sales user',
      note: 'Request reviewed',
    });

    expect(Date.parse(initialEntry.createdAt)).toBeLessThan(Date.parse(reviewEntry.createdAt));
  });

  it('counts product lines instead of units and returns the photo for each line', async () => {
    const page = requestPageSchema.parse(await (await getList('', customerBCookie)).json());
    const detail = requestDetailSchema.parse(
      await (await getDetail(String(customerBRequestId), customerBCookie)).json(),
    );
    expect(page.items[0]?.itemCount).toBe(2);
    expect(detail.itemCount).toBe(2);
    expect(detail.items).toMatchObject([
      { quantity: 3, imageUrl: null },
      { quantity: 5, imageUrl: expect.stringMatching(/products\/second\.webp$/) },
    ]);
  });

  it('allows company B to read its own request', async () => {
    const response = await getDetail(String(customerBRequestId), customerBCookie);

    expect(response.status).toBe(200);

    const detail = requestDetailSchema.parse(await response.json());

    expect(detail.canCancel).toBe(true);
    expect(detail.id).toBe(customerBRequestId);
    expect(detail.comment).toBe('');
    expect(detail.history[0]?.changedByName).toBe('Customer B');
  });

  it('returns 404 when company A requests company B data', async () => {
    const response = await getDetail(String(customerBRequestId), customerACookie);

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      error: 'not_found',
    });
  });

  it('returns 404 when company B requests company A data', async () => {
    const response = await getDetail(String(customerARequestId), customerBCookie);

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      error: 'not_found',
    });
  });

  it('returns 404 for a nonexistent request', async () => {
    const response = await getDetail('2147483647', customerACookie);

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      error: 'not_found',
    });
  });

  it.each(['0', '-1', '1.5', 'abc', '2147483648'])(
    'returns 400 for invalid request ID %s',
    async (id) => {
      const response = await getDetail(id, customerACookie);

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        error: 'invalid_input',
      });
    },
  );
});

import { publishRequestChange, requestEvents } from './request-events';

it('streams only events for the authenticated company and closes on disconnect', async () => {
  const open = (cookie: string, signal?: AbortSignal) =>
    requestEvents(
      new Request('http://localhost:3000/api/v1/request-events', {
        headers: { cookie },
        signal: signal ?? null,
      }),
    );
  expect((await open('')).status).toBe(401);
  expect((await open(salesCookie)).status).toBe(403);
  expect((await open(unlinkedCookie)).status).toBe(403);
  const abort = new AbortController();
  const stream = await open(customerACookie, abort.signal);
  const reader = stream.body?.getReader();
  if (!reader) throw new Error('Missing event stream');
  const decoder = new TextDecoder();
  try {
    expect(decoder.decode((await reader.read()).value)).toContain(': connected');
    publishRequestChange(customerBId, customerBRequestId);
    publishRequestChange(customerAId, customerARequestId);
    expect(decoder.decode((await reader.read()).value)).toBe(`data: ${customerARequestId}\n\n`);
    abort.abort();
    expect((await reader.read()).done).toBe(true);
  } finally {
    await reader.cancel();
  }
});
