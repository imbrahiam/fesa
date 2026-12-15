import { describe, expect, it } from 'vitest';
import { formatReference } from './request-reference';

describe('formatReference', () => {
  it('formats quotation references', () => {
    expect(formatReference('quote', 2026, 1)).toBe('COT-2026-0001');
  });

  it('formats order references', () => {
    expect(formatReference('order', 2026, 1)).toBe('PED-2026-0001');
  });

  it('pads the sequence to four digits', () => {
    expect(formatReference('quote', 2026, 25)).toBe('COT-2026-0025');
  });

  it('supports sequences greater than 9999', () => {
    expect(formatReference('order', 2026, 10000)).toBe('PED-2026-10000');
  });

  it('supports references for a new year', () => {
    expect(formatReference('quote', 2027, 1)).toBe('COT-2027-0001');
  });

  it.each([0, -1, 1.5, NaN, Infinity])('rejects invalid sequence %s', (sequence) => {
    expect(() => formatReference('quote', 2026, sequence)).toThrow(RangeError);
  });

  it.each([0, -2026, 999, 10000, 2026.5])('rejects invalid year %s', (year) => {
    expect(() => formatReference('quote', year, 1)).toThrow(RangeError);
  });
});
