import { describe, expect, it } from 'vitest';
import { initials } from './initials';

describe('initials', () => {
  it('takes the first and last word', () => {
    expect(initials('María José Peña')).toBe('MP');
  });

  it('uses one letter for a single word and ignores extra spaces', () => {
    expect(initials('  ana  ')).toBe('A');
  });

  it('is empty for an empty name', () => {
    expect(initials('')).toBe('');
  });
});
