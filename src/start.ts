import { createCsrfMiddleware, createStart } from '@tanstack/react-start';
import { requestLogger } from '@/middleware/request-logger';
import { safeErrors } from '@/middleware/safe-errors';

const csrf = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === 'serverFn',
});

export const startInstance = createStart(() => ({
  requestMiddleware: [requestLogger, csrf],
  functionMiddleware: [safeErrors],
}));
