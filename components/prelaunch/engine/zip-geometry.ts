import { PHONE_ART_WIDTH, SLANT, clamp01, smoothstep } from "./timeline";

const DAYS_TO_OPEN = 45;
const PHONE_REFERENCE_HEIGHT = 844;

type ZipOptions = {
  phone: boolean;
  artHeight: number;
  opening: number;
  daysLeft: number;
};

const fixed = (value: number) => value.toFixed(1);

export function phoneZipShift(artHeight: number) {
  return Math.max(0, Math.min(50, (PHONE_REFERENCE_HEIGHT - artHeight) * 0.11));
}

export function zipGeometry({
  phone,
  artHeight,
  opening,
  daysLeft,
}: ZipOptions) {
  const width = phone ? PHONE_ART_WIDTH : 610;
  const height = phone ? artHeight : 910;
  const unit = phone ? 0.78 : 1;
  const gap = phone ? 204 : 210;

  const teased = clamp01(1 - daysLeft / DAYS_TO_OPEN);
  const resting = phone ? 202 / height + 0.1 * teased : 0.42 + 0.54 * teased;
  const open = resting + (1.16 - resting) * smoothstep(opening / 0.75);
  const away = smoothstep((opening - 0.45) / 0.75) * width * 1.15;

  const originX = phone
    ? 207 + phoneZipShift(height)
    : width * 0.44 - (height * SLANT) / 2;
  const sliderY = open * height;
  const sliderX = originX + sliderY * SLANT;
  const bottom = height + 8;

  const line = (y: number) => originX + y * SLANT;
  const spread = (y: number) => {
    const share = Math.max(0, (sliderY - y) / sliderY);
    return (
      (gap / 2) * (0.35 * share + 0.65 * share * share) * (0.75 + 0.25 * open)
    );
  };
  const leaving = (y: number) => away * clamp01((sliderY - y) / 60);

  const left = (y: number, inset = 0) =>
    `${fixed(line(y) - spread(y) - inset)} ${fixed(y)}`;
  const right = (y: number, inset = 0) =>
    `${fixed(line(y) + spread(y) + leaving(y) + inset)} ${fixed(y)}`;

  const rows: number[] = [];
  for (let y = -12; y < sliderY; y += 14) rows.push(y);
  rows.push(sliderY);

  const trace = (side: (y: number, inset?: number) => string, inset: number) =>
    rows.map((y) => side(y, inset)).join("L");
  const edge = (
    side: (y: number, inset?: number) => string,
    inset: number,
    direction: 1 | -1,
  ) =>
    `M${trace(side, inset)}L${fixed(line(bottom) + direction * inset)} ${bottom}`;

  return {
    viewBox: `0 0 ${width} ${height}`,
    unit,
    slider: `translate(${fixed(sliderX)} ${fixed(sliderY)}) scale(${phone ? 0.8 : 1.12})`,
    rightCloth: `M${trace(right, 0)}L${fixed(line(bottom))} ${bottom}H${width + 6}V-12Z`,
    inside: `M${trace(left, 0)}L${[...rows]
      .reverse()
      .map((y) => right(y))
      .join("L")}Z`,
    labelClip: `M${trace(left, -4.5 * unit)}L${fixed(line(bottom))} ${bottom}H2000V-12Z`,
    tuckShadow: `M${trace(left, -2 * unit)}L${fixed(line(bottom))} ${bottom}`,
    leftTape: edge(left, 6 * unit, -1),
    rightTape: edge(right, 6 * unit, 1),
    leftHem: edge(left, 13 * unit, -1),
    rightHem: edge(right, 13 * unit, 1),
    leftStitch: edge(left, 19 * unit, -1),
    rightStitch: edge(right, 19 * unit, 1),
    teeth: teethPath({ height, unit, line, spread, away }),
  };
}

type TeethOptions = {
  height: number;
  unit: number;
  line: (y: number) => number;
  spread: (y: number) => number;
  away: number;
};

function teethPath({ height, unit, line, spread, away }: TeethOptions) {
  const across = Math.cos(Math.atan(SLANT));
  const down = -SLANT * across;
  const tooth = (x: number, y: number, from: number, to: number) =>
    `M${fixed(x + from * unit * across)} ${fixed(y + from * unit * down)}` +
    `L${fixed(x + to * unit * across)} ${fixed(y + to * unit * down)}`;

  let path = "";
  let index = 0;
  for (let y = -8; y < height + 6; y += 4.6 * unit, index++) {
    const open = spread(y);
    if (open <= 2.2 * unit) {
      path +=
        index % 2 === 0
          ? tooth(line(y), y, -7.5, 2.5)
          : tooth(line(y), y, -2.5, 7.5);
      continue;
    }
    if (index % 4 >= 2) continue;
    path += tooth(line(y) - open, y, 5, -4);
    path += tooth(line(y) + open + away, y, -5, 4);
  }
  return path;
}
