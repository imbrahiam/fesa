import { describe, expect, it } from 'vitest';
import { createRequestSchema } from './requests.schema';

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
    expect(createRequestSchema.safeParse({ type: 'order', comment: '', items: [] }).success).toBe(
      false,
    );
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
