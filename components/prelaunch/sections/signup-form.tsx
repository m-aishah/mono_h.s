"use client";

import { type FormEvent, type ReactNode, useId, useState } from "react";
import { Dot } from "@/components/dot";
import { Icon, type IconName } from "@/components/icons";
import { LAUNCH, SITE } from "@/lib/site";
import type { Signup } from "../use-signup";
import styles from "./signup-form.module.css";

type FieldProps = {
  label: string;
  icon: IconName;
  action: string;
  pendingAction: string;
  pending: boolean;
  onSubmit: () => void;
  children: (id: string) => ReactNode;
  footer?: ReactNode;
};

function Field({
  label,
  icon,
  action,
  pendingAction,
  pending,
  onSubmit,
  children,
  footer,
}: FieldProps) {
  const id = useId();
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form className={styles.field} onSubmit={handleSubmit} noValidate>
      <label htmlFor={id}>{label}</label>
      <div className={styles.row}>
        <div className={styles.input}>
          <Icon name={icon} size={30} weight={4.4} />
          {children(id)}
        </div>
        <button type="submit" className="button" aria-disabled={pending}>
          <span className={styles.action}>
            <span aria-hidden={pending}>{action}</span>
            <span aria-hidden={!pending}>{pendingAction}</span>
          </span>
        </button>
      </div>
      {footer}
    </form>
  );
}

type NoticeProps = { icon: IconName; title: ReactNode; text: string };

function Notice({ icon, title, text }: NoticeProps) {
  return (
    <div className={styles.notice} role="status">
      <Icon name={icon} size={60} fill="var(--mint)" />
      <div>
        <h2>
          {title}
          <Dot />
        </h2>
        <p>{text}</p>
      </div>
    </div>
  );
}

function ShareButton() {
  const [copied, setCopied] = useState(false);

  async function share() {
    const link = { title: SITE.name, url: SITE.url };
    if (navigator.share) {
      await navigator.share(link).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(SITE.url);
    setCopied(true);
  }

  return (
    <button type="button" className="button" onClick={share}>
      {copied ? "Link copied" : "Send to a friend"}
    </button>
  );
}

type SignupFormProps = { signup: Signup; phone: boolean };

export function SignupForm({ signup, phone }: SignupFormProps) {
  const error = signup.error && (
    <p role="alert" className={styles.error}>
      {signup.error}
    </p>
  );

  if (signup.step === "done") {
    return (
      <div className={styles.step}>
        <Notice
          icon="parcel"
          title={`See you on ${LAUNCH.day}`}
          text="We’ll email you before the drop opens."
        />
        <ShareButton />
      </div>
    );
  }

  if (signup.step === "place") {
    return (
      <div className={styles.step}>
        <Notice
          icon="heart"
          title="You’re on the list"
          text="Tell us where you are, so we can plan delivery to you."
        />
        <Field
          label="Your city and country"
          icon="pin"
          action="Save"
          pendingAction="Saving"
          pending={signup.pending}
          onSubmit={signup.savePlace}
          footer={error}
        >
          {(id) => (
            <input
              id={id}
              type="text"
              autoComplete="address-level2"
              enterKeyHint="done"
              value={signup.place}
              onChange={(event) => signup.setPlace(event.target.value)}
            />
          )}
        </Field>
      </div>
    );
  }

  return (
    <Field
      label="Your email"
      icon="message"
      action="Join the list"
      pendingAction="Joining"
      pending={signup.pending}
      onSubmit={signup.join}
      footer={
        <>
          {error}
          <p className={styles.note}>
            <span>
              {phone
                ? "Hear first. Leave any time."
                : "You’ll hear before everyone else. Leave any time."}
            </span>
            <span className={styles.delivery}>
              <Icon
                name="worldwide"
                size={28}
                weight={4.2}
                stitchWeight={3.6}
                stitchDash="7 8"
              />
              Worldwide delivery
            </span>
          </p>
        </>
      }
    >
      {(id) => (
        <>
          <input
            id={id}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
            value={signup.email}
            onChange={(event) => signup.setEmail(event.target.value)}
          />
          <input
            className={styles.trap}
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={signup.website}
            onChange={(event) => signup.setWebsite(event.target.value)}
          />
        </>
      )}
    </Field>
  );
}
