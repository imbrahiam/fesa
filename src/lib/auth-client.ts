import { createAuthClient } from 'better-auth/react';

/** Browser calls to `/api/auth`. Who is signed in is read with `sessionQueryOptions` instead. */
export const authClient = createAuthClient();
