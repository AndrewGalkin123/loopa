import { describe, expect, it } from "vitest";
import { firstWrongInput } from "@/algorithms/testUtils";
import { checkCode } from "@/core/runner/check";
import { runInline } from "@/core/runner/execute";
import { selectionSortExercise } from "./exercise";

/*
 * Mode "Napiš" on the implementations of the research dataset (docs/research/04-evaluacni-datasety.md,
 * B.3 Selection S1–S3 and the correct variants of B.4).
 */
const check = (code: string) => checkCode(selectionSortExercise, code, runInline);

const selection = (from = "i + 1", swap = "[a[i], a[m]] = [a[m], a[i]];") => `function selectionSort(a) {
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let m = i;
    for (let j = ${from}; j < n; j++) {
      if (a[j] < a[m]) m = j;
    }
    ${swap}
  }
}`;

describe("Napiš: Selection Sort", () => {
  it("accepts the correct variants: minimum from the left, with if (m !== i) before the swap", async () => {
    const variants = [selection(), selection(undefined, "if (m !== i) { const t = a[i]; a[i] = a[m]; a[m] = t; }")];
    for (const code of variants) {
      const verdict = await check(code);
      expect(verdict?.kind, code).toBe("pass");
      if (verdict?.kind === "pass") expect(verdict.properties.every((p) => p.verified)).toBe(true);
    }
  });

  it("S1: a swap whenever a smaller element turns up — sorts right, but too many swaps (layer 2)", async () => {
    const code = `function selectionSort(a) {
      for (let i = 0; i < a.length - 1; i++)
        for (let j = i + 1; j < a.length; j++)
          if (a[j] < a[i]) [a[i], a[j]] = [a[j], a[i]];
    }`;
    const verdict = await check(code);
    expect(verdict).toMatchObject({ kind: "property", property: { id: "few-swaps" }, input: [[3, 2, 1]], smallest: true });
    expect(verdict?.kind === "property" && verdict.why).toMatchObject({ en: expect.stringContaining("3 swaps") });
  });

  it("S2: the minimum searched from index 0 instead of i, on the smallest input that shows it", async () => {
    const code = selection("0");
    const verdict = await check(code);
    expect(verdict).toMatchObject({ kind: "fail", input: [[1, 2, 1]], smallest: true });
    expect(verdict?.kind === "fail" && verdict.input).toEqual(firstWrongInput(code, "selectionSort"));
  });

  it("S3: a swap with the last j instead of the minimum — reads a[n]", async () => {
    const code = `function selectionSort(a) {
      const n = a.length;
      for (let i = 0; i < n - 1; i++) {
        let m = i, j;
        for (j = i + 1; j < n; j++) if (a[j] < a[m]) m = j;
        [a[i], a[j]] = [a[j], a[i]];
      }
    }`;
    expect(await check(code)).toMatchObject({
      kind: "fail",
      input: [[1, 1]],
      run: { error: { kind: "out-of-range", op: "read", at: "2", line: 6 } },
    });
  });

  it("layer 2: Insertion Sort sorts right, but shifts instead of swapping", async () => {
    const code = `function selectionSort(a) {
      for (let i = 1; i < a.length; i++) {
        const key = a[i];
        let j = i - 1;
        while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
        a[j + 1] = key;
      }
    }`;
    const verdict = await check(code);
    expect(verdict).toMatchObject({ kind: "property", property: { id: "few-swaps" } });
    expect(verdict?.kind === "property" && verdict.why).toMatchObject({ en: expect.stringContaining("not part of a swap") });
  });
});
