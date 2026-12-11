import { describe, expect, test } from "vitest";
import { ALGORITHMS } from "@/algorithms/registry";
import { ascending, randomArrays, sortedCopy, testSearchInputs } from "@/algorithms/testUtils";
import type { Step } from "@/core/types";
import { makeValues, SORTED_DATASETS, targetInside, targetOutside } from "@/models/search/datasets";
import type { ArrayState } from "@/models/array/types";
import type { SearchEvent, SearchInput } from "@/models/search/types";
import { buildTimeline, comparableWith, COMPARE_KINDS, kindOf, operations, resolveSlots, type Comparable, type CompareKind } from "./compare";

const run = (definition: Comparable, input: unknown) => (definition.trace as (input: unknown) => Step[])(input);
const pairsOf = (kind: CompareKind) => {
  const algorithms = COMPARE_KINDS[kind].algorithms as readonly Comparable[];
  return algorithms.flatMap((a) => algorithms.filter((b) => b !== a).map((b) => [`${a.slug} × ${b.slug}`, a, b] as const));
};

/** Search inputs: random sorted arrays, every kind of the compare menu, wanted value in and outside. */
const searchInputs: SearchInput[] = [
  ...testSearchInputs(40, true),
  ...SORTED_DATASETS.flatMap(({ id }) =>
    [5, 12, 40].flatMap((n) => {
      const values = makeValues(id, n, () => 0.37);
      return [
        { values, target: targetInside(values, () => 0.5) },
        { values, target: targetOutside(values, () => 0.5) },
      ];
    }),
  ),
];

const INPUTS: Record<CompareKind, unknown[]> = {
  sorting: [...randomArrays(60), ascending(12), ascending(12).reverse(), [2, 1], [5, 5, 5]],
  search: searchInputs,
};

describe("kinds", () => {
  test("sorting offers all the sorting algorithms, search all the search ones", () => {
    // Taken from the registry, so a new algorithm of a kind does not need a change here.
    const slugs = (filter: (d: (typeof ALGORITHMS)[number]) => boolean) => ALGORITHMS.filter(filter).map((d) => d.slug);
    expect(COMPARE_KINDS.sorting.algorithms.map((d) => d.slug)).toEqual(slugs((d) => d.group === "sorting"));
    expect(COMPARE_KINDS.search.algorithms.map((d) => d.slug)).toEqual(slugs((d) => d.model === "search"));
    expect(COMPARE_KINDS.search.algorithms.map((d) => d.slug)).toEqual(["binary-search", "linear-search", "interpolation-search"]);
  });

  test("an algorithm is compared only with algorithms of its kind", () => {
    expect(kindOf("quick-sort")).toBe("sorting");
    expect(kindOf("binary-search")).toBe("search");
    expect(comparableWith("binary-search").map((d) => d.slug)).toEqual(["linear-search", "interpolation-search"]);
    expect(comparableWith("quick-sort").every((d) => kindOf(d.slug) === "sorting")).toBe(true);
  });

  test("graphs, shortest paths and number theory cannot be compared", () => {
    for (const slug of ["bfs", "dfs", "dijkstra", "bellman-ford", "levit", "euclid", "sieve-of-eratosthenes"]) {
      expect(kindOf(slug)).toBeNull();
      expect(comparableWith(slug)).toEqual([]);
    }
  });

  test("an operation of search is a probe; the remaining candidates are not work", () => {
    const [binary] = resolveSlots("binary-search", undefined).pair;
    const steps = run(binary, { values: [1, 3, 5, 7, 9, 11, 13], target: 13 });
    expect(steps.map((step) => operations("search", step))).toEqual(steps.map((step) => step.counters.probes));
  });
});

describe.each(["sorting", "search"] as const)("%s timeline", (kind) => {
  test.each(pairsOf(kind))("%s: one frame per operation of the slower one", (_, a, b) => {
    for (const input of INPUTS[kind]) {
      const stepsA = run(a, input);
      const stepsB = run(b, input);
      const timeline = buildTimeline(kind, stepsA, stepsB);
      const totalA = operations(kind, stepsA.at(-1)!);
      const totalB = operations(kind, stepsB.at(-1)!);
      expect(timeline).toHaveLength(Math.max(totalA, totalB) + 1);

      timeline.forEach(({ state }, clock) => {
        // Nobody is ever ahead of the clock.
        expect(state.opsA).toBeLessThanOrEqual(clock);
        expect(state.opsB).toBeLessThanOrEqual(clock);
        // A finished side stays on its last step.
        if (clock >= totalA) expect(state.a).toBe(stepsA.at(-1));
        if (clock >= totalB) expect(state.b).toBe(stepsB.at(-1));
        if (clock > 0) {
          expect(state.opsA).toBeGreaterThanOrEqual(timeline[clock - 1].state.opsA);
          expect(state.opsB).toBeGreaterThanOrEqual(timeline[clock - 1].state.opsB);
        }
      });

      const last = timeline.at(-1)!.state;
      if (kind === "sorting") {
        expect((last.a.state as ArrayState).values).toEqual(sortedCopy(input as number[]));
        expect((last.b.state as ArrayState).values).toEqual(sortedCopy(input as number[]));
      } else {
        // Both end with the same answer: the values are different, so there is one right index.
        const { values, target } = input as SearchInput;
        const expected = values.includes(target) ? values.indexOf(target) : null;
        expect(last.a.event as SearchEvent).toEqual({ type: "done", found: expected });
        expect(last.b.event as SearchEvent).toEqual({ type: "done", found: expected });
      }
    }
  });

  test.each(pairsOf(kind))("%s: a running side shows only steps that cost something", (_, a, b) => {
    for (const input of INPUTS[kind].slice(0, 10)) {
      const stepsA = run(a, input);
      const stepsB = run(b, input);
      const costs = (steps: Step[], step: Step) => operations(kind, step) > operations(kind, steps[steps.indexOf(step) - 1]);

      buildTimeline(kind, stepsA, stepsB)
        .slice(1)
        .forEach(({ state }, i) => {
          const clock = i + 1;
          if (clock < operations(kind, stepsA.at(-1)!)) expect(costs(stepsA, state.a)).toBe(true);
          if (clock < operations(kind, stepsB.at(-1)!)) expect(costs(stepsB, state.b)).toBe(true);
        });
    }
  });
});

describe("the clock reflects the data", () => {
  test("on sorted input Bubble Sort beats Quick Sort", () => {
    const [bubble, quick] = resolveSlots("bubble-sort", "quick-sort").pair;
    const input = ascending(15);
    expect(operations("sorting", run(bubble, input).at(-1)!)).toBe(14);
    expect(operations("sorting", run(quick, input).at(-1)!)).toBe(105);
  });

  // The remarks under the result of the search compare say this; checked for every size.
  const probes = (slug: string, input: SearchInput) => {
    const [definition] = resolveSlots(slug, undefined).pair;
    return operations("search", run(definition, input).at(-1)!);
  };
  const sizes = Array.from({ length: 36 }, (_, i) => i + 5);

  test("evenly growing values: interpolation needs at most 2 probes", () => {
    for (const n of sizes) {
      const values = makeValues("uniform", n);
      for (const target of values) expect(probes("interpolation-search", { values, target })).toBeLessThanOrEqual(2);
    }
  });

  test("values crowded on the left: binary search is more reliable (fewer probes in the worst case)", () => {
    for (const n of sizes.filter((n) => n >= 20)) {
      const values = makeValues("skewed", n);
      const worst = (slug: string) => Math.max(...values.map((target) => probes(slug, { values, target })));
      expect(worst("binary-search")).toBeLessThan(worst("interpolation-search"));
    }
  });

  test("a value that is not in the array: linear search goes through the whole array", () => {
    const values = makeValues("random", 25, () => 0.42);
    expect(probes("linear-search", { values, target: targetOutside(values, () => 0.42) })).toBe(25);
  });
});

describe("slots from the address", () => {
  const slugs = (a: unknown, b: unknown) => resolveSlots(a, b).pair.map((d) => d.slug);

  test("two valid algorithms are kept, with their kind", () => {
    expect(slugs("merge-sort", "bubble-sort")).toEqual(["merge-sort", "bubble-sort"]);
    expect(resolveSlots("linear-search", "binary-search")).toMatchObject({ kind: "search" });
    expect(slugs("linear-search", "binary-search")).toEqual(["linear-search", "binary-search"]);
  });

  test("defaults, an unknown algorithm and one that cannot be compared", () => {
    expect(slugs(undefined, undefined)).toEqual(["bubble-sort", "quick-sort"]);
    expect(slugs("nonsense", "merge-sort")).toEqual(["bubble-sort", "merge-sort"]);
    expect(slugs("bfs", "dijkstra")).toEqual(["bubble-sort", "quick-sort"]);
  });

  test("the first one decides the kind; a second one of another kind is replaced", () => {
    expect(slugs("binary-search", "quick-sort")).toEqual(["binary-search", "interpolation-search"]);
    expect(slugs("quick-sort", "binary-search")).toEqual(["quick-sort", "bubble-sort"]);
  });

  test("only the first one given: the default partner of its kind", () => {
    expect(slugs("insertion-sort", undefined)).toEqual(["insertion-sort", "quick-sort"]);
    expect(slugs("quick-sort", undefined)).toEqual(["quick-sort", "bubble-sort"]);
    expect(slugs("linear-search", undefined)).toEqual(["linear-search", "interpolation-search"]);
    expect(slugs("interpolation-search", undefined)).toEqual(["interpolation-search", "binary-search"]);
  });

  test("the same algorithm twice is replaced", () => {
    expect(slugs("quick-sort", "quick-sort")).toEqual(["quick-sort", "bubble-sort"]);
    expect(slugs("binary-search", "binary-search")).toEqual(["binary-search", "interpolation-search"]);
  });
});
