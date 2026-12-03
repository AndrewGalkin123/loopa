import type { AlgorithmDefinition, Step } from "@/core/types";

/*
 * The "grid" data model: the numbers 1 … n in a grid, ten in a row (so the multiples
 * of 2 and 5 make columns, those of 3 and 7 diagonals). Numbers are crossed out; a dot
 * in the corner of a cell for every time it was crossed out.
 */

/** Input of an algorithm on the numbers 1 … n. */
export interface GridInput {
  n: number;
}

/**
 * How a cell is coloured. Cells without a mark are not decided yet.
 * active — the number p being looked at; compared — being crossed out right now;
 * dimmed — crossed out (or 1, which is not a prime); sorted — a prime.
 */
export type GridMark = "active" | "compared" | "dimmed" | "sorted";

/** Snapshot of the grid after one step. */
export interface GridState {
  n: number;
  /** Marks by number (1 … n). */
  marks: Partial<Record<number, GridMark>>;
  /** How many times each number has been crossed out so far. */
  hits: Partial<Record<number, number>>;
}

/** What happened in one step, machine-readable. */
export type GridEvent =
  | { type: "start" }
  /** The number p came up: a prime if it is not crossed out yet. */
  | { type: "check"; p: number; prime: boolean }
  /** k, a multiple of p, was crossed out; `again` if it had been crossed out before. */
  | { type: "cross"; p: number; k: number; again: boolean }
  /** p · p > n: nothing more to cross out. */
  | { type: "stop"; p: number }
  | { type: "done"; primes: number[] };

export type GridStep = Step<GridState, GridEvent>;

/** An algorithm on the grid model. */
export type GridAlgorithm<Slug extends string = string> = AlgorithmDefinition<GridInput, GridState, GridEvent> & {
  slug: Slug;
  model: "grid";
};

/** Declares an algorithm on the numbers 1 … n (keeps the slug as a literal type, like defineArrayAlgorithm). */
export function defineGridAlgorithm<const Slug extends string>(
  definition: Omit<GridAlgorithm<Slug>, "model">,
): GridAlgorithm<Slug> {
  return { ...definition, model: "grid" };
}
