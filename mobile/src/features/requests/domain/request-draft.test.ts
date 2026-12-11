import { describe, expect, it } from 'vitest';
import {
  type DraftProduct,
  emptyDraft,
  parseRequestDraft,
  REQUEST_QUANTITY_MAX,
  type RequestDraft,
  requestDraftReducer,
  stepQuantity,
} from './request-draft';

const hammer: DraftProduct = {
  id: 1,
  name: 'Martillo de uña 16 oz',
  sku: 'FER-0001',
  referencePrice: 450,
  imageUrl: null,
};
const cable: DraftProduct = { ...hammer, id: 2, name: 'Cable THHN 12 AWG', sku: 'ELE-0001' };

function withLines(...lines: Array<[DraftProduct, number]>): RequestDraft {
  return lines.reduce(
    (draft, [product, quantity]) => requestDraftReducer(draft, { kind: 'add', product, quantity }),
    emptyDraft,
  );
}

describe('requestDraftReducer', () => {
  it('adds a new product as its own line', () => {
    const draft = withLines([hammer, 2], [cable, 5]);
    expect(draft.lines.map((line) => [line.product.id, line.quantity])).toEqual([
      [1, '2'],
      [2, '5'],
    ]);
  });

  it('adds to the quantity of a product that is already there', () => {
    const draft = withLines([hammer, 2], [hammer, 3]);
    expect(draft.lines).toEqual([{ product: hammer, quantity: '5' }]);
  });

  it('never passes the maximum quantity when adding', () => {
    const draft = withLines([hammer, REQUEST_QUANTITY_MAX - 1], [hammer, 5]);
    expect(draft.lines[0]?.quantity).toBe(String(REQUEST_QUANTITY_MAX));
  });

  it('keeps a typed quantity as text, even when it is not valid yet', () => {
    const draft = requestDraftReducer(withLines([hammer, 2]), {
      kind: 'setQuantity',
      productId: 1,
      quantity: '',
    });
    expect(draft.lines[0]?.quantity).toBe('');
  });

  it('leaves the draft empty, type and comment included, when the last line is removed', () => {
    let draft = withLines([hammer, 2]);
    draft = requestDraftReducer(draft, { kind: 'setType', type: 'order' });
    draft = requestDraftReducer(draft, { kind: 'setComment', comment: 'Urgente' });
    expect(requestDraftReducer(draft, { kind: 'remove', productId: 1 })).toEqual(emptyDraft);
  });

  it('keeps the other lines when one is removed', () => {
    const draft = requestDraftReducer(withLines([hammer, 2], [cable, 5]), {
      kind: 'remove',
      productId: 1,
    });
    expect(draft.lines).toEqual([{ product: cable, quantity: '5' }]);
  });

  it('empties everything on clear, as after a successful submit', () => {
    expect(requestDraftReducer(withLines([hammer, 2]), { kind: 'clear' })).toEqual(emptyDraft);
  });
});

describe('parseRequestDraft', () => {
  it('builds the shared contract from the draft', () => {
    const draft = requestDraftReducer(withLines([hammer, 2], [cable, 5]), {
      kind: 'setComment',
      comment: ' Entregar en la mañana ',
    });
    expect(parseRequestDraft(draft)).toEqual({
      ok: true,
      input: {
        type: 'quote',
        comment: 'Entregar en la mañana',
        items: [
          { productId: 1, quantity: 2 },
          { productId: 2, quantity: 5 },
        ],
      },
    });
  });

  it('names each line whose quantity is empty, zero, decimal or too large', () => {
    for (const quantity of ['', '0', '1.5', 'diez', String(REQUEST_QUANTITY_MAX + 1)]) {
      const draft = requestDraftReducer(withLines([hammer, 2], [cable, 5]), {
        kind: 'setQuantity',
        productId: 2,
        quantity,
      });
      const result = parseRequestDraft(draft);
      expect(result.ok ? [] : [...result.quantities]).toEqual([2]);
    }
  });

  it('refuses an empty draft', () => {
    const result = parseRequestDraft(emptyDraft);
    expect(result.ok ? false : result.empty).toBe(true);
  });

  it('marks a comment over the limit', () => {
    const draft = requestDraftReducer(withLines([hammer, 1]), {
      kind: 'setComment',
      comment: 'x'.repeat(501),
    });
    const result = parseRequestDraft(draft);
    expect(result.ok ? false : result.comment).toBe(true);
  });
});

describe('stepQuantity', () => {
  it('adds and subtracts one', () => {
    expect(stepQuantity('4', 1)).toBe('5');
    expect(stepQuantity('4', -1)).toBe('3');
  });

  it('never goes below one or above the maximum', () => {
    expect(stepQuantity('1', -1)).toBe('1');
    expect(stepQuantity(String(REQUEST_QUANTITY_MAX), 1)).toBe(String(REQUEST_QUANTITY_MAX));
  });

  it('starts from zero when the text is not a whole number', () => {
    expect(stepQuantity('', 1)).toBe('1');
    expect(stepQuantity('diez', 1)).toBe('1');
  });
});
