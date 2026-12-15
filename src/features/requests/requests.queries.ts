import { queryOptions } from '@tanstack/react-query';
import { getRequest, listRequests } from './requests.functions';
import type { StaffSearch } from './requests.schema';

export function staffRequests(search: StaffSearch) {
  return queryOptions({
    queryKey: ['requests', 'list', search],
    queryFn: () => listRequests({ data: search }),
  });
}
export function staffDetail(id: number) {
  return queryOptions({
    queryKey: ['requests', 'detail', id],
    queryFn: () => getRequest({ data: id }),
  });
}
