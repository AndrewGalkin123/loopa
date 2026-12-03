import type { NotePart } from "@/core/types";
import { cutSquares, divisionNote } from "@/models/pair/snapshot";
import type { DivisionRow, PairEvent, PairInput, PairState, PairStep, Rect, Square } from "@/models/pair/types";

/*
 * Euclid's algorithm with division (Cormen). Each recorded step says which pseudocode
 * line it belongs to. Every division a = q · b + r cuts q squares b × b off the
 * rectangle a × b; the squares of the last division have the side gcd(a, b).
 *
 *  1  procedure gcd(a, b)
 *  2    while b ≠ 0 do
 *  3      r ← a mod b
 *  4      a ← b
 *  5      b ← r
 *  6    return a
 */
export function euclidTrace(input: PairInput): PairStep[] {
  const steps: PairStep[] = [];
  let { a, b } = input;
  let divisions = 0;
  let cut = 0;
  const squares: Square[] = [];
  const rows: DivisionRow[] = [];
  // The rectangle still to be cut; its sides are always a and b.
  let rest: Rect | undefined = { x: 0, y: 0, w: a, h: b };

  const record = (line: number, event: PairEvent, note: NotePart[], picture: Pick<PairState, "frame" | "result"> = {}) => {
    steps.push({
      state: {
        width: input.a,
        height: input.b,
        squares: squares.map((square) => ({ ...square })),
        rest: rest && { ...rest, mark: "compared" },
        rows: rows.map((row) => ({ ...row })),
        ...picture,
      },
      event,
      note,
      line,
      counters: { mod: divisions, sq: cut },
    });
  };

  record(1, { type: "start" }, [`gcd(${a}, ${b})`], { frame: { ...rest, a, b } });

  while (b !== 0) {
    const q = Math.floor(a / b);
    const r = a % b;
    const frame = { ...rest!, a, b };
    // What was cut before is done; only this division's squares are highlighted.
    squares.forEach((square) => (square.mark = "default"));
    rows.forEach((row) => (row.current = false));
    const pieces = cutSquares(rest!, q);
    squares.push(...pieces.squares.map(({ x, y, w }) => ({ x, y, size: w, mark: "active" as const })));
    rest = pieces.rest;
    rows.push({ a, b, q, r, current: true });
    divisions++;
    cut += q;
    // a < b: nothing fits, a mod b = a, and the next lines only swap the numbers.
    const note = q === 0 ? [...divisionNote(a, b, q, r), "— a < b, the numbers swap"] : divisionNote(a, b, q, r);
    record(3, { type: "divide", a, b, q, r }, note, { frame });

    a = b;
    b = r;
    record(5, { type: "shift", a, b }, [`a ← ${a}, b ← ${b}`, ...(b === 0 ? ["→ the loop ends"] : [])], {
      frame: rest && { ...rest, a, b },
    });
  }

  // The squares of the last division have the side a: the greatest common divisor.
  squares.forEach((square) => (square.mark = square.size === a ? "sorted" : "default"));
  rows.forEach((row) => (row.current = false));
  record(6, { type: "done", result: a }, ["b = 0 → gcd =", { text: String(a), mark: "sorted" }], { result: a });
  return steps;
}
