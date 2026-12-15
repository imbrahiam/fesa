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

export const requestStatuses = [
  'pending',
  'in_review',
  'quoted',
  'confirmed',
  'dispatched',
  'delivered',
  'cancelled',
] as const;

export const requestStatusSchema = z.enum(requestStatuses);
export type RequestStatus = z.infer<typeof requestStatusSchema>;

export const requestListSearchSchema = z.object({
  status: z.enum(requestStatuses).optional(),
  page: z.coerce.number().int().positive().optional(),
});

export type RequestListSearch = z.infer<typeof requestListSearchSchema>;

export const requestSummarySchema = z.object({
  id: z.number().int(),
  reference: z.string(),
  type: z.enum(requestTypes),
  status: z.enum(requestStatuses),
  itemCount: z.number().int(),
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
});

export type RequestSummary = z.infer<typeof requestSummarySchema>;

export const requestPageSchema = z.object({
  items: z.array(requestSummarySchema),
  total: z.number().int(),
  page: z.number().int(),
  pageCount: z.number().int(),
});

export type RequestPage = z.infer<typeof requestPageSchema>;

export const requestDetailSchema = requestSummarySchema.extend({
  canCancel: z.boolean().optional(),
  comment: z.string(),
  items: z.array(
    z.object({
      productId: z.number().int(),
      productName: z.string(),
      imageUrl: z.url().nullish(),
      referencePrice: z.number(),
      quantity: z.number().int(),
    }),
  ),
  history: z.array(
    z.object({
      fromStatus: z.enum(requestStatuses).nullable(),
      toStatus: z.enum(requestStatuses),
      changedByName: z.string(),
      note: z.string().nullable(),
      createdAt: z.iso.datetime({ offset: true }),
    }),
  ),
});

export type RequestDetail = z.infer<typeof requestDetailSchema>;

export const requestIdSchema = z.number().int().positive().max(2147483647);
export const changeStatusSchema = z.object({
  requestId: requestIdSchema,
  to: requestStatusSchema,
  note: z.string().trim().max(500),
});
export type ChangeStatusInput = z.infer<typeof changeStatusSchema>;
export const staffSearchSchema = requestListSearchSchema.extend({
  q: z.string().trim().max(150).optional(),
  page: z.coerce.number().int().positive().max(1000000).optional(),
});
export type StaffSearch = z.infer<typeof staffSearchSchema>;
