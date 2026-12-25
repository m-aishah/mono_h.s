import "server-only";
import { createTransport } from "nodemailer";
import { type Signup, signupAlert } from "@/emails/signup-alert";
import { leaveUrl, welcomeEmail } from "@/emails/welcome";
import { requireEnv } from "@/lib/env";
import { SITE } from "@/lib/site";

function createMailer() {
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = port === 465;
  return createTransport({
    host: requireEnv("SMTP_HOST"),
    port,
    secure,
    requireTLS: !secure,
    auth: {
      user: requireEnv("SMTP_USER"),
      pass: requireEnv("SMTP_PASSWORD"),
    },
    connectionTimeout: 8000,
    socketTimeout: 8000,
  });
}

export async function sendWelcomeEmail(to: string) {
  await createMailer().sendMail({
    from: { name: SITE.name, address: SITE.email },
    to,
    list: { unsubscribe: leaveUrl },
    ...welcomeEmail,
  });
}

export async function sendSignupAlert(signup: Signup) {
  await createMailer().sendMail({
    from: { name: "MONO waitlist", address: requireEnv("SMTP_USER") },
    to: SITE.email,
    ...signupAlert(signup),
  });
}
