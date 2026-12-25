import type { CSSProperties } from "react";
import { Dot } from "@/components/dot";
import { Icon, IconShape, type IconName } from "@/components/icons";
import { reveal, segment } from "../reveal";
import styles from "./promises.module.css";

type Promise = {
  icon: IconName;
  lines: [string, string];
  dark: boolean;
  hang: number;
};

const PROMISES: Promise[] = [
  { icon: "hanger", lines: ["Clean,", "elevated style"], dark: true, hang: 70 },
  {
    icon: "heart",
    lines: ["Comfort from", "morning to night"],
    dark: false,
    hang: 130,
  },
  { icon: "bag", lines: ["A price that", "makes sense"], dark: true, hang: 90 },
];

function WebTag({ promise, index }: { promise: Promise; index: number }) {
  const { icon, lines, dark, hang } = promise;
  const eyelet = hang + 54;
  const knot = hang + 50;

  return (
    <div
      className={styles.drop}
      style={{ "--drop": segment(11.52 + index * 0.14, 0.4) } as CSSProperties}
    >
      <div
        className={`${styles.tag} ${dark ? styles.dark : styles.light}`}
        style={{ marginTop: hang, transformOrigin: `56px -${hang}px` }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 300 420"
          preserveAspectRatio="none"
          className={styles.card}
        >
          <path d="M1 1L299 103V419H1Z" stroke="#23221F" strokeWidth="1.6" />
          {!dark && (
            <path
              d="M14 21L286 114V406H14Z"
              stroke="#7D796E"
              strokeWidth="1.3"
              strokeDasharray="7 6"
            />
          )}
        </svg>
        <svg
          aria-hidden="true"
          width="60"
          height={hang + 62}
          viewBox={`0 0 60 ${hang + 62}`}
          className={styles.string}
          style={{ top: -hang }}
        >
          <path
            d={`M30 ${knot}C12 ${knot - 40} 24 40 30 0C36 40 48 ${knot - 40} 30 ${knot}`}
            fill="none"
            strokeWidth="2"
          />
          <circle cx="30" cy={eyelet} r="6" strokeWidth="1.8" />
        </svg>
        <div className={styles.content}>
          <Icon
            name={icon}
            size={84}
            stitchColor={dark ? "currentColor" : "#7D796E"}
          />
          <p>
            {lines.join(" ")}
            <Dot />
          </p>
        </div>
      </div>
    </div>
  );
}

export function PromisesWeb() {
  const shown = reveal({ from: 11.4, until: 12.97 });
  return (
    <section className="scene">
      <div data-fit className="stack">
        <h2 className={styles.title} style={shown}>
          What you can count on
          <Dot />
        </h2>
        <div style={{ opacity: shown.opacity }}>
          <div
            className={styles.rail}
            style={{ transform: `scaleX(${segment(11.4, 0.4)})` }}
          />
          <div className={styles.tags}>
            {PROMISES.map((promise, i) => (
              <WebTag key={promise.icon} promise={promise} index={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function PhoneTag({ promise, index }: { promise: Promise; index: number }) {
  const { icon, lines, dark } = promise;
  const ink = dark ? "#F5F4F0" : "#23221F";

  return (
    <g data-tag={index} visibility="hidden">
      <path
        data-part="card"
        filter="url(#tag-shadow)"
        fill={dark ? "#23221F" : "#F5F4F0"}
        stroke="#23221F"
        strokeWidth="1.5"
      />
      {!dark && (
        <path
          data-part="stitch"
          fill="none"
          stroke="#7D796E"
          strokeWidth="1.3"
          strokeDasharray="7 6"
        />
      )}
      <g data-part="content" color={ink} fill={ink}>
        <g transform="translate(-2 -30) scale(.62)">
          <IconShape name={icon} weight={4.2} stitchWeight={2.4} />
        </g>
        <text x="76" y="-7">
          {lines[0]}
        </text>
        <text x="76" y="22">
          {lines[1]}
          <tspan fill="#6FA895">.</tspan>
        </text>
      </g>
      <path data-part="string" fill="none" stroke="#6FA895" strokeWidth="1.8" />
      <circle
        data-part="eyelet"
        cx="44"
        r="4.6"
        fill="#F5F4F0"
        stroke="#6FA895"
        strokeWidth="1.6"
      />
    </g>
  );
}

export function PromisesPhone() {
  const label = PROMISES.map(({ lines }) => lines.join(" ")).join("; ");
  const frontToBack = PROMISES.map((promise, index) => ({
    promise,
    index,
  })).reverse();

  return (
    <section data-scene="promises" className={`scene ${styles.phone}`}>
      <h2 className={styles.title} style={reveal({ from: 11.2 })}>
        What you can
        <br />
        count on
        <Dot />
      </h2>
      <div className={styles.phoneTags} style={{ opacity: segment(11.2, 0.2) }}>
        <svg
          data-tags
          role="img"
          aria-label={label}
          viewBox="0 0 390 440"
          preserveAspectRatio="xMinYMid meet"
        >
          <filter
            id="tag-shadow"
            x="-15%"
            y="-25%"
            width="130%"
            height="180%"
            colorInterpolationFilters="sRGB"
          >
            <feDropShadow
              dx="4"
              dy="9"
              stdDeviation="8"
              floodColor="#23221F"
              floodOpacity=".22"
            />
          </filter>
          {frontToBack.map(({ promise, index }) => (
            <PhoneTag key={promise.icon} promise={promise} index={index} />
          ))}
          <rect
            x="20"
            width="350"
            height="3"
            fill="#23221F"
            style={{
              transform: `scaleX(${segment(11.2, 0.3)})`,
              transformOrigin: "20px 0",
            }}
          />
        </svg>
      </div>
    </section>
  );
}
