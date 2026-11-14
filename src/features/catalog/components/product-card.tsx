import { ImageOffIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/format';
import { cn } from '@/lib/utils';
import { m } from '@/paraglide/messages';
import { availabilityLabel, categoryLabel } from '../catalog.labels';
import type { Availability, ProductSummary } from '../catalog.schema';

/** The state is said in words; the dot only reinforces it. */
const availabilityDot: Record<Availability, string> = {
  available: 'bg-current',
  limited: 'bg-current/40',
  on_request: 'border border-current',
};

export function ProductCard({ product }: { readonly product: ProductSummary }) {
  return (
    <article className="group flex h-full flex-col rounded-3xl bg-muted/60 p-2 transition-colors hover:bg-muted">
      <div className="relative overflow-hidden rounded-2xl bg-logo-plate">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt=""
            width={600}
            height={600}
            loading="lazy"
            className="aspect-square w-full object-contain p-3 sm:p-5 transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex aspect-square items-center justify-center">
            <ImageOffIcon aria-hidden className="size-6 text-muted-foreground" />
          </div>
        )}
        <Badge
          variant="secondary"
          className="absolute top-2 left-2 gap-1.5 rounded-full sm:top-3 sm:left-3"
        >
          <span
            aria-hidden
            className={cn('size-1.5 rounded-full', availabilityDot[product.availability])}
          />
          {availabilityLabel[product.availability]()}
        </Badge>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
        <p className="flex items-center justify-between gap-2 text-muted-foreground text-xs">
          <span>{categoryLabel[product.category]()}</span>
          <span className="hidden font-mono sm:inline">{product.sku}</span>
        </p>
        <h2 className="text-balance font-semibold text-base leading-snug tracking-tight sm:text-lg">
          {product.name}
        </h2>
        <p className="hidden text-muted-foreground text-sm sm:block">{product.description}</p>
        <div className="mt-auto pt-4">
          <p className="font-semibold text-xl tabular-nums tracking-tight sm:text-2xl">
            {formatCurrency(product.referencePrice)}
          </p>
          <p className="text-muted-foreground text-xs">{m.catalog_reference_price()}</p>
        </div>
      </div>
    </article>
  );
}
