"use client";

import { useState } from "react";
import { parseEmail, parsePlace } from "@/lib/validation";

type Step = "email" | "place" | "done";

const MESSAGES = {
  invalidEmail: "Add your email so we can reach you.",
  failed: "That didn’t go through. Please try again.",
  offline: "Your internet dropped. Tap again when it’s back.",
};

const LONGEST_REQUEST = 30_000;
const RETRY_DELAYS = [1000, 3000];

class ConnectionError extends Error {}

async function fetchPatiently(url: string, options: RequestInit) {
  for (const delay of [...RETRY_DELAYS, null]) {
    const request = new AbortController();
    const timer = setTimeout(() => request.abort(), LONGEST_REQUEST);
    try {
      return await fetch(url, { ...options, signal: request.signal });
    } catch {
      if (delay === null) break;
      await new Promise((resolve) => setTimeout(resolve, delay));
    } finally {
      clearTimeout(timer);
    }
  }
  throw new ConnectionError();
}

async function send(method: "POST" | "PATCH", body: object) {
  const response = await fetchPatiently("/api/waitlist", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Waitlist responded ${response.status}`);
  return response;
}

export function useSignup() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [place, setPlace] = useState("");
  const [website, setWebsite] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(task: () => Promise<void>) {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      await task();
    } catch (error) {
      const lostConnection = error instanceof ConnectionError;
      setError(lostConnection ? MESSAGES.offline : MESSAGES.failed);
    } finally {
      setPending(false);
    }
  }

  function join() {
    if (!parseEmail(email)) {
      setError(MESSAGES.invalidEmail);
      return;
    }
    void submit(async () => {
      const response = await send("POST", { email, website });
      const { token } = (await response.json()) as { token: string };
      setToken(token);
      setStep("place");
    });
  }

  function savePlace() {
    if (!parsePlace(place)) {
      setStep("done");
      return;
    }
    void submit(async () => {
      await send("PATCH", { email, place, token });
      setStep("done");
    });
  }

  return {
    step,
    email,
    place,
    website,
    error,
    pending,
    setEmail: (value: string) => {
      setEmail(value);
      setError("");
    },
    setPlace,
    setWebsite,
    join,
    savePlace,
  };
}

export type Signup = ReturnType<typeof useSignup>;
