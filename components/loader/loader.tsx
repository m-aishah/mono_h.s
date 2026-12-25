import { BY_HS_PATH, MONO_PATH } from "@/components/brand-paths";
import { READY_EVENT } from "./ready";
import { type LoaderOptions, runLoader } from "./run-loader";
import styles from "./loader.module.css";

const LABEL = "M40.2 45L540.2 45L601.8 225L101.8 225Z";
const HEM =
  "M305 56L525 56Q533 56 535.6 63.6L584.4 206.4Q587 214 579 214L117 214Q109 214 106.4 206.4L57.6 63.6Q55 56 63 56Z";

const OPTIONS: LoaderOptions = {
  readyEvent: READY_EVENT,
  assets: ["/cloth/ivory.webp", "/cloth/sage.webp", "/cloth/pleats.webp"],
};

const SCRIPT = `(${runLoader.toString()})(${JSON.stringify(OPTIONS)})`;

export function Loader() {
  return (
    <div role="status" aria-label="Loading" className={styles.loader}>
      <div className={styles.sheet}>
        <div className={styles.cloth} />
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className={styles.seam}
        >
          <path d="M0 0L100 100" vectorEffect="non-scaling-stroke" />
        </svg>
        <svg aria-hidden="true" viewBox="0 0 642 270" className={styles.label}>
          <defs>
            <mask id="loader-sewn" maskUnits="userSpaceOnUse">
              <path
                data-loader-hem
                suppressHydrationWarning
                d={HEM}
                pathLength="1"
                className={styles.sewn}
              />
            </mask>
            <linearGradient id="loader-sheen" x2="1" y2=".12">
              <stop offset="0" stopColor="#F5F4F0" stopOpacity=".02" />
              <stop offset=".42" stopColor="#F5F4F0" stopOpacity=".11" />
              <stop offset=".6" stopColor="#F5F4F0" stopOpacity="0" />
              <stop offset=".86" stopColor="#F5F4F0" stopOpacity=".1" />
              <stop offset="1" stopColor="#F5F4F0" stopOpacity=".04" />
            </linearGradient>
            <linearGradient id="loader-steel" x2="0" y2="1">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset=".5" stopColor="#C9C7C0" />
              <stop offset="1" stopColor="#7D796E" />
            </linearGradient>
          </defs>
          <path d={LABEL} className={styles.patch} />
          <path d={LABEL} fill="url(#loader-sheen)" />
          <g
            transform="translate(166 79.6) scale(0.3695)"
            fill="#F5F4F0"
            fillRule="evenodd"
          >
            <path d={MONO_PATH} />
            <path d={BY_HS_PATH} fillRule="nonzero" />
          </g>
          <path d={HEM} mask="url(#loader-sewn)" className={styles.stitches} />
          <g
            data-loader-needle
            suppressHydrationWarning
            className={styles.needle}
          >
            <g transform="scale(1.7)">
              <path
                d="M0 0C6 -20 22 -24 27 -12"
                fill="none"
                stroke="#6FA895"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M22 -14.6C24 -17.5 29 -17.6 34 -15.6L104 -4.4L33 -9.8C27 -10 22 -11.6 22 -14.6Z"
                fill="url(#loader-steel)"
                stroke="#23221F"
                strokeWidth=".7"
              />
              <path
                d="M25.6 -13.7L33 -12.7"
                stroke="#23221F"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </g>
          </g>
        </svg>
      </div>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
    </div>
  );
}
