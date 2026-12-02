import type { Text } from "@/i18n/config";
import type { CodeExercise, CodeProperty, Mismatch } from "../types";
import type { Run, RunError, Runner } from "./types";

/*
 * Checks the student's code of the mode "Napiš" in two layers:
 *   1. the result on every input, from the simplest — the first failure ends the check,
 *      so the input shown is the smallest one that fails;
 *   2. the properties of the algorithm, only once every result is right.
 */

export type Verdict =
  /** The code cannot run at all (syntax error, error while loading, no such function). */
  | { kind: "broken"; error: RunError }
  /** Layer 1: a wrong result, or the run ended with an error. `index` is the position of the input in the list. */
  | { kind: "fail"; input: unknown[]; index: number; smallest: boolean; run: Run; mismatch?: Mismatch }
  /** Layer 2: every result is right, but a property of the algorithm does not hold. */
  | { kind: "property"; input: unknown[]; index: number; smallest: boolean; property: CodeProperty; why: Text }
  | { kind: "pass"; tried: number; description: Text; properties: { property: CodeProperty; verified: boolean }[] };

/** How a property did on the inputs. */
interface Outcome {
  broken?: { index: number; why: Text };
  /** Inputs where it could be checked (not "unknown"). */
  checked: number;
}

const BROKEN: RunError["kind"][] = ["syntax", "load", "missing"];

export async function checkCode(
  exercise: CodeExercise,
  code: string,
  runner: Runner,
  options: { onProgress?: (tried: number, total: number) => void; signal?: AbortSignal } = {},
): Promise<Verdict | undefined> {
  const { list, exhaustive, description } = exercise.inputs();
  const { functionName } = exercise;
  const { onProgress, signal } = options;
  const outcomes = new Map<CodeProperty, Outcome>();
  const note = (property: CodeProperty, outcome: Outcome, index: number, run: Run) => {
    // A tagged run can fail where the plain one did not (the code treats the values differently): no verdict then.
    if (outcome.broken || run.error || !(property.applies?.(list[index]) ?? true)) return;
    const result = property.check(list[index], run);
    if (result === "unknown") return;
    if (result) outcome.broken = { index, why: result.why };
    else outcome.checked++;
  };

  // Layer 1, and at the same time the properties that need no tagged run.
  const plain = exercise.properties.filter((property) => !property.tagged);
  plain.forEach((property) => outcomes.set(property, { checked: 0 }));
  let verdict: Verdict | undefined;
  await runner(
    { code, functionName, inputs: list, tagged: false },
    (index, run) => {
      onProgress?.(index + 1, list.length);
      if (run.error && BROKEN.includes(run.error.kind)) {
        verdict = { kind: "broken", error: run.error };
        return false;
      }
      const mismatch = run.error ? undefined : exercise.verify(list[index], run);
      if (run.error || mismatch) {
        verdict = { kind: "fail", input: list[index], index, smallest: index < exhaustive, run, mismatch };
        return false;
      }
      plain.forEach((property) => note(property, outcomes.get(property)!, index, run));
      return true;
    },
    signal,
  );
  if (signal?.aborted) return undefined;
  if (verdict) return verdict;

  // Layer 2 in the order of the properties; a tagged one gets its own run.
  const properties: { property: CodeProperty; verified: boolean }[] = [];
  for (const property of exercise.properties) {
    let outcome = outcomes.get(property);
    if (!outcome) {
      const checked: Outcome = { checked: 0 };
      const indices = list.flatMap((args, index) => ((property.applies?.(args) ?? true) ? [index] : []));
      if (indices.length > 0) await runner(
        { code, functionName, inputs: indices.map((index) => list[index]), tagged: true },
        (k, run) => {
          note(property, checked, indices[k], run);
          return !checked.broken;
        },
        signal,
      );
      if (signal?.aborted) return undefined;
      outcome = checked;
    }
    if (outcome.broken) {
      const { index, why } = outcome.broken;
      return { kind: "property", input: list[index], index, smallest: index < exhaustive, property, why };
    }
    properties.push({ property, verified: outcome.checked > 0 });
  }
  return { kind: "pass", tried: list.length, description, properties };
}
