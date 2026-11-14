import { createServerFn } from '@tanstack/react-start';
import { getRequestHeaders } from '@tanstack/react-start/server';
import { auth } from '@/server/auth/auth';
import { type SessionUser, sessionUserSchema } from './auth.schema';

/** Who is signed in, or `null`. The source of truth for the interface; never trust the client. */
export const getSessionUser = createServerFn({ method: 'GET' }).handler(
  async (): Promise<SessionUser | null> => {
    const session = await auth.api.getSession({ headers: getRequestHeaders() });
    return session ? sessionUserSchema.parse(session.user) : null;
  },
);
