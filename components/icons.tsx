import type { SVGProps } from "react";
import { BY_HS_PATH, INSTAGRAM_PATH, MONO_PATH } from "./brand-paths";

type IconDrawing = { lines: string[]; stitch?: string; solid?: string };

const ICONS = {
  hanger: {
    lines: [
      "M48 36L87 66C91 69 89 75 84 75H12C7 75 5 69 9 66Z",
      "M48 36V31C48 25 57 25 57 17C57 7 39 7 39 17",
    ],
    stitch: "M48 46L76 67.5H20Z",
  },
  heart: {
    lines: [
      "M48 85C22 64 11 48 13 32C16 13 40 12 48 31C56 12 80 13 83 32C85 48 74 64 48 85Z",
    ],
    stitch:
      "M48 74.5C28 57 19 45 20.5 33C22.5 21 40 21 48 42C56 21 73.5 21 75.5 33C77 45 68 57 48 74.5Z",
  },
  bag: {
    lines: ["M20 34H76L83 85H13Z", "M34 34V27C34 9 62 9 62 27V34"],
    stitch: "M26 42H70L74.5 77H21.5Z",
  },
  parcel: {
    lines: ["M48 10L85 29V68L48 87L11 68V29Z", "M11 29L48 48L85 29M48 48V87"],
    stitch: "M19 41L40 52V73L19 62.5Z",
  },
  worldwide: {
    lines: [
      "M43 30A23 23 0 1 0 43 76A23 23 0 1 0 43 30Z",
      "M43 30C30 41 30 65 43 76C56 65 56 41 43 30ZM20 53H66",
    ],
    stitch: "M59.5 17.7A39 39 0 1 0 80.8 43.6",
    solid:
      "M66.5 15.6C70.1 15.9 72.4 18.6 74.9 21.7L90.4 21.7L92.8 24.9L80.8 29.2L84.0 34.3L88.8 34.3L90.7 36.7L84.8 38.9L81.2 44.1L79.4 41.7L80.5 37.0L76.3 32.7L69.2 43.3L66.7 40.2L70.5 25.2C68.0 22.0 66.0 19.1 66.5 15.6Z",
  },
  message: { lines: ["M11 16H85V68H46L28 85V68H11Z"] },
  pin: {
    lines: [
      "M48 89C29 65 18 53 18 38A30 30 0 0 1 78 38C78 53 67 65 48 89Z",
      "M48 28A10 10 0 1 0 48 48A10 10 0 1 0 48 28Z",
    ],
  },
} satisfies Record<string, IconDrawing>;

export type IconName = keyof typeof ICONS;

type IconShapeProps = {
  name: IconName;
  weight?: number;
  stitchWeight?: number;
  stitchColor?: string;
  stitchDash?: string;
  stitched?: boolean;
  fill?: string;
};

export function IconShape({
  name,
  weight = 2.6,
  stitchWeight = 1.7,
  stitchColor = "currentColor",
  stitchDash = "4.5 4",
  stitched = true,
  fill = "none",
}: IconShapeProps) {
  const { lines, stitch, solid }: IconDrawing = ICONS[name];
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      {lines.map((line, i) => (
        <path
          key={line}
          d={line}
          fill={i === 0 ? fill : "none"}
          stroke="currentColor"
          strokeWidth={weight}
        />
      ))}
      {stitched && stitch && (
        <path
          d={stitch}
          stroke={stitchColor}
          strokeWidth={stitchWeight}
          strokeDasharray={stitchDash}
        />
      )}
      {solid && <path d={solid} fill="currentColor" />}
    </g>
  );
}

type IconProps = IconShapeProps & { size: number; className?: string };

export function Icon({ size, className, ...shape }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 96"
      width={size}
      height={size}
      className={className}
    >
      <IconShape {...shape} />
    </svg>
  );
}

export function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 96"
      fill="none"
      stroke="currentColor"
      strokeWidth="4.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M10 35H28L54 13V83L28 61H10Z" />
      <path
        d="M46 30V66L31 53H18V43H31Z"
        strokeWidth="2.4"
        strokeDasharray="5 4.5"
      />
      {muted ? (
        <path d="M18 8L84 88" />
      ) : (
        <path d="M66 35C72 42 72 54 66 61M77 24C90 38 90 58 77 72" />
      )}
    </svg>
  );
}

export function InstagramLogo({ size }: { size: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size}>
      <path d={INSTAGRAM_PATH} fill="currentColor" />
    </svg>
  );
}

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg role="img" aria-label="MONO by H.S" viewBox="-2 -2 843 304" {...props}>
      <g fill="currentColor" fillRule="evenodd">
        <path d={MONO_PATH} />
        <path d={BY_HS_PATH} fillRule="nonzero" />
      </g>
    </svg>
  );
}
