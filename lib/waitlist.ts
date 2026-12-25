import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

const API_URL = "https://api.kit.com/v4";
const PLACE_FIELD = { label: "Place", key: "place" };

type SubscriberResponse = { subscriber: { id: number } };

function apiKey() {
  const key = process.env.KIT_API_KEY;
  if (!key) throw new Error("KIT_API_KEY is not set");
  return key;
}

async function kit(method: "POST" | "PUT", path: string, body: object) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "X-Kit-Api-Key": apiKey(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    throw new Error(
      `Kit ${method} ${path} failed: ${response.status} ${await response.text()}`,
    );
  }
  return response;
}

export async function joinWaitlist(email: string) {
  const response = await kit("POST", "/subscribers", { email_address: email });
  const { subscriber } = (await response.json()) as SubscriberResponse;
  return { id: subscriber.id, isNew: response.status === 201 };
}

export async function savePlace(email: string, place: string) {
  const [{ id }] = await Promise.all([
    joinWaitlist(email),
    kit("POST", "/custom_fields", { label: PLACE_FIELD.label }),
  ]);
  await kit("PUT", `/subscribers/${id}`, {
    email_address: email,
    fields: { [PLACE_FIELD.key]: place },
  });
}

export function signEmail(email: string) {
  return createHmac("sha256", apiKey()).update(email).digest("hex");
}

export function isSignedEmail(email: string, token: string) {
  const expected = Buffer.from(signEmail(email));
  const actual = Buffer.from(token);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
