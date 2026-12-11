import { ALGORITHMS } from "@/algorithms/registry";
import type { Step } from "@/core/types";
import type { ArrayAlgorithm, ArrayStep } from "@/models/array/types";
import type { SearchAlgorithm, SearchStep } from "@/models/search/types";

/*
 * The compare mode: two algorithms of the same kind on the same input share one clock,
 * which counts operations. Steps cannot be the clock: they are not equal work — starting
 * a new pass of Bubble Sort is a step that costs nothing.
 *
 * What an operation is depends on the kind:
 *   sorting — every counter (comparisons, swaps, writes, shifts)
 *   search  — a probe, i.e. one comparison with the wanted value ("left" is not work,
 *             it is how many candidates remain)
 */

const SORTING = ALGORITHMS.filter(
  (definition): definition is Extract<(typeof ALGORITHMS)[number], ArrayAlgorithm> =>
    definition.model === "array" && definition.group === "sorting",
);
const SEARCH = ALGORITHMS.filter((definition): definition is Extract<(typeof ALGORITHMS)[number], SearchAlgorithm> => definition.model === "search");

/** The kinds of algorithms that can be compared; only two of the same kind make a pair. */
export const COMPARE_KINDS = {
  sorting: {
    algorithms: SORTING,
    operations: (step: ArrayStep) => Object.values(step.counters).reduce((sum, value) => sum + value, 0),
    /** The pair shown when the address names no algorithm (or only the first one). */
    defaults: ["bubble-sort", "quick-sort"],
  },
  search: {
    algorithms: SEARCH,
    operations: (step: SearchStep) => step.counters.probes ?? 0,
    defaults: ["binary-search", "interpolation-search"],
  },
} as const;

export type CompareKind = keyof typeof COMPARE_KINDS;
export type Comparable = (typeof SORTING)[number] | (typeof SEARCH)[number];

/** Operations done up to this step, counted the way of the kind. */
export function operations(kind: CompareKind, step: Step): number {
  return (COMPARE_KINDS[kind].operations as (step: Step) => number)(step);
}

/** The kind an algorithm can be compared in, or null (graphs, number theory …). */
export function kindOf(slug: unknown): CompareKind | null {
  for (const kind of Object.keys(COMPARE_KINDS) as CompareKind[]) {
    if (COMPARE_KINDS[kind].algorithms.some((definition) => definition.slug === slug)) return kind;
  }
  return null;
}

/** Algorithms of the same kind as `slug` that it can be compared with (empty: no compare). */
export function comparableWith(slug: string): Comparable[] {
  const kind = kindOf(slug);
  if (!kind) return [];
  return (COMPARE_KINDS[kind].algorithms as readonly Comparable[]).filter((definition) => definition.slug !== slug);
}

/** What both sides show at one moment of the shared clock. */
export interface CompareFrame<S extends Step = Step> {
  a: S;
  b: S;
  /** Operations each side has done so far. */
  opsA: number;
  opsB: number;
}

/**
 * Returns what one side shows for growing values of the clock: the step that made the
 * latest finished operation, and once all its operations are done, its last step.
 * Steps that cost nothing are skipped: they would only delay the highlight of the operation.
 */
function follow<S extends Step>(steps: S[], ops: (step: S) => number) {
  const total = ops(steps[steps.length - 1]);
  let shown = 0;
  return (clock: number): S => {
    if (clock >= total) return steps[steps.length - 1];
    for (let i = shown + 1; i < steps.length && ops(steps[i]) <= clock; i++) {
      if (ops(steps[i]) > ops(steps[shown])) shown = i;
    }
    return steps[shown];
  };
}

/** One frame per value of the clock, from 0 to the end of the slower algorithm. */
export function buildTimeline<S extends Step>(kind: CompareKind, stepsA: S[], stepsB: S[]): Step<CompareFrame<S>>[] {
  const ops = (step: S) => operations(kind, step);
  const end = Math.max(ops(stepsA[stepsA.length - 1]), ops(stepsB[stepsB.length - 1]));
  const sideA = follow(stepsA, ops);
  const sideB = follow(stepsB, ops);
  return Array.from({ length: end + 1 }, (_, clock) => {
    const a = sideA(clock);
    const b = sideB(clock);
    return {
      state: { a, b, opsA: ops(a), opsB: ops(b) },
      event: { type: "tick" },
      note: [],
      line: 0,
      counters: {},
    };
  });
}

/**
 * The two algorithms from the address, e.g. ?a=bubble-sort&b=quick-sort. The first one
 * decides the kind; a wrong first one falls back to the sorting pair. A wrong second one,
 * one of another kind or the same one again is replaced by a default of the kind.
 */
export function resolveSlots(a: unknown, b: unknown): { kind: CompareKind; pair: [Comparable, Comparable] } {
  const kind = kindOf(a) ?? "sorting";
  const algorithms = COMPARE_KINDS[kind].algorithms as readonly Comparable[];
  const find = (slug: unknown) => algorithms.find((definition) => definition.slug === slug);
  const [firstDefault, secondDefault] = COMPARE_KINDS[kind].defaults;
  const first = find(a) ?? find(firstDefault)!;
  const wanted = find(b);
  const fallback = first.slug === secondDefault ? find(firstDefault)! : find(secondDefault)!;
  return { kind, pair: [first, wanted && wanted !== first ? wanted : fallback] };
}

/** Link to the compare page of two algorithms. */
export function compareHref(a: string, b: string): string {
  return `/compare?a=${a}&b=${b}`;
}
