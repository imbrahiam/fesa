import { expect, it } from 'vitest';
import { notificationData, shouldExplain } from './permission';

it('only prompts on a device after sending and never repeats a refusal', () => {
  expect(shouldExplain(false, false, true)).toBe(false);
  expect(shouldExplain(true, false, true)).toBe(true);
  expect(shouldExplain(true, true, true)).toBe(false);
  expect(shouldExplain(true, false, false)).toBe(false);
});
it('only opens positive request ids', () => {
  expect(notificationData.safeParse({ requestId: 1 }).success).toBe(true);
  for (const requestId of ['1', 0, -1, 1.5, null])
    expect(notificationData.safeParse({ requestId }).success).toBe(false);
});
