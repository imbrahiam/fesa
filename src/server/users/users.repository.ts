import { and, asc, eq, ilike, or } from 'drizzle-orm';
import type { SessionUser } from '@/features/auth/auth.schema';
import type { AdminSearch, RoleInput } from '@/features/users/users.schema';
import { db } from '../db/client';
import { customers, users } from '../db/schema';
export async function userPage({ q, page = 1 }: AdminSearch) {
  const term = `%${q ?? ''}%`;
  const items = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      customerId: users.customerId,
    })
    .from(users)
    .where(or(ilike(users.email, term), ilike(users.name, term)))
    .orderBy(asc(users.name), asc(users.id))
    .offset((page - 1) * 20)
    .limit(21);
  const companies = await db
    .select({ id: customers.id, name: customers.businessName })
    .from(customers)
    .where(eq(customers.active, true))
    .orderBy(asc(customers.businessName));
  return { items: items.slice(0, 20), hasNext: items.length > 20, companies };
}
export async function assignRole(
  actor: Pick<SessionUser, 'id' | 'role'>,
  input: RoleInput,
  linkOnly = false,
) {
  if (actor.role !== 'admin') throw new Error('Forbidden');
  if (actor.id === input.userId && input.role !== 'admin') return { error: 'self' as const };
  return db.transaction(async (tx) => {
    const customerId = input.role === 'customer' ? input.customerId : null;
    if (customerId !== null) {
      const [company] = await tx
        .select({ id: customers.id })
        .from(customers)
        .where(and(eq(customers.id, customerId), eq(customers.active, true)))
        .for('share');
      if (!company) return { error: 'customerId' as const };
    }
    const [row] = await tx
      .update(users)
      .set({ role: input.role, customerId })
      .where(and(eq(users.id, input.userId), linkOnly ? eq(users.role, 'customer') : undefined))
      .returning({ id: users.id });
    return { error: row ? null : ('userId' as const) };
  });
}
