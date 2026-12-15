import { AdminDialog, TextField } from '@/features/dashboard/components/admin-table';
import { m } from '@/paraglide/messages';
import { type listCustomers, saveCustomer, setCustomerActive } from '../customers.functions';
import { customerSchema } from '../customers.schema';

type Page = Awaited<ReturnType<typeof listCustomers>>;
export function CustomerEditor({ row }: { row?: Page['items'][number] }) {
  return (
    <>
      <AdminDialog
        label={row ? m.admin_edit() : m.admin_create()}
        title={row ? row.businessName : m.admin_create()}
        save={async (form) => {
          const parsed = customerSchema.safeParse({ ...Object.fromEntries(form), id: row?.id });
          if (!parsed.success) return { error: String(parsed.error.issues[0]?.path[0]) };
          return saveCustomer({ data: parsed.data });
        }}
      >
        {(error) => (
          <>
            <TextField name="taxId" label={m.admin_tax_id()} value={row?.taxId} error={error} />
            <TextField
              name="businessName"
              label={m.admin_business_name()}
              value={row?.businessName}
              error={error}
            />
            <TextField name="phone" label={m.admin_phone()} value={row?.phone} error={error} />
            <TextField name="city" label={m.admin_city()} value={row?.city} error={error} />
            <TextField
              name="address"
              label={m.admin_address()}
              value={row?.address}
              error={error}
            />
          </>
        )}
      </AdminDialog>
      {row && (
        <AdminDialog
          label={row.active ? m.admin_disable() : m.admin_enable()}
          title={m.admin_confirm({ name: row.businessName })}
          save={() => setCustomerActive({ data: { id: row.id, active: !row.active } })}
        />
      )}
    </>
  );
}
