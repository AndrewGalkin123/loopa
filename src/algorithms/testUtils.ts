import type { Step, Task } from "@/core/types";
import { mulberry32 } from "@/lib/random";
import { sortingInputs } from "@/models/array/exercise";
import { MAX_RANDOM_NODES, maxRandomEdges, MIN_RANDOM_NODES, PRESETS, randomGraph, randomWeightedGraph } from "@/models/graph/presets";
import type { Graph, GraphEdge, WeightOptions } from "@/models/graph/types";
import { MAX_N, MIN_N } from "@/models/grid/datasets";
import type { GridInput } from "@/models/grid/types";
import { MAX_NUMBER, MIN_NUMBER } from "@/models/pair/datasets";
import type { PairInput } from "@/models/pair/types";
import { makeValues, targetInside, targetOutside, type SearchDataset } from "@/models/search/datasets";
import type { SearchInput } from "@/models/search/types";

/*
 * Helpers for the algorithm tests. The "random" arrays come from a seeded
 * generator, so a failing test fails the same way every time.
 */

/** `count` arrays of 2–40 values 0–99 (duplicates included), always the same for the same seed. */
export function randomArrays(count: number, seed = 1): number[][] {
  const random = mulberry32(seed);
  return Array.from({ length: count }, () => {
    const n = 2 + Math.floor(random() * 39);
    return Array.from({ length: n }, () => Math.floor(random() * 100));
  });
}

export function sortedCopy(values: number[]): number[] {
  return [...values].sort((a, b) => a - b);
}

/** Number of pairs i < j with values[i] > values[j]. */
export function inversions(values: number[]): number {
  let count = 0;
  for (let i = 0; i < values.length; i++) {
    for (let j = i + 1; j < values.length; j++) if (values[i] > values[j]) count++;
  }
  return count;
}

/** 1..n */
export function ascending(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i + 1);
}

/** A graph from a list of edges (positions do not matter for the algorithms). */
export function graphFrom(edges: GraphEdge[]): Graph {
  const ids = [...new Set(edges.flatMap(([a, b]) => [a, b]))].sort();
  return { nodes: ids.map((id) => ({ id, x: 0, y: 0 })), edges };
}

/** The prepared graphs plus `count` random ones of random sizes, always the same for the same seed. */
export function testGraphs(count: number, seed = 1): Graph[] {
  const random = mulberry32(seed);
  const randomOne = () => {
    const n = MIN_RANDOM_NODES + Math.floor(random() * (MAX_RANDOM_NODES - MIN_RANDOM_NODES + 1));
    const m = n - 1 + Math.floor(random() * (maxRandomEdges(n) - n + 2));
    return randomGraph(n, m, random);
  };
  return [...PRESETS.map((p) => p.graph), ...Array.from({ length: count }, randomOne)];
}

/** `count` search inputs of random sizes; the target is in the array about half of the time. */
export function testSearchInputs(count: number, sorted: boolean, seed = 1): SearchInput[] {
  const random = mulberry32(seed);
  const kinds: SearchDataset[] = sorted ? ["random", "uniform", "skewed"] : ["shuffled", "sorted"];
  return Array.from({ length: count }, (_, k) => {
    const n = 2 + Math.floor(random() * 39);
    const values = makeValues(kinds[k % kinds.length], n, random);
    return { values, target: random() < 0.5 ? targetInside(values, random) : targetOutside(values, random) };
  });
}

/** The prepared graphs of a weighted algorithm plus `count` random ones of random sizes. */
export function testWeightedGraphs(options: WeightOptions, count: number, seed = 1): Graph[] {
  const random = mulberry32(seed);
  const randomOne = () => {
    const n = MIN_RANDOM_NODES + Math.floor(random() * (MAX_RANDOM_NODES - MIN_RANDOM_NODES + 1));
    const m = n - 1 + Math.floor(random() * (maxRandomEdges(n) - n + 2));
    return randomWeightedGraph(options, n, m, random);
  };
  return [...options.presets.map((p) => p.graph), ...Array.from({ length: count }, randomOne)];
}

/** Every pair of numbers the pair model accepts (1–100 × 1–100: 10 000 pairs). */
export function allPairs(): PairInput[] {
  const pairs: PairInput[] = [];
  for (let a = MIN_NUMBER; a <= MAX_NUMBER; a++) for (let b = MIN_NUMBER; b <= MAX_NUMBER; b++) pairs.push({ a, b });
  return pairs;
}

/** Edge cases (equal numbers, 1, a < b) plus `count` random pairs, always the same for the same seed. */
export function testPairs(count: number, seed = 1): PairInput[] {
  const random = mulberry32(seed);
  const number = () => MIN_NUMBER + Math.floor(random() * (MAX_NUMBER - MIN_NUMBER + 1));
  const edges = [{ a: 1, b: 1 }, { a: 100, b: 100 }, { a: 100, b: 1 }, { a: 1, b: 100 }, { a: 89, b: 55 }, { a: 55, b: 89 }];
  return [...edges, ...Array.from({ length: count }, () => ({ a: number(), b: number() }))];
}

/** Every size the grid model accepts (n = 2 … 100). */
export function allGridSizes(): GridInput[] {
  return Array.from({ length: MAX_N - MIN_N + 1 }, (_, i) => ({ n: MIN_N + i }));
}

/** Does the input solve the task of the algorithm? (Unknown task ids fail loudly.) */
export function solves<I, S, E>(tasks: Task<I, S, E>[], trace: (input: I) => Step<S, E>[], id: string, input: I): boolean {
  const task = tasks.find((t) => t.id === id);
  if (!task) throw new Error(`No task "${id}"`);
  return task.check(input, trace(input)).done;
}

/**
 * Independent check of the mode "Napiš": runs the sorting code as plain JavaScript, without the
 * wrapper of src/core/runner, on the same inputs in the same order and returns the first one
 * it sorts wrongly. (Plain JavaScript lets a read outside the array pass, so use it only for
 * mistakes that do not read outside.)
 */
export function firstWrongInput(code: string, functionName: string): unknown[] | undefined {
  const sort = new Function(`${code}\nreturn ${functionName};`)() as (a: number[]) => void;
  return sortingInputs().list.find(([input]) => {
    const a = [...(input as number[])];
    sort(a);
    return a.join() !== sortedCopy(input as number[]).join();
  });
}
