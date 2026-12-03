import { describe, expect, test } from "vitest";
import { allGridSizes } from "@/algorithms/testUtils";
import { sieveTrace } from "./trace";

/** Primes up to n by trying divisors: the independent reference. */
const primesUpTo = (n: number) =>
  Array.from({ length: n - 1 }, (_, i) => i + 2).filter((k) => Array.from({ length: k - 2 }, (_, d) => d + 2).every((d) => k % d !== 0));

/** The different prime factors of k. */
const primeFactors = (k: number) => primesUpTo(k).filter((p) => k % p === 0);

describe("sieve of Eratosthenes", () => {
  test("finds exactly the primes up to n, for every n from 2 to 100", () => {
    for (const { n } of allGridSizes()) {
      const steps = sieveTrace({ n });
      const last = steps.at(-1)!;
      expect(last.event).toEqual({ type: "done", primes: primesUpTo(n) });
      expect(last.counters.primes).toBe(primesUpTo(n).length);
      for (const p of primesUpTo(n)) expect(last.state.marks[p]).toBe("sorted");
    }
  });

  test("every composite number is crossed out once for each prime factor p with p · p ≤ k, never earlier than p · p", () => {
    for (const { n } of allGridSizes()) {
      const steps = sieveTrace({ n });
      const crossings = steps.flatMap((step) => (step.event.type === "cross" ? [step.event] : []));
      for (const { p, k } of crossings) {
        expect(k % p).toBe(0);
        expect(k).toBeGreaterThanOrEqual(p * p);
      }
      const { hits } = steps.at(-1)!.state;
      for (let k = 2; k <= n; k++) {
        const expected = primeFactors(k).filter((p) => p * p <= k && p * p <= n).length;
        expect(hits[k] ?? 0, `${n}: ${k}`).toBe(expected);
      }
      expect(steps.at(-1)!.counters.cross).toBe(crossings.length);
    }
  });

  test("n = 100: multiples of 2, 3, 5 and 7, 104 crossings, 25 primes; the loop stops at p = 11", () => {
    const steps = sieveTrace({ n: 100 });
    const primesChecked = steps.flatMap((step) => (step.event.type === "check" && step.event.prime ? [step.event.p] : []));
    expect(primesChecked).toEqual([2, 3, 5, 7]);
    expect(steps.at(-1)!.counters).toEqual({ cross: 104, primes: 25 });
    expect(steps.find((step) => step.event.type === "stop")!.event).toEqual({ type: "stop", p: 11 });
  });

  test("a crossed-out p is skipped, and the number crossed out now and p are highlighted", () => {
    const steps = sieveTrace({ n: 30 });
    const four = steps.find((step) => step.event.type === "check" && step.event.p === 4)!;
    expect(four.event).toEqual({ type: "check", p: 4, prime: false });
    const twelve = steps.find((step) => step.event.type === "cross" && step.event.k === 12 && step.event.p === 3)!;
    expect(twelve.event).toEqual({ type: "cross", p: 3, k: 12, again: true });
    expect(twelve.state.marks[3]).toBe("active");
    expect(twelve.state.marks[12]).toBe("compared");
  });

  test("n = 2 and 3: nothing to cross out, the loop stops at once", () => {
    for (const n of [2, 3]) {
      const steps = sieveTrace({ n });
      expect(steps.map((step) => step.event.type)).toEqual(["start", "stop", "done"]);
    }
  });
});
