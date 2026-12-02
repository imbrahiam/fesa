import { sessionUserSchema } from '@contracts/auth/auth.schema';
import { authClient } from '@/core/auth-client';

/** The signed-in user, checked against the shared contract; `null` when signed out. */
export function useSessionUser() {
  const session = authClient.useSession();
  const parsed = sessionUserSchema.safeParse(session.data?.user);
  return { user: parsed.success ? parsed.data : null, isPending: session.isPending };
}
