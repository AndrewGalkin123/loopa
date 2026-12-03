import type { AlgorithmDefinition, Step } from "@/core/types";

/*
 * The "pair" data model: two whole numbers a, b. The picture is the rectangle a × b,
 * cut into squares the way Euclid's algorithm divides (q squares b × b, then the rest),
 * next to the table of the divisions a = q · b + r.
 */

/** Input of an algorithm on two numbers. */
export interface PairInput {
  a: number;
  b: number;
}

/**
 * How a part of the picture is coloured.
 * default — cut off earlier; active — cut off right now;
 * compared — the rectangle that is left; sorted — the squares with the side of the result.
 */
export type PairMark = "default" | "active" | "compared" | "sorted";

/** A rectangle in the units of the numbers (the whole picture is a × b). */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Square {
  x: number;
  y: number;
  size: number;
  mark: PairMark;
}

/** One row of the table: a = q · b + r. */
export interface DivisionRow {
  a: number;
  b: number;
  q: number;
  r: number;
  current: boolean;
}

/** Snapshot of the picture after one step. */
export interface PairState {
  /** Size of the whole rectangle: the input a (across) and b (down). */
  width: number;
  height: number;
  /** Squares cut off so far. */
  squares: Square[];
  /** The rectangle still to be cut, if anything is left. */
  rest?: Rect & { mark: PairMark };
  /** The rectangle a × b the algorithm works on now; its sides are labelled with a and b. */
  frame?: Rect & { a: number; b: number };
  rows: DivisionRow[];
  /** The result, once it is known (shown under the table). */
  result?: number;
}

/** What happened in one step, machine-readable. */
export type PairEvent =
  | { type: "start" }
  /** a was divided by b: a = q · b + r. */
  | { type: "divide"; a: number; b: number; q: number; r: number }
  /** The numbers moved on: the new a and b. */
  | { type: "shift"; a: number; b: number }
  | { type: "done"; result: number };

export type PairStep = Step<PairState, PairEvent>;

/** An algorithm on the pair model. */
export type PairAlgorithm<Slug extends string = string> = AlgorithmDefinition<PairInput, PairState, PairEvent> & {
  slug: Slug;
  model: "pair";
};

/** Declares an algorithm on two numbers (keeps the slug as a literal type, like defineArrayAlgorithm). */
export function definePairAlgorithm<const Slug extends string>(
  definition: Omit<PairAlgorithm<Slug>, "model">,
): PairAlgorithm<Slug> {
  return { ...definition, model: "pair" };
}
