import { CheckIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { m } from '@/paraglide/messages';

const steps = [
  {
    state: 'done',
    title: m.landing_preview_step_received,
    meta: m.landing_preview_step_received_meta,
  },
  {
    state: 'current',
    title: m.landing_preview_step_review,
    meta: m.landing_preview_step_review_meta,
  },
  { state: 'pending', title: m.landing_preview_step_quoted },
  { state: 'pending', title: m.landing_preview_step_confirmed },
] as const satisfies ReadonlyArray<{
  state: 'done' | 'current' | 'pending';
  title: () => string;
  meta?: () => string;
}>;

/** A static picture of the product's core promise: a request with a reference and a visible state. */
export function RequestPreview({ className }: { className?: string }) {
  return (
    <Card
      role="img"
      aria-label={m.landing_preview_label()}
      className={cn('w-full max-w-sm shadow-black/5 shadow-xl dark:shadow-none', className)}
    >
      <CardHeader>
        <CardDescription>{m.landing_preview_kind()}</CardDescription>
        <CardTitle className="font-mono text-lg tracking-tight">
          {m.landing_preview_reference()}
        </CardTitle>
        <div className="flex items-center justify-between pt-1 text-sm">
          <span className="text-muted-foreground">
            {m.landing_preview_client()} · {m.landing_preview_items()}
          </span>
          <Badge variant="secondary">{m.landing_preview_status()}</Badge>
        </div>
      </CardHeader>
      <Separator />
      <CardContent>
        <ol className="space-y-0">
          {steps.map((step, index) => (
            <li key={step.title()} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    'flex size-5 shrink-0 items-center justify-center rounded-full border',
                    step.state === 'done' && 'border-foreground bg-foreground text-background',
                    step.state === 'current' && 'border-foreground',
                  )}
                >
                  {step.state === 'done' && <CheckIcon className="size-3" />}
                  {step.state === 'current' && (
                    <span className="size-2 rounded-full bg-foreground motion-safe:animate-pulse" />
                  )}
                </span>
                {index < steps.length - 1 && (
                  <span
                    className={cn(
                      'my-1 h-6 w-px',
                      step.state === 'done' ? 'bg-foreground' : 'bg-border',
                    )}
                  />
                )}
              </div>
              <div className="flex flex-1 items-baseline justify-between gap-3 pb-3 text-sm">
                <span
                  className={cn(step.state === 'pending' ? 'text-muted-foreground' : 'font-medium')}
                >
                  {step.title()}
                </span>
                {'meta' in step && (
                  <span className="text-muted-foreground text-xs">{step.meta()}</span>
                )}
              </div>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}
