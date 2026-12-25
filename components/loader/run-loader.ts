export type LoaderOptions = {
  readyEvent: string;
  assets: string[];
};

/** Runs inline before the page's own scripts load, so it must not use anything from outside its body. */
export function runLoader({ readyEvent, assets }: LoaderOptions) {
  const PATIENCE = 800;
  const LONGEST_WAIT = 12_000;
  const LAST_STITCH_PAUSE = 300;
  const SLIDE = 1700;

  const root = document.documentElement;
  const hem = document.querySelector<SVGPathElement>("[data-loader-hem]");
  const needle = document.querySelector<SVGGElement>("[data-loader-needle]");
  if (!hem || !needle) return;

  const length = hem.getTotalLength();
  let sewn = 0;
  let last = performance.now();
  let ready = false;

  const loadedShare = () => {
    const scripts = [
      ...document.querySelectorAll<HTMLScriptElement>(
        'script[src^="/_next/"]:not([nomodule])',
      ),
    ].map((script) => script.src);
    const urls = [
      ...scripts,
      ...assets.map((asset) => new URL(asset, location.href).href),
    ];
    const loaded = urls.filter(
      (url) => performance.getEntriesByName(url).length > 0,
    );
    return loaded.length / urls.length;
  };

  const sew = () => {
    const at = sewn * length;
    const from = hem.getPointAtLength(at);
    const to = hem.getPointAtLength(Math.min(length, at + 1));
    const angle = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
    hem.style.strokeDashoffset = String(1 - sewn);
    if (sewn < 0.998) {
      needle.setAttribute(
        "transform",
        `translate(${from.x} ${from.y}) rotate(${angle})`,
      );
    }
  };

  const finish = (stage: "skip" | "open", duration: number) => {
    root.dataset.loader = stage;
    setTimeout(() => delete root.dataset.loader, duration);
  };

  const frame = (now: number) => {
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    const share = loadedShare();
    const done = (ready && share === 1) || now > LONGEST_WAIT;

    if (root.dataset.loader === "waiting") {
      if (done) return finish("skip", 300);
      if (now > PATIENCE) root.dataset.loader = "sewing";
    }

    const steady = 0.6 * (1 - Math.exp(-now / 6000));
    const target = done ? 1.01 : Math.max(steady, share * 0.92);
    sewn = Math.min(
      1,
      sewn + (target - sewn) * (1 - Math.exp(-elapsed * (done ? 6 : 2.5))),
    );
    sew();

    if (sewn === 1) {
      root.dataset.loader = "sewn";
      setTimeout(() => finish("open", SLIDE), LAST_STITCH_PAUSE);
      return;
    }
    requestAnimationFrame(frame);
  };

  window.addEventListener(readyEvent, () => (ready = true), { once: true });
  root.dataset.loader = "waiting";
  sew();
  requestAnimationFrame(frame);
}
