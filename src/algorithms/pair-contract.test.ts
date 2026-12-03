import { describe, expect, test } from "vitest";
import { CONTENT } from "@/algorithms/content";
import { ALGORITHMS } from "@/algorithms/registry";
import { testPairs } from "@/algorithms/testUtils";

/*
 * Rules every algorithm on two numbers must follow. A new one is checked by these
 * tests automatically, as soon as it is in the registry.
 */
const pairAlgorithms = ALGORITHMS.filter((definition) => definition.model === "pair");

describe.each(pairAlgorithms)("$slug follows the pair contract", (definition) => {
  const pseudocodeLines = CONTENT[definition.slug].cs.pseudocode.length;
  const inputs = testPairs(200, 7);

  test("starts with 'start', ends with 'done', and only the last step knows the result", () => {
    for (const input of inputs) {
      const steps = definition.trace(input);
      expect(steps[0].event.type).toBe("start");
      expect(steps.at(-1)!.event.type).toBe("done");
      steps.slice(0, -1).forEach((step) => expect(step.state.result).toBeUndefined());
      expect(steps.at(-1)!.state.result).toBeDefined();
    }
  });

  test("the squares and the rest always fill the whole rectangle, without leaving it", () => {
    for (const input of inputs) {
      for (const { state } of definition.trace(input)) {
        expect([state.width, state.height]).toEqual([input.a, input.b]);
        const parts = [...state.squares.map(({ x, y, size }) => ({ x, y, w: size, h: size })), ...(state.rest ? [state.rest] : [])];
        for (const { x, y, w, h } of parts) {
          expect(x).toBeGreaterThanOrEqual(0);
          expect(y).toBeGreaterThanOrEqual(0);
          expect(x + w).toBeLessThanOrEqual(input.a);
          expect(y + h).toBeLessThanOrEqual(input.b);
        }
        expect(parts.reduce((area, { w, h }) => area + w * h, 0)).toBe(input.a * input.b);
      }
    }
  });

  test("every row of the table is a true division a = q · b + r with 0 ≤ r < b", () => {
    for (const input of inputs) {
      for (const row of definition.trace(input).at(-1)!.state.rows) {
        expect(row.a).toBe(row.q * row.b + row.r);
        expect(row.r).toBeGreaterThanOrEqual(0);
        expect(row.r).toBeLessThan(row.b);
      }
    }
  });

  test("the frame is the rectangle a × b it names", () => {
    for (const input of inputs) {
      for (const { state } of definition.trace(input)) {
        if (!state.frame) continue;
        const { w, h, a, b } = state.frame;
        expect([w, h].sort((x, y) => x - y)).toEqual([a, b].sort((x, y) => x - y));
      }
    }
  });

  test("counters never go down; every step has an existing line and a status text", () => {
    for (const input of inputs) {
      const steps = definition.trace(input);
      steps.forEach((step, i) => {
        expect(step.line).toBeGreaterThan(0);
        expect(step.line).toBeLessThanOrEqual(pseudocodeLines);
        expect(step.note.length).toBeGreaterThan(0);
        if (i > 0) for (const key of Object.keys(step.counters)) expect(step.counters[key]).toBeGreaterThanOrEqual(steps[i - 1].counters[key]);
      });
    }
  });

  test("clicking any line with an alias leads to a line that some step really executes", () => {
    const executed = new Set(definition.trace(definition.initialInput).map((step) => step.line));
    for (const [from, to] of Object.entries(definition.lineAliases)) {
      expect(Number(from)).toBeLessThanOrEqual(pseudocodeLines);
      expect(executed.has(to), `line ${from} → ${to}`).toBe(true);
    }
  });

  test("every mark used in the steps is listed in the legend", () => {
    const used = new Set<string>();
    for (const input of inputs) {
      for (const { state } of definition.trace(input)) {
        state.squares.forEach((square) => used.add(square.mark));
        if (state.rest) used.add(state.rest.mark);
      }
    }
    for (const mark of used) expect(definition.legend).toContain(mark);
  });
});
