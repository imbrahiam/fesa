import { requireApiUser } from '../auth/api-session';

type Listener = (id: number) => void;
const subscribers = new Map<number, Set<Listener>>();

export function publishRequestChange(customerId: number, requestId: number) {
  for (const notify of subscribers.get(customerId) ?? []) notify(requestId);
}

export async function requestEvents(request: Request) {
  try {
    const { customerId } = await requireApiUser(request, 'customer');
    if (customerId === null) return Response.json({ error: 'forbidden' }, { status: 403 });
    const encoder = new TextEncoder();
    let close: () => void;
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        let closed = false;
        const listeners = subscribers.get(customerId) ?? new Set<Listener>();
        subscribers.set(customerId, listeners);
        function send(message: string) {
          if (closed) return;
          if (controller.desiredSize === 0) {
            close();
            return;
          }
          controller.enqueue(encoder.encode(`${message}\n\n`));
        }
        // Recheck the session and current company before revealing even a request identifier.
        const notify: Listener = (requestId) => {
          void requireApiUser(request, 'customer')
            .then((user) => {
              if (user.customerId !== customerId) return close();
              send(`data: ${requestId}`);
            })
            .catch(() => close());
        };
        const heartbeat = setInterval(() => send(': keepalive'), 20000);
        const expiry = setTimeout(() => close(), 300000);
        close = () => {
          if (closed) return;
          closed = true;
          clearInterval(heartbeat);
          clearTimeout(expiry);
          listeners.delete(notify);
          if (!listeners.size) subscribers.delete(customerId);
          request.signal.removeEventListener('abort', close);
          controller.close();
        };
        listeners.add(notify);
        request.signal.addEventListener('abort', close, { once: true });
        if (request.signal.aborted) close();
        else send(': connected');
      },
      cancel() {
        close();
      },
    });
    return new Response(body, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'private, no-store, no-transform',
        'X-Accel-Buffering': 'no',
      },
    });
  } catch (error) {
    if (error instanceof Response) return error;
    throw error;
  }
}
