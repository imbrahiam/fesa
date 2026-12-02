import {
  type CreateRequestInput,
  createRequestSchema,
  REQUEST_QUANTITY_MAX,
  type RequestType,
} from '@contracts/requests/requests.schema';

export {
  type CreatedRequest,
  type CreateRequestInput,
  REQUEST_COMMENT_MAX,
  REQUEST_QUANTITY_MAX,
  type RequestType,
  requestTypes,
} from '@contracts/requests/requests.schema';

/** What the form holds: text as typed, so a failed submit keeps exactly what the user wrote. */
export type RequestForm = {
  readonly type: RequestType;
  readonly productId: number | undefined;
  readonly quantity: string;
  readonly comment: string;
};

export type RequestFormField = 'product' | 'quantity' | 'comment';

export type RequestFormResult =
  | { readonly ok: true; readonly input: CreateRequestInput }
  | { readonly ok: false; readonly fields: ReadonlySet<RequestFormField> };

/** Turns the form into the shared contract, or names the fields that need fixing. */
export function parseRequestForm(form: RequestForm): RequestFormResult {
  const quantity = /^\d+$/.test(form.quantity.trim()) ? Number(form.quantity.trim()) : Number.NaN;
  const parsed = createRequestSchema.safeParse({
    type: form.type,
    comment: form.comment,
    items: form.productId === undefined ? [] : [{ productId: form.productId, quantity }],
  });
  if (parsed.success) return { ok: true, input: parsed.data };

  const fields = new Set<RequestFormField>();
  for (const issue of parsed.error.issues) {
    const [root, , leaf] = issue.path;
    if (root === 'comment') fields.add('comment');
    else if (root === 'items' && leaf === 'quantity') fields.add('quantity');
    else if (root === 'items') fields.add('product');
  }
  return { ok: false, fields };
}

/**
 * The quantity after a tap on − or +, kept between 1 and the contract's maximum. Text that is not a
 * whole number counts as 0, so + gives 1.
 */
export function stepQuantity(quantity: string, delta: 1 | -1): string {
  const current = /^\d+$/.test(quantity.trim()) ? Number(quantity.trim()) : 0;
  return String(Math.min(REQUEST_QUANTITY_MAX, Math.max(1, current + delta)));
}
