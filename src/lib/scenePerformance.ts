export const stageMask = (progress: number) => {
  let mask = 0;
  for (let i = 0; i < 6; i++) {
    // Begin loading just before the geometry can become visible.
    if (progress >= i - 0.54 && progress <= i + 1.10) mask |= 1 << i;
  }
  return mask;
};

export function sceneDpr(high: boolean, compact: boolean, narrow: boolean) {
  return high ? [1, 1.5] as [number, number]
    : compact ? 0.65
    : narrow ? 0.85 : 1;
}
