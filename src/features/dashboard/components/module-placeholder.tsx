import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import { m } from '@/paraglide/messages';
import { type ModuleKey, modules } from '../navigation';
import { PageHeader } from './page-header';

/**
 * What a module shows until its owner builds it. Replace the whole component of the route; the
 * route, its guard, its breadcrumb and its menu entry stay as they are.
 */
export function ModulePlaceholder({ module }: { module: ModuleKey }) {
  const { label, description, icon: Icon } = modules[module];
  return (
    <>
      <PageHeader title={label()} description={description()} />
      <Empty className="flex-1 border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Icon />
          </EmptyMedia>
          <EmptyTitle>{m.dashboard_module_pending_title()}</EmptyTitle>
          <EmptyDescription>{m.dashboard_module_pending_body()}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </>
  );
}

const skeletonRows = ['a', 'b', 'c', 'd', 'e', 'f'];

/** The `pendingComponent` of a module: the outline of a titled list while its loader runs. */
export function ModuleSkeleton() {
  return (
    <div aria-hidden className="flex flex-1 flex-col gap-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-5 w-80 max-w-full" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-9 w-64 max-w-full" />
        <Skeleton className="h-9 w-24" />
      </div>
      <div className="divide-y rounded-xl border">
        {skeletonRows.map((row) => (
          <div key={row} className="flex items-center gap-4 p-4">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-5 flex-1" />
            <Skeleton className="h-5 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
