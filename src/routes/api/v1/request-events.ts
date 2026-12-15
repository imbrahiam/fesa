import { createFileRoute } from '@tanstack/react-router';
import { requestEvents } from '@/server/requests/request-events';

export const Route = createFileRoute('/api/v1/request-events')({
  server: { handlers: { GET: ({ request }) => requestEvents(request) } },
});
