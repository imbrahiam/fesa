import { createFileRoute, Link, Outlet, redirect } from '@tanstack/react-router';
import { z } from 'zod';
import { BrandMark } from '@/components/brand';
import { ThemeToggle } from '@/components/theme-toggle';
import { sessionQueryOptions } from '@/features/auth/auth.queries';
import { redirectPathSchema } from '@/features/auth/auth.schema';
import { cn } from '@/lib/utils';
import { m } from '@/paraglide/messages';

export const Route = createFileRoute('/_auth')({
  validateSearch: z.object({ redirect: redirectPathSchema }),
  beforeLoad: async ({ context, search }) => {
    const user = await context.queryClient.fetchQuery(sessionQueryOptions);
    if (!user) return;
    if (search.redirect) throw redirect({ href: search.redirect });
    throw redirect({ to: '/dashboard' });
  },
  component: AuthLayout,
});

/**
 * The panel ends in the footer colour exactly. The backdrop copy holds that colour over a taller
 * band, so the strip that opens below the page is one flat tone with no seam.
 */
function FacilityPhoto({ alt, backdrop = false }: { alt: string; backdrop?: boolean }) {
  return (
    <>
      <img
        src="/images/facility.webp"
        alt={alt}
        width={1520}
        height={1270}
        className="absolute inset-0 size-full object-cover object-[22%_center]"
      />
      <div
        aria-hidden
        className={cn(
          'absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-footer to-transparent',
          backdrop && 'from-50%',
        )}
      />
    </>
  );
}

function AuthLayout() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col px-6">
        <header className="flex h-16 shrink-0 items-center justify-between">
          <Link to="/" className="flex items-center gap-2 rounded-sm outline-offset-4">
            <BrandMark className="size-7" />
            <span className="font-semibold text-xl tracking-tight">FESA</span>
          </Link>
          <ThemeToggle />
        </header>
        <main className="flex flex-1 items-center justify-center py-10">
          <div className="motion-safe:fade-in motion-safe:slide-in-from-bottom-2 w-full max-w-sm motion-safe:animate-in motion-safe:duration-500">
            <Outlet />
          </div>
        </main>
      </div>
      <aside className="relative hidden overflow-hidden bg-footer text-footer-foreground lg:block">
        <FacilityPhoto alt={m.facility_photo_alt()} />
        <div className="absolute inset-x-0 bottom-0 space-y-2 p-10">
          <p className="max-w-md text-balance font-semibold text-3xl tracking-tight">
            {m.auth_photo_title()}
          </p>
          <p className="max-w-md text-footer-foreground/70">{m.auth_photo_body()}</p>
        </div>
      </aside>
      {/*
        The same photo, fixed behind the page. When the page is pulled past its top or its end, the
        strip that opens shows this layer, so the sky and the shade carry on instead of a flat
        canvas colour next to the photo.
      */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-y-0 right-0 -z-10 hidden w-1/2 bg-footer lg:block"
      >
        <FacilityPhoto alt="" backdrop />
      </div>
    </div>
  );
}
