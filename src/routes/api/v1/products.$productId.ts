import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { productSummarySchema } from '@/features/catalog/catalog.schema';
import { findProduct } from '@/server/catalog/catalog.repository';

const productIdSchema = z.coerce.number().int().positive().max(2147483647);

export async function getProductResponse(productId: string): Promise<Response> {
  const result = productIdSchema.safeParse(productId);

  if (!result.success) {
    return Response.json({ error: 'invalid_input' }, { status: 400 });
  }

  const product = await findProduct(result.data);

  if (!product) {
    return Response.json({ error: 'not_found' }, { status: 404 });
  }

  return Response.json(productSummarySchema.parse(product));
}

export const Route = createFileRoute('/api/v1/products/$productId')({
  server: {
    handlers: {
      GET: ({ params }) => getProductResponse(params.productId),
    },
  },
});
