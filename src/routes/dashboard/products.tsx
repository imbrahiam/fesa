import { createFileRoute } from '@tanstack/react-router';
import {
  ModulePlaceholder,
  ModuleSkeleton,
} from '@/features/dashboard/components/module-placeholder';
import { modules, requireModule } from '@/features/dashboard/navigation';
import { pageTitle } from '@/lib/page-title';

export const Route = createFileRoute('/dashboard/products')({
  beforeLoad: ({ context }) => requireModule('products', context.user),
  head: () => ({ meta: [{ title: pageTitle(modules.products.label()) }] }),
  staticData: { crumb: modules.products.label },
  pendingComponent: ModuleSkeleton,
  component: ProductsPage,
});

function ProductsPage() {
  return <ModulePlaceholder module="products" />;
}
