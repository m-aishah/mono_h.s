import type { CSSProperties } from "react";
import { Dot } from "@/components/dot";
import { reveal, segment } from "../reveal";
import styles from "./meaning.module.css";

const WORDS_LABEL = "Monochrome and kimono. Both words share mono.";

const MEANINGS = [
  {
    word: "Monochrome",
    text: "Always put together. Everything lines up, so your look feels finished.",
    from: 1.7,
  },
  {
    word: "Kimono",
    text: "Clean lines and easy shapes that move with you.",
    from: 1.83,
  },
  {
    word: "Together",
    text: "Japandi calm, chic and classy, for women and men.",
    from: 1.96,
  },
];

export function MeaningWeb() {
  const show = (from: number, motion?: { rise?: number; shift?: number }) =>
    reveal({ from, until: 2.77, ...motion });

  return (
    <section className="scene">
      <div data-fit className="stack">
        <h2 className="eyebrow" style={show(0.82)}>
          What is MONO?
        </h2>
        <div role="img" aria-label={WORDS_LABEL} className={styles.words}>
          <span />
          <span style={show(0.86)}>mono</span>
          <span
            className={styles.half}
            style={show(1.1, { rise: 0, shift: 5 })}
          >
            chrome
          </span>
          <span
            className={styles.half}
            style={show(1.46, { rise: 0, shift: -5 })}
          >
            ki
          </span>
          <span style={show(1.34)}>mono</span>
          <span style={show(1.46, { rise: 0 })}>
            <Dot />
          </span>
        </div>
        <div className={styles.meanings}>
          {MEANINGS.map(({ word, text, from }) => (
            <div key={word} style={show(from)}>
              <h3>{word}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const CHROME = { from: 1.2, until: 1.72 };
const KI = { from: 1.86, until: 2.3 };

const PHONE_MEANINGS = [
  { text: MEANINGS[0].text, from: 1.26, until: 1.72 },
  { text: MEANINGS[1].text, from: 1.92, until: 2.3 },
  {
    text: "Japandi calm, chic and classy. For women and men.",
    from: 2.5,
    until: 3.78,
  },
];

function slideIn(
  { from, until }: { from: number; until: number },
  distance: number,
): CSSProperties {
  const enter = segment(from, 0.14);
  const exit = segment(until, 0.14);
  return {
    opacity: `calc(${enter} * (1 - ${exit}))`,
    transform: `translate3d(calc((1 - ${enter} + ${exit}) * ${distance}vw), 0, 0)`,
  };
}

function swapText({ from, until }: { from: number; until: number }) {
  const enter = segment(from, 0.16);
  const exit = segment(until, 0.12);
  return {
    opacity: `calc(${enter} * (1 - ${exit}))`,
    transform: `translate3d(0, calc((1 - ${enter}) * 18px - ${exit} * 14px), 0)`,
  };
}

export function MeaningPhone() {
  return (
    <section data-scene="meaning" className={`scene ${styles.phone}`}>
      <div className={styles.phoneStack}>
        <h2 className="eyebrow" style={{ opacity: segment(0.92, 0.1) }}>
          What is MONO?
        </h2>
        <div
          role="img"
          aria-label={WORDS_LABEL}
          className={styles.phoneWord}
          style={{
            transform: `translate3d(calc((${segment(1.76, 0.2)} - ${segment(2.34, 0.2)}) * 0.65em), 0, 0)`,
          }}
        >
          <span
            className={`${styles.half} ${styles.before}`}
            style={slideIn(KI, -6)}
          >
            ki
          </span>
          <span
            style={{
              opacity: segment(0.95, 0.1),
              transform: `translate3d(calc((1 - ${segment(0.95, 0.16)}) * 7vw), 0, 0)`,
            }}
          >
            mono
          </span>
          <span
            className={`${styles.half} ${styles.after}`}
            style={slideIn(CHROME, 8)}
          >
            chrome
          </span>
          <span
            className={styles.after}
            style={{ opacity: segment(KI.from, 0.14) }}
          >
            <Dot />
          </span>
        </div>
        <div
          className={styles.stitch}
          style={{ transform: `scaleX(${segment(1.2, 0.2)})` }}
        />
        <div className={styles.swap}>
          {PHONE_MEANINGS.map((meaning) => (
            <p key={meaning.text} style={swapText(meaning)}>
              {meaning.text}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
