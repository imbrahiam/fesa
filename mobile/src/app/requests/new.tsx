import { useLocalSearchParams } from 'expo-router';
import { z } from 'zod';
import { NewRequestScreen } from '@/features/requests/presentation/new-request-screen';

const paramsSchema = z.object({
  productId: z.coerce.number().int().positive().optional().catch(undefined),
});

export default function NewRequestRoute() {
  const { productId } = paramsSchema.parse(useLocalSearchParams());
  return <NewRequestScreen productId={productId} />;
}
