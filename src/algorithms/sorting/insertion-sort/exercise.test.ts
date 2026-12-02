import { describe, expect, it } from "vitest";
import { checkCode } from "@/core/runner/check";
import { runInline } from "@/core/runner/execute";
import { insertionSortExercise } from "./exercise";

/*
 * Mode "Napiš" on the implementations of the research dataset (docs/research/04-evaluacni-datasety.md,
 * B.3 Insertion I1–I4 and the correct variants of B.4).
 */
const check = (code: string) => checkCode(insertionSortExercise, code, runInline);

const shifts = (condition = "j >= 0 && a[j] > key", step = "j--", place = "a[j + 1] = key") => `function insertionSort(a) {
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    let j = i - 1;
    while (${condition}) {
      a[j + 1] = a[j];
      ${step};
    }
    ${place};
  }
}`;

describe("Napiš: Insertion Sort", () => {
  it("accepts the correct variants: shifts, swaps of neighbours", async () => {
    const swaps = `function insertionSort(a) {
      for (let i = 1; i < a.length; i++)
        for (let j = i; j > 0 && a[j - 1] > a[j]; j--) [a[j - 1], a[j]] = [a[j], a[j - 1]];
    }`;
    for (const code of [shifts(), swaps]) {
      const verdict = await check(code);
      expect(verdict?.kind, code).toBe("pass");
      if (verdict?.kind === "pass") expect(verdict.properties.every((p) => p.verified)).toBe(true);
    }
  });

  it("I1: while j > 0 — the key never gets to index 0", async () => {
    expect(await check(shifts("j > 0 && a[j] > key"))).toMatchObject({ kind: "fail", input: [[2, 1]], mismatch: { got: [2, 1] } });
  });

  it("I2: the key placed at a[j] instead of a[j + 1]", async () => {
    expect(await check(shifts(undefined, undefined, "a[j] = key"))).toMatchObject({
      kind: "fail",
      input: [[1, 2]],
      mismatch: { got: [2, 2], expected: [1, 2] },
    });
  });

  it("I3: a[j] >= key — sorts right, but is not stable (layer 2)", async () => {
    const verdict = await check(shifts("j >= 0 && a[j] >= key"));
    expect(verdict).toMatchObject({ kind: "property", property: { id: "stable" }, input: [[1, 1]], smallest: true });
    expect(verdict?.kind === "property" && verdict.why).toMatchObject({ en: expect.stringContaining("positions 0 and 1") });
  });

  it("I4: j -= 2 — skips positions and writes to a[-1]", async () => {
    expect(await check(shifts(undefined, "j -= 2"))).toMatchObject({
      kind: "fail",
      input: [[2, 1]],
      run: { error: { kind: "out-of-range", op: "write", at: "-1", line: 9 } },
    });
  });

  it("stability cannot be checked when the code turns the values into numbers; it is said, not failed", async () => {
    const verdict = await check(shifts().replace("const key = a[i];", "const key = Number(a[i]);"));
    expect(verdict).toMatchObject({ kind: "pass" });
    expect(verdict?.kind === "pass" && verdict.properties.find((p) => p.property.id === "stable")?.verified).toBe(false);
  });
});
