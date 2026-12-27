"use client";

import {
  type CSSProperties,
  memo,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { announceReady } from "@/components/loader/ready";
import { SOUNDS } from "@/lib/site";
import type { SoundState } from "./engine/ambient-sound";
import { Experience, type Zone } from "./engine/experience";
import { PHONE_JOURNEY, WEB_JOURNEY } from "./engine/pacing";
import { PHONE_MAX_WIDTH } from "./engine/timeline";
import { Closing } from "./sections/closing";
import { Feelings } from "./sections/feelings";
import { Hero } from "./sections/hero";
import { Look } from "./sections/look";
import { MeaningPhone, MeaningWeb } from "./sections/meaning";
import { PromisesPhone, PromisesWeb } from "./sections/promises";
import { TopBar } from "./sections/top-bar";
import { useCountdown } from "./use-countdown";
import { useSmallViewport } from "./use-small-viewport";
import { type Signup, useSignup } from "./use-signup";
import styles from "./prelaunch.module.css";

const PHONE_QUERY = `(max-width: ${PHONE_MAX_WIDTH}px)`;
const DEFAULT_ART_HEIGHT = 844;

function subscribeToLayout(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

function useIsPhone() {
  return useSyncExternalStore<boolean | null>(
    subscribeToLayout,
    () => matchMedia(PHONE_QUERY).matches,
    () => null,
  );
}

const Story = memo(function Story({ phone }: { phone: boolean }) {
  return (
    <>
      {phone ? <MeaningPhone /> : <MeaningWeb />}
      <Feelings phone={phone} />
      <Look phone={phone} />
      {phone ? <PromisesPhone /> : <PromisesWeb />}
    </>
  );
});

type StageProps = {
  phone: boolean;
  live: boolean;
  renderedAt: number;
  signup: Signup;
};

function Stage({ phone, live, renderedAt, signup }: StageProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const experience = useRef<Experience | null>(null);
  const [opening, setOpening] = useState(0);
  const [zone, setZone] = useState<Zone>("hero");
  const [sound, setSound] = useState<SoundState>("idle");
  const [artHeight, setArtHeight] = useState(DEFAULT_ART_HEIGHT);
  const countdown = useCountdown(renderedAt);
  const journey = phone ? PHONE_JOURNEY : WEB_JOURNEY;

  useEffect(() => {
    if (!live || !scroller.current) return;
    const current = new Experience(scroller.current, {
      phone,
      journey,
      sounds: SOUNDS,
      onOpening: setOpening,
      onZone: setZone,
      onSound: setSound,
      onArtHeight: setArtHeight,
    });
    experience.current = current;
    void announceReady();
    return () => current.dispose();
  }, [live, phone, journey]);

  useEffect(() => {
    experience.current?.fit();
  }, [signup.step, signup.error]);

  const returnToStart = () => experience.current?.returnToStart();

  return (
    <main
      ref={scroller}
      tabIndex={0}
      aria-label="MONO by H.S"
      className={styles.scroller}
    >
      <div
        className={styles.track}
        style={{ "--steps": journey.stops.length - 1 } as CSSProperties}
      >
        {journey.stops.map((stop, index) => (
          <span
            key={stop}
            className={styles.stop}
            style={{ "--index": index } as CSSProperties}
          />
        ))}
        <div className={styles.stage}>
          <canvas data-cloth aria-hidden="true" className={styles.cloth} />
          <Story phone={phone} />
          <div
            className={styles.hero}
            style={{ pointerEvents: zone === "hero" ? "auto" : "none" }}
            onFocus={() => experience.current?.keepHeroInView()}
          >
            <Hero
              phone={phone}
              opening={opening}
              artHeight={artHeight}
              countdown={countdown}
              signup={signup}
            />
          </div>
          <Closing
            active={zone === "footer"}
            onJoin={returnToStart}
            onFocus={() => experience.current?.keepFooterInView()}
          />
          <TopBar
            phone={phone}
            joinVisible={zone === "story"}
            sound={sound}
            onJoin={returnToStart}
            onToggleSound={() => experience.current?.toggleSound()}
          />
        </div>
      </div>
    </main>
  );
}

export function Prelaunch({ renderedAt }: { renderedAt: number }) {
  const isPhone = useIsPhone();
  const signup = useSignup();
  useSmallViewport();
  const live = isPhone !== null;

  return (
    <>
      {isPhone !== true && (
        <div className={styles.web}>
          <Stage
            phone={false}
            live={live}
            renderedAt={renderedAt}
            signup={signup}
          />
        </div>
      )}
      {isPhone !== false && (
        <div className={styles.phone}>
          <Stage phone live={live} renderedAt={renderedAt} signup={signup} />
        </div>
      )}
    </>
  );
}
