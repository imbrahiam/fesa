import { Link, useNavigate } from '@tanstack/react-router';
import {
  ArrowRightIcon,
  DropletsIcon,
  HammerIcon,
  HardHatIcon,
  LayoutGridIcon,
  type LucideIcon,
  SearchIcon,
  XIcon,
  ZapIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { m } from '@/paraglide/messages';
import { categoryLabel } from '../catalog.labels';
import { type CatalogSearch, type CategorySlug, categorySlugs } from '../catalog.schema';

const categoryIcon: Record<CategorySlug, LucideIcon> = {
  hardware: HammerIcon,
  construction: HardHatIcon,
  plumbing: DropletsIcon,
  electrical: ZapIcon,
};

const chip =
  'inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 font-medium text-sm outline-offset-4 transition-colors';
const chipIdle = 'bg-muted/60 hover:bg-muted';
const chipActive = 'bg-primary text-primary-foreground';

/** The URL is the state: every filter is a link or a navigation, so it can be shared and restored. */
export function CatalogFilters({ search }: { readonly search: CatalogSearch }) {
  const navigate = useNavigate({ from: '/catalog' });

  return (
    <div className="flex flex-col items-center gap-5">
      <search className="w-full max-w-2xl">
        <form
          className="relative"
          onSubmit={(event) => {
            event.preventDefault();
            const q = new FormData(event.currentTarget).get('q');
            void navigate({
              search: (previous) => ({
                ...previous,
                q: typeof q === 'string' && q.trim() ? q.trim() : undefined,
                page: undefined,
              }),
            });
          }}
        >
          <SearchIcon className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            // Remount when the URL changes elsewhere (back button, "clear filters").
            key={search.q ?? ''}
            name="q"
            type="text"
            inputMode="search"
            enterKeyHint="search"
            defaultValue={search.q ?? ''}
            placeholder={m.catalog_search_placeholder()}
            aria-label={m.catalog_search_label()}
            maxLength={80}
            className="h-14 rounded-full border-transparent bg-muted/60 pr-26 pl-13 text-base shadow-none transition-colors hover:bg-muted focus-visible:bg-background md:text-base"
          />
          <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1">
            {search.q && (
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="rounded-full text-muted-foreground"
              >
                <Link
                  from="/catalog"
                  search={(previous) => ({ ...previous, q: undefined, page: undefined })}
                  aria-label={m.catalog_search_clear()}
                >
                  <XIcon />
                </Link>
              </Button>
            )}
            <Button
              type="submit"
              size="icon"
              aria-label={m.catalog_search_submit()}
              className="size-10 rounded-full"
            >
              <ArrowRightIcon />
            </Button>
          </div>
        </form>
      </search>
      <nav
        aria-label={m.catalog_filter_label()}
        className="-mx-6 flex max-w-[100vw] gap-2 overflow-x-auto px-6 py-1 [scrollbar-width:none] sm:flex-wrap sm:justify-center"
      >
        <Link
          from="/catalog"
          search={(previous) => ({ ...previous, category: undefined, page: undefined })}
          aria-current={search.category ? undefined : 'true'}
          className={cn(chip, search.category ? chipIdle : chipActive)}
        >
          <LayoutGridIcon className="size-4" />
          {m.catalog_filter_all()}
        </Link>
        {categorySlugs.map((slug) => {
          const Icon = categoryIcon[slug];
          const active = search.category === slug;
          return (
            <Link
              key={slug}
              from="/catalog"
              search={(previous) => ({ ...previous, category: slug, page: undefined })}
              aria-current={active ? 'true' : undefined}
              className={cn(chip, active ? chipActive : chipIdle)}
            >
              <Icon className="size-4" />
              {categoryLabel[slug]()}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
