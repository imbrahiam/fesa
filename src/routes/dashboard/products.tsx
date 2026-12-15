import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { AdminTable } from '@/features/dashboard/components/admin-table';
import { ModuleSkeleton } from '@/features/dashboard/components/module-placeholder';
import { modules, requireModule } from '@/features/dashboard/navigation';
import { ProductEditor } from '@/features/products/components/product-editor';
import { productsQuery } from '@/features/products/products.queries';
import { adminSearchSchema } from '@/features/users/users.schema';
import { pageTitle } from '@/lib/page-title';
import { m } from '@/paraglide/messages';

export const Route = createFileRoute('/dashboard/products')({
  beforeLoad: ({ context }) => requireModule('products', context.user),
  validateSearch: adminSearchSchema,
  loaderDeps: ({ search: { q, page } }) => ({ q, page }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(productsQuery(deps)),
  head: () => ({ meta: [{ title: pageTitle(modules.products.label()) }] }),
  staticData: { crumb: modules.products.label },
  pendingComponent: ModuleSkeleton,
  component: ProductsPage,
});

function ProductsPage() {
  const search = Route.useLoaderDeps();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(productsQuery(search));
  const canEdit = Route.useRouteContext().user.role === 'admin';
  return (
    <AdminTable
      area="products"
      create={canEdit ? <ProductEditor options={data.options} /> : null}
      search={search}
      change={(next) => void navigate({ search: next })}
      hasNext={data.hasNext}
      empty={!data.items.length}
    >
      {data.items.map((row) => (
        <tr key={row.id}>
          <th scope="row" className="break-words py-4 pr-2 font-medium">
            {row.name}
            <p className="font-normal text-muted-foreground">{row.sku}</p>
          </th>
          <td className="break-words">{row.active ? m.admin_active() : m.admin_inactive()}</td>
          {canEdit && (
            <td>
              <div className="flex flex-wrap justify-end gap-1">
                <ProductEditor row={row} options={data.options} />
              </div>
            </td>
          )}
        </tr>
      ))}
    </AdminTable>
  );
}
