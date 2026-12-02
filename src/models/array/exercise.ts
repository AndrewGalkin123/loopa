import { formatValue } from "@/core/runner/format";
import type { Access, Run } from "@/core/runner/types";
import type { CodeExercise, CodeProperty, ExerciseInputs } from "@/core/types";
import type { Text } from "@/i18n/config";
import { mulberry32 } from "@/lib/random";

/*
 * The mode "Napiš" for sorting algorithms: the student writes `function xSort(a)`, which
 * sorts the array a in place. Shared here: the inputs, the check of the result (layer 1),
 * the ban of the built-in sort and the helpers for the properties of each algorithm (layer 2).
 */

/** All arrays of length 0…maxLength with values 1…maxValue, by length, then lexicographically. */
export function allArrays(maxLength: number, maxValue: number): number[][] {
  const arrays: number[][] = [[]];
  let layer: number[][] = [[]];
  for (let length = 1; length <= maxLength; length++) {
    layer = layer.flatMap((prefix) => Array.from({ length: maxValue }, (_, v) => [...prefix, v + 1]));
    arrays.push(...layer);
  }
  return arrays;
}

/** Longer arrays where a mistake may show only later (e.g. a.sort() without a comparator on 10 and 9). */
function longerArrays(count: number): number[][] {
  const random = mulberry32(2027);
  const arrays = Array.from({ length: count }, () =>
    Array.from({ length: 6 + Math.floor(random() * 5) }, () => 1 + Math.floor(random() * 20)),
  );
  // Also from the smallest, so the one shown is the smallest failing one among them.
  return arrays.sort((x, y) => x.length - y.length || compareLex(x, y));
}

function compareLex(x: number[], y: number[]): number {
  const k = x.findIndex((value, i) => value !== y[i]);
  return k < 0 ? 0 : x[k] - y[k];
}

let inputs: ExerciseInputs | undefined;

/** 3 906 small arrays (all of them, as the research datasets B.5) and 200 longer random ones. */
export function sortingInputs(): ExerciseInputs {
  if (!inputs) {
    const small = allArrays(5, 5);
    inputs = {
      list: [...small, ...longerArrays(200)].map((array) => [array]),
      exhaustive: small.length,
      description: {
        cs: "všechna pole délky 0–5 s hodnotami 1–5 (3 906) a 200 náhodných polí délky 6–10 s hodnotami 1–20",
        en: "all arrays of length 0–5 with values 1–5 (3,906) and 200 random arrays of length 6–10 with values 1–20",
      },
    };
  }
  return inputs;
}

const sortedCopy = (values: number[]) => [...values].sort((x, y) => x - y);
const same = (x: unknown[], y: unknown[]) => x.length === y.length && x.every((value, i) => value === y[i]);

/** The argument of a sorting function. */
export const arrayOf = (args: unknown[]) => args[0] as number[];

/** The run left the array sorted (layer 1 passed). */
export const sortsRight = (args: unknown[], run: Run) => same(run.array, sortedCopy(arrayOf(args)));

/** How the writes of a run changed the array. */
export interface Changes {
  /** Pairs of writes that exchanged two values: (p, q) in the order they were written. */
  swaps: [number, number][];
  /** Other writes that changed something (shifts, copies, values from elsewhere). */
  writes: { at: number; value: unknown }[];
}

/**
 * Replays the writes on the input. Two writes in a row (reads may come between them) that
 * exchange the values of positions p and q are one swap, however it is written:
 * [a[p], a[q]] = [a[q], a[p]], or with a helper variable. A write that changes nothing is skipped.
 */
export function changesOf(input: number[], events: Access[]): Changes {
  const state: unknown[] = [...input];
  const changes: Changes = { swaps: [], writes: [] };
  let pending: { at: number; old: unknown; value: unknown } | undefined;

  for (const event of events) {
    if (event.op !== "write" || Object.is(state[event.at], event.value)) continue;
    const swapsPending =
      pending && event.at !== pending.at && Object.is(event.value, pending.old) && Object.is(state[event.at], pending.value);
    if (pending && swapsPending) {
      changes.swaps.push([pending.at, event.at]);
      pending = undefined;
    } else {
      if (pending) changes.writes.push({ at: pending.at, value: pending.value });
      pending = { at: event.at, old: state[event.at], value: event.value };
    }
    state[event.at] = event.value;
  }
  if (pending) changes.writes.push({ at: pending.at, value: pending.value });
  return changes;
}

/** "zápis a[2] = 5 není součástí výměny dvou prvků" */
export function loneWrite({ at, value }: { at: number; value: unknown }): Text {
  const write = `a[${at}] = ${formatValue(value)}`;
  return {
    cs: `zápis ${write} není součástí výměny dvou prvků`,
    en: `writing ${write} is not part of a swap of two elements`,
  };
}

const NO_BUILT_IN_SORT: CodeProperty = {
  id: "no-built-in-sort",
  text: { cs: "Nepoužívá vestavěné řazení (a.sort).", en: "Does not use the built-in sort (a.sort)." },
  check: (_, run) =>
    run.methods.some((method) => method === "sort" || method === "toSorted")
      ? { why: { cs: "kód volá a.sort() — napiš řazení sám", en: "the code calls a.sort() — write the sorting yourself" } }
      : undefined,
};

/** Starting code: an empty function with the rules of the task. */
function template(functionName: string): Text {
  return {
    cs: `// Seřaď pole a vzestupně přímo v něm — funkce nic nevrací.
// Prvky čti a zapisuj jako a[i], délka pole je a.length.
function ${functionName}(a) {
  // tvůj kód
}
`,
    en: `// Sort the array a in ascending order, in place — the function returns nothing.
// Read and write the elements as a[i]; the length of the array is a.length.
function ${functionName}(a) {
  // your code
}
`,
  };
}

/** The exercise of one sorting algorithm; `properties` are those of the algorithm itself. */
export function sortingExercise(functionName: string, properties: CodeProperty[]): CodeExercise {
  return {
    functionName,
    template: template(functionName),
    inputs: sortingInputs,
    verify(args, run: Run) {
      const expected = sortedCopy(arrayOf(args));
      if (same(run.array, expected)) return undefined;
      // Sorted a copy and returned it, the usual habit from other languages.
      const copy = !run.returnedSelf && Array.isArray(run.returned) && same(run.returned, expected);
      return {
        got: run.array,
        expected,
        hint: copy
          ? {
              cs: "funkce vrací seřazenou kopii, ale pole a zůstalo neseřazené — řaď přímo v a",
              en: "the function returns a sorted copy, but the array a stays unsorted — sort a itself",
            }
          : undefined,
      };
    },
    properties: [NO_BUILT_IN_SORT, ...properties],
  };
}
