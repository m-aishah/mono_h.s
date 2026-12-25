import { Icon, InstagramLogo } from "./icons";
import { SITE } from "@/lib/site";
import styles from "./site-footer.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <span className={styles.item}>
        <Icon name="parcel" size={26} weight={4.4} stitched={false} />
        Delivering worldwide
      </span>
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
