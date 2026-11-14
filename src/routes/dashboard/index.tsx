import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowUpRightIcon, InboxIcon } from 'lucide-react';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { ModuleSkeleton } from '@/features/dashboard/components/module-placeholder';
import { PageHeader } from '@/features/dashboard/components/page-header';
import { modulesFor } from '@/features/dashboard/navigation';
import { m } from '@/paraglide/messages';

export const Route = createFileRoute('/dashboard/')({
  pendingComponent: ModuleSkeleton,
  component: OverviewPage,
});

function OverviewPage() {
  const { user } = Route.useRouteContext();
  const shortcuts = modulesFor(user).filter((module) => module.to !== '/dashboard');
  const firstName = user.name.split(' ')[0] ?? user.name;

  return (
    <>
      <PageHeader
        title={m.overview_greeting({ name: firstName })}
        description={m.overview_subtitle()}
      />
      <section aria-labelledby="shortcuts-title" className="space-y-3">
        <h2 id="shortcuts-title" className="font-medium text-muted-foreground text-sm">
          {m.overview_shortcuts_title()}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shortcuts.map((module) => (
            <li key={module.to}>
              <Link to={module.to} className="group block h-full rounded-xl outline-offset-4">
                <Card className="h-full transition-colors group-hover:bg-accent/60 group-active:bg-accent">
                  <CardHeader>
                    <module.icon className="mb-3 size-5 text-muted-foreground" />
                    <CardTitle className="flex items-center justify-between">
                      {module.label()}
                      <ArrowUpRightIcon className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </CardTitle>
                    <CardDescription>{module.description()}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="activity-title" className="flex flex-1 flex-col gap-3">
        <h2 id="activity-title" className="font-medium text-muted-foreground text-sm">
          {m.overview_activity_title()}
        </h2>
        <Empty className="flex-1 border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <InboxIcon />
            </EmptyMedia>
            <EmptyTitle>{m.overview_activity_empty_title()}</EmptyTitle>
            <EmptyDescription>{m.overview_activity_empty_body()}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </section>
    </>
  );
}
