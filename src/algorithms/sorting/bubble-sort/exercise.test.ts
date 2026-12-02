import { describe, expect, it } from "vitest";
import { checkCode } from "@/core/runner/check";
import { runInline } from "@/core/runner/execute";
import { firstWrongInput } from "@/algorithms/testUtils";
import { bubbleSortExercise } from "./exercise";

/*
 * Mode "Napiš" on the implementations of the research dataset (docs/research/04-evaluacni-datasety.md,
 * B.3 Bubble B1–B5 and the correct variants of B.4): a mistake is found on the smallest input,
 * a correct variant is not taken for a mistake.
 */
const check = (code: string) => checkCode(bubbleSortExercise, code, runInline);

const loop = (inner: string) => `function bubbleSort(a) {
  const n = a.length;
  for (let i = 0; i < n; i++) {
    for (let j = 0; ${inner}; j++) {
      if (a[j] > a[j + 1]) [a[j], a[j + 1]] = [a[j + 1], a[j]];
    }
  }
}`;

describe("Napiš: Bubble Sort", () => {
  it("accepts the correct variants: basic, with an early exit, shortened by the last swap, with a helper variable", async () => {
    const variants = [
      loop("j < n - i - 1"),
      `function bubbleSort(a) {
        for (let i = 0; i < a.length - 1; i++) {
          let swapped = false;
          for (let j = 0; j < a.length - i - 1; j++) {
            if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; swapped = true; }
          }
          if (!swapped) break;
        }
      }`,
      `function bubbleSort(a) {
        let n = a.length;
        while (n > 1) {
          let last = 0;
          for (let j = 1; j < n; j++) {
            if (a[j - 1] > a[j]) { [a[j - 1], a[j]] = [a[j], a[j - 1]]; last = j; }
          }
          n = last;
        }
      }`,
      `function bubbleSort(a) {
        for (let i = 0; i < a.length; i++)
          for (let j = 0; j + 1 < a.length - i; j++)
            if (a[j] > a[j + 1]) { const t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; }
      }`,
    ];
    for (const code of variants) {
      const verdict = await check(code);
      expect(verdict?.kind, code).toBe("pass");
      if (verdict?.kind === "pass") expect(verdict.properties.every((p) => p.verified)).toBe(true);
    }
  });

  it("B1: the inner loop one shorter — [2, 1] stays as it is", async () => {
    expect(await check(loop("j < n - i - 2"))).toMatchObject({
      kind: "fail",
      input: [[2, 1]],
      smallest: true,
      mismatch: { got: [2, 1], expected: [1, 2] },
    });
  });

  it("B2: the inner loop one longer — a read outside the array already on [1], with its line", async () => {
    expect(await check(loop("j < n - i"))).toMatchObject({
      kind: "fail",
      input: [[1]],
      run: { error: { kind: "out-of-range", op: "read", at: "1", length: 1, line: 5 } },
    });
  });

  it("B3: the comparison turned around — sorts in descending order", async () => {
    const code = loop("j < n - i - 1").replace("a[j] > a[j + 1]", "a[j] < a[j + 1]");
    expect(await check(code)).toMatchObject({ kind: "fail", input: [[1, 2]], mismatch: { got: [2, 1] } });
  });

  it("B4: a swap without a helper variable duplicates a value", async () => {
    const code = loop("j < n - i - 1").replace(
      "[a[j], a[j + 1]] = [a[j + 1], a[j]];",
      "{ a[j] = a[j + 1]; a[j + 1] = a[j]; }",
    );
    expect(await check(code)).toMatchObject({ kind: "fail", input: [[2, 1]], mismatch: { got: [1, 1] } });
  });

  it("B5: the flag 'swapped' reset in the wrong place — stops too early, on the smallest input that shows it", async () => {
    const code = `function bubbleSort(a) {
      const n = a.length;
      let swapped;
      for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
          swapped = false;
          if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; swapped = true; }
        }
        if (!swapped) break;
      }
    }`;
    const verdict = await check(code);
    expect(verdict).toMatchObject({ kind: "fail", smallest: true });
    // The same input as plain JavaScript without the wrapper finds first.
    expect(verdict?.kind === "fail" && verdict.input).toEqual(firstWrongInput(code, "bubbleSort"));
  });

  it("layer 2: Insertion Sort sorts right, but moves a value further than to the neighbour", async () => {
    const code = `function bubbleSort(a) {
      for (let i = 1; i < a.length; i++) {
        const key = a[i];
        let j = i - 1;
        while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
        a[j + 1] = key;
      }
    }`;
    const verdict = await check(code);
    expect(verdict).toMatchObject({ kind: "property", property: { id: "neighbour-swaps" }, input: [[2, 2, 1]], smallest: true });
    expect(verdict?.kind === "property" && verdict.why).toMatchObject({ cs: expect.stringContaining("a[2] ↔ a[0]") });
  });

  it("the built-in sort is not accepted; without a comparator it fails on 10 and 9", async () => {
    expect(await check("function bubbleSort(a) { a.sort((x, y) => x - y); }")).toMatchObject({
      kind: "property",
      property: { id: "no-built-in-sort" },
    });
    // Numbers 1–5 sort right even as text; the longer random arrays show the mistake.
    expect(await check("function bubbleSort(a) { a.sort(); }")).toMatchObject({ kind: "fail", smallest: false });
  });

  it("returning a sorted copy gets a hint", async () => {
    const verdict = await check("function bubbleSort(a) { return [...a].sort((x, y) => x - y); }");
    expect(verdict).toMatchObject({ kind: "fail", input: [[2, 1]], mismatch: { hint: expect.anything() } });
  });

  it("the starting template does nothing, so [2, 1] fails", async () => {
    const template = typeof bubbleSortExercise.template === "string" ? bubbleSortExercise.template : bubbleSortExercise.template.cs;
    expect(await check(template)).toMatchObject({ kind: "fail", input: [[2, 1]] });
  });
});
