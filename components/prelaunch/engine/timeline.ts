export const PHONE_MAX_WIDTH = 759;
export const SLANT = 0.3422;
export const PHONE_ART_WIDTH = 390;

export const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

export const smoothstep = (value: number) => {
  const x = clamp01(value);
  return x * x * (3 - 2 * x);
};

export const easeSegment = (progress: number, start: number, length: number) =>
  smoothstep((progress - start) / length);

/** Where the cloth starts sweeping over the hero. */
export const HERO_WIPE = { phone: 0.6, web: 0.5 };
