import { isNotFound, isRedirect } from '@tanstack/react-router';
import { createMiddleware } from '@tanstack/react-start';
import { ZodError } from 'zod';
import { logger } from '@/server/logger';

/**
 * An error thrown by a server function is serialised to the browser, message included. A failed
 * query carries its SQL, so anything unexpected is logged here and replaced by a generic error.
 * Redirects, not-found and input validation say nothing internal and pass through.
 */
export const safeErrors = createMiddleware({ type: 'function' }).server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (isRedirect(error) || isNotFound(error) || error instanceof ZodError) throw error;
    logger.error({ err: error }, 'server function failed');
    throw new Error('Internal error');
  }
});
