"use client";

import { useState } from "react";
import { parseEmail, parsePlace } from "@/lib/validation";

type Step = "email" | "place" | "done";

const MESSAGES = {
  invalidEmail: "Add your email so we can reach you.",
  failed: "That didn’t go through. Please try again.",
};

async function send(method: "POST" | "PATCH", body: object) {
  const response = await fetch("/api/waitlist", {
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
    } catch {
      setError(MESSAGES.failed);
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
