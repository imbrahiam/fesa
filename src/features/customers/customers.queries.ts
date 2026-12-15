import { queryOptions } from '@tanstack/react-query';
import type { AdminSearch } from '@/features/users/users.schema';
import { listCustomers } from './customers.functions';
export function customersQuery(search: AdminSearch) {
  return queryOptions({
    queryKey: ['admin', 'customers', search],
    queryFn: () => listCustomers({ data: search }),
  });
}
