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

export const availabilities = ['available', 'limited', 'on_request'] as const;
export type Availability = (typeof availabilities)[number];

/**
 * What a client receives for a product. Web and mobile parse responses with these schemas, so the
 * shape is checked at the boundary instead of trusted.
 */
export const productSummarySchema = z.object({
  id: z.number().int(),
  sku: z.string(),
  name: z.string(),
  description: z.string(),
  category: z.enum(categorySlugs),
  referencePrice: z.number(),
  availability: z.enum(availabilities),
  /** Absent until the product has a photo. */
  imageUrl: z.string().nullable(),
});
export type ProductSummary = z.infer<typeof productSummarySchema>;

export const productPageSchema = z.object({
  items: z.array(productSummarySchema),
  total: z.number().int(),
  page: z.number().int(),
  pageCount: z.number().int(),
});
export type ProductPage = z.infer<typeof productPageSchema>;
