import { describe, expect, test } from "vitest";
import { CONTENT } from "@/algorithms/content";
import { ALGORITHMS } from "@/algorithms/registry";
import { allGridSizes } from "@/algorithms/testUtils";

/*
 * Rules every algorithm on the grid of numbers 1 … n must follow. A new one is checked
 * by these tests automatically, as soon as it is in the registry.
 */
const gridAlgorithms = ALGORITHMS.filter((definition) => definition.model === "grid");

describe.each(gridAlgorithms)("$slug follows the grid contract", (definition) => {
  const pseudocodeLines = CONTENT[definition.slug].cs.pseudocode.length;
  const inputs = allGridSizes();

  test("starts with 'start', ends with 'done', and at the end every number is decided", () => {
    for (const input of inputs) {
      const steps = definition.trace(input);
      expect(steps[0].event.type).toBe("start");
      expect(steps.at(-1)!.event.type).toBe("done");
      const { marks } = steps.at(-1)!.state;
      for (let k = 1; k <= input.n; k++) expect(["sorted", "dimmed"], `${input.n}: ${k}`).toContain(marks[k]);
    }
  });

  test("only numbers of the grid are marked, and a number once crossed out stays crossed out", () => {
    for (const input of inputs) {
      const steps = definition.trace(input);
      steps.forEach(({ state }, i) => {
        for (const key of [...Object.keys(state.marks), ...Object.keys(state.hits)]) {
          expect(Number(key)).toBeGreaterThanOrEqual(1);
          expect(Number(key)).toBeLessThanOrEqual(input.n);
        }
        if (i === 0) return;
        for (const [k, hits] of Object.entries(steps[i - 1].state.hits)) expect(state.hits[Number(k)]).toBeGreaterThanOrEqual(hits!);
      });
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
      for (const { state } of definition.trace(input)) Object.values(state.marks).forEach((mark) => used.add(mark!));
    }
    for (const mark of used) expect(definition.legend).toContain(mark);
  });
});
