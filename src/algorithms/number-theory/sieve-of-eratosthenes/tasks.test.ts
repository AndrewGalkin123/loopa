import { describe, expect, test } from "vitest";
import { allGridSizes, solves } from "@/algorithms/testUtils";
import { mostHits } from "@/models/grid/tasks";
import { sieveTasks, THRICE_FROM } from "./tasks";
import { sieveTrace } from "./trace";

const solved = (id: string, n: number) => solves(sieveTasks, sieveTrace, id, { n });
const solutions = (id: string) => allGridSizes().filter(({ n }) => solved(id, n)).map(({ n }) => n);

describe("tasks of the sieve of Eratosthenes", () => {
  test("multiples of 5 but not of 7: exactly n = 25 … 48", () => {
    expect(solutions("five-not-seven")).toEqual(Array.from({ length: 24 }, (_, i) => 25 + i));
  });

  test("crossed out three times: first at n = 30 (the number 30), and only there", () => {
    const first = allGridSizes().find(({ n }) => mostHits(sieveTrace({ n })).hits >= 3)!;
    expect(first.n).toBe(THRICE_FROM);
    expect(mostHits(sieveTrace({ n: 30 }))).toEqual({ number: 30, hits: 3 });
    expect(solutions("thrice")).toEqual([THRICE_FROM]);
  });

  test("multiples of 11 are impossible for every n up to 100", () => {
    expect(solutions("eleven")).toEqual([]);
  });

  test("no number up to 100 is crossed out four times (2 · 3 · 5 · 7 = 210)", () => {
    expect(mostHits(sieveTrace({ n: 100 })).hits).toBe(3);
  });
});
