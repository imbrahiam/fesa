import { type ErrorComponentProps, Link, useRouter } from '@tanstack/react-router';
import { ArrowLeftIcon, CompassIcon, TriangleAlertIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { CanvasTone } from '@/components/canvas-tone';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Spinner } from '@/components/ui/spinner';
import { m } from '@/paraglide/messages';

function StatusScreen({
  icon,
  code,
  title,
  description,
  children,
  className = 'min-h-[60svh]',
}: {
  icon: ReactNode;
  code: string;
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Empty className={className}>
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <p className="font-mono text-muted-foreground text-xs uppercase tracking-widest">{code}</p>
        <EmptyTitle className="text-2xl tracking-tight">{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>{children}</EmptyContent>
    </Empty>
  );
}

/** A loader or a component failed. Retrying runs the loaders again. */
export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <StatusScreen
      icon={<TriangleAlertIcon />}
      code={m.error_code()}
      title={m.error_title()}
      description={m.error_description()}
    >
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          onClick={() => {
            reset();
            void router.invalidate();
          }}
        >
          {m.error_retry()}
        </Button>
        <Button asChild variant="outline">
          <Link to="/">{m.error_home()}</Link>
        </Button>
      </div>
      {import.meta.env.DEV && (
        <details className="w-full text-left text-muted-foreground text-xs">
          <summary className="cursor-pointer">{m.error_details()}</summary>
          <pre className="mt-2 overflow-x-auto rounded-lg border bg-muted/40 p-3 font-mono">
            {error instanceof Error ? error.message : String(error)}
          </pre>
        </details>
      )}
    </StatusScreen>
  );
}

const categoryLinks = [
  { slug: 'hardware', label: m.category_hardware },
  { slug: 'construction', label: m.category_construction },
  { slug: 'plumbing', label: m.category_plumbing },
  { slug: 'electrical', label: m.category_electrical },
] as const;

/**
 * The 404 of the public site: says what happened and offers the ways forward. It slides under the
 * header so the glow starts at the top of the page.
 */
function NotFoundScene() {
  return (
    <section className="relative flex flex-1 flex-col items-center justify-center -mt-16 overflow-hidden px-6 pt-36 pb-20 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[40rem] bg-[radial-gradient(ellipse_55%_46%_at_50%_50%,var(--muted),transparent)]"
      />
      <p
        aria-hidden
        className="motion-safe:fade-in motion-safe:zoom-in-95 relative bg-linear-to-b from-foreground to-foreground/15 bg-clip-text font-semibold text-[9rem] text-transparent leading-none tracking-tighter motion-safe:animate-in motion-safe:duration-700 sm:text-[14rem]"
      >
        404
      </p>
      <div className="relative mt-2 flex max-w-xl flex-col items-center gap-4">
        <p className="sr-only">{m.not_found_code()}</p>
        <h1 className="text-balance font-semibold text-3xl tracking-tight sm:text-4xl">
          {m.not_found_title()}
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed">{m.not_found_description()}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Button asChild size="lg" className="group rounded-full px-6">
            <Link to="/">
              <ArrowLeftIcon className="transition-transform group-hover:-translate-x-0.5" />
              {m.not_found_back()}
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary" className="rounded-full px-6">
            <Link to="/catalog">{m.not_found_catalog()}</Link>
          </Button>
        </div>
      </div>
      <nav
        aria-label={m.not_found_categories()}
        className="relative mt-14 flex flex-col items-center gap-3"
      >
        <p className="text-muted-foreground text-sm">{m.not_found_categories()}</p>
        <ul className="flex flex-wrap justify-center gap-2">
          {categoryLinks.map(({ slug, label }) => (
            <li key={slug}>
              <Link
                to="/catalog"
                search={{ category: slug }}
                className="block rounded-full bg-muted/60 px-4 py-2 font-medium text-sm outline-offset-4 transition-colors hover:bg-muted"
              >
                {label()}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}

/**
 * Inside the public site's layout, which adds the footer. The pages there render their own header,
 * so this brings it too. Also the router default, so a 404 never appears without a header.
 */
export function RouteNotFound() {
  return (
    <div className="flex min-h-svh flex-col">
      <div className="relative z-10">
        <SiteHeader />
      </div>
      <NotFoundScene />
    </div>
  );
}

/** No route matched at all, so no layout rendered: header, scene and footer come from here. */
export function SiteNotFound() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <div className="relative z-10">
        <SiteHeader />
      </div>
      <NotFoundScene />
      <SiteFooter />
      <CanvasTone />
    </div>
  );
}

/**
 * For pages of the public site. Each of them renders its own header, so when one fails or finds
 * nothing its replacement has to bring the header too.
 */
export function SitePageError(props: ErrorComponentProps) {
  return (
    <>
      <SiteHeader />
      <RouteError {...props} />
    </>
  );
}

/** An unknown address under /dashboard: stays inside the panel, with its menu. */
export function DashboardNotFound() {
  return (
    <StatusScreen
      icon={<CompassIcon />}
      code={m.not_found_code()}
      title={m.not_found_title()}
      description={m.dashboard_not_found_description()}
      className="flex-1 border border-dashed"
    >
      <Button asChild>
        <Link to="/dashboard">{m.dashboard_not_found_back()}</Link>
      </Button>
    </StatusScreen>
  );
}

/** Shown only when a loader takes long enough to notice; routes with a shape use a skeleton. */
export function RoutePending() {
  return (
    <div
      role="status"
      aria-label={m.pending_label()}
      className="flex min-h-[60svh] items-center justify-center"
    >
      <Spinner className="size-5 text-muted-foreground" />
    </div>
  );
}
