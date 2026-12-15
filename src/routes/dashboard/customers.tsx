import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { CustomerEditor } from '@/features/customers/components/customer-editor';
import { customersQuery } from '@/features/customers/customers.queries';
import { AdminTable } from '@/features/dashboard/components/admin-table';
import { ModuleSkeleton } from '@/features/dashboard/components/module-placeholder';
import { modules, requireModule } from '@/features/dashboard/navigation';
import { adminSearchSchema } from '@/features/users/users.schema';
import { pageTitle } from '@/lib/page-title';
import { m } from '@/paraglide/messages';

export const Route = createFileRoute('/dashboard/customers')({
  beforeLoad: ({ context }) => requireModule('customers', context.user),
  validateSearch: adminSearchSchema,
  loaderDeps: ({ search: { q, page } }) => ({ q, page }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(customersQuery(deps)),
  head: () => ({ meta: [{ title: pageTitle(modules.customers.label()) }] }),
  staticData: { crumb: modules.customers.label },
  pendingComponent: ModuleSkeleton,
  component: CustomersPage,
});

function CustomersPage() {
  const search = Route.useLoaderDeps();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(customersQuery(search));
  const canEdit = Route.useRouteContext().user.role === 'admin';
  return (
    <AdminTable
      area="customers"
      create={canEdit ? <CustomerEditor /> : null}
      search={search}
      change={(next) => void navigate({ search: next })}
      hasNext={data.hasNext}
      empty={!data.items.length}
    >
      {data.items.map((row) => (
        <tr key={row.id}>
          <th scope="row" className="break-words py-4 pr-2 font-medium">
            {row.businessName}
            <p className="font-normal text-muted-foreground">{row.taxId}</p>
            <p className="font-normal">{row.contacts.join(', ')}</p>
          </th>
          <td className="break-words">{row.active ? m.admin_active() : m.admin_inactive()}</td>
          {canEdit && (
            <td>
              <div className="flex flex-wrap justify-end gap-1">
                <CustomerEditor row={row} />
              </div>
            </td>
          )}
        </tr>
      ))}
    </AdminTable>
  );
}
