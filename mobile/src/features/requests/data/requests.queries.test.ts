import { InfiniteQueryObserver, QueryClient, QueryObserver } from '@tanstack/react-query';
import { expect, it, vi } from 'vitest';
import { fetchRequest, fetchRequests } from './requests.api';
import { requestQueries } from './requests.queries';

vi.mock('./requests.api', () => ({ fetchRequests: vi.fn(), fetchRequest: vi.fn() }));

it('reuses fresh pages on return and refreshes invalidated pages only when visible', async () => {
  const client = new QueryClient();
  const page = { items: [], total: 0, page: 1, pageCount: 1 };
  vi.mocked(fetchRequests).mockResolvedValue(page);
  const visible = requestQueries.list('user', true, 'pending');
  const hidden = requestQueries.list('user', false, 'pending');
  const observer = new InfiniteQueryObserver(client, visible);
  const unsubscribe = observer.subscribe(() => {});
  try {
    await observer.refetch({ cancelRefetch: false });
    const previous = observer.getCurrentResult().data;
    expect(previous?.pages).toEqual([page]);
    observer.setOptions(hidden);
    observer.setOptions(visible);
    expect(observer.getCurrentResult().data).toBe(previous);
    expect(fetchRequests).toHaveBeenCalledTimes(1);
    observer.setOptions(hidden);
    await client.invalidateQueries({ queryKey: ['requests'] });
    expect(fetchRequests).toHaveBeenCalledTimes(1);
    observer.setOptions(visible);
    expect(observer.getCurrentResult().data).toBe(previous);
    expect(fetchRequests).toHaveBeenCalledTimes(2);
  } finally {
    unsubscribe();
    client.clear();
  }
});

it('does not reload fresh detail data on return, but revalidates stale data', () => {
  const client = new QueryClient();
  const visible = requestQueries.detail('user', 1, true);
  const hidden = requestQueries.detail('user', 1, false);
  const detail = {
    id: 1,
    reference: 'COT-2026-0001',
    type: 'quote' as const,
    status: 'pending' as const,
    itemCount: 0,
    createdAt: '2026-12-15T10:00:00Z',
    updatedAt: '2026-12-15T10:00:00Z',
    items: [],
    comment: '',
    history: [],
  };
  vi.mocked(fetchRequest).mockResolvedValue(detail);
  client.setQueryData(visible.queryKey, detail);
  const observer = new QueryObserver(client, hidden);
  const unsubscribe = observer.subscribe(() => {});
  try {
    observer.setOptions(visible);
    expect(fetchRequest).not.toHaveBeenCalled();
    observer.setOptions(hidden);
    client.setQueryData(visible.queryKey, detail, { updatedAt: Date.now() - 16_000 });
    expect(fetchRequest).not.toHaveBeenCalled();
    observer.setOptions(visible);
    expect(fetchRequest).toHaveBeenCalledExactlyOnceWith(1);
    expect(observer.getCurrentResult().data).toEqual(detail);
  } finally {
    unsubscribe();
    client.clear();
  }
});
