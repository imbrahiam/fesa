import { describe, expect, it } from 'vitest';
import {
  parseRequestForm,
  REQUEST_QUANTITY_MAX,
  type RequestForm,
  stepQuantity,
} from './request-form';

const valid: RequestForm = { type: 'quote', productId: 7, quantity: '25', comment: ' Urgente ' };

describe('parseRequestForm', () => {
  it('builds the shared contract from what the user typed', () => {
    expect(parseRequestForm(valid)).toEqual({
      ok: true,
      input: { type: 'quote', comment: 'Urgente', items: [{ productId: 7, quantity: 25 }] },
    });
  });

  it('marks the quantity when it is empty, zero, negative or not a whole number', () => {
    for (const quantity of ['', '0', '-2', '1.5', 'diez']) {
      const result = parseRequestForm({ ...valid, quantity });
      expect(result.ok ? [] : [...result.fields]).toEqual(['quantity']);
    }
  });

  it('marks the product when none was chosen', () => {
    const result = parseRequestForm({ ...valid, productId: undefined });
    expect(result.ok ? [] : [...result.fields]).toEqual(['product']);
  });

  it('marks a comment over the limit', () => {
    const result = parseRequestForm({ ...valid, comment: 'x'.repeat(501) });
    expect(result.ok ? [] : [...result.fields]).toEqual(['comment']);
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
