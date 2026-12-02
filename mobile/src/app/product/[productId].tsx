import { useLocalSearchParams } from 'expo-router';
import { z } from 'zod';
import { ProductDetailScreen } from '@/features/catalog/presentation/product-detail-screen';

const paramsSchema = z.object({ productId: z.coerce.number().int().positive() });

export default function ProductRoute() {
  const params = paramsSchema.safeParse(useLocalSearchParams());
  // An invalid id behaves like a missing product: the screen shows its not-found state.
  return <ProductDetailScreen productId={params.success ? params.data.productId : 0} />;
}
