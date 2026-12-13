import type { RequestType } from './requests.schema';

export function formatReference(type: RequestType, year: number, sequence: number): string {
  if (!Number.isInteger(year) || year < 1000 || year > 9999) {
    throw new RangeError('Invalid reference year');
  }

  if (!Number.isSafeInteger(sequence) || sequence < 1) {
    throw new RangeError('Invalid reference sequence');
  }

  const prefix = type === 'quote' ? 'COT' : 'PED';

  return `${prefix}-${year}-${String(sequence).padStart(4, '0')}`;
}
