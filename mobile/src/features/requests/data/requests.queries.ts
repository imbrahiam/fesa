import type { RequestStatus } from '@contracts/requests/requests.schema';
import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { fetchRequest, fetchRequests } from './requests.api';

const refreshInterval = 15_000;

export const requestQueries = {
  list: (userId: string, focused: boolean, status?: RequestStatus) =>
    infiniteQueryOptions({
      queryKey: ['requests', userId, 'list', status],
      staleTime: refreshInterval,
      refetchInterval: refreshInterval,
      enabled: focused && Boolean(userId),
      initialPageParam: 1,
      queryFn: ({ pageParam }) => fetchRequests({ page: pageParam, status }),
      getNextPageParam: (last) => (last.page < last.pageCount ? last.page + 1 : undefined),
    }),
  detail: (userId: string, id: number, focused: boolean) =>
    queryOptions({
      queryKey: ['requests', userId, 'detail', id],
      staleTime: refreshInterval,
      refetchInterval: refreshInterval,
      enabled: focused && Boolean(userId) && id > 0,
      queryFn: () => fetchRequest(id),
    }),
};
