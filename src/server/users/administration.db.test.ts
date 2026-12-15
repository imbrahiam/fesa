import { eq } from 'drizzle-orm';
import { expect, it } from 'vitest';
import { toggleCustomer, writeCustomer } from '../customers/customers.repository';
import { db } from '../db/client';
import { categories, customers, products, users } from '../db/schema';
import { toggleProduct, writeProduct } from '../products/products.repository';
import { assignRole } from './users.repository';

const id = crypto.randomUUID();
const admin = { id, role: 'admin' as const };
const customer = {
  businessName: id,
  taxId: String(10000000000 + Math.floor(Math.random() * 80000000000)),
  phone: '',
  city: '',
  address: '',
};
const product = {
  sku: id,
  name: id,
  categoryId: 1,
  description: '',
  referencePrice: 22,
  availability: 'available' as const,
};
for (const role of ['customer', 'sales'] as const) {
  it(`denies all administration writes to ${role}`, async () => {
    const actor = { role, id };
    for (const attempt of [
      () => writeProduct(actor, product),
      () => toggleProduct(actor, -1, false),
      () => writeCustomer(actor, customer),
      () => toggleCustomer(actor, -1, false),
      () => assignRole(actor, { userId: id, role: 'admin' }),
      () => assignRole(actor, { userId: id, role: 'customer', customerId: -1 }, true),
    ])
      await expect(attempt()).rejects.toThrow('Forbidden');
  });
}
it('protects admin access and active customer links, and identifies duplicate fields', async () => {
  const userId = crypto.randomUUID();
  const [category] = await db.insert(categories).values({ slug: id, name: id }).returning();
  if (!category) throw new Error('Missing category');
  try {
    expect(await assignRole(admin, { role: 'sales', userId: id })).toEqual({ error: 'self' });
    const values = { ...product, categoryId: category.id };
    expect(await writeProduct(admin, values)).toEqual({ error: null });
    expect(await writeProduct(admin, values)).toEqual({ error: 'sku' });
    expect(await writeCustomer(admin, customer)).toEqual({ error: null });
    expect(await writeCustomer(admin, customer)).toEqual({ error: 'taxId' });
    const [company] = await db.select().from(customers).where(eq(customers.businessName, id));
    if (!company) throw new Error('Missing customer');
    await db.insert(users).values({ id: userId, name: id, email: `${id}@example.test` });
    const link = { role: 'customer' as const, userId, customerId: company.id };
    expect(await assignRole(admin, link, true)).toEqual({ error: null });
    expect(await toggleCustomer(admin, company.id, false)).toEqual({ error: 'linked' });
    expect(await assignRole(admin, { userId, role: 'sales' })).toEqual({ error: null });
    expect(await toggleCustomer(admin, company.id, false)).toEqual({ error: null });
    expect(await assignRole(admin, link)).toEqual({ error: 'customerId' });
  } finally {
    await db.delete(users).where(eq(users.id, userId));
    await db.delete(customers).where(eq(customers.businessName, id));
    await db.delete(products).where(eq(products.categoryId, category.id));
    await db.delete(categories).where(eq(categories.id, category.id));
  }
});
