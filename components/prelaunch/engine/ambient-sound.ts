export type SoundState = "idle" | "on" | "off";

const CROSSFADE_SECONDS = 3;
const UNLOCK_EVENTS = ["pointerup", "touchend", "click", "keydown"] as const;
const TOGGLE_GUARD = 500;

function createPlayer(source: string, preload: "none" | "auto") {
  const audio = new Audio();
  audio.preload = preload;
  audio.src = source;
  return audio;
}

export class AmbientSound {
  private readonly ambient: HTMLAudioElement[];
  private readonly zip: HTMLAudioElement;
  private current = 0;
  private state: SoundState = "idle";
  private unlocking = false;
  private unlockedAt = 0;

  constructor(
    sources: { ambient: string | null; zip: string },
    private readonly isZipOpening: () => boolean,
    private readonly onChange: (state: SoundState) => void,
  ) {
    this.ambient = sources.ambient
      ? [
          createPlayer(sources.ambient, "none"),
          createPlayer(sources.ambient, "none"),
        ]
      : [];
    this.zip = createPlayer(sources.zip, "auto");
    if (document.readyState === "complete") this.loadAmbient();
    else window.addEventListener("load", this.loadAmbient, { once: true });
    for (const name of UNLOCK_EVENTS) {
      window.addEventListener(name, this.unlock);
    }
    document.addEventListener("visibilitychange", this.handleVisibility);
  }

  toggle() {
    if (
      this.state === "idle" ||
      performance.now() - this.unlockedAt < TOGGLE_GUARD
    ) {
      return;
    }
    if (this.state === "on") {
      this.pauseAll();
      this.setState("off");
    } else {
      this.playAmbient();
      this.setState("on");
    }
  }

  playZip() {
    if (this.state !== "on") return;
    this.zip.currentTime = 0;
    void this.zip.play().catch(() => {});
  }

  keepLooping() {
    if (this.state !== "on") return;
    const player = this.ambient[this.current];
    if (!player?.duration) return;
    if (player.currentTime <= player.duration - CROSSFADE_SECONDS) return;
    this.current = 1 - this.current;
    this.ambient[this.current].currentTime = 0;
    this.playAmbient();
  }

  dispose() {
    window.removeEventListener("load", this.loadAmbient);
    this.stopListening();
    document.removeEventListener("visibilitychange", this.handleVisibility);
    this.pauseAll();
  }

  private readonly loadAmbient = () => {
    this.ambient.forEach((player) => (player.preload = "auto"));
  };

  private readonly unlock = async () => {
    if (this.unlocking) return;
    this.unlocking = true;
    const [main, ...others] = [...this.ambient, this.zip];
    const isZipMain = main === this.zip;
    const playZipNow = this.isZipOpening();
    others.forEach((player) =>
      this.prime(player, player === this.zip && playZipNow),
    );
    try {
      if (isZipMain) await this.prime(this.zip, playZipNow);
      else await main.play();
      this.stopListening();
      this.unlockedAt = performance.now();
      this.setState("on");
    } catch {
      this.unlocking = false;
    }
  };

  private async prime(player: HTMLAudioElement, keepPlaying: boolean) {
    player.muted = !keepPlaying;
    await player.play().catch(() => {});
    if (keepPlaying) return;
    player.pause();
    player.currentTime = 0;
    player.muted = false;
  }

  private readonly handleVisibility = () => {
    if (document.hidden) this.pauseAll();
    else if (this.state === "on") this.playAmbient();
  };

  private playAmbient() {
    void this.ambient[this.current]?.play().catch(() => {});
  }

  private pauseAll() {
    [...this.ambient, this.zip].forEach((player) => player.pause());
  }

  private stopListening() {
    for (const name of UNLOCK_EVENTS) {
      window.removeEventListener(name, this.unlock);
    }
  }

  private setState(state: SoundState) {
    this.state = state;
    this.onChange(state);
  }
}
