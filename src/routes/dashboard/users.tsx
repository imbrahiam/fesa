import { createFileRoute } from '@tanstack/react-router';
import {
  ModulePlaceholder,
  ModuleSkeleton,
} from '@/features/dashboard/components/module-placeholder';
import { modules, requireModule } from '@/features/dashboard/navigation';
import { pageTitle } from '@/lib/page-title';

export const Route = createFileRoute('/dashboard/users')({
  beforeLoad: ({ context }) => requireModule('users', context.user),
  head: () => ({ meta: [{ title: pageTitle(modules.users.label()) }] }),
  staticData: { crumb: modules.users.label },
  pendingComponent: ModuleSkeleton,
  component: UsersPage,
});

function UsersPage() {
  return <ModulePlaceholder module="users" />;
}
