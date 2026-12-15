import { useState } from 'react';
import { AdminDialog, Choice } from '@/features/dashboard/components/admin-table';
import { roleLabels as roles } from '@/features/dashboard/navigation';
import { m } from '@/paraglide/messages';
import { linkUserToCustomer, type listUsers, setUserRole } from '../users.functions';
import { roleSchema } from '../users.schema';

type Page = Awaited<ReturnType<typeof listUsers>>;

export function UserEditor({
  row,
  companies,
}: {
  row: Page['items'][number];
  companies: Page['companies'];
}) {
  const [role, setRole] = useState<string>(row.role);
  return (
    <AdminDialog
      label={m.admin_edit()}
      title={row.name}
      save={async (form) => {
        const parsed = roleSchema.safeParse({
          userId: row.id,
          role: form.get('role'),
          customerId: Number(form.get('customerId')),
        });
        if (!parsed.success) return { error: 'customerId' };
        if (row.role === 'customer' && parsed.data.role === 'customer')
          return linkUserToCustomer({ data: parsed.data });
        return setUserRole({ data: parsed.data });
      }}
    >
      {(error) => (
        <>
          <Choice
            name="role"
            label={m.settings_role()}
            initial={role}
            options={Object.entries(roles).map(([id, label]) => ({ id, name: label() }))}
            error={error}
            onChange={setRole}
          />
          {role === 'customer' && (
            <Choice
              name="customerId"
              label={m.sales_company()}
              options={companies}
              initial={row.customerId}
              error={error}
            />
          )}
        </>
      )}
    </AdminDialog>
  );
}
