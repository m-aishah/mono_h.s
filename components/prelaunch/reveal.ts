import type { CSSProperties } from "react";

export const segment = (start: number, length: number) =>
  `max(0, min(1, (var(--p) - ${start}) / ${length}))`;

type RevealOptions = {
  from: number;
  until?: number;
  length?: number;
  exitLength?: number;
  rise?: number;
  shift?: number;
  lift?: number;
};

export function reveal({
  from,
  until,
  length = 0.28,
  exitLength = 0.28,
  rise = 5,
  shift = 0,
  lift = 5,
}: RevealOptions): CSSProperties {
  const enter = segment(from, length);
  const exit = until === undefined ? "0" : segment(until, exitLength);
  return {
    opacity: `calc(${enter} * (1 - ${exit}))`,
    transform: `translate3d(calc((1 - ${enter}) * ${shift}vw), calc((1 - ${enter}) * ${rise}vh - ${exit} * ${lift}vh), 0)`,
  };
}

type SettleOptions = { from: number; until?: number; length?: number };

export function settle({ from, until, length = 0.46 }: SettleOptions) {
  return {
    "--enter": segment(from, length),
    "--exit": until === undefined ? "0" : segment(until, 0.32),
    opacity:
      "calc(var(--enter) * var(--enter) * (3 - 2 * var(--enter)) * (1 - var(--exit) * var(--exit) * (3 - 2 * var(--exit))))",
    transform:
      "translate3d(0, calc((1 - var(--enter)) * (1 - var(--enter)) * 14px), 0)",
  } as CSSProperties;
}
