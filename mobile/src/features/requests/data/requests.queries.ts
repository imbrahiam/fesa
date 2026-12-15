import type { RequestStatus } from '@contracts/requests/requests.schema';
import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { fetchRequest, fetchRequests } from './requests.api';

export const requestQueries = {
  list: (userId: string, status?: RequestStatus) =>
    infiniteQueryOptions({
      queryKey: ['requests', userId, 'list', status],
      refetchInterval: 15000,
      enabled: Boolean(userId),
      initialPageParam: 1,
      queryFn: ({ pageParam }) => fetchRequests({ page: pageParam, status }),
      getNextPageParam: (last) => (last.page < last.pageCount ? last.page + 1 : undefined),
    }),
  detail: (userId: string, id: number) =>
    queryOptions({
      queryKey: ['requests', userId, 'detail', id],
      refetchInterval: 15000,
      enabled: Boolean(userId) && id > 0,
      queryFn: () => fetchRequest(id),
    }),
};
