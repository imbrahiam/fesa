import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Empty, EmptyTitle } from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { ModuleSkeleton } from '@/features/dashboard/components/module-placeholder';
import { PageHeader } from '@/features/dashboard/components/page-header';
import { modules, requireModule } from '@/features/dashboard/navigation';
import { dateText, RequestSheet, statusText } from '@/features/requests/components/request-sheet';
import { staffRequests } from '@/features/requests/requests.queries';
import {
  requestStatuses,
  type StaffSearch,
  staffSearchSchema,
} from '@/features/requests/requests.schema';
import { pageTitle } from '@/lib/page-title';
import { m } from '@/paraglide/messages';
export const Route = createFileRoute('/dashboard/requests')({
  beforeLoad: ({ context }) => requireModule('requests', context.user),
  validateSearch: staffSearchSchema,
  loaderDeps: ({ search: { q, status, page } }) => ({ q, status, page }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(staffRequests(deps)),
  head: () => ({ meta: [{ title: pageTitle(modules.requests.label()) }] }),
  staticData: { crumb: modules.requests.label },
  pendingComponent: ModuleSkeleton,
  component: RequestsPage,
});
function RequestsPage() {
  const search = Route.useLoaderDeps();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(staffRequests(search));
  const [selected, setSelected] = useState<number>();
  const page = search.page ?? 1;
  function update(fields: StaffSearch) {
    void navigate({ search: { ...search, page: 1, ...fields } });
  }
  return (
    <>
      <PageHeader title={modules.requests.label()} description={modules.requests.description()} />
      <div className="flex flex-wrap gap-2">
        <form
          className="flex min-w-0 flex-1 gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            update({ q: String(new FormData(e.currentTarget).get('q') ?? '').trim() || undefined });
          }}
        >
          <Input
            key={search.q}
            name="q"
            aria-label={m.sales_search()}
            placeholder={m.sales_search()}
            defaultValue={search.q}
            maxLength={150}
          />
          <Button>{m.catalog_search_submit()}</Button>
        </form>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              {search.status ? statusText[search.status]() : m.sales_all()} ▾
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onSelect={() => update({ status: undefined })}>
              {m.sales_all()}
            </DropdownMenuItem>
            {requestStatuses.map((s) => (
              <DropdownMenuItem key={s} onSelect={() => update({ status: s })}>
                {statusText[s]()}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {data.items.length === 0 ? (
        <Empty>
          <EmptyTitle>{m.sales_empty()}</EmptyTitle>
          <Button variant="outline" onClick={() => update({ q: undefined, status: undefined })}>
            {m.catalog_search_clear()}
          </Button>
        </Empty>
      ) : (
        <table className="w-full table-fixed text-left text-sm">
          <thead className="text-muted-foreground">
            <tr>
              <th className="py-3">{m.sales_reference()}</th>
              <th>{m.sales_company()}</th>
              <th>{m.mobile_request_status_label()}</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((row) => (
              <tr key={row.id} className="border-t">
                <td className="py-3">
                  <Button
                    className="h-auto whitespace-normal break-all p-0 text-left"
                    variant="link"
                    onClick={() => setSelected(row.id)}
                  >
                    {row.reference}
                  </Button>
                  <p className="text-muted-foreground text-xs">{dateText.format(row.createdAt)}</p>
                </td>
                <td className="break-words pr-2">{row.businessName}</td>
                <td>{statusText[row.status]()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {(page > 1 || data.hasNext) && (
        <div className="flex justify-between">
          <Button
            variant="outline"
            disabled={page === 1}
            onClick={() => update({ page: page - 1 })}
          >
            {m.catalog_previous()}
          </Button>
          <Button
            variant="outline"
            disabled={!data.hasNext}
            onClick={() => update({ page: page + 1 })}
          >
            {m.catalog_next()}
          </Button>
        </div>
      )}
      {selected && <RequestSheet id={selected} close={() => setSelected(undefined)} />}
    </>
  );
}
