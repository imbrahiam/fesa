import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeftIcon, ArrowRightIcon, SearchXIcon } from 'lucide-react';
import { SitePageError } from '@/components/route-states';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import { productsQueryOptions } from '@/features/catalog/catalog.queries';
import { catalogSearchSchema, PAGE_SIZE } from '@/features/catalog/catalog.schema';
import { CatalogFilters } from '@/features/catalog/components/catalog-filters';
import { ProductCard } from '@/features/catalog/components/product-card';
import { pageTitle } from '@/lib/page-title';
import { m } from '@/paraglide/messages';

export const Route = createFileRoute('/_site/catalog')({
  validateSearch: catalogSearchSchema,
  loaderDeps: ({ search }) => search,
  // Fills the query cache before the route commits: SSR sends real data, hover-preload makes
  // navigation instant, and the previous page stays on screen until the next one is ready.
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(productsQueryOptions(deps)),
  head: () => ({ meta: [{ title: pageTitle(m.catalog_title()) }] }),
  pendingComponent: CatalogPending,
  errorComponent: SitePageError,
  component: CatalogPage,
});

const grid = 'grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4';

function CatalogShell({ children }: { readonly children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl px-6 pt-10 pb-24">
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <h1 className="font-semibold text-5xl tracking-tighter sm:text-6xl">
            {m.catalog_title()}
          </h1>
          <p className="text-lg text-muted-foreground">{m.catalog_subtitle()}</p>
        </div>
        {children}
      </main>
    </>
  );
}

function CatalogPending() {
  return (
    <CatalogShell>
      <div aria-hidden className="mt-8 flex flex-col items-center gap-5">
        <Skeleton className="h-14 w-full max-w-2xl rounded-full" />
        <Skeleton className="h-10 w-full max-w-xl rounded-full" />
      </div>
      <div aria-hidden className={`mt-16 ${grid}`}>
        {Array.from({ length: PAGE_SIZE }, (_, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: identical placeholders that never reorder
          <Skeleton key={index} className="aspect-[3/4] rounded-3xl" />
        ))}
      </div>
    </CatalogShell>
  );
}

const pageLink = 'aria-disabled:pointer-events-none aria-disabled:opacity-40';

function CatalogPage() {
  const search = Route.useSearch();
  const { data } = useSuspenseQuery(productsQueryOptions(search));

  return (
    <CatalogShell>
      <div className="mt-8">
        <CatalogFilters search={search} />
      </div>
      <p className="mt-10 text-muted-foreground text-sm" aria-live="polite">
        {m.catalog_results({ count: data.total })}
      </p>

      {data.items.length === 0 ? (
        <Empty className="mt-4 rounded-3xl bg-muted/60 py-20">
          <EmptyHeader>
            <EmptyMedia variant="icon" className="rounded-full bg-background">
              <SearchXIcon />
            </EmptyMedia>
            <EmptyTitle>{m.catalog_empty_title()}</EmptyTitle>
            <EmptyDescription>{m.catalog_empty_description()}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild className="rounded-full px-5">
              <Link to="/catalog">{m.catalog_empty_reset()}</Link>
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <ul className={`mt-4 ${grid}`}>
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
          className="mt-12 flex items-center justify-center gap-4"
        >
          <Button asChild variant="secondary" className="rounded-full px-5">
            <Link
              from="/catalog"
              search={(previous) => ({
                ...previous,
                page: data.page > 2 ? data.page - 1 : undefined,
              })}
              disabled={data.page <= 1}
              aria-disabled={data.page <= 1}
              className={pageLink}
            >
              <ArrowLeftIcon />
              {m.catalog_previous()}
            </Link>
          </Button>
          <p className="text-muted-foreground text-sm tabular-nums">
            {m.catalog_page_status({ page: data.page, pageCount: data.pageCount })}
          </p>
          <Button asChild variant="secondary" className="rounded-full px-5">
            <Link
              from="/catalog"
              search={(previous) => ({ ...previous, page: data.page + 1 })}
              disabled={data.page >= data.pageCount}
              aria-disabled={data.page >= data.pageCount}
              className={pageLink}
            >
              {m.catalog_next()}
              <ArrowRightIcon />
            </Link>
          </Button>
        </nav>
      )}
    </CatalogShell>
  );
}
