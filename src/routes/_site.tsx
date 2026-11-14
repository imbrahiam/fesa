import { createFileRoute, Outlet } from '@tanstack/react-router';
import { CanvasTone } from '@/components/canvas-tone';
import { RouteNotFound } from '@/components/route-states';
import { SiteFooter } from '@/components/site-footer';

export const Route = createFileRoute('/_site')({
  notFoundComponent: RouteNotFound,
  component: SiteLayout,
});

/** Each page renders its own header so the hero can share the first screen with it. */
function SiteLayout() {
  return (
    // The surface is painted here, not on the root: past mid-page the root takes the footer's colour.
    <div className="flex min-h-svh flex-col bg-background">
      <div className="flex-1">
        <Outlet />
      </div>
      <SiteFooter />
      <CanvasTone />
    </div>
  );
}
