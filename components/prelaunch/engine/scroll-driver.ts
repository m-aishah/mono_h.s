import { STOPS, progressAtStop, stepTowards } from "./pacing";
import { Stepper } from "./stepper";
import { TIMELINE_END, clamp01 } from "./timeline";

const FILM_SECONDS = 21.15;
const CUT_MARGIN = 0.05;

export interface ScrollDriver {
  advance(progress: number, elapsed: number): number;
  filmTime(progress: number, elapsed: number, playableUntil: number): number;
  goToStart(): void;
  goToEnd(): void;
  dispose(): void;
}

export class FreeScroll implements ScrollDriver {
  private static readonly film = { start: 7.1, length: 3.9 };

  constructor(
    private readonly scroller: HTMLElement,
    private readonly reducedMotion: boolean,
  ) {}

  advance(progress: number, elapsed: number) {
    const { scrollTop, scrollHeight, clientHeight } = this.scroller;
    const distance = scrollHeight - clientHeight;
    const target = distance > 0 ? (scrollTop / distance) * TIMELINE_END : 0;
    const gap = target - progress;
    if (this.reducedMotion || Math.abs(gap) < 0.0008) return target;
    return progress + gap * (1 - Math.exp(-elapsed * 9));
  }

  filmTime(progress: number) {
    const { start, length } = FreeScroll.film;
    return clamp01((progress - start) / length) * FILM_SECONDS;
  }

  goToStart() {
    this.scroller.scrollTop = 0;
  }

  goToEnd() {
    this.scroller.scrollTop = this.scroller.scrollHeight;
  }

  dispose() {}
}

export class GuidedScroll implements ScrollDriver {
  private static readonly film = { from: 6.95, until: 11.4, speed: 1.3 };

  private readonly stepper: Stepper;
  private time = 0;

  constructor(
    scroller: HTMLElement,
    private readonly reducedMotion: boolean,
  ) {
    this.stepper = new Stepper(scroller, STOPS.length);
  }

  advance(progress: number, elapsed: number) {
    const target = progressAtStop(this.stepper.position);
    return stepTowards(progress, target, elapsed, this.reducedMotion);
  }

  filmTime(progress: number, elapsed: number, playableUntil: number) {
    const { from, until, speed } = GuidedScroll.film;
    const playing = progress > from && progress < until;
    const end = Math.min(FILM_SECONDS, Math.max(0, playableUntil - CUT_MARGIN));
    this.time = playing ? Math.min(end, this.time + elapsed * speed) : 0;
    return this.time;
  }

  goToStart() {
    this.stepper.goTo(0);
  }

  goToEnd() {
    this.stepper.goTo(STOPS.length - 1);
  }

  dispose() {
    this.stepper.dispose();
  }
}
