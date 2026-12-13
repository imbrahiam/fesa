import { eq } from 'drizzle-orm';
import { sessionUserSchema, type UserRole } from '@/features/auth/auth.schema';
import { db } from '../db/client';
import { users } from '../db/schema';
import { logger } from '../logger';
import { auth } from './auth';

export async function requireApiUser(request: Request, ...roles: ReadonlyArray<UserRole>) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    throw Response.json({ error: 'unauthenticated' }, { status: 401 });
  }

  const sessionUser = sessionUserSchema.parse(session.user);

  const [account] = await db
    .select({
      role: users.role,
      customerId: users.customerId,
    })
    .from(users)
    .where(eq(users.id, sessionUser.id))
    .limit(1);

  if (!account) {
    throw Response.json({ error: 'unauthenticated' }, { status: 401 });
  }

  const user = {
    ...sessionUser,
    role: account.role,
    customerId: account.customerId,
  };

  if (roles.length > 0 && !roles.includes(user.role)) {
    logger.warn({ userId: user.id, roles }, 'role not allowed');

    throw Response.json({ error: 'forbidden' }, { status: 403 });
  }

  return user;
}
