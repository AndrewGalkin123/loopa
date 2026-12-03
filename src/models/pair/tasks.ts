import type { Task } from "@/core/types";
import type { PairEvent, PairInput, PairState, PairStep } from "./types";

/** A task of an algorithm on two numbers. */
export type PairTask = Task<PairInput, PairState, PairEvent>;

/** How many divisions the run made and how many squares it cut off. */
export function outcome(steps: PairStep[]) {
  const { mod, sq } = steps[steps.length - 1].counters;
  return { divisions: mod, squares: sq };
}
