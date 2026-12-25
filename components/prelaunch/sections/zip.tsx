import { useId, useMemo } from "react";
import {
  LABEL_REST_TIME,
  drapeLabel,
  labelLayout,
} from "../engine/label-geometry";
import { phoneZipShift, zipGeometry } from "../engine/zip-geometry";
import { segment } from "../reveal";
import styles from "./hero.module.css";

type ZipProps = {
  phone: boolean;
  opening: number;
  artHeight: number;
  daysLeft: number;
};

const DESCRIPTION =
  "A MONO by H.S label slipping out of a zip that is opening along a slant to show a hint of pleated fabric. It opens a little more every day until launch.";

export function Zip({ phone, opening, artHeight, daysLeft }: ZipProps) {
  const prefix = useId();
  const id = (name: string) => `${prefix}${name}`;
  const url = (name: string) => `url(#${id(name)})`;

  const zip = useMemo(
    () => zipGeometry({ phone, opening, artHeight, daysLeft }),
    [phone, opening, artHeight, daysLeft],
  );
  const label = useMemo(
    () =>
      drapeLabel(labelLayout(phone, phoneZipShift(artHeight)), LABEL_REST_TIME),
    [phone, artHeight],
  );

  const { unit } = zip;
  const hem = 1.5 * Math.max(unit, 0.7);

  return (
    <svg
      data-drag
      role="img"
      aria-label={DESCRIPTION}
      viewBox={zip.viewBox}
      preserveAspectRatio="xMaxYMin slice"
    >
      <defs>
        <clipPath id={id("label-area")}>
          <path d={zip.labelClip} />
        </clipPath>
        <clipPath id={id("label")}>
          <path data-label-outline d={label.outline} />
        </clipPath>
        <clipPath id={id("right-cloth")}>
          <path d={zip.rightCloth} />
        </clipPath>
        <clipPath id={id("inside")}>
          <path d={zip.inside} />
        </clipPath>
        <filter
          id={id("tuck-blur")}
          x="-60%"
          y="-30%"
          width="220%"
          height="160%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation={7 * unit} />
        </filter>
        <filter
          id={id("inside-blur")}
          x="-60%"
          y="-30%"
          width="220%"
          height="160%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation={phone ? 9 : 12} />
        </filter>
        <filter
          id={id("label-shadow")}
          x="-20%"
          y="-30%"
          width="140%"
          height="190%"
          colorInterpolationFilters="sRGB"
        >
          <feDropShadow
            dx="5"
            dy="9"
            stdDeviation="6"
            floodColor="#23221F"
            floodOpacity=".45"
          />
        </filter>
        <filter
          id={id("cloth-shadow")}
          x="-40%"
          y="-20%"
          width="180%"
          height="150%"
          colorInterpolationFilters="sRGB"
        >
          <feDropShadow
            dx="-3"
            dy="5"
            stdDeviation="7"
            floodColor="#23221F"
            floodOpacity=".22"
          />
        </filter>
        <filter
          id={id("teeth-shadow")}
          x="-20%"
          y="-10%"
          width="140%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          <feDropShadow
            dx="1.5"
            dy="2.5"
            stdDeviation="1.4"
            floodColor="#23221F"
            floodOpacity=".5"
          />
        </filter>
        <filter
          id={id("pull-shadow")}
          x="-150%"
          y="-60%"
          width="400%"
          height="260%"
          colorInterpolationFilters="sRGB"
        >
          <feDropShadow
            dx="5"
            dy="9"
            stdDeviation="5"
            floodColor="#23221F"
            floodOpacity=".45"
          />
        </filter>
        <linearGradient id={id("label-shade")} x1="0" y1="0" x2="1" y2=".10">
          {label.shade.map((opacity, i) => (
            <stop
              key={i}
              data-label-shade
              offset={(i / (label.shade.length - 1)).toFixed(3)}
              stopColor="#4A463C"
              stopOpacity={opacity}
            />
          ))}
        </linearGradient>
        <linearGradient id={id("metal")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#77746C" />
          <stop offset=".22" stopColor="#F4F2EC" />
          <stop offset=".48" stopColor="#B7B4AB" />
          <stop offset=".74" stopColor="#DAD7CF" />
          <stop offset="1" stopColor="#6B685F" />
        </linearGradient>
        <linearGradient id={id("bridge")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F3F1EB" />
          <stop offset=".5" stopColor="#B0ADA4" />
          <stop offset="1" stopColor="#7D7A71" />
        </linearGradient>
      </defs>

      <g filter={url("cloth-shadow")}>
        <g clipPath={url("right-cloth")}>
          <image
            href="/cloth/sage.webp"
            width="100%"
            height="100%"
            preserveAspectRatio="xMidYMid slice"
          />
        </g>
      </g>
      <g clipPath={url("inside")}>
        <image
          href="/cloth/pleats.webp"
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid slice"
        />
        <path
          d={zip.inside}
          fill="none"
          stroke="#23221F"
          strokeOpacity=".5"
          strokeWidth={phone ? 20 : 26}
          filter={url("inside-blur")}
        />
      </g>

      <g fill="none">
        <path d={zip.leftTape} stroke="#DEDBD2" strokeWidth={14 * unit} />
        <path d={zip.rightTape} stroke="#8F8B7F" strokeWidth={14 * unit} />
        <path
          d={zip.leftHem}
          stroke="#23221F"
          strokeOpacity=".2"
          strokeWidth={hem}
          filter={url("teeth-shadow")}
        />
        <path
          d={zip.rightHem}
          stroke="#23221F"
          strokeOpacity=".3"
          strokeWidth={hem}
          filter={url("teeth-shadow")}
        />
        <path
          d={zip.leftStitch}
          stroke="#B9B5AA"
          strokeWidth={hem}
          strokeDasharray="7 4"
        />
        <path
          d={zip.rightStitch}
          stroke="#D3D0C7"
          strokeOpacity=".8"
          strokeWidth={hem}
          strokeDasharray="7 4"
        />
        <g filter={url("teeth-shadow")} strokeLinecap="round">
          <path d={zip.teeth} stroke="#8C897F" strokeWidth={3.9 * unit} />
          <path d={zip.teeth} stroke="#E6E3DB" strokeWidth={1.7 * unit} />
        </g>
      </g>

      <g style={{ opacity: phone ? 1 : `calc(1 - ${segment(0.84, 0.18)})` }}>
        <g clipPath={url("label-area")}>
          <g filter={url("label-shadow")}>
            <path data-label-outline d={label.outline} fill="#F5F4F0" />
          </g>
          <path
            data-label-outline
            d={label.outline}
            fill={url("label-shade")}
          />
          <path
            data-label-logo
            d={label.logo}
            fill="#23221F"
            fillRule="evenodd"
            style={{ opacity: phone ? `calc(1 - ${segment(0.5, 0.03)})` : 1 }}
          />
          <g clipPath={url("label")}>
            <path
              d={zip.tuckShadow}
              fill="none"
              stroke="#23221F"
              strokeOpacity=".62"
              strokeWidth={26 * unit}
              filter={url("tuck-blur")}
            />
          </g>
        </g>
      </g>

      <g transform={zip.slider}>
        <g filter={url("pull-shadow")}>
          <g transform="rotate(-18.9)">
            <path
              d="M-17 -25C-12 -29 -6 -27 0 -19C6 -27 12 -29 17 -25C20 -10 18 8 11 21C8 26 -8 26 -11 21C-18 8 -20 -10 -17 -25Z"
              fill={url("metal")}
              stroke="#5E5C51"
              strokeWidth=".8"
            />
            <path
              d="M-5 -13C-5 -18 5 -18 5 -13V11C5 16 -5 16 -5 11Z"
              fill={url("bridge")}
              stroke="#6B685F"
              strokeWidth=".7"
            />
          </g>
        </g>
        <g className={styles.pull}>
          <g filter={url("pull-shadow")}>
            <path
              fillRule="evenodd"
              d="M-8 2C-8 -7 8 -7 8 2L9.5 50C9.5 60 -9.5 60 -9.5 50ZM-3.6 4V12C-3.6 16 3.6 16 3.6 12V4C3.6 0 -3.6 0 -3.6 4ZM-4.4 45V49.5C-4.4 54 4.4 54 4.4 49.5V45C4.4 41 -4.4 41 -4.4 45Z"
              fill={url("metal")}
              stroke="#5E5C51"
              strokeWidth=".7"
            />
            <path
              d="M-4 47L-6.5 108L0 102L6.5 108L4 47Z"
              fill="#D4E6DF"
              stroke="#A9C4BA"
              strokeWidth=".8"
              strokeLinejoin="round"
            />
          </g>
        </g>
      </g>
      <path
        data-hem-shadow
        fill="none"
        stroke="#23221F"
        strokeWidth="30"
        strokeLinecap="round"
        filter={url("tuck-blur")}
        opacity="0"
      />
    </svg>
  );
}
