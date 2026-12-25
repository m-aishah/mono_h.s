import { after } from "next/server";
import { sendWelcomeEmail } from "@/lib/mailer";
import {
  isSignedEmail,
  joinWaitlist,
  savePlace,
  signEmail,
} from "@/lib/waitlist";
import { parseEmail, parsePlace } from "@/lib/validation";

const badRequest = () => Response.json({ error: "invalid" }, { status: 400 });

async function readBody(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  return body && typeof body === "object"
    ? (body as Record<string, unknown>)
    : {};
}

function unavailable(error: unknown) {
  console.error("Waitlist request failed", error);
  return Response.json({ error: "unavailable" }, { status: 502 });
}

async function welcome(email: string) {
  try {
    await sendWelcomeEmail(email);
  } catch (error) {
    console.error("Welcome email failed", error);
  }
}

export async function POST(request: Request) {
  const body = await readBody(request);
  if (body.website) return Response.json({ token: "" });

  const email = parseEmail(body.email);
  if (!email) return badRequest();

  try {
    const { isNew } = await joinWaitlist(email);
    if (isNew) after(() => welcome(email));
    return Response.json({ token: signEmail(email) });
  } catch (error) {
    return unavailable(error);
  }
}

export async function PATCH(request: Request) {
  const body = await readBody(request);
  const email = parseEmail(body.email);
  const place = parsePlace(body.place);
  if (!email || !place || typeof body.token !== "string") return badRequest();

  try {
    if (!isSignedEmail(email, body.token)) return badRequest();
    await savePlace(email, place);
    return new Response(null, { status: 204 });
  } catch (error) {
    return unavailable(error);
  }
}
