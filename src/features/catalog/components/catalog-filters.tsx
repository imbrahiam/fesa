import { Link, useNavigate } from '@tanstack/react-router';
import { SearchIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { m } from '@/paraglide/messages';
import { categoryLabel } from '../catalog.labels';
import { type CatalogSearch, categorySlugs } from '../catalog.schema';

/** The URL is the state: every filter is a link or a navigation, so it can be shared and restored. */
export function CatalogFilters({ search }: { readonly search: CatalogSearch }) {
  const navigate = useNavigate({ from: '/catalog' });

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <search>
        <form
          className="flex w-full gap-2 lg:w-80"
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
          <Input
            // Remount when the URL changes elsewhere (back button, "clear filters").
            key={search.q ?? ''}
            name="q"
            type="search"
            defaultValue={search.q ?? ''}
            placeholder={m.catalog_search_placeholder()}
            aria-label={m.catalog_search_label()}
            maxLength={80}
          />
          <Button
            type="submit"
            variant="outline"
            size="icon"
            aria-label={m.catalog_search_submit()}
          >
            <SearchIcon />
          </Button>
        </form>
      </search>
      <nav aria-label={m.catalog_filter_label()} className="flex flex-wrap gap-1">
        <Button asChild size="sm" variant={search.category ? 'ghost' : 'secondary'}>
          <Link
            from="/catalog"
            search={(previous) => ({ ...previous, category: undefined, page: undefined })}
          >
            {m.catalog_filter_all()}
          </Link>
        </Button>
        {categorySlugs.map((slug) => (
          <Button
            key={slug}
            asChild
            size="sm"
            variant={search.category === slug ? 'secondary' : 'ghost'}
          >
            <Link
              from="/catalog"
              search={(previous) => ({ ...previous, category: slug, page: undefined })}
              aria-current={search.category === slug ? 'true' : undefined}
            >
              {categoryLabel[slug]()}
            </Link>
          </Button>
        ))}
      </nav>
    </div>
  );
}
