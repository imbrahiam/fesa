import { useLocalSearchParams } from 'expo-router';
import { z } from 'zod';
import { RequestDetailScreen } from '@/features/requests/presentation/request-detail-screen';

const paramsSchema = z.object({ requestId: z.coerce.number().int().positive().max(2147483647) });

export default function RequestRoute() {
  const params = paramsSchema.safeParse(useLocalSearchParams());
  return <RequestDetailScreen requestId={params.success ? params.data.requestId : 0} />;
}
