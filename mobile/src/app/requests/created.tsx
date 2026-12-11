import { Redirect, useLocalSearchParams } from 'expo-router';
import { z } from 'zod';
import { RequestCreatedScreen } from '@/features/requests/presentation/request-created-screen';

const paramsSchema = z.object({
  id: z.coerce.number().int().positive(),
  reference: z.string().min(1),
  createdAt: z.iso.datetime({ offset: true }),
});

export default function RequestCreatedRoute() {
  const params = paramsSchema.safeParse(useLocalSearchParams());
  if (!params.success) return <Redirect href="/requests" />;
  return (
    <RequestCreatedScreen reference={params.data.reference} createdAt={params.data.createdAt} />
  );
}
