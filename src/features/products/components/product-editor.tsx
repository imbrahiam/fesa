import { AdminDialog, Choice, TextField } from '@/features/dashboard/components/admin-table';
import { m } from '@/paraglide/messages';
import { type listAdminProducts, saveProduct, setProductActive } from '../products.functions';
import { productSchema } from '../products.schema';

type Page = Awaited<ReturnType<typeof listAdminProducts>>;
export function ProductEditor({
  row,
  options,
}: {
  row?: Page['items'][number];
  options: Page['options'];
}) {
  return (
    <>
      <AdminDialog
        label={row ? m.admin_edit() : m.admin_create()}
        title={row ? row.name : m.admin_create()}
        save={async (form) => {
          const parsed = productSchema.safeParse({
            ...Object.fromEntries(form),
            id: row?.id,
            categoryId: Number(form.get('categoryId')),
            referencePrice: Number(form.get('referencePrice')),
          });
          if (!parsed.success) return { error: String(parsed.error.issues[0]?.path[0]) };
          return saveProduct({ data: parsed.data });
        }}
      >
        {(error) => (
          <>
            <TextField name="sku" label={m.admin_sku()} value={row?.sku} error={error} />
            <TextField name="name" label={m.admin_name()} value={row?.name} error={error} />
            <TextField
              name="description"
              label={m.admin_description()}
              value={row?.description}
              error={error}
            />
            <TextField
              name="referencePrice"
              label={m.admin_reference_price()}
              value={row?.referencePrice}
              error={error}
              price
            />
            <Choice
              name="categoryId"
              label={m.mobile_category_label()}
              initial={row?.categoryId}
              options={options}
              error={error}
            />
            <Choice
              name="availability"
              label={m.admin_availability()}
              options={[
                { id: 'available', name: m.availability_available() },
                { id: 'limited', name: m.availability_limited() },
                { id: 'on_request', name: m.availability_on_request() },
              ]}
              initial={row?.availability ?? 'available'}
              error={error}
            />
          </>
        )}
      </AdminDialog>
      {row && (
        <AdminDialog
          label={row.active ? m.admin_disable() : m.admin_enable()}
          title={m.admin_confirm({ name: row.name })}
          save={() => setProductActive({ data: { id: row.id, active: !row.active } })}
        />
      )}
    </>
  );
}
