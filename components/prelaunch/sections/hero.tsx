import { Dot } from "@/components/dot";
import { LAUNCH } from "@/lib/site";
import { reveal, segment } from "../reveal";
import type { Signup } from "../use-signup";
import type { useCountdown } from "../use-countdown";
import { SignupForm } from "./signup-form";
import { Zip } from "./zip";
import styles from "./hero.module.css";

const OPENING_DONE = 1.38;

type HeroProps = {
  phone: boolean;
  opening: number;
  artHeight: number;
  countdown: ReturnType<typeof useCountdown>;
  signup: Signup;
};

export function Hero({
  phone,
  opening,
  artHeight,
  countdown,
  signup,
}: HeroProps) {
  const exit = phone
    ? { until: 0.17, exitLength: 0.29 }
    : { until: 0.2, exitLength: 0.42 };

  return (
    <section {...(!phone && { "data-scene": "hero" })} className={styles.hero}>
      <div
        data-hero-copy
        className={styles.copy}
        style={reveal({ from: -1, lift: 4, ...exit })}
      >
        <div className={styles.intro}>
          <h1>
            Elevate your
            <br />
            everyday look
            <Dot />
          </h1>
          <p>
            Comfortable, cool basics that become part of what you wear every
            day. For women and men.
          </p>
        </div>
        <div className={styles.launch}>
          <div className={styles.date}>
            <span>First drop, {LAUNCH.date}</span>
            <span>{LAUNCH.time}</span>
          </div>
          <div
            role="timer"
            aria-label="Time until MONO opens"
            className={styles.timer}
          >
            {countdown.units.map(({ label, value }) => (
              <div key={label}>
                <div>{value}</div>
                <div>{label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className={styles.signup}>
          <SignupForm signup={signup} phone={phone} />
        </div>
      </div>
      <div
        {...(phone && { "data-scene": "hero" })}
        className={styles.art}
        style={{
          opacity: `calc(1 - ${segment(1.2, 0.01)})`,
          visibility: opening >= OPENING_DONE ? "hidden" : "visible",
        }}
      >
        <Zip
          phone={phone}
          opening={opening}
          artHeight={artHeight}
          daysLeft={countdown.daysLeft}
        />
      </div>
    </section>
  );
}
