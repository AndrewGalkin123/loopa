import { describe, expect, test } from "vitest";
import { allPairs } from "@/algorithms/testUtils";
import { gcd } from "@/models/pair/datasets";
import { euclidTrace } from "./trace";

describe("Euclid's algorithm", () => {
  test("finds the gcd of every pair 1–100, with as many divisions as the plain algorithm", () => {
    for (const input of allPairs()) {
      const steps = euclidTrace(input);
      let { a, b } = input;
      let divisions = 0;
      while (b !== 0) [a, b, divisions] = [b, a % b, divisions + 1];
      const last = steps.at(-1)!;
      expect(last.event).toEqual({ type: "done", result: gcd(input.a, input.b) });
      expect(last.counters.mod, `${input.a}, ${input.b}`).toBe(divisions);
    }
  });

  test("91 and 35: four divisions, then gcd 7", () => {
    const steps = euclidTrace({ a: 91, b: 35 });
    const divisions = steps.flatMap((step) => (step.event.type === "divide" ? [step.event] : []));
    expect(divisions.map(({ a, q, b, r }) => `${a} = ${q}·${b} + ${r}`)).toEqual([
      "91 = 2·35 + 21",
      "35 = 1·21 + 14",
      "21 = 1·14 + 7",
      "14 = 2·7 + 0",
    ]);
    expect(steps.at(-1)!.counters).toEqual({ mod: 4, sq: 6 });
    expect(steps.map((step) => step.line)).toEqual([1, 3, 5, 3, 5, 3, 5, 3, 5, 6]);
  });

  test("a < b: the first division cuts nothing off and only swaps the numbers", () => {
    const steps = euclidTrace({ a: 35, b: 91 });
    expect(steps[1].event).toEqual({ type: "divide", a: 35, b: 91, q: 0, r: 35 });
    expect(steps[1].state.squares).toHaveLength(0);
    expect(steps[2].event).toEqual({ type: "shift", a: 91, b: 35 });
    expect(steps.at(-1)!.event).toEqual({ type: "done", result: 7 });
  });

  test("at the end exactly the squares of the last division are marked, and their side is the gcd", () => {
    for (const input of allPairs()) {
      const steps = euclidTrace(input);
      const { squares, result } = steps.at(-1)!.state;
      const lastDivision = steps.findLast((step) => step.event.type === "divide")!.event;
      const marked = squares.filter((square) => square.mark === "sorted");
      expect(marked.length).toBe(lastDivision.type === "divide" ? lastDivision.q : -1);
      marked.forEach((square) => expect(square.size).toBe(result));
    }
  });

  test("the squares just cut off are highlighted, the ones before are not", () => {
    for (const { event, state } of euclidTrace({ a: 91, b: 35 })) {
      if (event.type !== "divide") continue;
      const active = state.squares.filter((square) => square.mark === "active");
      expect(active).toHaveLength(event.q);
      active.forEach((square) => expect(square.size).toBe(event.b));
    }
  });
});
