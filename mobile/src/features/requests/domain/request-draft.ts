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

/** What a line shows without asking the server again: a copy of the product when it was added. */
export type DraftProduct = {
  readonly id: number;
  readonly name: string;
  readonly sku: string;
  readonly referencePrice: number;
  readonly imageUrl: string | null;
};

/** Quantity is kept as typed, so a failed submit keeps exactly what the user wrote. */
export type DraftLine = { readonly product: DraftProduct; readonly quantity: string };

export type RequestDraft = {
  readonly type: RequestType;
  readonly lines: readonly DraftLine[];
  readonly comment: string;
};

export type RequestDraftAction =
  | { readonly kind: 'add'; readonly product: DraftProduct; readonly quantity: number }
  | { readonly kind: 'setQuantity'; readonly productId: number; readonly quantity: string }
  | { readonly kind: 'remove'; readonly productId: number }
  | { readonly kind: 'setType'; readonly type: RequestType }
  | { readonly kind: 'setComment'; readonly comment: string }
  | { readonly kind: 'clear' };

export const emptyDraft: RequestDraft = { type: 'quote', lines: [], comment: '' };

function wholeNumber(text: string): number | undefined {
  const trimmed = text.trim();
  return /^\d+$/.test(trimmed) ? Number(trimmed) : undefined;
}

/**
 * The draft request (especificacion.md §6). Adding a product that is already there adds to its
 * quantity without passing the maximum; removing the last line leaves the draft empty.
 */
export function requestDraftReducer(draft: RequestDraft, action: RequestDraftAction): RequestDraft {
  switch (action.kind) {
    case 'add': {
      const existing = draft.lines.find((line) => line.product.id === action.product.id);
      if (!existing) {
        const quantity = Math.min(REQUEST_QUANTITY_MAX, Math.max(1, action.quantity));
        return {
          ...draft,
          lines: [...draft.lines, { product: action.product, quantity: String(quantity) }],
        };
      }
      const total = Math.min(
        REQUEST_QUANTITY_MAX,
        (wholeNumber(existing.quantity) ?? 0) + action.quantity,
      );
      return {
        ...draft,
        lines: draft.lines.map((line) =>
          line === existing ? { product: action.product, quantity: String(total) } : line,
        ),
      };
    }
    case 'setQuantity':
      return {
        ...draft,
        lines: draft.lines.map((line) =>
          line.product.id === action.productId ? { ...line, quantity: action.quantity } : line,
        ),
      };
    case 'remove': {
      const lines = draft.lines.filter((line) => line.product.id !== action.productId);
      return lines.length === 0 ? emptyDraft : { ...draft, lines };
    }
    case 'setType':
      return { ...draft, type: action.type };
    case 'setComment':
      return { ...draft, comment: action.comment };
    case 'clear':
      return emptyDraft;
  }
}

export type DraftResult =
  | { readonly ok: true; readonly input: CreateRequestInput }
  | {
      readonly ok: false;
      /** Products whose quantity needs fixing. */
      readonly quantities: ReadonlySet<number>;
      readonly comment: boolean;
      readonly empty: boolean;
    };

/** Turns the draft into the shared contract, or says what needs fixing. */
export function parseRequestDraft(draft: RequestDraft): DraftResult {
  const parsed = createRequestSchema.safeParse({
    type: draft.type,
    comment: draft.comment,
    items: draft.lines.map((line) => ({
      productId: line.product.id,
      quantity: wholeNumber(line.quantity) ?? Number.NaN,
    })),
  });
  if (parsed.success) return { ok: true, input: parsed.data };

  const quantities = new Set<number>();
  let comment = false;
  let empty = false;
  for (const issue of parsed.error.issues) {
    const [root, index] = issue.path;
    if (root === 'comment') comment = true;
    else if (root === 'items' && typeof index === 'number') {
      const line = draft.lines[index];
      if (line) quantities.add(line.product.id);
    } else if (root === 'items') empty = true;
  }
  return { ok: false, quantities, comment, empty };
}

/**
 * The quantity after a tap on − or +, kept between 1 and the contract's maximum. Text that is not a
 * whole number counts as 0, so + gives 1.
 */
export function stepQuantity(quantity: string, delta: 1 | -1): string {
  const current = wholeNumber(quantity) ?? 0;
  return String(Math.min(REQUEST_QUANTITY_MAX, Math.max(1, current + delta)));
}
