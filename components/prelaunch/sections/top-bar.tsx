import { Logo, SoundIcon } from "@/components/icons";
import type { SoundState } from "../engine/ambient-sound";
import { segment } from "../reveal";
import styles from "./top-bar.module.css";

type TopBarProps = {
  phone: boolean;
  joinVisible: boolean;
  sound: SoundState;
  onJoin: () => void;
  onToggleSound: () => void;
};

const WEB = {
  logo: segment(0.96, 0.26),
  join: segment(0.98, 0.24),
  darkLogo: `${segment(3, 0.3)} * (1 - ${segment(6.6, 0.3)})`,
  darkSound: `${segment(3, 0.3)} * (1 - ${segment(6.6, 0.3)})`,
  sageSound: segment(13, 0.3),
  heroSound: segment(1.02, 0.26),
};

const PHONE = {
  logo: segment(0.5, 0.03),
  join: segment(1.06, 0.2),
  darkLogo: `${segment(3.1, 0.09)} * (1 - ${segment(6.7, 0.09)})`,
  darkSound: `${segment(2.95, 0.05)} * (1 - ${segment(6.55, 0.05)})`,
  sageSound: segment(12.99, 0.05),
  heroSound: segment(0.685, 0.04),
};

export function TopBar({
  phone,
  joinVisible,
  sound,
  onJoin,
  onToggleSound,
}: TopBarProps) {
  const cue = phone ? PHONE : WEB;
  const leaving = segment(13, 0.3);
  const soundLabel = sound === "off" ? "Turn sound on" : "Turn sound off";

  return (
    <div className={styles.bar}>
      <div data-logo className={styles.logo} style={{ opacity: cue.logo }}>
        <Logo
          style={{ opacity: `calc((1 - ${cue.darkLogo}) * (1 - ${leaving}))` }}
        />
        <Logo
          aria-hidden="true"
          className={styles.logoOnDark}
          style={{ opacity: `calc(${cue.darkLogo})` }}
        />
      </div>
      <button
        type="button"
        className={`button ${styles.join}`}
        style={{
          visibility: joinVisible ? "visible" : "hidden",
          opacity: `calc(${cue.join} * (1 - ${leaving}))`,
        }}
        onClick={onJoin}
      >
        Join the list
      </button>
      <button
        type="button"
        className={styles.sound}
        aria-label={soundLabel}
        title={soundLabel}
        style={{
          color: `color-mix(in srgb, var(--ivory) calc(max(${cue.darkSound}, ${cue.sageSound}, 1 - ${cue.heroSound}) * 100%), var(--ink))`,
        }}
        onClick={onToggleSound}
      >
        <SoundIcon muted={sound === "off"} />
      </button>
    </div>
  );
}
