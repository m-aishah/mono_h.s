import "server-only";
import { createTransport } from "nodemailer";
import { leaveUrl, welcomeEmail } from "@/emails/welcome";
import { SITE } from "@/lib/site";

function requireEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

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
