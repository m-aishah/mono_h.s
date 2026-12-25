import { PHONE_ART_WIDTH, SLANT, clamp01, easeSegment } from "./timeline";

const EDGE_STEPS = 48;
const DRAG = 64;
const FLIGHT_END = 1.14;

type Size = { width: number; height: number };
type LogoOrigin = { x: number; y: number; width: number };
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

const softLimit = (value: number, softness: number) =>
  softness *
  Math.log(1 + Math.exp(Math.max(-40, Math.min(40, value / softness))));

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

  update(progress: number, clock: number, size: Size) {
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
    const unit = PHONE_ART_WIDTH / size.width;
    const edge: string[] = [];
    const shadow: string[] = [];
    for (let i = 0; i <= EDGE_STEPS; i++) {
      const y = i / EDGE_STEPS;
      const x = hemPosition(cover, y, aspect, 20 + clock);
      edge.push(`${Math.max(0, x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`);
      shadow.push(
        `${(x * PHONE_ART_WIDTH - 5 + drag * unit).toFixed(1)} ${(y * PHONE_ART_WIDTH * aspect).toFixed(1)}`,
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

  constructor(private readonly logo: HTMLElement) {}

  update(progress: number, origin: LogoOrigin, size: Size) {
    if (progress > FLIGHT_END) {
      if (this.moved) this.logo.style.transform = "";
      this.moved = false;
      return;
    }
    if (progress < 0.45) return;
    this.moved = true;

    const { logo } = this;
    const parent = logo.offsetParent as HTMLElement;
    const unit = size.width / PHONE_ART_WIDTH;
    const homeX = logo.offsetLeft + parent.offsetLeft + logo.offsetWidth / 2;
    const homeY = logo.offsetTop + parent.offsetTop + logo.offsetHeight / 2;
    const cover = easeSegment(progress, 0.6, 0.5);
    const startX = origin.x * unit - DRAG * cover * cover;
    const startY = origin.y * unit;
    const travel = Math.max(1, startX - homeX);
    const halfWidth = (origin.width * unit) / 2;
    const aspect = size.height / size.width;

    let x = startX;
    let y = startY;
    for (let i = 0; i < 4; i++) {
      const carriedTo =
        hemPosition(cover, y / size.height, aspect) * size.width +
        26 * unit +
        halfWidth;
      x = startX - softLimit(startX - carriedTo, 11);
      x = homeX + softLimit(x - homeX, 9);
      const share = clamp01((startX - x) / travel);
      y = startY + (homeY - startY) * share * share * (3 - 2 * share);
    }

    const arrived = clamp01((startX - x) / travel);
    const pending = 1 - clamp01((progress - 1.02) / 0.12);
    const growth =
      ((origin.width * unit) / logo.offsetWidth - 1) * (1 - arrived);
    logo.style.transform =
      `translate3d(${((x - homeX) * pending).toFixed(2)}px, ${((y - homeY) * pending).toFixed(2)}px, 0)` +
      ` scale(${(1 + growth * pending).toFixed(4)})`;
  }
}
