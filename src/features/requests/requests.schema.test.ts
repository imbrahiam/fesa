import { describe, expect, it } from 'vitest';
import {
  createRequestSchema,
  requestDetailSchema,
  requestListSearchSchema,
  requestPageSchema,
  requestStatuses,
  requestSummarySchema,
} from './requests.schema';

describe('createRequestSchema', () => {
  it('accepts a quotation with one line and trims the comment', () => {
    expect(
      createRequestSchema.parse({
        type: 'quote',
        comment: '  Entrega en almacén  ',
        items: [{ productId: 4, quantity: 12 }],
      }),
    ).toEqual({
      type: 'quote',
      comment: 'Entrega en almacén',
      items: [{ productId: 4, quantity: 12 }],
    });
  });

  it('rejects a request without products', () => {
    expect(
      createRequestSchema.safeParse({
        type: 'order',
        comment: '',
        items: [],
      }).success,
    ).toBe(false);
  });

  it('rejects zero, negative and fractional quantities', () => {
    for (const quantity of [0, -3, 1.5]) {
      const result = createRequestSchema.safeParse({
        type: 'order',
        comment: '',
        items: [{ productId: 1, quantity }],
      });

      expect(result.success).toBe(false);
    }
  });
});

const summary = {
  id: 1,
  reference: 'COT-2026-0001',
  type: 'quote',
  status: 'pending',
  itemCount: 1,
  createdAt: '2026-12-13T12:00:00.000Z',
  updatedAt: '2026-12-13T12:00:00.000Z',
};

describe('requestListSearchSchema', () => {
  it('accepts an empty search', () => {
    expect(requestListSearchSchema.parse({})).toEqual({});
  });

  it('converts the page query parameter to a number', () => {
    expect(
      requestListSearchSchema.parse({
        status: 'pending',
        page: '2',
      }),
    ).toEqual({
      status: 'pending',
      page: 2,
    });
  });

  it.each(requestStatuses)('accepts the status %s', (status) => {
    expect(requestListSearchSchema.safeParse({ status }).success).toBe(true);
  });

  it('rejects an unknown status', () => {
    expect(
      requestListSearchSchema.safeParse({
        status: 'unknown',
      }).success,
    ).toBe(false);
  });

  it.each(['0', '-1', '1.5', 'abc', ''])('rejects the invalid page %s', (page) => {
    expect(requestListSearchSchema.safeParse({ page }).success).toBe(false);
  });
});

describe('requestSummarySchema', () => {
  it('accepts a valid request summary', () => {
    expect(requestSummarySchema.parse(summary)).toEqual(summary);
  });

  it('rejects a date without a timezone', () => {
    expect(
      requestSummarySchema.safeParse({
        ...summary,
        createdAt: '2026-12-13T12:00:00',
      }).success,
    ).toBe(false);
  });

  it('rejects a fractional item count', () => {
    expect(
      requestSummarySchema.safeParse({
        ...summary,
        itemCount: 1.5,
      }).success,
    ).toBe(false);
  });
});

describe('requestPageSchema', () => {
  it('accepts a page of requests', () => {
    const page = {
      items: [summary],
      total: 21,
      page: 1,
      pageCount: 2,
    };

    expect(requestPageSchema.parse(page)).toEqual(page);
  });

  it('accepts an empty page', () => {
    const page = {
      items: [],
      total: 0,
      page: 1,
      pageCount: 0,
    };

    expect(requestPageSchema.parse(page)).toEqual(page);
  });
});

describe('requestDetailSchema', () => {
  const detail = {
    ...summary,
    comment: '',
    items: [
      {
        productId: 1,
        productName: 'Test product',
        referencePrice: 125.5,
        quantity: 2,
      },
    ],
    history: [
      {
        fromStatus: null,
        toStatus: 'pending',
        changedByName: 'Test customer',
        note: null,
        createdAt: '2026-12-13T12:00:00.000Z',
      },
    ],
  };

  it('accepts a request with items and initial history', () => {
    expect(requestDetailSchema.parse(detail)).toEqual(detail);
  });

  it('rejects a detail without history', () => {
    const { history, ...withoutHistory } = detail;

    expect(history).toHaveLength(1);
    expect(requestDetailSchema.safeParse(withoutHistory).success).toBe(false);
  });

  it('rejects a reference price represented as a string', () => {
    expect(
      requestDetailSchema.safeParse({
        ...detail,
        items: [
          {
            ...detail.items[0],
            referencePrice: '125.50',
          },
        ],
      }).success,
    ).toBe(false);
  });
});
