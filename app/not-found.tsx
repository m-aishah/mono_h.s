import type { Metadata } from "next";
import Link from "next/link";
import { Dot } from "@/components/dot";
import { IconShape, Logo } from "@/components/icons";
import { SITE } from "@/lib/site";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Page not found",
};

function EmptyHanger({ tagged = false }: { tagged?: boolean }) {
  return (
    <svg viewBox="0 0 96 150" className={styles.hanger}>
      <g className={styles.swing}>
        <IconShape name="hanger" weight={0.9} stitchWeight={0.6} />
        {tagged && (
          <g className={styles.tag}>
            <path
              d="M48 78C44 87 43 94 48 103C53 94 52 87 48 78"
              fill="none"
              stroke="#6FA895"
              strokeWidth="0.8"
            />
            <path d="M30 92L66 104.3V145H30Z" fill="#23221F" />
            <circle
              cx="48"
              cy="103"
              r="1.9"
              fill="#F5F4F0"
              stroke="#6FA895"
              strokeWidth="0.7"
            />
            <text x="48" y="129" textAnchor="middle" fill="#F5F4F0">
              404
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}

export default function NotFound() {
  return (
    <main className={styles.page}>
      <Link
        href="/"
        aria-label={`${SITE.name}, back to the website`}
        className={styles.logo}
      >
        <Logo />
      </Link>
      <div aria-hidden="true" className={styles.rail}>
        <EmptyHanger />
        <EmptyHanger />
        <EmptyHanger tagged />
      </div>
      <div className={styles.copy}>
        <h1>
          Nothing hanging here
          <Dot />
        </h1>
        <p>
          This page has moved or never existed. Everything else is in place.
        </p>
        <Link href="/" className="button">
          Back to MONO
        </Link>
      </div>
    </main>
  );
}
