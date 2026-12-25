export const TIMELINE_END = 14.6;
export const PHONE_MAX_WIDTH = 759;
export const SLANT = 0.3422;
export const PHONE_ART_WIDTH = 390;

const PHONE_SCROLL_MAP: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [0.02589, 0.5],
  [0.09694, 1.15],
  [0.26321, 2.85],
  [0.32189, 3.45],
  [0.5549, 6.45],
  [0.60869, 7],
  [0.78561, 11.1],
  [0.88801, 12.88],
  [0.94376, 13.45],
  [1, TIMELINE_END],
];

export const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

export const smoothstep = (value: number) => {
  const x = clamp01(value);
  return x * x * (3 - 2 * x);
};

export const easeSegment = (progress: number, start: number, length: number) =>
  smoothstep((progress - start) / length);

export function progressFromScroll(fraction: number, phone: boolean) {
  if (!phone) return fraction * TIMELINE_END;
  for (let i = 1; i < PHONE_SCROLL_MAP.length; i++) {
    const [toScroll, toProgress] = PHONE_SCROLL_MAP[i];
    if (fraction > toScroll) continue;
    const [fromScroll, fromProgress] = PHONE_SCROLL_MAP[i - 1];
    const share = (fraction - fromScroll) / (toScroll - fromScroll);
    return fromProgress + (toProgress - fromProgress) * share;
  }
  return TIMELINE_END;
}
