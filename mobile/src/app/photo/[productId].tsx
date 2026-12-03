import { useLocalSearchParams } from 'expo-router';
import { z } from 'zod';
import { ProductPhotoScreen } from '@/features/catalog/presentation/product-photo-screen';

const paramsSchema = z.object({ productId: z.coerce.number().int().positive() });

export default function ProductPhotoRoute() {
  const params = paramsSchema.safeParse(useLocalSearchParams());
  return <ProductPhotoScreen productId={params.success ? params.data.productId : 0} />;
}
