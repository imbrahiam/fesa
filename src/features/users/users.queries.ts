import { queryOptions } from '@tanstack/react-query';
import type { AdminSearch } from '@/features/users/users.schema';
import { listUsers } from './users.functions';
export function usersQuery(search: AdminSearch) {
  return queryOptions({
    queryKey: ['admin', 'users', search],
    queryFn: () => listUsers({ data: search }),
  });
}
