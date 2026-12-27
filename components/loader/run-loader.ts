export type LoaderOptions = {
  readyEvent: string;
  assets: string[];
};

/** Runs inline before the page's own scripts load, so it must not use anything from outside its body. */
export function runLoader({ readyEvent, assets }: LoaderOptions) {
  const PATIENCE = 800;
  const LONGEST_WAIT_FOR_PICTURES = 12_000;
  const LONGEST_WAIT = 40_000;
  const START_UP_TIME = 5000;
  const LONGEST_DOWNLOAD = 30_000;
  const RETRY = 1500;
  const MOST_REPAIRS = 3;
  const REPAIRS = "mono:repairs";
  const PAGE_FILES =
    'script[src^="/_next/"]:not([nomodule]), link[rel="stylesheet"]';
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
  let repairing = false;

  const pageFiles = () =>
    [
      ...document.querySelectorAll<HTMLScriptElement | HTMLLinkElement>(
        PAGE_FILES,
      ),
    ].map((file) => ("src" in file ? file.src : file.href));

  const countRepair = () => {
    try {
      const count = Number(sessionStorage.getItem(REPAIRS)) + 1;
      sessionStorage.setItem(REPAIRS, String(count));
      return count <= MOST_REPAIRS;
    } catch {
      return false;
    }
  };

  const download = async (url: string) => {
    while (true) {
      const request = new AbortController();
      const timer = setTimeout(() => request.abort(), LONGEST_DOWNLOAD);
      try {
        const response = await fetch(url, { signal: request.signal });
        await response.arrayBuffer();
        return;
      } catch {
        await new Promise((resolve) => setTimeout(resolve, RETRY));
      } finally {
        clearTimeout(timer);
      }
    }
  };

  /** A lost file never comes back by itself, so fetch it again and start the page over with everything in place. */
  const repair = async () => {
    if (repairing || !countRepair()) return;
    repairing = true;
    await Promise.all(pageFiles().map(download));
    location.reload();
  };

  const isLost = (link: HTMLLinkElement) => {
    try {
      return !link.sheet?.cssRules.length;
    } catch {
      return true;
    }
  };

  const watchForLostFiles = () => {
    window.addEventListener(
      "error",
      ({ target }) => {
        if (target instanceof Element && target.matches(PAGE_FILES)) {
          void repair();
        }
      },
      true,
    );
    window.addEventListener("load", () =>
      setTimeout(() => !ready && repair(), START_UP_TIME),
    );
    const styles = document.querySelectorAll<HTMLLinkElement>(
      'link[rel="stylesheet"]',
    );
    if ([...styles].some(isLost)) {
      void repair();
      if (repairing) document.body.style.visibility = "hidden";
    }
  };

  const loadedShare = () => {
    const urls = [
      ...pageFiles(),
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
    const isReady = ready && (share === 1 || now > LONGEST_WAIT_FOR_PICTURES);
    if (!ready && now > LONGEST_WAIT) void repair();
    const done = !repairing && (isReady || now > LONGEST_WAIT);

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

  const handleReady = () => {
    ready = true;
    if (repairing) return;
    try {
      sessionStorage.removeItem(REPAIRS);
    } catch {}
  };

  window.addEventListener(readyEvent, handleReady, { once: true });
  watchForLostFiles();
  root.dataset.loader = "waiting";
  sew();
  requestAnimationFrame(frame);
}
