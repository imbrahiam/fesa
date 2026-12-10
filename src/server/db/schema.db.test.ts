import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { db } from './client';
import { categories, products } from './schema';

const slug = `test-${crypto.randomUUID()}`;
let categoryId: number;

beforeAll(async () => {
  const [category] = await db
    .insert(categories)
    .values({ slug, name: 'Test category' })
    .returning({ id: categories.id });
  if (!category) throw new Error('category was not inserted');
  categoryId = category.id;
});

afterAll(async () => {
  await db.delete(products).where(eq(products.categoryId, categoryId));
  await db.delete(categories).where(eq(categories.id, categoryId));
});

describe('products table', () => {
  const product = () => ({ sku: `TST-${crypto.randomUUID()}`, name: 'Test product', categoryId });

  it('stores a product with a non-negative reference price', async () => {
    const [row] = await db
      .insert(products)
      .values({ ...product(), referencePrice: 0 })
      .returning({ referencePrice: products.referencePrice });
    expect(row?.referencePrice).toBe(0);
  });

  it('rejects a negative reference price', async () => {
    await expect(
      db.insert(products).values({ ...product(), referencePrice: -1 }),
    ).rejects.toMatchObject({ cause: { constraint: 'products_reference_price_positive' } });
  });
});
