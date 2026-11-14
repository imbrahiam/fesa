import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.url(),
  /** Signs session cookies. Rotating it signs everyone out. */
  BETTER_AUTH_SECRET: z.string().min(32),
  /** Public origin of the app; sign-in requests from any other origin are refused. */
  BETTER_AUTH_URL: z.url().default('http://localhost:3000'),
  /** Public base URL of the media bucket; an image is this plus its object key. */
  STORAGE_PUBLIC_URL: z.url(),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
});

/** Parsed once at first use, so a missing variable fails loudly instead of at some later query. */
export const env = schema.parse(process.env);
