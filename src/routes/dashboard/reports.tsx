import { createFileRoute } from '@tanstack/react-router';
import {
  ModulePlaceholder,
  ModuleSkeleton,
} from '@/features/dashboard/components/module-placeholder';
import { modules, requireModule } from '@/features/dashboard/navigation';
import { pageTitle } from '@/lib/page-title';

export const Route = createFileRoute('/dashboard/reports')({
  beforeLoad: ({ context }) => requireModule('reports', context.user),
  head: () => ({ meta: [{ title: pageTitle(modules.reports.label()) }] }),
  staticData: { crumb: modules.reports.label },
  pendingComponent: ModuleSkeleton,
  component: ReportsPage,
});

function ReportsPage() {
  return <ModulePlaceholder module="reports" />;
}
