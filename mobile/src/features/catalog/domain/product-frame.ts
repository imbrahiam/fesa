// Visible bounds in the 600 × 600 catalogue photos, excluding the white studio background.
const bounds: Record<string, readonly [number, number, number, number]> = {
  'CON-0001': [84, 183, 497, 390],
  'CON-0002': [230, 98, 338, 513],
  'CON-0003': [64, 172, 534, 436],
  'CON-0004': [40, 120, 548, 470],
  'CON-0005': [141, 174, 459, 426],
  'CON-0006': [64, 208, 536, 392],
  'ELE-0001': [144, 171, 466, 386],
  'ELE-0002': [234, 114, 364, 477],
  'ELE-0003': [252, 164, 348, 436],
  'ELE-0004': [284, 150, 347, 506],
  'ELE-0005': [191, 113, 386, 494],
  'ELE-0006': [63, 136, 524, 456],
  'ELE-0007': [100, 85, 501, 529],
  'FER-0001': [108, 124, 492, 473],
  'FER-0002': [127, 224, 471, 379],
  'FER-0003': [143, 79, 449, 544],
  'FER-0004': [152, 90, 444, 440],
  'FER-0005': [116, 127, 489, 475],
  'FER-0006': [220, 195, 387, 400],
  'FER-0007': [110, 111, 489, 489],
  'PLO-0001': [40, 137, 434, 456],
  'PLO-0002': [110, 185, 487, 419],
  'PLO-0003': [129, 222, 485, 430],
  'PLO-0004': [176, 116, 420, 474],
  'PLO-0005': [120, 215, 480, 385],
  'PLO-0006': [113, 115, 482, 471],
};

// Express the square source in plate coordinates so layout changes need no extra render.
export function productFrame(uri: string, aspectRatio: number) {
  const key = /\/products\/([A-Z]{3}-\d{4})\.webp(?:[?#]|$)/.exec(uri)?.[1];
  const box = key && bounds[key];
  if (!box) return { width: '90%', height: '90%' } as const;
  const [left, top, right, bottom] = box;
  const scale = 0.82 * Math.min(aspectRatio / (right - left), 1 / (bottom - top));
  const percent = (ratio: number): `${number}%` => `${ratio * 100}%`;
  return {
    position: 'absolute',
    width: percent((600 * scale) / aspectRatio),
    height: percent(600 * scale),
    left: percent(0.5 - ((left + right) * scale) / (2 * aspectRatio)),
    top: percent(0.5 - ((top + bottom) * scale) / 2),
  } as const;
}
