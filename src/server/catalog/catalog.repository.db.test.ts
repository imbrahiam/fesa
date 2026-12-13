import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { productSummarySchema } from '@/features/catalog/catalog.schema';
import { getProductResponse } from '@/routes/api/v1/products.$productId';
import { db } from '../db/client';
import { categories, products } from '../db/schema';
import { findProduct } from './catalog.repository';

const activeSku = `TST-${crypto.randomUUID()}`;
const inactiveSku = `TST-${crypto.randomUUID()}`;

let activeId: number;
let inactiveId: number;

beforeAll(async () => {
  const [category] = await db
    .select({ id: categories.id })
    .from(categories)
    .where(eq(categories.slug, 'hardware'));

  if (!category) {
    throw new Error('Hardware category was not found');
  }

  const [activeProduct] = await db
    .insert(products)
    .values({
      sku: activeSku,
      name: 'Active test product',
      description: 'Product detail test',
      categoryId: category.id,
      referencePrice: 150.5,
      active: true,
    })
    .returning({ id: products.id });

  const [inactiveProduct] = await db
    .insert(products)
    .values({
      sku: inactiveSku,
      name: 'Inactive test product',
      categoryId: category.id,
      referencePrice: 100,
      active: false,
    })
    .returning({ id: products.id });

  if (!activeProduct || !inactiveProduct) {
    throw new Error('Test products were not inserted');
  }

  activeId = activeProduct.id;
  inactiveId = inactiveProduct.id;
});

afterAll(async () => {
  await db.delete(products).where(eq(products.sku, activeSku));
  await db.delete(products).where(eq(products.sku, inactiveSku));
});

describe('findProduct', () => {
  it('returns an active product with the expected contract', async () => {
    const product = await findProduct(activeId);

    expect(productSummarySchema.parse(product)).toMatchObject({
      id: activeId,
      sku: activeSku,
      name: 'Active test product',
      category: 'hardware',
      referencePrice: 150.5,
      imageUrl: null,
    });
  });

  it('does not return inactive products', async () => {
    expect(await findProduct(inactiveId)).toBeUndefined();
  });
});

describe('product detail API', () => {
  it('returns 200 for an active product', async () => {
    const response = await getProductResponse(String(activeId));

    expect(response.status).toBe(200);
    expect(productSummarySchema.parse(await response.json())).toMatchObject({
      id: activeId,
      sku: activeSku,
    });
  });

  it('returns 404 for an inactive product', async () => {
    const response = await getProductResponse(String(inactiveId));

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      error: 'not_found',
    });
  });

  it('returns 404 for a nonexistent product', async () => {
    const response = await getProductResponse('2147483647');

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      error: 'not_found',
    });
  });

  it.each(['abc', '0', '-1', '1.5', '2147483648'])(
    'returns 400 for invalid product id %s',
    async (id) => {
      const response = await getProductResponse(id);

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        error: 'invalid_input',
      });
    },
  );
});
