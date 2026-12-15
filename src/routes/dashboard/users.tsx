import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { AdminTable } from '@/features/dashboard/components/admin-table';
import { ModuleSkeleton } from '@/features/dashboard/components/module-placeholder';
import { modules, requireModule, roleLabels as roles } from '@/features/dashboard/navigation';
import { UserEditor } from '@/features/users/components/user-editor';
import { usersQuery } from '@/features/users/users.queries';
import { adminSearchSchema } from '@/features/users/users.schema';
import { pageTitle } from '@/lib/page-title';
import { m } from '@/paraglide/messages';

export const Route = createFileRoute('/dashboard/users')({
  beforeLoad: ({ context }) => requireModule('users', context.user),
  validateSearch: adminSearchSchema,
  loaderDeps: ({ search: { q, page } }) => ({ q, page }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(usersQuery(deps)),
  head: () => ({ meta: [{ title: pageTitle(modules.users.label()) }] }),
  staticData: { crumb: modules.users.label },
  pendingComponent: ModuleSkeleton,
  component: UsersPage,
});

function UsersPage() {
  const search = Route.useLoaderDeps();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(usersQuery(search));
  const canEdit = Route.useRouteContext().user.role === 'admin';
  return (
    <AdminTable
      area="users"
      search={search}
      change={(next) => void navigate({ search: next })}
      hasNext={data.hasNext}
      empty={!data.items.length}
    >
      {data.items.map((row) => (
        <tr key={row.id}>
          <th scope="row" className="break-words py-4 pr-2 font-medium">
            {row.name}
            <p className="font-normal text-muted-foreground">{row.email}</p>
          </th>
          <td className="break-words">
            {roles[row.role]()}
            <p>
              {data.companies.find((c) => c.id === row.customerId)?.name ??
                (row.role === 'customer' ? m.admin_unlinked() : null)}
            </p>
          </td>
          {canEdit && (
            <td>
              <div className="flex flex-wrap justify-end gap-1">
                <UserEditor row={row} companies={data.companies} />
              </div>
            </td>
          )}
        </tr>
      ))}
    </AdminTable>
  );
}
