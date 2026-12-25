"use client";

import { useEffect, useState } from "react";
import { LAUNCH } from "@/lib/site";

const DAY = 86_400_000;
const PLACEHOLDER = "\u2007\u2007";

const twoDigits = (value: number) => String(value).padStart(2, "0");

export function useCountdown(renderedAt: number) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  const left = Math.max(0, LAUNCH.at - (now ?? renderedAt));
  const seconds = Math.floor(left / 1000);
  const show = (value: string) => (now === null ? PLACEHOLDER : value);

  return {
    daysLeft: Math.ceil(left / DAY),
    units: [
      { label: "Days", value: show(String(Math.floor(left / DAY))) },
      {
        label: "Hours",
        value: show(twoDigits(Math.floor(seconds / 3600) % 24)),
      },
      {
        label: "Minutes",
        value: show(twoDigits(Math.floor(seconds / 60) % 60)),
      },
      { label: "Seconds", value: show(twoDigits(seconds % 60)) },
    ],
  };
}
