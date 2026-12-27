import { Dot } from "@/components/dot";
import { Logo } from "@/components/icons";
import { reveal } from "../reveal";
import { CHAPTERS, FILM_KEYFRAMES, SHOTS, scrubbed } from "./film";
import styles from "./look.module.css";

function Film() {
  return (
    <div className={styles.frame}>
      <div className={styles.film}>
        {SHOTS.map(({ src, alt, origin, startsAt }, i) => (
          <div key={src} style={{ animation: scrubbed(`shot-${i}`) }}>
            <img
              data-photo={src}
              data-starts-at={startsAt}
              alt={alt}
              decoding="async"
              style={{
                animation: scrubbed(`zoom-${i}`),
                transformOrigin: origin,
              }}
            />
          </div>
        ))}
        <div
          className={styles.closing}
          style={{ animation: scrubbed("shot-closing") }}
        >
          <canvas data-swatch aria-hidden="true" />
          <Logo />
        </div>
      </div>
    </div>
  );
}

export function Look({ phone }: { phone: boolean }) {
  const line = (
    <p>
      You’ll know it when you see it. Put together, never overdone. That’s MONO.
    </p>
  );

  return (
    <section className={`scene ${styles.look}`}>
      <style>{FILM_KEYFRAMES}</style>
      <div {...(!phone && { "data-fit": true })} className={styles.fit}>
        <div
          className={styles.layout}
          style={reveal({ from: 6.85, until: 11.12 })}
        >
          <div className={styles.words}>
            <h2 className="eyebrow">This is the look</h2>
            <ul>
              {CHAPTERS.map(({ word }, i) => (
                <li
                  key={word}
                  style={{
                    animation: scrubbed(phone ? `word-swap-${i}` : `word-${i}`),
                  }}
                >
                  {word}
                  <Dot />
                </li>
              ))}
            </ul>
            {!phone && line}
          </div>
          <Film />
          {phone && line}
        </div>
      </div>
    </section>
  );
}
