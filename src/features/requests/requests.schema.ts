import { z } from 'zod';

export const requestTypes = ['quote', 'order'] as const;
export type RequestType = (typeof requestTypes)[number];

export const REQUEST_COMMENT_MAX = 500;
export const REQUEST_QUANTITY_MAX = 100_000;

/**
 * The contract for registering a quotation or order (RF-04). The mobile form, the web form and the
 * server validate with this same schema. The customer comes from the session, never from here.
 */
export const createRequestSchema = z.object({
  type: z.enum(requestTypes),
  comment: z.string().trim().max(REQUEST_COMMENT_MAX),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().positive().max(REQUEST_QUANTITY_MAX),
      }),
    )
    .min(1),
});
export type CreateRequestInput = z.infer<typeof createRequestSchema>;

/** What the client shows right after registering (RF-05). */
export const createdRequestSchema = z.object({
  id: z.number().int(),
  reference: z.string(),
  createdAt: z.iso.datetime({ offset: true }),
});
export type CreatedRequest = z.infer<typeof createdRequestSchema>;
