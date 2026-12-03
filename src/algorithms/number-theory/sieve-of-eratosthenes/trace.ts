import type { NotePart } from "@/core/types";
import type { GridEvent, GridInput, GridMark, GridStep } from "@/models/grid/types";

/*
 * The sieve of Eratosthenes: the multiples of p are crossed out from p · p (smaller ones
 * have a smaller prime factor and are crossed out already), and the loop stops once
 * p · p > n (every composite number ≤ n has a prime factor ≤ √n). Each recorded step
 * says which pseudocode line it belongs to.
 *
 *  1  procedure sieve(n)
 *  2    prime[2..n] ← true
 *  3    p ← 2
 *  4    while p · p ≤ n do
 *  5      if prime[p] then
 *  6        for k ← p · p to n step p do
 *  7          prime[k] ← false
 *  8      p ← p + 1
 *  9    return { k : prime[k] }
 */
export function sieveTrace({ n }: GridInput): GridStep[] {
  const steps: GridStep[] = [];
  const marks: Partial<Record<number, GridMark>> = { 1: "dimmed" };
  const hits: Partial<Record<number, number>> = {};
  let crossings = 0;
  let primes = 0;

  /** Records a step; `highlight` marks only this step (the number p, the number crossed out now). */
  const record = (line: number, event: GridEvent, note: NotePart[], highlight: Partial<Record<number, GridMark>> = {}) => {
    steps.push({
      state: { n, marks: { ...marks, ...highlight }, hits: { ...hits } },
      event,
      note,
      line,
      counters: { cross: crossings, primes },
    });
  };

  record(2, { type: "start" }, [`numbers 2 … ${n}: any of them may be a prime`]);

  let p = 2;
  for (; p * p <= n; p++) {
    const isPrime = !hits[p];
    const current = { text: `p = ${p}`, mark: "active" };
    if (!isPrime) {
      record(5, { type: "check", p, prime: false }, [current, "is crossed out → skip it"], { [p]: "active" });
      continue;
    }
    marks[p] = "sorted";
    primes++;
    record(5, { type: "check", p, prime: true }, [current, "is not crossed out → a prime"], { [p]: "active" });
    for (let k = p * p; k <= n; k += p) {
      const again = Boolean(hits[k]);
      hits[k] = (hits[k] ?? 0) + 1;
      marks[k] = "dimmed";
      crossings++;
      record(
        7,
        { type: "cross", p, k, again },
        ["cross out", { text: String(k), mark: "compared" }, `= ${k / p} · ${p}`, ...(again ? ["(again)"] : [])],
        { [p]: "active", [k]: "compared" },
      );
    }
  }

  record(4, { type: "stop", p }, [`p = ${p}: ${p} · ${p} = ${p * p} > ${n} → stop`], { [p]: "active" });

  // Whatever is not crossed out now is a prime.
  const found: number[] = [];
  for (let k = 2; k <= n; k++) {
    if (hits[k]) continue;
    found.push(k);
    if (marks[k] !== "sorted") primes++;
    marks[k] = "sorted";
  }
  record(9, { type: "done", primes: found }, [{ text: `${found.length} primes`, mark: "sorted" }, `up to ${n}`]);
  return steps;
}
