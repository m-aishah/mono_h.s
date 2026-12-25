import {
  LOGO_HEIGHT,
  LOGO_OUTLINE,
  LOGO_TOP,
  LOGO_WIDTH,
} from "./logo-outline";
import { SLANT } from "./timeline";

export const LABEL_SHADE_STOPS = 16;
export const LABEL_REST_TIME = 1.35;

type LabelLayout = {
  left: number;
  top: number;
  width: number;
  height: number;
  logoWidth: number;
  logoCentre: number;
  sway: number;
  droop: number;
};

const WEB_LABEL: LabelLayout = {
  left: 15,
  top: 50,
  width: 392,
  height: 122,
  logoWidth: 172,
  logoCentre: 0.6,
  sway: 10.5,
  droop: 12,
};

const PHONE_LABEL: LabelLayout = {
  left: 128,
  top: 84,
  width: 228,
  height: 84,
  logoWidth: 104,
  logoCentre: 0.695,
  sway: 6.5,
  droop: 7,
};

export function labelLayout(phone: boolean, zipShift: number): LabelLayout {
  if (!phone) return WEB_LABEL;
  return { ...PHONE_LABEL, left: PHONE_LABEL.left + zipShift * 0.45 };
}

export function labelLogoPosition(layout: LabelLayout) {
  const { left, top, width, height, logoWidth, logoCentre } = layout;
  return {
    x: left + width * logoCentre + height * SLANT * 0.5,
    y: top + height * 0.5 + 5,
    width: logoWidth * 1.005,
  };
}

export function drapeLabel(layout: LabelLayout, time: number) {
  const { left, top, width, height, logoWidth, logoCentre, sway, droop } =
    layout;
  const lean = height * SLANT;
  const phase = (along: number, down: number) =>
    2 * Math.PI * (1.25 * along + 0.1 * down) - time * 1.05;
  const amplitude = (along: number) =>
    sway * Math.pow(along, 1.25) * (0.75 + 0.25 * Math.sin(time * 0.43 + 1));

  const point = (along: number, down: number) => {
    const angle = phase(along, down);
    const x =
      left +
      width * along +
      lean * down +
      amplitude(along) * 0.28 * Math.cos(angle);
    const y =
      top +
      height * down +
      amplitude(along) * Math.sin(angle) +
      droop * Math.pow(along, 1.8);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };

  const steps = 30;
  const edge: string[] = [];
  for (let i = 0; i <= steps; i++) edge.push(point(i / steps, 0));
  for (let i = 1; i < 6; i++) edge.push(point(1, i / 6));
  for (let i = steps; i >= 0; i--) edge.push(point(i / steps, 1));

  const scale = logoWidth / LOGO_WIDTH;
  const logoHeight = LOGO_HEIGHT * scale;
  const logo = LOGO_OUTLINE.map((outline) => {
    const points: string[] = [];
    for (let i = 0; i < outline.length; i += 2) {
      const down =
        0.5 + ((outline[i + 1] - LOGO_TOP) * scale - logoHeight / 2) / height;
      const along =
        logoCentre +
        (outline[i] * scale - logoWidth / 2 - lean * (down - 0.5)) / width;
      points.push(point(along, down));
    }
    return `M${points.join("L")}Z`;
  }).join("");

  const shade = Array.from({ length: LABEL_SHADE_STOPS }, (_, i) => {
    const along = i / (LABEL_SHADE_STOPS - 1);
    const facing = Math.cos(phase(along, 0.5)) * Math.pow(along, 0.7);
    const shadow = 0.24 * Math.pow(Math.max(0, facing), 1.4);
    return (0.025 + shadow + 0.05 * Math.max(0, -facing)).toFixed(3);
  });

  return { outline: `M${edge.join("L")}Z`, logo, shade };
}
