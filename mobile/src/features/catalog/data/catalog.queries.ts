import { infiniteQueryOptions, type QueryClient, queryOptions } from '@tanstack/react-query';
import type { CategorySlug, ProductPage } from '../domain/product';
import { fetchProduct, fetchProducts } from './catalog.api';

type Filters = { readonly q?: string | undefined; readonly category?: CategorySlug | undefined };

export const catalogQueries = {
  all: ['catalog'] as const,
  list: (filters: Filters) =>
    infiniteQueryOptions({
      queryKey: [...catalogQueries.all, 'list', filters] as const,
      queryFn: ({ pageParam }) => fetchProducts({ ...filters, page: pageParam }),
      initialPageParam: 1,
      getNextPageParam: (last: ProductPage) =>
        last.page < last.pageCount ? last.page + 1 : undefined,
    }),
  /** Starts from the copy already loaded by the list, so opening a product is instant. */
  product: (productId: number, queryClient: QueryClient) =>
    queryOptions({
      queryKey: [...catalogQueries.all, 'product', productId] as const,
      queryFn: () => fetchProduct(productId),
      initialData: () => {
        for (const [, data] of queryClient.getQueriesData<{ pages: ProductPage[] }>({
          queryKey: [...catalogQueries.all, 'list'],
        })) {
          const found = data?.pages.flatMap((page) => page.items).find((p) => p.id === productId);
          if (found) return found;
        }
        return undefined;
      },
    }),
};
