import Link from "next/link";
import { InstagramLogo } from "./icons";
import { SITE } from "@/lib/site";
import styles from "./site-footer.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <Link className={styles.item} href="/privacy">
        Privacy
      </Link>
      <a
        className={styles.item}
        href={SITE.instagram.url}
        aria-label={`${SITE.name} on Instagram, ${SITE.instagram.handle}`}
      >
        <InstagramLogo size={24} />@{SITE.instagram.handle}
      </a>
    </footer>
  );
}
