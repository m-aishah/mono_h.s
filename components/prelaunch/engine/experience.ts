import { AmbientSound, type SoundState } from "./ambient-sound";
import { ClothRenderer } from "./cloth-renderer";
import { LogoFlight, WipedScene, artFrame } from "./cloth-wipe";
import { FilmPhotos } from "./film-photos";
import { GuidedScroll } from "./guided-scroll";
import { HangingTags } from "./hanging-tags";
import {
  LABEL_REST_TIME,
  drapeLabel,
  labelLayout,
  labelLogoPosition,
} from "./label-geometry";
import type { Journey } from "./pacing";
import { HERO_WIPE, PHONE_ART_WIDTH } from "./timeline";
import { phoneZipShift } from "./zip-geometry";

export type Zone = "hero" | "story" | "footer";

type Options = {
  phone: boolean;
  journey: Journey;
  sounds: { ambient: string | null; zip: string };
  onOpening: (opening: number) => void;
  onZone: (zone: Zone) => void;
  onSound: (state: SoundState) => void;
  onArtHeight: (height: number) => void;
};

const CLOSING_SHOT_AT = 18;
const ZIP_STARTS_AT = 0.1;
const LABEL_INTERVAL = 30;

const PHONE_WIPES = {
  hero: HERO_WIPE.phone,
  meaning: 2.9,
  feelings: 6.5,
  promises: 12.95,
};
const WEB_WIPES = { hero: HERO_WIPE.web };

const zoneAt = (progress: number): Zone =>
  progress < 0.7 ? "hero" : progress < 13.9 ? "story" : "footer";

const plainClothAt = (progress: number) => {
  if (progress > 13.2) return "sage";
  return progress > 3.15 && progress < 6.75 ? "ink" : "ivory";
};

export class Experience {
  private readonly canvas: HTMLCanvasElement | null;
  private readonly cloth: ClothRenderer | null;
  private readonly sound: AmbientSound;
  private readonly photos: FilmPhotos;
  private readonly scenes: WipedScene[] = [];
  private readonly flight: LogoFlight | null = null;
  private readonly tags: HangingTags | null = null;
  private readonly art: SVGSVGElement;
  private readonly swatch: HTMLCanvasElement | null;
  private readonly footer: HTMLElement | null;
  private readonly labelParts: {
    outlines: Element[];
    logo: Element | null;
    shades: Element[];
  };
  private readonly scroll: GuidedScroll;
  private readonly resizeObserver: ResizeObserver;
  private readonly reducedMotion = matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  private frameId = 0;
  private lastFrame = performance.now();
  private lastLabel = 0;
  private progress = 0;
  private applied = -1;
  private clock = 0;
  private filmTime = -1;
  private stir = 0;
  private opening = 0;
  private zone: Zone = "hero";
  private plainCloth = "";
  private artHeight = 0;

  constructor(
    private readonly scroller: HTMLElement,
    private readonly options: Options,
  ) {
    const find = <T extends Element>(name: string) =>
      scroller.querySelector<T>(`[data-${name}]`);
    const findAll = (name: string) => [
      ...scroller.querySelectorAll(`[data-${name}]`),
    ];

    const canvas = find<HTMLCanvasElement>("cloth");
    this.cloth = canvas && ClothRenderer.create(canvas, options.phone);
    this.canvas = canvas;
    this.swatch = find<HTMLCanvasElement>("swatch");
    this.footer = find<HTMLElement>("footer");
    this.labelParts = {
      outlines: findAll("label-outline"),
      logo: find("label-logo"),
      shades: findAll("label-shade"),
    };

    const wipes = options.phone ? PHONE_WIPES : WEB_WIPES;
    for (const [name, start] of Object.entries(wipes)) {
      const scene = scroller.querySelector<HTMLElement>(
        `[data-scene="${name}"]`,
      );
      if (scene) this.scenes.push(new WipedScene(scene, start));
    }
    const logo = find<HTMLElement>("logo");
    if (logo) this.flight = new LogoFlight(logo, wipes.hero);
    this.art = find<SVGSVGElement>("drag")!;

    if (options.phone) {
      const tags = find<SVGSVGElement>("tags");
      if (tags) this.tags = new HangingTags(tags);
    }

    this.scroll = new GuidedScroll(
      scroller,
      options.journey,
      this.reducedMotion,
    );
    this.sound = new AmbientSound(
      options.sounds,
      () => this.progress >= ZIP_STARTS_AT && this.progress < 1,
      options.onSound,
    );
    this.photos = new FilmPhotos(
      [...scroller.querySelectorAll<HTMLImageElement>("[data-photo]")],
      () => this.sound.loadAmbient(),
    );
    this.resizeObserver = new ResizeObserver(() => this.fit());
    this.resizeObserver.observe(scroller);
    void document.fonts.ready.then(() => this.fit());
    this.frameId = requestAnimationFrame(this.frame);
  }

  toggleSound() {
    this.sound.toggle();
  }

  returnToStart() {
    this.scroll.goToStart();
    this.progress = Math.min(this.progress, 1.3);
  }

  keepHeroInView() {
    if (this.progress > 0.7) this.scroll.goToStart();
  }

  keepFooterInView() {
    this.scroll.goToEnd();
  }

  fit() {
    const { scroller, options } = this;
    const height = scroller.clientHeight;
    if (!height) return;
    if (this.footer) {
      scroller.style.setProperty(
        "--footer-height",
        `${this.footer.offsetHeight}px`,
      );
    }
    this.updateArtHeight();

    const margin = options.phone ? 196 : 146;
    scroller.querySelectorAll<HTMLElement>("[data-fit]").forEach((element) => {
      shrinkToFit([element], height - margin);
    });

    const copy = scroller.querySelector<HTMLElement>("[data-hero-copy]");
    if (!copy) return;
    const style = getComputedStyle(copy);
    const parts = [...copy.children] as HTMLElement[];
    const gaps = parseFloat(style.rowGap || "0") * (parts.length - 1);
    const reserved = options.phone
      ? height < 700
        ? height * 0.33
        : scroller.clientWidth * 0.78
      : Math.min(92, height * 0.16);
    shrinkToFit(
      parts,
      height - reserved - parseFloat(style.paddingBottom) - gaps,
    );
  }

  dispose() {
    cancelAnimationFrame(this.frameId);
    this.resizeObserver.disconnect();
    this.scroll.dispose();
    this.photos.dispose();
    this.sound.dispose();
  }

  private readonly frame = (now: number) => {
    const elapsed = Math.min(0.1, Math.max(0, (now - this.lastFrame) / 1000));
    this.lastFrame = now;
    const previous = this.progress;
    this.progress = this.scroll.advance(previous, elapsed);
    const { progress } = this;

    if (progress !== this.applied) this.applyProgress();
    this.playFilm(elapsed);
    this.breathe(elapsed, previous);
    if (previous < ZIP_STARTS_AT && progress >= ZIP_STARTS_AT) {
      this.sound.playZip();
    }
    this.sound.keepLooping();
    if (!document.hidden) this.draw(now);
    this.frameId = requestAnimationFrame(this.frame);
  };

  private playFilm(elapsed: number) {
    const time = this.scroll.filmTime(
      this.progress,
      elapsed,
      this.photos.playableUntil,
    );
    if (time === this.filmTime) return;
    this.filmTime = time;
    this.scroller.style.setProperty("--film", `-${(time + 0.02).toFixed(3)}s`);
  }

  private applyProgress() {
    const { scroller, progress, options } = this;
    this.applied = progress;
    scroller.style.setProperty("--p", progress.toFixed(4));

    const opening = Math.round(Math.min(1.4, progress) * 200) / 200;
    if (opening !== this.opening) {
      this.opening = opening;
      options.onOpening(opening);
    }
    const zone = zoneAt(progress);
    if (zone !== this.zone) {
      this.zone = zone;
      options.onZone(zone);
    }
  }

  private breathe(elapsed: number, previous: number) {
    const speed = Math.abs(this.progress - previous) / Math.max(elapsed, 0.008);
    const gust = this.reducedMotion ? 0 : Math.min(1.1, speed * 0.35);
    this.stir += (gust - this.stir) * (1 - Math.exp(-elapsed * 2.2));
    if (!this.reducedMotion) this.clock += elapsed * (1 + this.stir * 0.9);
  }

  private draw(now: number) {
    const { progress, clock, scroller } = this;
    const time = LABEL_REST_TIME + clock;
    const labelIsDue =
      now - this.lastLabel > LABEL_INTERVAL &&
      (!this.reducedMotion || !this.lastLabel);

    if (progress < 1.3 && labelIsDue) {
      this.lastLabel = now;
      this.drawLabel(time);
    }
    if (progress > 11.1 && progress < 13.6) this.tags?.update(progress, time);

    const size = { width: scroller.clientWidth, height: scroller.clientHeight };
    const art = artFrame(this.art);
    this.scenes.forEach((scene) => scene.update(progress, clock, size, art));
    this.flight?.update(progress, this.logoOrigin(), size, art);
    this.showPlainCloth(!this.cloth?.isWorking);
    const swatch =
      progress < 11.6 && this.filmTime > CLOSING_SHOT_AT ? this.swatch : null;
    this.cloth?.draw(now, progress, clock, this.stir, swatch);
  }

  private showPlainCloth(show: boolean) {
    const cloth = show ? plainClothAt(this.progress) : "";
    if (cloth === this.plainCloth) return;
    this.plainCloth = cloth;
    this.scroller.dataset.plainCloth = cloth;
    if (this.canvas) this.canvas.style.visibility = show ? "hidden" : "";
  }

  private label() {
    return labelLayout(this.options.phone, phoneZipShift(this.artHeight));
  }

  private logoOrigin() {
    return labelLogoPosition(this.label());
  }

  private drawLabel(time: number) {
    const { outline, logo, shade } = drapeLabel(this.label(), time);
    this.labelParts.outlines.forEach((path) => path.setAttribute("d", outline));
    this.labelParts.logo?.setAttribute("d", logo);
    this.labelParts.shades.forEach((stop, i) =>
      stop.setAttribute("stop-opacity", shade[i]),
    );
  }

  private updateArtHeight() {
    const { clientWidth, clientHeight } = this.scroller;
    const height = Math.round((PHONE_ART_WIDTH * clientHeight) / clientWidth);
    if (height === this.artHeight) return;
    this.artHeight = height;
    this.options.onArtHeight(height);
  }
}

/** Older browsers report the size of a zoomed element as if it had no zoom. */
function measuresZoom() {
  const probe = document.createElement("div");
  probe.style.cssText = "position:absolute;width:1px;height:100px;zoom:0.5";
  document.body.append(probe);
  const { height } = probe.getBoundingClientRect();
  probe.remove();
  return height < 100;
}

function shrinkToFit(elements: HTMLElement[], room: number) {
  const apply = (zoom: number) => {
    const value = zoom < 0.995 ? String(Math.floor(zoom * 1000) / 1000) : "";
    elements.forEach((element) => (element.style.zoom = value));
  };
  apply(1);
  const includesZoom = measuresZoom();
  let zoom = 1;
  for (let i = 0; i < 4; i++) {
    const measured = elements.reduce(
      (total, element) => total + element.getBoundingClientRect().height,
      0,
    );
    const needed = includesZoom ? measured : measured * zoom;
    const ratio = room / needed;
    if (ratio >= 0.995) return;
    zoom *= ratio;
    apply(zoom);
  }
}
