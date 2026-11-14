import { createFileRoute } from '@tanstack/react-router';
import {
  ModulePlaceholder,
  ModuleSkeleton,
} from '@/features/dashboard/components/module-placeholder';
import { modules, requireModule } from '@/features/dashboard/navigation';
import { pageTitle } from '@/lib/page-title';

export const Route = createFileRoute('/dashboard/customers')({
  beforeLoad: ({ context }) => requireModule('customers', context.user),
  head: () => ({ meta: [{ title: pageTitle(modules.customers.label()) }] }),
  staticData: { crumb: modules.customers.label },
  pendingComponent: ModuleSkeleton,
  component: CustomersPage,
});

function CustomersPage() {
  return <ModulePlaceholder module="customers" />;
}
