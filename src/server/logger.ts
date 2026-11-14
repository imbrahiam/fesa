import pino, { type LoggerOptions } from 'pino';
import { env } from './env';

const options: LoggerOptions = {
  level: env.LOG_LEVEL,
  base: { service: 'fesa' },
  // Secrets and personal data never reach a log line.
  redact: {
    paths: ['password', '*.password', 'headers.authorization', 'headers.cookie'],
    censor: '[redacted]',
  },
};

/**
 * Structured JSON on stdout in production (what Vercel and Docker collect); readable lines in
 * development. The pretty printer is a dev dependency and the branch is dropped from the build.
 */
export const logger = import.meta.env.DEV
  ? pino(options, (await import('pino-pretty')).default({ ignore: 'pid,hostname,service' }))
  : pino(options);
