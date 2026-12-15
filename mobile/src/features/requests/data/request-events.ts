import { apiEvents } from '@/core/http';
import { requestEventParser } from '../domain/request-events';

export function listenForChanges(onChange: (id?: number) => void) {
  let stopped = false;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let connection: AbortController | undefined;
  let delay = 1000;
  async function connect() {
    const controller = new AbortController();
    connection = controller;
    try {
      const reader = await apiEvents('/api/v1/request-events', controller.signal);
      const parse = requestEventParser(onChange);
      const decoder = new TextDecoder();
      if (!stopped) onChange();
      delay = 1000;
      while (!stopped) {
        const { value, done } = await reader.read();
        if (done || stopped) break;
        parse(decoder.decode(value, { stream: true }));
      }
    } catch {
      // Queries keep polling during connection failures, including on older API versions.
      delay = Math.min(delay * 2, 30000);
    } finally {
      controller.abort();
      if (!stopped) retry = setTimeout(connect, delay);
    }
  }
  void connect();
  return () => {
    stopped = true;
    clearTimeout(retry);
    connection?.abort();
  };
}
