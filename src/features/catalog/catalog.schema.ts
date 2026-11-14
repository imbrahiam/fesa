import { z } from 'zod';

export const PAGE_SIZE = 12;

export const categorySlugs = ['hardware', 'construction', 'plumbing', 'electrical'] as const;
export type CategorySlug = (typeof categorySlugs)[number];

/**
 * The one contract for a catalogue query. The route validates the URL with it and the server
 * function validates its input with it, so a search the URL accepts is a search the server accepts.
 */
export const catalogSearchSchema = z.object({
  q: z.string().trim().max(80).optional().catch(undefined),
  category: z.enum(categorySlugs).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10_000).optional().catch(undefined),
});
export type CatalogSearch = z.infer<typeof catalogSearchSchema>;

export type Availability = 'available' | 'limited' | 'on_request';

export interface ProductSummary {
  id: number;
  sku: string;
  name: string;
  description: string;
  category: CategorySlug;
  referencePrice: number;
  availability: Availability;
  /** Absent until the product has a photo. */
  imageUrl: string | null;
}

export interface ProductPage {
  items: ProductSummary[];
  total: number;
  page: number;
  pageCount: number;
}
