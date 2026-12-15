import { asc, eq, ilike, or } from 'drizzle-orm';
import type { SessionUser } from '@/features/auth/auth.schema';
import type { ProductInput } from '@/features/products/products.schema';
import type { AdminSearch } from '@/features/users/users.schema';
import { db } from '../db/client';
import { categories, products } from '../db/schema';
export async function productPage({ q, page = 1 }: AdminSearch) {
  const term = `%${q ?? ''}%`;
  const rows = await db
    .select()
    .from(products)
    .where(or(ilike(products.name, term), ilike(products.sku, term)))
    .orderBy(asc(products.name), asc(products.id))
    .limit(21)
    .offset((page - 1) * 20);
  const options = await db
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .orderBy(asc(categories.name));
  return { items: rows.slice(0, 20), hasNext: rows.length > 20, options };
}
export async function writeProduct(
  actor: Pick<SessionUser, 'id' | 'role'>,
  { id, ...values }: ProductInput,
) {
  if (actor.role !== 'admin') throw new Error('Forbidden');
  try {
    const [row] = id
      ? await db
          .update(products)
          .set(values)
          .where(eq(products.id, id))
          .returning({ id: products.id })
      : await db.insert(products).values(values).returning({ id: products.id });
    return { error: row ? null : ('id' as const) };
  } catch (error) {
    const cause = error instanceof Error ? error.cause : undefined;
    if (cause && typeof cause === 'object' && 'code' in cause && cause.code === '23505')
      return { error: 'sku' as const };
    throw error;
  }
}
export async function toggleProduct(
  actor: Pick<SessionUser, 'id' | 'role'>,
  id: number,
  active: boolean,
) {
  if (actor.role !== 'admin') throw new Error('Forbidden');
  const [row] = await db
    .update(products)
    .set({ active })
    .where(eq(products.id, id))
    .returning({ id: products.id });
  return { error: row ? null : ('id' as const) };
}
