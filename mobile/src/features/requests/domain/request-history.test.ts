import { expect, it } from 'vitest';
import { requestHistory } from './request-history';

it('keeps server order for simultaneous changes and shows both states after creation', () => {
  const event = { createdAt: '2026-12-14T12:00:00Z', changedByName: 'Ana', note: null };
  const result = requestHistory([
    { ...event, fromStatus: null, toStatus: 'pending' },
    { ...event, fromStatus: 'pending', toStatus: 'in_review', note: 'OK' },
  ]);
  expect(result.map((entry) => entry.label)).toEqual([
    'Pendiente de revisión',
    'Pendiente de revisión → En revisión',
  ]);
  expect(result[1]).toMatchObject({
    ...event,
    note: 'OK',
    fromStatus: 'pending',
    toStatus: 'in_review',
  });
});
