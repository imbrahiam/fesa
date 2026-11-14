import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { DashboardNotFound } from '@/components/route-states';
import { Separator } from '@/components/ui/separator';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { sessionQueryOptions } from '@/features/auth/auth.queries';
import { AppBreadcrumbs } from '@/features/dashboard/components/app-breadcrumbs';
import { AppSidebar } from '@/features/dashboard/components/app-sidebar';
import { SettingsDialog } from '@/features/settings/components/settings-dialog';
import { settingsSearchSchema } from '@/features/settings/settings.sections';
import { pageTitle } from '@/lib/page-title';
import { m } from '@/paraglide/messages';

export const Route = createFileRoute('/dashboard')({
  validateSearch: settingsSearchSchema,
  // Everything under /dashboard needs a session. Each module then checks its own roles.
  beforeLoad: async ({ context, location }) => {
    const user = await context.queryClient.fetchQuery(sessionQueryOptions);
    if (!user) throw redirect({ to: '/login', search: { redirect: location.href } });
    return { user };
  },
  head: () => ({
    meta: [{ title: pageTitle(m.dashboard_title()) }, { name: 'robots', content: 'noindex' }],
  }),
  staticData: { crumb: m.dashboard_title },
  notFoundComponent: DashboardNotFound,
  component: DashboardLayout,
});

function DashboardLayout() {
  const { user } = Route.useRouteContext();
  const { settings } = Route.useSearch();
  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 px-4 md:px-6">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
          <AppBreadcrumbs />
        </header>
        <main className="flex flex-1 flex-col gap-6 px-4 pb-8 md:px-6">
          <Outlet />
        </main>
      </SidebarInset>
      <SettingsDialog user={user} section={settings} />
    </SidebarProvider>
  );
}
