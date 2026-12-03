import type { Task } from "@/core/types";
import type { GridEvent, GridInput, GridState, GridStep } from "./types";

/** A task of an algorithm on the numbers 1 … n. */
export type GridTask = Task<GridInput, GridState, GridEvent>;

/** The numbers p whose multiples the run crossed out, in order. */
export function crossedBy(steps: GridStep[]): number[] {
  return [...new Set(steps.flatMap((step) => (step.event.type === "cross" ? [step.event.p] : [])))];
}

/** The number crossed out most often at the end of the run, and how many times. */
export function mostHits(steps: GridStep[]): { number: number; hits: number } {
  const { hits } = steps[steps.length - 1].state;
  let best = { number: 0, hits: 0 };
  for (const [number, count] of Object.entries(hits)) if (count! > best.hits) best = { number: Number(number), hits: count! };
  return best;
}
