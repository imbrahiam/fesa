import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { type CategorySlug, categorySlugs } from '@/features/catalog/catalog.schema';
import { RequestPreview } from '@/features/landing/components/request-preview';
import { m } from '@/paraglide/messages';

export const Route = createFileRoute('/_site/')({
  component: LandingPage,
});

const stats = [
  { value: m.landing_stat_years_value, label: m.landing_stat_years_label },
  { value: m.landing_stat_clients_value, label: m.landing_stat_clients_label },
  { value: m.landing_stat_items_value, label: m.landing_stat_items_label },
];

const steps = [
  { title: m.landing_how_step1_title, body: m.landing_how_step1_body },
  { title: m.landing_how_step2_title, body: m.landing_how_step2_body },
  { title: m.landing_how_step3_title, body: m.landing_how_step3_body },
];

const categories: Record<CategorySlug, { name: () => string; body: () => string }> = {
  hardware: { name: m.category_hardware, body: m.category_hardware_body },
  construction: { name: m.category_construction, body: m.category_construction_body },
  plumbing: { name: m.category_plumbing, body: m.category_plumbing_body },
  electrical: { name: m.category_electrical, body: m.category_electrical_body },
};

function LandingPage() {
  return (
    <>
      {/* Header and hero are one scene: together they fill the first screen exactly. */}
      <div className="flex min-h-svh flex-col">
        <SiteHeader />
        <section className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-6 py-10 lg:grid-cols-[1.15fr_1fr]">
          <div className="motion-safe:fade-in motion-safe:slide-in-from-bottom-3 flex flex-col items-start gap-6 motion-safe:animate-in motion-safe:duration-700">
            <Badge variant="outline">{m.landing_eyebrow()}</Badge>
            <h1 className="text-balance font-semibold text-4xl leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              {m.landing_title()}
            </h1>
            <p className="max-w-md text-pretty text-lg text-muted-foreground leading-relaxed">
              {m.landing_subtitle()}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild size="lg" className="group">
                <Link to="/catalog">
                  {m.landing_cta_catalog()}
                  <ArrowRightIcon className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="ghost">
                <Link to="/" hash="how-it-works">
                  {m.landing_cta_how()}
                </Link>
              </Button>
            </div>
            <dl className="mt-4 grid w-full max-w-md grid-cols-3 gap-6 border-t pt-6">
              {stats.map((stat) => (
                <div key={stat.label()} className="flex flex-col-reverse gap-1">
                  <dt className="text-muted-foreground text-xs">{stat.label()}</dt>
                  <dd className="font-semibold text-2xl tabular-nums tracking-tight">
                    {stat.value()}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="motion-safe:fade-in motion-safe:slide-in-from-bottom-3 hidden justify-end motion-safe:animate-in motion-safe:delay-150 motion-safe:duration-700 motion-safe:fill-mode-both lg:flex">
            <RequestPreview />
          </div>
        </section>
      </div>

      <section id="how-it-works" className="border-t bg-muted/40">
        <div className="mx-auto w-full max-w-6xl px-6 py-24">
          <div className="max-w-xl space-y-3">
            <h2 className="text-balance font-semibold text-3xl tracking-tight">
              {m.landing_how_title()}
            </h2>
            <p className="text-muted-foreground">{m.landing_how_subtitle()}</p>
          </div>
          <ol className="mt-14 grid gap-10 md:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title()} className="space-y-3 border-t pt-6">
                <span className="font-mono text-muted-foreground text-sm tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="font-medium text-xl tracking-tight">{step.title()}</h3>
                <p className="text-muted-foreground leading-relaxed">{step.body()}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t">
        <div className="mx-auto w-full max-w-6xl px-6 py-24">
          <div className="max-w-xl space-y-3">
            <h2 className="text-balance font-semibold text-3xl tracking-tight">
              {m.landing_categories_title()}
            </h2>
            <p className="text-muted-foreground">{m.landing_categories_subtitle()}</p>
          </div>
          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categorySlugs.map((slug) => (
              <li key={slug}>
                <Link
                  to="/catalog"
                  search={{ category: slug }}
                  className="group block h-full rounded-xl outline-offset-4"
                >
                  <Card className="h-full transition-colors group-hover:bg-accent/60 group-active:bg-accent">
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        {categories[slug].name()}
                        <ArrowUpRightIcon className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </CardTitle>
                      <CardDescription>{categories[slug].body()}</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-6 px-6 py-24 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl space-y-3">
            <h2 className="text-balance font-semibold text-3xl tracking-tight">
              {m.landing_closing_title()}
            </h2>
            <p className="text-muted-foreground">{m.landing_closing_body()}</p>
          </div>
          <Button asChild size="lg">
            <Link to="/catalog">{m.landing_cta_catalog()}</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
