import { expect, it } from 'vitest';
import { catalogColumns } from './catalog-columns';

it('keeps the quantity controls usable on narrow screens and with large text', () => {
  expect(catalogColumns(296, 1)).toBe(1);
  expect(catalogColumns(369, 1)).toBe(2);
  expect(catalogColumns(369, 1.5)).toBe(1);
  expect(catalogColumns(1100, 1)).toBe(4);
});
