import { describe, expect, test } from "vitest";
import { allPairs, solves } from "@/algorithms/testUtils";
import { outcome } from "@/models/pair/tasks";
import { euclidTasks, MOST_DIVISIONS } from "./tasks";
import { euclidTrace } from "./trace";

const solved = (id: string, a: number, b: number) => solves(euclidTasks, euclidTrace, id, { a, b });

describe("tasks of Euclid's algorithm", () => {
  test("one division: b divides a", () => {
    expect(solved("one-division", 84, 12)).toBe(true);
    expect(solved("one-division", 7, 7)).toBe(true);
    expect(solved("one-division", 91, 35)).toBe(false);
  });

  test("the most divisions for b ≤ a ≤ 100 is 9, only at 89 and 55; the other order gives 10", () => {
    const counts = allPairs()
      .filter(({ a, b }) => b <= a)
      .map((input) => ({ input, divisions: outcome(euclidTrace(input)).divisions }));
    const most = Math.max(...counts.map((c) => c.divisions));
    expect(most).toBe(MOST_DIVISIONS);
    expect(counts.filter((c) => c.divisions === most).map((c) => c.input)).toEqual([{ a: 89, b: 55 }]);
    expect(solved("most-divisions", 89, 55)).toBe(true);
    expect(outcome(euclidTrace({ a: 55, b: 89 })).divisions).toBe(10);
    expect(solved("most-divisions", 55, 89)).toBe(true);
    expect(solved("most-divisions", 91, 35)).toBe(false);
  });

  test("many squares: 100 and 3 give 36 squares in 2 divisions", () => {
    expect(outcome(euclidTrace({ a: 100, b: 3 }))).toEqual({ divisions: 2, squares: 36 });
    expect(solved("many-squares", 100, 3)).toBe(true);
    expect(solved("many-squares", 91, 35)).toBe(false);
  });

  test("more divisions than squares is impossible: no pair 1–100 does it", () => {
    for (const { a, b } of allPairs()) expect(solved("more-divisions", a, b), `${a}, ${b}`).toBe(false);
  });

  test("the version with subtraction takes one step fewer than there are squares (the claim of the page)", () => {
    for (const input of allPairs()) {
      let { a, b } = input;
      let subtractions = 0;
      while (a !== b) {
        if (a > b) a -= b;
        else b -= a;
        subtractions++;
      }
      expect(subtractions, `${input.a}, ${input.b}`).toBe(outcome(euclidTrace(input)).squares - 1);
    }
  });
});
