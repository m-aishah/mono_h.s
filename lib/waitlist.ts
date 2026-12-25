import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { requireEnv } from "@/lib/env";

type SheetRequest =
  | { action: "join"; email: string }
  | { action: "place"; email: string; place: string };

type SheetReply = {
  ok: boolean;
  isNew?: boolean;
  total?: number;
  listUrl?: string;
};

const secret = () => requireEnv("SHEET_SECRET");

async function writeToSheet(request: SheetRequest) {
  const response = await fetch(requireEnv("SHEET_URL"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...request, secret: secret() }),
    signal: AbortSignal.timeout(20_000),
  });
  const reply = (await response.json().catch(() => null)) as SheetReply | null;
  if (!response.ok || !reply?.ok) {
    throw new Error(`Sheet could not ${request.action}: ${response.status}`);
  }
  return reply;
}

export async function joinWaitlist(email: string) {
  const {
    isNew = false,
    total,
    listUrl,
  } = await writeToSheet({ action: "join", email });
  return { isNew, total, listUrl: process.env.SHEET_LINK || listUrl };
}

export async function savePlace(email: string, place: string) {
  await writeToSheet({ action: "place", email, place });
}

export function signEmail(email: string) {
  return createHmac("sha256", secret()).update(email).digest("hex");
}

export function isSignedEmail(email: string, token: string) {
  const expected = Buffer.from(signEmail(email));
  const actual = Buffer.from(token);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
