import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

const API_URL = "https://api.resend.com";
const PLACE_PROPERTY = "place";

function apiKey() {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY is not set");
  return key;
}

async function resend(method: "POST" | "PATCH", path: string, body: object) {
  return fetch(`${API_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
}

async function ensureOk(response: Response, action: string) {
  if (response.ok) return;
  throw new Error(
    `Resend could not ${action}: ${response.status} ${await response.text()}`,
  );
}

const contactPath = (email: string) => `/contacts/${encodeURIComponent(email)}`;

export async function joinWaitlist(email: string) {
  const existing = await resend("PATCH", contactPath(email), {
    unsubscribed: false,
  });
  if (existing.ok) return;
  if (existing.status !== 404) await ensureOk(existing, "update the contact");

  const segment = process.env.RESEND_SEGMENT_ID;
  const created = await resend("POST", "/contacts", {
    email,
    unsubscribed: false,
    ...(segment && { segments: [{ id: segment }] }),
  });
  await ensureOk(created, "create the contact");
}

export async function savePlace(email: string, place: string) {
  const updated = await resend("PATCH", contactPath(email), {
    properties: { [PLACE_PROPERTY]: place },
  });
  await ensureOk(updated, "save the place");
}

export function signEmail(email: string) {
  return createHmac("sha256", apiKey()).update(email).digest("hex");
}

export function isSignedEmail(email: string, token: string) {
  const expected = Buffer.from(signEmail(email));
  const actual = Buffer.from(token);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
