import { describe, expect, test } from "vitest";
import { allGridSizes } from "@/algorithms/testUtils";
import { sieveQuestions } from "./questions";
import { sieveTrace } from "./trace";

describe("questions of the sieve of Eratosthenes", () => {
  test("n = 100: where 2, 3, 5, 7 start, will 3, 5, 7 be crossed out (yes), will 11 (no)", () => {
    const questions = sieveQuestions(sieveTrace({ n: 100 }), "cs");
    expect(questions.map((q) => q.answer)).toEqual([
      { kind: "pick", correct: ["4"] },
      { kind: "yes-no", correct: true },
      { kind: "pick", correct: ["9"] },
      { kind: "yes-no", correct: true },
      { kind: "pick", correct: ["25"] },
      { kind: "yes-no", correct: true },
      { kind: "pick", correct: ["49"] },
      { kind: "yes-no", correct: false },
    ]);
    expect(questions.at(-1)!.prompt).toContainEqual({ text: "11", mark: "active" });
  });

  test("a yes / no question comes one step before its p, so the picture does not answer it", () => {
    for (const { n } of allGridSizes()) {
      const steps = sieveTrace({ n });
      for (const q of sieveQuestions(steps, "cs")) {
        if (q.answer.kind !== "yes-no") continue;
        const next = steps[q.at + 1].event;
        expect(next.type === "check" || next.type === "stop", `${n}`).toBe(true);
      }
    }
  });

  test("the pick answer p · p is not crossed out yet, and the status line does not give it away", () => {
    for (const { n } of allGridSizes()) {
      const steps = sieveTrace({ n });
      for (const q of sieveQuestions(steps, "cs")) {
        if (q.answer.kind !== "pick") continue;
        const answer = q.answer.correct[0];
        expect(steps[q.at].state.hits[Number(answer)]).toBeUndefined();
        expect(steps[q.at].note.map((part) => (typeof part === "string" ? part : part.text)).join(" ")).not.toContain(answer);
      }
    }
  });

  test("the last question is 'no' about the next number not crossed out; n = 50 stops already at p = 8", () => {
    const questions = sieveQuestions(sieveTrace({ n: 50 }), "cs");
    const last = questions.at(-1)!;
    expect(last.answer).toEqual({ kind: "yes-no", correct: false });
    expect(last.prompt).toContainEqual({ text: "11", mark: "active" });
    expect(last.explain.join(" ")).toContain("p = 8");
  });

  test("English questions exist", () => {
    const [first] = sieveQuestions(sieveTrace({ n: 100 }), "en");
    expect(first.prompt.join(" ")).toContain("From which number");
  });
});
