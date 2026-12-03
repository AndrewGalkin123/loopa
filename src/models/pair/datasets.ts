import type { Text } from "@/i18n/config";
import type { PairInput } from "./types";

/* Inputs of the pair model: whole numbers 1–100, so even the smallest square stays visible. */

export const MIN_NUMBER = 1;
export const MAX_NUMBER = 100;

export type PairDataset = "random" | "coprime" | "common";

/** Prepared pairs. None of them is made to solve a task (e.g. no Fibonacci numbers). */
export const PAIR_DATASETS: { id: PairDataset; hint: Text }[] = [
  { id: "random", hint: { cs: "dvě náhodná čísla", en: "two random numbers" } },
  { id: "coprime", hint: { cs: "nesoudělná, NSD = 1", en: "coprime, gcd = 1" } },
  { id: "common", hint: { cs: "velký společný dělitel", en: "a large common divisor" } },
];

export function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

export const inRange = (value: number) => Number.isInteger(value) && value >= MIN_NUMBER && value <= MAX_NUMBER;

const between = (min: number, max: number, random: () => number) => min + Math.floor(random() * (max - min + 1));

/** A pair of the given kind, a > b, neither dividing the other (one division only is a task). `random` can be seeded in tests. */
export function makePair(kind: PairDataset, random: () => number = Math.random): PairInput {
  for (;;) {
    const a = between(3, MAX_NUMBER, random);
    const b = between(2, a - 1, random);
    const divisor = gcd(a, b);
    if (a % b === 0) continue;
    if (kind === "coprime" && divisor !== 1) continue;
    if (kind === "common" && divisor < 5) continue;
    return { a, b };
  }
}
