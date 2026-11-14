import { createMiddleware } from '@tanstack/react-start';
import { logger } from '@/server/logger';

const REQUEST_ID_HEADER = 'x-request-id';

/**
 * One line per request, with a request id that is also returned to the caller, so a report from a
 * user can be matched to its log lines.
 */
export const requestLogger = createMiddleware().server(async ({ request, pathname, next }) => {
  const requestId = request.headers.get(REQUEST_ID_HEADER) ?? crypto.randomUUID();
  const log = logger.child({ requestId, method: request.method, path: pathname });
  const startedAt = performance.now();

  try {
    const result = await next({ context: { log, requestId } });
    result.response.headers.set(REQUEST_ID_HEADER, requestId);
    const status = result.response.status;
    const durationMs = Math.round(performance.now() - startedAt);
    log[status >= 500 ? 'error' : 'info']({ status, durationMs }, 'request completed');
    return result;
  } catch (error) {
    const durationMs = Math.round(performance.now() - startedAt);
    log.error({ err: error, durationMs }, 'request failed');
    throw error;
  }
});
