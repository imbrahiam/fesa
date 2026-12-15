import { queryOptions } from '@tanstack/react-query';
import type { AdminSearch } from '@/features/users/users.schema';
import { listAdminProducts } from './products.functions';
export function productsQuery(search: AdminSearch) {
  return queryOptions({
    queryKey: ['admin', 'products', search],
    queryFn: () => listAdminProducts({ data: search }),
  });
}
