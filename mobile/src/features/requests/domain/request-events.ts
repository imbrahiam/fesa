import { z } from 'zod';

const requestId = z.number().int().positive().max(2147483647);

// A network chunk can contain part of a frame or multiple complete frames.
export function requestEventParser(onChange: (id: number) => void) {
  let pending = '';
  return (chunk: string) => {
    const frames = (pending + chunk).split(/\r?\n\r?\n/);
    pending = frames.pop() ?? '';
    if (pending.length > 1024) throw new Error('Invalid request event');
    for (const frame of frames) {
      const match = /^data: (\d+)$/.exec(frame);
      if (!match) continue;
      const id = requestId.safeParse(Number(match[1]));
      if (id.success) onChange(id.data);
    }
  };
}
