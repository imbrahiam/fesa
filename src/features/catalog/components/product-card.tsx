import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/format';
import { m } from '@/paraglide/messages';
import { availabilityLabel, categoryLabel } from '../catalog.labels';
import type { ProductSummary } from '../catalog.schema';

export function ProductCard({ product }: { readonly product: ProductSummary }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardDescription className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs">{product.sku}</span>
          <span>{categoryLabel[product.category]()}</span>
        </CardDescription>
        <CardTitle className="text-balance leading-snug">{product.name}</CardTitle>
        <CardDescription>{product.description}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto flex items-end justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-xs">{m.catalog_reference_price()}</p>
          <p className="font-semibold text-lg tabular-nums tracking-tight">
            {formatCurrency(product.referencePrice)}
          </p>
        </div>
        {/* The state is said in words; colour only reinforces it. */}
        <Badge variant={product.availability === 'available' ? 'secondary' : 'outline'}>
          {availabilityLabel[product.availability]()}
        </Badge>
      </CardContent>
    </Card>
  );
}
