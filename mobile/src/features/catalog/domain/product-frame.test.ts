import { expect, it } from 'vitest';
import { productFrame } from './product-frame';

it.each([1, 1.28, 4 / 3])('centres the off-axis pipe without stretching at ratio %s', (ratio) => {
  const frame = productFrame('https://example.com/products/PLO-0001.webp?v=1', ratio);
  if (frame.position !== 'absolute') throw new Error('Expected a measured photo');
  const width = Number.parseFloat(frame.width);
  const height = Number.parseFloat(frame.height);
  const x = Number.parseFloat(frame.left);
  const y = Number.parseFloat(frame.top);
  expect(width * ratio).toBeCloseTo(height);
  expect(x + (237 / 600) * width).toBeCloseTo(50);
  expect(y + (296.5 / 600) * height).toBeCloseTo(50);
  expect(Math.max((394 / 600) * width, (319 / 600) * height)).toBeCloseTo(82);
});

it('keeps an unfamiliar photo entirely inside its frame', () => {
  expect(productFrame('https://example.com/products/NEW-1234.webp', 1.28)).toEqual({
    width: '90%',
    height: '90%',
  });
});
