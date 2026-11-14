import { queryOptions } from '@tanstack/react-query';
import { listProducts } from './catalog.functions';
import type { CatalogSearch } from './catalog.schema';

export const catalogKeys = {
  all: ['catalog'] as const,
  products: (search: CatalogSearch) => [...catalogKeys.all, 'products', search] as const,
};

export function productsQueryOptions(search: CatalogSearch) {
  return queryOptions({
    queryKey: catalogKeys.products(search),
    queryFn: () => listProducts({ data: search }),
  });
}
