import { describe, expect, it } from 'vitest';
import { catalogSearchSchema } from './catalog.schema';

describe('catalogSearchSchema', () => {
  it('accepts a full search and coerces the page from the URL', () => {
    expect(catalogSearchSchema.parse({ q: ' cable ', category: 'electrical', page: '3' })).toEqual({
      q: 'cable',
      category: 'electrical',
      page: 3,
    });
  });

  it('drops values a user could have typed into the URL instead of failing the page', () => {
    expect(catalogSearchSchema.parse({ category: 'toys', page: '-4', q: 'x'.repeat(200) })).toEqual(
      {},
    );
  });
});
