import { Link } from '@tanstack/react-router';
import { m } from '@/paraglide/messages';

export function SiteFooter() {
  return (
    <footer className="bg-footer text-footer-foreground">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-14 sm:flex-row sm:justify-between">
        <div className="max-w-sm space-y-3">
          <p className="font-semibold text-xl tracking-tight">FESA</p>
          <p className="text-footer-foreground/70 text-sm leading-relaxed">
            {m.footer_description()}
          </p>
        </div>
        <nav aria-label={m.footer_nav_label()} className="flex flex-col gap-3 text-sm">
          <Link to="/catalog" className="text-footer-foreground/70 hover:text-footer-foreground">
            {m.nav_catalog()}
          </Link>
          <Link
            to="/"
            hash="how-it-works"
            className="text-footer-foreground/70 hover:text-footer-foreground"
          >
            {m.nav_how_it_works()}
          </Link>
        </nav>
      </div>
      <div className="border-footer-foreground/10 border-t">
        <p className="mx-auto w-full max-w-6xl px-6 py-6 text-footer-foreground/50 text-xs">
          {m.footer_disclaimer()}
        </p>
      </div>
    </footer>
  );
}
