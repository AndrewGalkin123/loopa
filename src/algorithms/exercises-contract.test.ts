import { describe, expect, test } from "vitest";
import { ALGORITHMS } from "@/algorithms/registry";
import { checkCode } from "@/core/runner/check";
import { runInline } from "@/core/runner/execute";
import { hasTranslation, tx } from "@/i18n/config";

/*
 * Rules every exercise of the mode "Napiš" must follow. A new algorithm with an exercise
 * is checked by these tests automatically, as soon as it is in the registry.
 * (Each module's exercise.test.ts runs the mistakes of the research dataset.)
 */
const withExercise = ALGORITHMS.filter((definition) => definition.exercise);

test("Bubble, Insertion and Selection Sort have the mode Napiš", () => {
  expect(withExercise.map((definition) => definition.slug)).toEqual(
    expect.arrayContaining(["bubble-sort", "insertion-sort", "selection-sort"]),
  );
});

describe.each(withExercise)("$slug: the exercise follows the rules", (definition) => {
  const exercise = definition.exercise!;

  test("the template is in Czech and English, defines the function and does not pass as it is", async () => {
    expect(hasTranslation(exercise.template, "en")).toBe(true);
    for (const locale of ["cs", "en"] as const) {
      const code = tx(exercise.template, locale);
      expect(code).toContain(`function ${exercise.functionName}(`);
      expect((await checkCode(exercise, code, runInline))?.kind, locale).toBe("fail");
    }
  });

  test("properties have unique ids and texts in Czech and English", () => {
    const ids = exercise.properties.map((property) => property.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const property of exercise.properties) expect(hasTranslation(property.text, "en"), property.id).toBe(true);
    expect(hasTranslation(exercise.inputs().description, "en")).toBe(true);
  });

  test("the inputs start with the smallest: the exhaustive part is ordered by length", () => {
    const { list, exhaustive } = exercise.inputs();
    expect(exhaustive).toBeGreaterThan(0);
    const lengths = list.slice(0, exhaustive).map(([input]) => (input as unknown[]).length);
    expect(lengths).toEqual([...lengths].sort((x, y) => x - y));
  });
});
