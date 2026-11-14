import { Link } from '@tanstack/react-router';
import { BrandMark } from '@/components/brand';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { m } from '@/paraglide/messages';

/** Scrolls away with the page: never sticky or fixed. */
export function SiteHeader() {
  return (
    <header className="mx-auto flex h-16 w-full max-w-6xl shrink-0 items-center justify-between px-6">
      <Link to="/" className="flex items-center gap-2 rounded-sm outline-offset-4">
        <BrandMark className="size-7" />
        <span className="font-semibold text-xl tracking-tight">FESA</span>
        <span className="hidden text-muted-foreground text-sm sm:inline">{m.site_tagline()}</span>
      </Link>
      <nav aria-label={m.nav_label()} className="flex items-center gap-1">
        <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
          <Link to="/" hash="how-it-works">
            {m.nav_how_it_works()}
          </Link>
        </Button>
        <Button asChild variant="ghost" size="sm">
          <Link to="/catalog">{m.nav_catalog()}</Link>
        </Button>
        <ThemeToggle />
        <Button asChild size="sm" className="ml-1 rounded-full px-4">
          <Link to="/login">{m.nav_sign_in()}</Link>
        </Button>
      </nav>
    </header>
  );
}
