import { expect, it } from 'vitest';
import { requestEventParser } from './request-events';

it('decodes split and batched updates without refreshing for heartbeats or invalid ids', () => {
  const ids: number[] = [];
  const read = requestEventParser((id) => ids.push(id));
  read(': connected\n\ndata: 1');
  expect(ids).toEqual([]);
  read('2\n\ndata: 3\r\n\r');
  read('\n: keepalive\n\ndata: 0\n\ndata: 2147483648\n\ndata: bad\n\n');
  expect(ids).toEqual([12, 3]);
});
