export const STOPS = [0, 1.5, 2.15, 2.72, 3.95, 5.4, 6.3, 7.3, 12.7, 14.4];

type Stretch = { until: number; speed: number; cloth?: boolean };

const CLOTH_SPEED = 0.32;

const PACE: Stretch[] = [
  { until: 0.56, speed: 0.6 },
  { until: 1.12, speed: CLOTH_SPEED, cloth: true },
  { until: 2.72, speed: 0.5 },
  { until: 2.88, speed: 0.6 },
  { until: 3.42, speed: CLOTH_SPEED, cloth: true },
  { until: 3.95, speed: 0.5 },
  { until: 5.4, speed: 0.55 },
  { until: 6.48, speed: 0.75 },
  { until: 7.02, speed: CLOTH_SPEED, cloth: true },
  { until: 12.93, speed: 0.75 },
  { until: 13.47, speed: CLOTH_SPEED, cloth: true },
  { until: 14.4, speed: 0.6 },
];

const LOOK = { from: 7.3, to: 11.05 };
const REWIND = { speed: 2.2, cloth: 0.55 };
const CATCH_UP = { speed: 2.4, cloth: 0.75 };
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
  return target >= LOOK.to ? LOOK.to : Math.min(progress, LOOK.from);
}

function speedAt(progress: number, target: number) {
  const { speed, cloth } =
    PACE.find(({ until }) => progress < until) ?? PACE[PACE.length - 1];
  const pick = (hurry: { speed: number; cloth: number }) =>
    cloth ? hurry.cloth : hurry.speed;

  if (target < progress) return pick(REWIND);
  const nextStop = STOPS.find((stop) => stop > progress + SETTLED) ?? target;
  return target > nextStop + SETTLED ? pick(CATCH_UP) : speed;
}

export function stepTowards(
  current: number,
  target: number,
  elapsed: number,
  reducedMotion: boolean,
) {
  const progress = skipLook(current, target);
  const gap = target - progress;
  if (reducedMotion || Math.abs(gap) < SETTLED) return target;

  const speed = Math.min(
    speedAt(progress, target),
    Math.max(0.08, Math.abs(gap) * SOFT_LANDING),
  );
  const distance = Math.min(Math.abs(gap), speed * elapsed);
  const next = progress + Math.sign(gap) * distance;
  const crossesLook = progress > LOOK.to && next < LOOK.to;
  return crossesLook ? LOOK.to : next;
}
