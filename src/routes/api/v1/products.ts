import { createFileRoute } from '@tanstack/react-router';
import { catalogSearchSchema } from '@/features/catalog/catalog.schema';
import { findProducts } from '@/server/catalog/catalog.repository';

/** Public catalogue for the mobile app: the same query and contract as the web catalogue. */
export const Route = createFileRoute('/api/v1/products')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const search = catalogSearchSchema.parse(
          Object.fromEntries(new URL(request.url).searchParams),
        );
        return Response.json(await findProducts(search));
      },
    },
  },
});
