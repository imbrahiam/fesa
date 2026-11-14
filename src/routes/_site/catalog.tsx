import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import { productsQueryOptions } from '@/features/catalog/catalog.queries';
import { catalogSearchSchema, PAGE_SIZE } from '@/features/catalog/catalog.schema';
import { CatalogFilters } from '@/features/catalog/components/catalog-filters';
import { ProductCard } from '@/features/catalog/components/product-card';
import { m } from '@/paraglide/messages';

export const Route = createFileRoute('/_site/catalog')({
  validateSearch: catalogSearchSchema,
  loaderDeps: ({ search }) => search,
  // Fills the query cache before the route commits: SSR sends real data, hover-preload makes
  // navigation instant, and the previous page stays on screen until the next one is ready.
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(productsQueryOptions(deps)),
  head: () => ({ meta: [{ title: `${m.catalog_title()} · FESA` }] }),
  pendingComponent: CatalogPending,
  component: CatalogPage,
});

function CatalogShell({ children }: { readonly children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-6 pt-8 pb-24">
        <div className="space-y-2">
          <h1 className="font-semibold text-3xl tracking-tight">{m.catalog_title()}</h1>
          <p className="text-muted-foreground">{m.catalog_subtitle()}</p>
        </div>
        {children}
      </main>
    </>
  );
}

function CatalogPending() {
  return (
    <CatalogShell>
      <div className="mt-24 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: PAGE_SIZE / 2 }, (_, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: identical placeholders that never reorder
          <Skeleton key={index} className="h-48 rounded-xl" />
        ))}
      </div>
    </CatalogShell>
  );
}

function CatalogPage() {
  const search = Route.useSearch();
  const { data } = useSuspenseQuery(productsQueryOptions(search));

  return (
    <CatalogShell>
      <div className="mt-8">
        <CatalogFilters search={search} />
      </div>
      <p className="mt-6 text-muted-foreground text-sm" aria-live="polite">
        {m.catalog_results({ count: data.total })}
      </p>

      {data.items.length === 0 ? (
        <Empty className="mt-6 border">
          <EmptyHeader>
            <EmptyTitle>{m.catalog_empty_title()}</EmptyTitle>
            <EmptyDescription>{m.catalog_empty_description()}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild variant="outline">
              <Link to="/catalog">{m.catalog_empty_reset()}</Link>
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}

      {data.pageCount > 1 && (
        <nav
          aria-label={m.catalog_pagination_label()}
          className="mt-10 flex items-center justify-between gap-4"
        >
          <Button asChild variant="outline" size="sm">
            <Link
              from="/catalog"
              search={(previous) => ({
                ...previous,
                page: data.page > 2 ? data.page - 1 : undefined,
              })}
              disabled={data.page <= 1}
              aria-disabled={data.page <= 1}
              className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
            >
              {m.catalog_previous()}
            </Link>
          </Button>
          <p className="text-muted-foreground text-sm tabular-nums">
            {m.catalog_page_status({ page: data.page, pageCount: data.pageCount })}
          </p>
          <Button asChild variant="outline" size="sm">
            <Link
              from="/catalog"
              search={(previous) => ({ ...previous, page: data.page + 1 })}
              disabled={data.page >= data.pageCount}
              aria-disabled={data.page >= data.pageCount}
              className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
            >
              {m.catalog_next()}
            </Link>
          </Button>
        </nav>
      )}
    </CatalogShell>
  );
}
