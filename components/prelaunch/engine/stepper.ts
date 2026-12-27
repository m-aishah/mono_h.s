const WHEEL_THRESHOLD = 12;
const GESTURE_GAP = 200;
const STEP_COOLDOWN = 650;
const NOTCH_COOLDOWN = 1000;
const NOTCH_DELTA = 100;
const SWIPE_SLOP = 6;
const SWIPE_DISTANCE = 36;
const DRAG_SHARE = 0.45;

const KEY_STEPS: Record<string, number> = {
  ArrowDown: 1,
  PageDown: 1,
  " ": 1,
  ArrowUp: -1,
  PageUp: -1,
  Home: -Infinity,
  End: Infinity,
};

type Swipe = { index: number; x: number; y: number; moved: number };

export class Stepper {
  private swipe: Swipe | null = null;
  private wheelTotal = 0;
  private lastWheel = 0;
  private lastDelta = 0;
  private lastStep = -Infinity;
  private lastDirection = 0;

  constructor(
    private readonly scroller: HTMLElement,
    private readonly stopCount: number,
    private readonly finishMoment: (steps: number) => boolean,
  ) {
    scroller.addEventListener("wheel", this.handleWheel, { passive: false });
    window.addEventListener("keydown", this.handleKey);
    scroller.addEventListener("touchstart", this.startSwipe, { passive: true });
    scroller.addEventListener("touchmove", this.followSwipe, {
      passive: false,
    });
    scroller.addEventListener("touchend", this.endSwipe);
    scroller.addEventListener("touchcancel", this.cancelSwipe);
  }

  get position() {
    if (this.swipe?.moved) return this.draggedPosition(this.swipe);
    const size = this.stepSize;
    return size ? this.scroller.scrollTop / size : 0;
  }

  goTo(index: number) {
    const bounded = Math.max(0, Math.min(this.stopCount - 1, index));
    this.scroller.scrollTop = bounded * this.stepSize;
  }

  dispose() {
    this.scroller.removeEventListener("wheel", this.handleWheel);
    window.removeEventListener("keydown", this.handleKey);
    this.scroller.removeEventListener("touchstart", this.startSwipe);
    this.scroller.removeEventListener("touchmove", this.followSwipe);
    this.scroller.removeEventListener("touchend", this.endSwipe);
    this.scroller.removeEventListener("touchcancel", this.cancelSwipe);
  }

  private get stepSize() {
    const { scrollHeight, clientHeight } = this.scroller;
    return (scrollHeight - clientHeight) / (this.stopCount - 1);
  }

  private move(steps: number) {
    if (this.finishMoment(steps)) return;
    this.goTo(Math.round(this.position) + steps);
  }

  private draggedPosition({ index, moved }: Swipe) {
    const share = moved / this.scroller.clientHeight;
    const drag = Math.max(-1, Math.min(1, share)) * DRAG_SHARE;
    return Math.max(0, Math.min(this.stopCount - 1, index + drag));
  }

  private readonly startSwipe = ({ touches }: TouchEvent) => {
    const [{ clientX: x, clientY: y }] = touches;
    this.swipe =
      touches.length === 1
        ? { index: Math.round(this.position), x, y, moved: 0 }
        : null;
  };

  private readonly followSwipe = (event: TouchEvent) => {
    const { swipe } = this;
    if (!swipe || event.touches.length > 1) return;
    const [{ clientX, clientY }] = event.touches;
    const down = swipe.y - clientY;
    const across = swipe.x - clientX;
    const isVertical =
      Math.abs(down) > SWIPE_SLOP && Math.abs(down) > Math.abs(across);
    if (!swipe.moved && !isVertical) return;
    if (event.cancelable) event.preventDefault();
    swipe.moved = down;
  };

  private readonly endSwipe = () => {
    const { swipe } = this;
    this.swipe = null;
    if (!swipe || Math.abs(swipe.moved) < SWIPE_DISTANCE) return;
    this.goTo(swipe.index + Math.sign(swipe.moved));
  };

  private readonly cancelSwipe = () => {
    this.swipe = null;
  };

  private readonly handleWheel = (event: WheelEvent) => {
    const isSideways = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    if (event.ctrlKey || !event.deltaY || isSideways) return;
    event.preventDefault();

    const now = event.timeStamp;
    const delta = event.deltaMode ? event.deltaY * 40 : event.deltaY;
    const isNewGesture = now - this.lastWheel > GESTURE_GAP;
    const isTurning = delta * this.lastDelta < 0;
    const isStronger = Math.abs(delta) > Math.abs(this.lastDelta) * 1.6 + 8;
    const isFading = Math.abs(delta) < Math.abs(this.lastDelta);
    const isGoingBack = delta * this.lastDirection < 0;
    this.lastWheel = now;
    this.lastDelta = delta;

    const sinceStep = now - this.lastStep;
    const isSpinning =
      Math.abs(delta) >= NOTCH_DELTA && !isFading && sinceStep > NOTCH_COOLDOWN;
    const canStep =
      isNewGesture || this.wheelTotal !== 0 || isSpinning || isStronger;
    if (!isGoingBack && (sinceStep < STEP_COOLDOWN || !canStep)) return;

    if (isNewGesture || isTurning) this.wheelTotal = 0;
    this.wheelTotal += delta;
    if (Math.abs(this.wheelTotal) < WHEEL_THRESHOLD) return;
    this.lastStep = now;
    this.lastDirection = Math.sign(delta);
    this.move(Math.sign(this.wheelTotal));
    this.wheelTotal = 0;
  };

  private readonly handleKey = (event: KeyboardEvent) => {
    const steps = KEY_STEPS[event.key];
    const isControl = (event.target as HTMLElement).closest("input, button, a");
    if (!steps || isControl || event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }
    event.preventDefault();
    this.move(event.shiftKey && event.key === " " ? -1 : steps);
  };
}
