import { redirect } from '@tanstack/react-router';
import { createMiddleware } from '@tanstack/react-start';
import { getRequestHeaders, setResponseStatus } from '@tanstack/react-start/server';
import { sessionUserSchema, type UserRole } from '@/features/auth/auth.schema';
import { auth } from '@/server/auth/auth';
import { logger } from '@/server/logger';

/**
 * Server functions that need a signed-in user take this middleware and read `context.user`.
 * Without a session the caller is sent to the sign-in page.
 */
export const authenticated = createMiddleware({ type: 'function' }).server(async ({ next }) => {
  const session = await auth.api.getSession({ headers: getRequestHeaders() });
  if (!session) throw redirect({ to: '/login' });
  return next({ context: { user: sessionUserSchema.parse(session.user) } });
});

/** As `authenticated`, and the user must hold one of `roles`: `.middleware([withRole('admin')])`. */
export function withRole(...roles: ReadonlyArray<UserRole>) {
  return createMiddleware({ type: 'function' })
    .middleware([authenticated])
    .server(({ context, next }) => {
      if (!roles.includes(context.user.role)) {
        logger.warn({ userId: context.user.id, roles }, 'role not allowed');
        setResponseStatus(403);
        throw new Error('Forbidden');
      }
      return next();
    });
}
