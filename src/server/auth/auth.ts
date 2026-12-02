import { expo } from '@better-auth/expo';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { tanstackStartCookies } from 'better-auth/tanstack-start';
import { PASSWORD_MIN_LENGTH, userRoles } from '@/features/auth/auth.schema';
import { db } from '../db/client';
import { accounts, sessions, users, verifications } from '../db/schema';
import { env } from '../env';
import { logger } from '../logger';

const log = logger.child({ module: 'auth' });

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  // The mobile app signs in from its own scheme. In development, `expo()` also trusts Expo Go.
  trustedOrigins: ['fesa://'],
  database: drizzleAdapter(db, {
    provider: 'pg',
    usePlural: true,
    schema: { users, sessions, accounts, verifications },
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN_LENGTH,
  },
  user: {
    additionalFields: {
      // Never taken from the client: whoever registers is a customer until an admin says otherwise.
      role: { type: [...userRoles], required: true, defaultValue: 'customer', input: false },
    },
  },
  logger: {
    log: (level, message, ...details) => log[level]({ details }, message),
  },
  telemetry: { enabled: false },
  // Must stay last: it writes the session cookie through TanStack Start.
  plugins: [expo(), tanstackStartCookies()],
});
