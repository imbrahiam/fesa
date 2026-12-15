import { z } from 'zod';
import { availabilities } from '../catalog/catalog.schema';

const id = z.number().int().positive().max(2147483647);
export const productSchema = z.object({
  id: id.optional(),
  sku: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(150),
  description: z.string().trim().max(5000),
  categoryId: id,
  referencePrice: z.number().nonnegative().max(9999999999.99).multipleOf(0.01),
  availability: z.enum(availabilities),
});
export type ProductInput = z.infer<typeof productSchema>;
