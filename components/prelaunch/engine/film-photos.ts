const LONGEST_LOAD = 30_000;
const FIRST_RETRY = 1000;
const SLOWEST_RETRY = 8000;

type Photo = { image: HTMLImageElement; startsAt: number; loaded: boolean };

/** Loads the film one photo at a time, in the order they are seen, and keeps trying if the connection drops. */
export class FilmPhotos {
  private readonly photos: Photo[];
  private readonly stop = new AbortController();

  constructor(images: HTMLImageElement[], onLoaded: () => void) {
    this.photos = images.map((image) => ({
      image,
      startsAt: Number(image.dataset.startsAt),
      loaded: false,
    }));
    void this.loadAll().then(() => {
      if (!this.stop.signal.aborted) onLoaded();
    });
  }

  get playableUntil() {
    return this.photos.find(({ loaded }) => !loaded)?.startsAt ?? Infinity;
  }

  dispose() {
    this.stop.abort();
  }

  private async loadAll() {
    let retryIn = FIRST_RETRY;
    while (!this.stop.signal.aborted) {
      const next = this.photos.find(({ loaded }) => !loaded);
      if (!next) return;
      if (await this.load(next)) {
        retryIn = FIRST_RETRY;
        continue;
      }
      await this.connectionOr(retryIn);
      retryIn = Math.min(SLOWEST_RETRY, retryIn * 2);
    }
  }

  private async load(photo: Photo) {
    const { image } = photo;
    const tooLong = new Promise<never>((_, reject) =>
      setTimeout(reject, LONGEST_LOAD),
    );
    image.src = image.dataset.photo!;
    try {
      await Promise.race([image.decode(), tooLong]);
    } catch {
      image.removeAttribute("src");
      return false;
    }
    photo.loaded = true;
    image.dataset.loaded = "";
    return true;
  }

  private connectionOr(delay: number) {
    return new Promise<void>((resolve) => {
      const done = () => {
        clearTimeout(timer);
        window.removeEventListener("online", done);
        resolve();
      };
      const timer = setTimeout(done, delay);
      window.addEventListener("online", done);
    });
  }
}
