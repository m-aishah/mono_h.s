export const STOPS = [0, 2.72, 3.95, 5.4, 6.3, 7.3, 12.7, 14.4];

type Stretch = { until: number; speed: number };

const PACE: Stretch[] = [
  { until: 1.4, speed: 0.75 },
  { until: 1.7, speed: 0.11 },
  { until: 2.08, speed: 0.55 },
  { until: 2.28, speed: 0.08 },
  { until: 2.72, speed: 0.55 },
  { until: 3.95, speed: 0.8 },
  { until: 5.4, speed: 0.55 },
  { until: 12.7, speed: 0.75 },
  { until: 14.4, speed: 0.65 },
];

const LOOK = { from: 7.3, to: 11.05 };
const REWIND_SPEED = 2.2;
const CATCH_UP = 5;
const SOFT_LANDING = 6;
const SETTLED = 0.0008;

export function progressAtStop(position: number) {
  const index = Math.min(STOPS.length - 2, Math.floor(position));
  const share = position - index;
  if (share <= 0) return STOPS[index];
  const from = STOPS[index] === LOOK.from ? LOOK.to : STOPS[index];
  return from + (STOPS[index + 1] - from) * share;
}

function skipLook(progress: number, target: number) {
  const inside = progress >= LOOK.from && progress <= LOOK.to;
  if (!inside) return progress;
  if (target >= LOOK.to) return LOOK.to;
  return target < LOOK.to ? Math.min(progress, LOOK.from) : progress;
}

export function stepTowards(
  current: number,
  target: number,
  elapsed: number,
  reducedMotion: boolean,
) {
  const progress = skipLook(current, target);
  const gap = target - progress;
  if (Math.abs(gap) < SETTLED) return target;

  if (gap < 0) {
    if (reducedMotion) return target;
    const speed = Math.min(REWIND_SPEED, -gap * SOFT_LANDING);
    const next = progress - speed * elapsed;
    return progress > LOOK.to ? Math.max(LOOK.to, next) : next;
  }

  const { until, speed } =
    PACE.find(({ until }) => progress < until) ?? PACE[PACE.length - 1];
  const isReading = speed < 0.2;
  const nextStop = STOPS.find((stop) => stop > progress + SETTLED) ?? target;
  const isBehind = target > nextStop + SETTLED;

  if (reducedMotion && (!isReading || isBehind)) {
    return Math.min(target, until);
  }
  const rate = isBehind
    ? Math.max(speed, 0.6) * CATCH_UP
    : Math.min(speed, Math.max(0.08, gap * SOFT_LANDING));
  return Math.min(target, progress + rate * elapsed);
}
