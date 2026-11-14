import { createFileRoute } from '@tanstack/react-router';
import {
  ModulePlaceholder,
  ModuleSkeleton,
} from '@/features/dashboard/components/module-placeholder';
import { modules, requireModule } from '@/features/dashboard/navigation';
import { pageTitle } from '@/lib/page-title';

export const Route = createFileRoute('/dashboard/requests')({
  beforeLoad: ({ context }) => requireModule('requests', context.user),
  head: () => ({ meta: [{ title: pageTitle(modules.requests.label()) }] }),
  staticData: { crumb: modules.requests.label },
  pendingComponent: ModuleSkeleton,
  component: RequestsPage,
});

function RequestsPage() {
  return <ModulePlaceholder module="requests" />;
}
