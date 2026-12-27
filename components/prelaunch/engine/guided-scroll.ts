import { type Journey, progressAtStop, stepTowards } from "./pacing";
import { Stepper } from "./stepper";

const FILM_SECONDS = 21.15;
const CUT_MARGIN = 0.05;
const NEARLY_DONE = 0.25;

export class GuidedScroll {
  private static readonly film = { from: 6.95, until: 11.4, speed: 1.3 };

  private readonly stepper: Stepper;
  private time = 0;
  private remaining = 0;
  private hurry = false;

  constructor(
    scroller: HTMLElement,
    private readonly journey: Journey,
    private readonly reducedMotion: boolean,
  ) {
    this.stepper = new Stepper(
      scroller,
      journey.stops.length,
      this.finishMoment,
    );
  }

  advance(progress: number, elapsed: number) {
    const { journey, hurry, reducedMotion } = this;
    const target = progressAtStop(journey, this.stepper.position);
    const next = stepTowards(
      journey,
      progress,
      target,
      elapsed,
      hurry,
      reducedMotion,
    );
    this.remaining = target - next;
    if (this.remaining <= 0) this.hurry = false;
    return next;
  }

  filmTime(progress: number, elapsed: number, playableUntil: number) {
    const { from, until, speed } = GuidedScroll.film;
    const playing = progress > from && progress < until;
    const end = Math.min(FILM_SECONDS, Math.max(0, playableUntil - CUT_MARGIN));
    this.time = playing ? Math.min(end, this.time + elapsed * speed) : 0;
    return this.time;
  }

  /** Scrolling on while a moment is still playing finishes it first, so nothing is skipped. */
  private readonly finishMoment = (steps: number) => {
    if (steps !== 1 || this.remaining < NEARLY_DONE) return false;
    this.hurry = true;
    return true;
  };

  goToStart() {
    this.stepper.goTo(0);
  }

  goToEnd() {
    this.stepper.goTo(this.journey.stops.length - 1);
  }

  dispose() {
    this.stepper.dispose();
  }
}
