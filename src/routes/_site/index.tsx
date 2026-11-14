import { createFileRoute, Link } from '@tanstack/react-router';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BoxesIcon,
  HandshakeIcon,
  RouteIcon,
  SearchIcon,
  SendIcon,
  TruckIcon,
} from 'lucide-react';
import { CountUp } from '@/components/count-up';
import { SiteHeader } from '@/components/site-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { type CategorySlug, categorySlugs } from '@/features/catalog/catalog.schema';
import { BrandMarquee } from '@/features/landing/components/brand-marquee';
import { CoverageMap } from '@/features/landing/components/coverage-map';
import { RequestPreview } from '@/features/landing/components/request-preview';
import { company } from '@/lib/company';
import { m } from '@/paraglide/messages';

export const Route = createFileRoute('/_site/')({
  component: LandingPage,
});

/** Figures FESA publishes about itself. */
const stats = [
  { value: 35, label: m.landing_stat_years_label },
  { value: 2500, label: m.landing_stat_clients_label },
  { value: 4000, label: m.landing_stat_items_label },
];

const steps = [
  { icon: SearchIcon, title: m.landing_how_step1_title, body: m.landing_how_step1_body },
  { icon: SendIcon, title: m.landing_how_step2_title, body: m.landing_how_step2_body },
  { icon: RouteIcon, title: m.landing_how_step3_title, body: m.landing_how_step3_body },
];

const categories: Record<
  CategorySlug,
  { name: () => string; body: () => string; alt: () => string }
> = {
  hardware: {
    name: m.category_hardware,
    body: m.category_hardware_body,
    alt: m.category_hardware_alt,
  },
  construction: {
    name: m.category_construction,
    body: m.category_construction_body,
    alt: m.category_construction_alt,
  },
  plumbing: {
    name: m.category_plumbing,
    body: m.category_plumbing_body,
    alt: m.category_plumbing_alt,
  },
  electrical: {
    name: m.category_electrical,
    body: m.category_electrical_body,
    alt: m.category_electrical_alt,
  },
};

const aboutPoints = [
  { icon: HandshakeIcon, text: m.landing_about_point_sales },
  { icon: TruckIcon, text: m.landing_about_point_transport },
  { icon: BoxesIcon, text: m.landing_about_point_brands },
];

const sectionTitle = 'text-balance font-semibold text-4xl tracking-tight sm:text-5xl';

function LandingPage() {
  return (
    <>
      {/*
        Header and hero are one scene: together they fill the first screen exactly. The glow fades
        out before the top edge, so the page starts in the colour the overscroll canvas stretches.
      */}
      <div className="relative flex min-h-svh flex-col">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[44rem] bg-[radial-gradient(ellipse_55%_46%_at_50%_50%,var(--muted),transparent)]"
        />
        <div className="relative">
          <SiteHeader />
        </div>
        <section className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-6 pt-8 pb-6 lg:pt-12">
          <div className="motion-safe:fade-in motion-safe:slide-in-from-bottom-3 flex flex-col items-center gap-6 text-center motion-safe:animate-in motion-safe:duration-700">
            <Badge variant="secondary" className="rounded-full px-3 py-1">
              {m.landing_eyebrow()}
            </Badge>
            <h1 className="max-w-4xl text-balance font-semibold text-5xl leading-[1.02] tracking-tighter sm:text-6xl lg:text-7xl">
              {m.landing_title()}
            </h1>
            <p className="max-w-xl text-pretty text-lg text-muted-foreground leading-relaxed">
              {m.landing_subtitle()}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button asChild size="lg" className="group rounded-full px-6">
                <Link to="/catalog">
                  {m.landing_cta_catalog()}
                  <ArrowRightIcon className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary" className="rounded-full px-6">
                <Link to="/" hash="how-it-works">
                  {m.landing_cta_how()}
                </Link>
              </Button>
            </div>
          </div>

          <div className="motion-safe:fade-in motion-safe:slide-in-from-bottom-4 grid flex-1 gap-4 motion-safe:animate-in motion-safe:delay-150 motion-safe:duration-700 motion-safe:fill-mode-both lg:min-h-72 lg:grid-cols-[1.5fr_1fr_1fr]">
            <figure className="relative min-h-60 overflow-hidden rounded-3xl bg-muted">
              <img
                src="/images/facility.webp"
                alt={m.facility_photo_alt()}
                width={1520}
                height={1270}
                fetchPriority="high"
                className="absolute inset-0 size-full object-cover object-[20%_65%]"
              />
              <figcaption className="absolute bottom-4 left-4 rounded-full bg-background/90 px-3 py-1.5 font-medium text-xs backdrop-blur">
                {m.landing_hero_photo_chip()}
              </figcaption>
            </figure>
            <RequestPreview className="hidden max-w-none justify-center rounded-3xl border-0 bg-muted/60 shadow-none lg:flex" />
            <dl className="grid grid-cols-3 content-between gap-6 rounded-3xl bg-primary p-6 text-primary-foreground lg:grid-cols-1 lg:p-8">
              {stats.map((stat) => (
                <div key={stat.label()} className="flex flex-col-reverse gap-1">
                  <dt className="text-primary-foreground/70 text-sm">{stat.label()}</dt>
                  <dd className="font-semibold text-3xl tracking-tighter lg:text-5xl">
                    <CountUp value={stat.value} prefix="+" />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </div>

      <section aria-label={m.landing_brands_title()} className="py-14">
        <BrandMarquee />
      </section>

      <section id="how-it-works" className="mx-auto w-full max-w-6xl px-6 py-20">
        <div className="mx-auto max-w-2xl space-y-4 text-center">
          <h2 className={sectionTitle}>{m.landing_how_title()}</h2>
          <p className="text-lg text-muted-foreground">{m.landing_how_subtitle()}</p>
        </div>
        <ol className="mt-12 grid gap-4 lg:grid-cols-3">
          {steps.map(({ icon: Icon, title, body }, index) => (
            <li
              key={title()}
              className="flex min-h-80 flex-col justify-between gap-10 rounded-3xl bg-muted/60 p-8 transition-colors hover:bg-muted"
            >
              <div className="flex items-start justify-between">
                <span className="font-semibold text-8xl leading-none tracking-tighter">
                  {index + 1}
                </span>
                <span className="flex size-11 items-center justify-center rounded-full bg-background">
                  <Icon className="size-5" />
                </span>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-3xl tracking-tight">{title()}</h3>
                <p className="text-lg text-muted-foreground leading-relaxed">{body()}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-[1fr_1.35fr]">
        <div className="space-y-8">
          <div className="space-y-4">
            <h2 className={sectionTitle}>{m.landing_about_title()}</h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              {m.landing_about_body()}
            </p>
          </div>
          <ul className="space-y-4">
            {aboutPoints.map(({ icon: Icon, text }) => (
              <li key={text()} className="flex items-center gap-4 font-medium">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted">
                  <Icon className="size-5" />
                </span>
                {text()}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl bg-muted/60 p-4 sm:p-8">
          <CoverageMap />
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 py-20">
        <div className="mx-auto max-w-2xl space-y-4 text-center">
          <h2 className={sectionTitle}>{m.landing_categories_title()}</h2>
          <p className="text-lg text-muted-foreground">{m.landing_categories_subtitle()}</p>
        </div>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categorySlugs.map((slug) => (
            <li key={slug}>
              <Link
                to="/catalog"
                search={{ category: slug }}
                className="group flex h-full flex-col rounded-3xl bg-muted/60 p-2 outline-offset-4 transition-colors hover:bg-muted"
              >
                <span className="block overflow-hidden rounded-2xl bg-logo-plate">
                  <img
                    src={`/images/category-${slug}.webp`}
                    alt={categories[slug].alt()}
                    width={600}
                    height={600}
                    loading="lazy"
                    className="aspect-square w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                  />
                </span>
                <span className="flex flex-col gap-1 p-4">
                  <span className="flex items-center justify-between font-semibold text-lg tracking-tight">
                    {categories[slug].name()}
                    <ArrowUpRightIcon className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                  <span className="text-muted-foreground text-sm">{categories[slug].body()}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 pt-10 pb-24">
        <div className="flex flex-col items-center gap-6 rounded-3xl bg-primary px-6 py-20 text-center text-primary-foreground">
          <h2 className={sectionTitle}>{m.landing_closing_title()}</h2>
          <p className="max-w-xl text-lg text-primary-foreground/70">{m.landing_closing_body()}</p>
          <Button asChild size="lg" variant="secondary" className="group rounded-full px-6">
            <Link to="/catalog">
              {m.landing_cta_catalog()}
              <ArrowRightIcon className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Full width and flush with the footer. */}
      <section
        aria-label={m.landing_location_title()}
        className="relative h-[32rem] overflow-hidden"
      >
        <iframe
          title={m.landing_location_map_title()}
          src={company.mapEmbed}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          className="block size-full border-0"
        />
      </section>
    </>
  );
}
