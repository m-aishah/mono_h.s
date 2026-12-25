import { Dot } from "@/components/dot";
import { Logo } from "@/components/icons";
import { SiteFooter } from "@/components/site-footer";
import { LAUNCH } from "@/lib/site";
import { reveal, segment } from "../reveal";
import styles from "./closing.module.css";

type ClosingProps = {
  active: boolean;
  onJoin: () => void;
  onFocus: () => void;
};

export function Closing({ active, onJoin, onFocus }: ClosingProps) {
  const footerIn = segment(13.7, 0.6);
  return (
    <>
      <section
        className={styles.logo}
        style={reveal({ from: 13.3, length: 0.4 })}
      >
        <Logo
          style={{
            transform: `translate3d(0, calc(${footerIn} * var(--footer-height, 0px) * -0.5), 0)`,
          }}
        />
      </section>
      <div
        data-footer
        className={styles.footer}
        style={{
          clipPath: `inset(calc((1 - ${footerIn}) * 100%) 0 0 0)`,
          pointerEvents: active ? "auto" : "none",
        }}
        onFocus={onFocus}
      >
        <section className={styles.invite}>
          <p>
            First drop, {LAUNCH.day}
            <Dot />
          </p>
          <button type="button" className="button" onClick={onJoin}>
            Join the list
          </button>
        </section>
        <SiteFooter />
      </div>
    </>
  );
}
