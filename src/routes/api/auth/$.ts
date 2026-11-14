import { createFileRoute } from '@tanstack/react-router';
import { auth } from '@/server/auth/auth';

/** Sign-in, sign-up, sign-out and the rest of the Better Auth endpoints. */
export const Route = createFileRoute('/api/auth/$')({
  server: {
    handlers: {
      GET: ({ request }) => auth.handler(request),
      POST: ({ request }) => auth.handler(request),
    },
  },
});
