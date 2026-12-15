import { asc, eq, ilike, inArray, or } from 'drizzle-orm';
import type { SessionUser } from '@/features/auth/auth.schema';
import type { CustomerInput } from '@/features/customers/customers.schema';
import type { AdminSearch } from '@/features/users/users.schema';
import { db } from '../db/client';
import { customers, users } from '../db/schema';
export async function customerPage({ q, page = 1 }: AdminSearch) {
  const term = `%${q ?? ''}%`;
  const rows = await db
    .select()
    .from(customers)
    .where(or(ilike(customers.businessName, term), ilike(customers.taxId, term)))
    .orderBy(asc(customers.businessName), asc(customers.id))
    .limit(21)
    .offset((page - 1) * 20);

  const pageRows = rows.slice(0, 20);
  const linked = await db
    .select({ customerId: users.customerId, name: users.name })
    .from(users)
    .where(
      inArray(
        users.customerId,
        pageRows.map((row) => row.id),
      ),
    )
    .orderBy(asc(users.name));
  return {
    items: pageRows.map((row) => ({
      ...row,
      contacts: linked.filter((u) => u.customerId === row.id).map((u) => u.name),
    })),
    hasNext: rows.length > 20,
  };
}
export async function writeCustomer(
  actor: Pick<SessionUser, 'id' | 'role'>,
  { id, ...values }: CustomerInput,
) {
  if (actor.role !== 'admin') throw new Error('Forbidden');
  try {
    const [row] = id
      ? await db
          .update(customers)
          .set(values)
          .where(eq(customers.id, id))
          .returning({ id: customers.id })
      : await db.insert(customers).values(values).returning({ id: customers.id });
    return { error: row ? null : ('id' as const) };
  } catch (error) {
    const cause = error instanceof Error ? error.cause : undefined;
    if (cause && typeof cause === 'object' && 'code' in cause && cause.code === '23505')
      return { error: 'taxId' as const };
    throw error;
  }
}
export async function toggleCustomer(
  actor: Pick<SessionUser, 'id' | 'role'>,
  id: number,
  active: boolean,
) {
  if (actor.role !== 'admin') throw new Error('Forbidden');
  return db.transaction(async (tx) => {
    const [company] = await tx
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.id, id))
      .for('update');
    if (!company) return { error: 'id' as const };
    if (!active) {
      const [linked] = await tx
        .select({ id: users.id })
        .from(users)
        .where(eq(users.customerId, id))
        .limit(1);
      if (linked) return { error: 'linked' as const };
    }
    await tx.update(customers).set({ active }).where(eq(customers.id, id));
    return { error: null };
  });
}
