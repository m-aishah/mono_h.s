import { SLANT, clamp01, easeSegment } from "./timeline";

const EDGE_STEPS = 48;
const DRAG = 64;
const FLIGHT = { ready: -0.15, settle: 0.42, end: 0.54 };

type Size = { width: number; height: number };
type LogoOrigin = { x: number; y: number; width: number };
export type ArtFrame = { left: number; scale: number };
type Phase = "before" | "during" | "after";

function hemPosition(
  cover: number,
  y: number,
  aspect: number,
  rippleTime?: number,
) {
  const motion = Math.sin(3.1416 * cover);
  const ripples =
    rippleTime === undefined
      ? 0
      : 0.02 * Math.sin(y * 8 - rippleTime * 1.5 + cover * 13) +
        0.008 * Math.sin(y * 19 + rippleTime * 2.1 + cover * 21);
  return (
    1.16 +
    (-SLANT * aspect - 1.32) * cover +
    motion * (0.055 * Math.sin(y * 3.4 + cover * 5 - 0.6) + ripples) +
    SLANT * y * aspect
  );
}

/** Where the hero drawing sits on screen, matching its xMaxYMin slice. */
export function artFrame(svg: SVGSVGElement): ArtFrame {
  const box = svg.parentElement!;
  const { width, height } = svg.viewBox.baseVal;
  const scale = Math.max(box.clientWidth / width, box.clientHeight / height);
  return { left: box.offsetLeft + box.clientWidth - width * scale, scale };
}

const softLimit = (value: number, softness: number) =>
  value > 40 * softness
    ? value
    : softness * Math.log1p(Math.exp(value / softness));

export class WipedScene {
  private phase: Phase = "before";
  private readonly drag: HTMLElement | SVGElement | null;
  private readonly shadow: SVGPathElement | null;

  constructor(
    private readonly scene: HTMLElement,
    private readonly start: number,
  ) {
    this.drag = scene.querySelector("[data-drag]");
    this.shadow = scene.querySelector("[data-hem-shadow]");
  }

  update(progress: number, clock: number, size: Size, art: ArtFrame) {
    const cover = easeSegment(progress, this.start, 0.5);
    const phase: Phase =
      cover <= 0.0005 ? "before" : cover >= 0.9995 ? "after" : "during";
    if (phase !== "during" && phase === this.phase) return;
    this.phase = phase;

    const drag = DRAG * cover * cover;
    if (this.drag) {
      this.drag.style.transform = `translate3d(${(-drag).toFixed(1)}px, 0, 0)`;
    }
    if (phase !== "during") {
      this.scene.style.clipPath =
        phase === "before" ? "none" : "inset(0 100% 0 0)";
      this.shadow?.setAttribute("d", "");
      return;
    }

    const aspect = size.height / size.width;
    const edge: string[] = [];
    const shadow: string[] = [];
    for (let i = 0; i <= EDGE_STEPS; i++) {
      const y = i / EDGE_STEPS;
      const x = hemPosition(cover, y, aspect, 20 + clock);
      edge.push(`${Math.max(0, x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`);
      shadow.push(
        `${((x * size.width + drag - art.left) / art.scale - 5).toFixed(1)} ${((y * size.height) / art.scale).toFixed(1)}`,
      );
    }
    this.scene.style.clipPath = `polygon(0 0, ${edge.join(", ")}, 0 100%)`;
    if (this.shadow) {
      this.shadow.setAttribute("d", `M${shadow.join("L")}`);
      this.shadow.style.opacity = (0.2 * Math.sin(Math.PI * cover)).toFixed(3);
    }
  }
}

export class LogoFlight {
  private moved = false;

  constructor(
    private readonly logo: HTMLElement,
    private readonly start: number,
  ) {}

  update(progress: number, origin: LogoOrigin, size: Size, art: ArtFrame) {
    const { ready, settle, end } = FLIGHT;
    const elapsed = progress - this.start;
    if (elapsed > end) {
      if (this.moved) this.logo.style.transform = "";
      this.moved = false;
      return;
    }
    if (elapsed < ready) return;
    this.moved = true;

    const { logo } = this;
    const parent = logo.offsetParent as HTMLElement;
    const homeX = logo.offsetLeft + parent.offsetLeft + logo.offsetWidth / 2;
    const homeY = logo.offsetTop + parent.offsetTop + logo.offsetHeight / 2;
    const cover = easeSegment(progress, this.start, 0.5);
    const startX = art.left + origin.x * art.scale - DRAG * cover * cover;
    const startY = origin.y * art.scale;
    const travel = Math.max(1, startX - homeX);
    const halfWidth = (origin.width * art.scale) / 2;
    const aspect = size.height / size.width;

    let x = startX;
    let y = startY;
    for (let i = 0; i < 4; i++) {
      const carriedTo =
        hemPosition(cover, y / size.height, aspect) * size.width +
        26 * art.scale +
        halfWidth;
      x = startX - softLimit(startX - carriedTo, 11);
      x = homeX + softLimit(x - homeX, 9);
      const share = clamp01((startX - x) / travel);
      y = startY + (homeY - startY) * share * share * (3 - 2 * share);
    }

    const arrived = clamp01((startX - x) / travel);
    const pending = 1 - clamp01((elapsed - settle) / (end - settle));
    const growth =
      ((origin.width * art.scale) / logo.offsetWidth - 1) * (1 - arrived);
    logo.style.transform =
      `translate3d(${((x - homeX) * pending).toFixed(2)}px, ${((y - homeY) * pending).toFixed(2)}px, 0)` +
      ` scale(${(1 + growth * pending).toFixed(4)})`;
  }
}
