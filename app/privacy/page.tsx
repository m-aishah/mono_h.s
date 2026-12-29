import type { Metadata } from "next";
import Link from "next/link";
import { Dot } from "@/components/dot";
import { Logo } from "@/components/icons";
import { SiteFooter } from "@/components/site-footer";
import { SITE } from "@/lib/site";
import styles from "./privacy.module.css";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "What happens to your details when you join the MONO list, in plain words.",
  alternates: { canonical: "/privacy" },
};

const ANSWERS = [
  {
    title: "What we ask for",
    text: "Your email. Your city and country too, if you choose to tell us. That’s all.",
  },
  {
    title: "Why we ask",
    text: "To tell you about the first drop before everyone else, and to plan delivery to where you are. We only write to you because you asked us to.",
  },
  {
    title: "Who sees it",
    text: "Us, and the services that help us send emails and run this website. They may store it in another country, and they can only use it to work for us. We never sell it, and we never share it for adverts.",
  },
  {
    title: "How long we keep it",
    text: "Until you leave the list. Then we delete it within 30 days.",
  },
  {
    title: "How to leave",
    text: "Use the link at the bottom of any email from us. You can leave whenever you like.",
  },
  {
    title: "What you can ask for",
    text: "A copy of what we hold about you, a correction, or for it to be deleted. If you’re not happy with how we handle it, you can also complain to the data protection office where you live.",
  },
  {
    title: "On this website",
    text: "We don’t use cookies or advertising trackers. We count visits, and see things like which page was opened, roughly where visitors are and what kind of device they use, but not who you are. The services that run the website may see basic details, like your internet address, to keep it working and safe.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <header className={styles.header}>
        <div className={styles.bar}>
          <Link href="/" aria-label={`${SITE.name}, back to the website`}>
            <Logo />
          </Link>
          <Link href="/">Back</Link>
        </div>
        <h1>
          Your privacy, in plain words
          <Dot />
        </h1>
        <p>This is what happens to your details when you join the MONO list.</p>
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 88"
          preserveAspectRatio="none"
          className={styles.hem}
        >
          <path
            d="M0 88V70C260 84 420 40 700 38S1180 26 1440 2V88Z"
            fill="#F5F4F0"
          />
          <path
            d="M0 79C260 93 420 49 700 47S1180 35 1440 11"
            fill="none"
            stroke="#A5A195"
            strokeWidth="1.6"
            strokeDasharray="7 6"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </header>
      <main className={styles.answers}>
        {ANSWERS.map(({ title, text }) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
        <section>
          <h2>Talk to us</h2>
          <p>
            {SITE.name}
            <br />
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </p>
        </section>
        <p className={styles.updated}>Last updated 26 December 2026</p>
      </main>
      <SiteFooter />
    </>
  );
}
