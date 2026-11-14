import { SiInstagram } from '@icons-pack/react-simple-icons';
import { Link } from '@tanstack/react-router';
import { GlobeIcon, MailIcon, MapPinIcon, PhoneIcon } from 'lucide-react';
import { BrandMark } from '@/components/brand';
import { company } from '@/lib/company';
import { m } from '@/paraglide/messages';

const linkClass =
  'rounded-sm text-footer-foreground/70 outline-offset-4 transition-colors hover:text-footer-foreground';
const headingClass = 'font-medium text-footer-foreground/50 text-sm';

export function SiteFooter() {
  return (
    <footer className="overflow-hidden bg-footer text-footer-foreground">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 pt-16 pb-10 md:grid-cols-[1.4fr_1fr_1.2fr]">
        <div className="max-w-sm space-y-5">
          <p className="flex items-center gap-2 font-semibold text-xl tracking-tight">
            <BrandMark className="size-7" />
            FESA
          </p>
          <p className="text-footer-foreground/70 leading-relaxed">{m.footer_description()}</p>
          <a
            href={company.instagram}
            target="_blank"
            rel="noreferrer"
            aria-label={m.footer_instagram()}
            className="inline-flex size-10 items-center justify-center rounded-full bg-footer-foreground/10 outline-offset-4 transition-colors hover:bg-footer-foreground/20"
          >
            <SiInstagram className="size-4" />
          </a>
        </div>

        <nav aria-label={m.footer_nav_label()} className="space-y-4">
          <h2 className={headingClass}>{m.footer_portal()}</h2>
          <ul className="space-y-3">
            <li>
              <Link to="/catalog" className={linkClass}>
                {m.nav_catalog()}
              </Link>
            </li>
            <li>
              <Link to="/" hash="how-it-works" className={linkClass}>
                {m.nav_how_it_works()}
              </Link>
            </li>
            <li>
              <Link to="/login" className={linkClass}>
                {m.nav_sign_in()}
              </Link>
            </li>
            <li>
              <Link to="/register" className={linkClass}>
                {m.auth_submit_register()}
              </Link>
            </li>
          </ul>
        </nav>

        <div className="space-y-4">
          <h2 className={headingClass}>{m.footer_contact()}</h2>
          <ul className="space-y-3">
            <li className="flex items-start gap-3 text-footer-foreground/70">
              <MapPinIcon className="mt-1 size-4 shrink-0" />
              {company.address}
            </li>
            <li>
              <a href={company.phoneHref} className={`${linkClass} flex items-center gap-3`}>
                <PhoneIcon className="size-4 shrink-0" />
                {company.phone}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${company.email}`}
                className={`${linkClass} flex items-center gap-3`}
              >
                <MailIcon className="size-4 shrink-0" />
                {company.email}
              </a>
            </li>
            <li>
              <a
                href={company.website}
                target="_blank"
                rel="noreferrer"
                className={`${linkClass} flex items-center gap-3`}
              >
                <GlobeIcon className="size-4 shrink-0" />
                {m.footer_official_site()}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <p className="mx-auto w-full max-w-6xl px-6 text-footer-foreground/50 text-xs leading-relaxed">
        {m.footer_disclaimer()}
      </p>
      {/* The page ends through the middle of the letters, on purpose. */}
      <p
        aria-hidden
        className="-mb-[0.3em] select-none text-center font-semibold text-[22vw] text-footer-foreground/5 leading-none tracking-tighter"
      >
        FESA
      </p>
    </footer>
  );
}
