import { queryOptions } from '@tanstack/react-query';
import { getSessionUser } from './auth.functions';

export const authKeys = {
  session: ['auth', 'session'] as const,
};

/**
 * Route guards read this with `fetchQuery`: a fresh answer is reused, a stale or invalidated one
 * is fetched again before the route loads. Invalidate it whenever the session changes.
 */
export const sessionQueryOptions = queryOptions({
  queryKey: authKeys.session,
  queryFn: () => getSessionUser(),
});
