const minimumCardWidth = 164;

export function catalogColumns(availableWidth: number, fontScale: number) {
  const cardWidth = minimumCardWidth * Math.max(1, fontScale);
  return Math.max(1, Math.min(4, Math.floor(availableWidth / cardWidth)));
}
