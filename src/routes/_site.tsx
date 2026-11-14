import { createFileRoute, Outlet } from '@tanstack/react-router';
import { CanvasTone } from '@/components/canvas-tone';
import { SiteFooter } from '@/components/site-footer';

export const Route = createFileRoute('/_site')({
  component: SiteLayout,
});

/** Each page renders its own header so the hero can share the first screen with it. */
function SiteLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <div className="flex-1">
        <Outlet />
      </div>
      <SiteFooter />
      <CanvasTone />
    </div>
  );
}
