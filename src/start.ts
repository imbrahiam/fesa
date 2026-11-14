import { createCsrfMiddleware, createStart } from '@tanstack/react-start';
import { requestLogger } from '@/middleware/request-logger';

const csrf = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === 'serverFn',
});

export const startInstance = createStart(() => ({
  requestMiddleware: [requestLogger, csrf],
}));
