import { describe, expect, it } from "vitest";
import { execute, LIMIT, runInline } from "./execute";
import { formatLogValue, MAX_CHARS, MAX_LINES } from "./log";
import { printedOutput } from "./output";
import type { LogLine } from "./types";

const plain = { functionName: "sort", tagged: false };
const run = (code: string, input: unknown[], tagged = false) => execute({ ...plain, code, tagged }, [input]);

describe("execute", () => {
  it("records every read and write of an element, in order", () => {
    const result = run(
      `function sort(a) {
        if (a[0] > a[1]) [a[0], a[1]] = [a[1], a[0]];
      }`,
      [2, 1],
    );
    expect(result.error).toBeUndefined();
    expect(result.array).toEqual([1, 2]);
    expect(result.events).toEqual([
      { op: "read", at: 0 },
      { op: "read", at: 1 },
      { op: "read", at: 1 },
      { op: "read", at: 0 },
      { op: "write", at: 0, value: 1 },
      { op: "write", at: 1, value: 2 },
    ]);
  });

  it("does not change the input it was given", () => {
    const input = [3, 2, 1];
    run("function sort(a) { a[0] = 9; }", input);
    expect(input).toEqual([3, 2, 1]);
  });

  it("reports a read outside the array with the line of the code", () => {
    const result = run(
      `function sort(a) {
        for (let j = 0; j < a.length; j++) {
          if (a[j] > a[j + 1]) return;
        }
      }`,
      [1],
    );
    expect(result.error).toEqual({ kind: "out-of-range", op: "read", at: "1", length: 1, line: 3 });
  });

  it("reports writes outside the array, also negative and non-integer indices", () => {
    expect(run("function sort(a) { a[-1] = 0; }", [1]).error).toMatchObject({ kind: "out-of-range", op: "write", at: "-1" });
    expect(run("function sort(a) { a[1] = a[0]; }", [1]).error).toMatchObject({ kind: "out-of-range", at: "1" });
    expect(run("function sort(a) { return a[0.5]; }", [1]).error).toMatchObject({ kind: "out-of-range", at: "0.5" });
    expect(run("function sort(a) { let i; return a[i]; }", [1]).error).toMatchObject({ kind: "out-of-range", at: "undefined" });
  });

  it("reports a change of the length", () => {
    expect(run("function sort(a) { a.pop(); }", [1, 2]).error).toMatchObject({ kind: "resize", length: 1 });
    expect(run("function sort(a) { a.length = 0; }", [1, 2]).error).toMatchObject({ kind: "resize", length: 0 });
    expect(run("function sort(a) { a.push(3); }", [1, 2]).error).toMatchObject({ kind: "out-of-range", op: "write", at: "2" });
  });

  it("stops an endless loop that touches the array", () => {
    const result = run(
      `function sort(a) {
        let j = 0;
        while (a[j] >= 0) {}
      }`,
      [1],
    );
    expect(result.error).toEqual({ kind: "limit", limit: LIMIT, line: 3 });
  });

  it("reports the stop even when the code catches the error", () => {
    const result = run("function sort(a) { try { a[5]; } catch (e) {} }", [1]);
    expect(result.error).toMatchObject({ kind: "out-of-range", at: "5" });
  });

  it("tells a syntax error, an error while loading and a missing function apart", () => {
    expect(run("function sort(a) {", []).error?.kind).toBe("syntax");
    expect(run("function sort(a) {}\nundefinedName();", []).error).toMatchObject({ kind: "load", line: 2 });
    expect(run("function bubbleSort(a) {}", []).error).toEqual({ kind: "missing" });
  });

  it("reports errors of the code with their line; strict mode forbids a forgotten let", () => {
    const result = run(
      `function sort(a) {
        for (i = 0; i < a.length; i++) {}
      }`,
      [1],
    );
    expect(result.error).toMatchObject({ kind: "runtime", line: 2 });
    expect(result.error && "message" in result.error && result.error.message).toMatch(/ReferenceError/);
  });

  it("notes used array methods and what the function returned", () => {
    const sorted = run("function sort(a) { a.sort((x, y) => x - y); return a; }", [2, 1]);
    expect(sorted.methods).toContain("sort");
    expect(sorted.returnedSelf).toBe(true);
    expect(sorted.array).toEqual([1, 2]);

    const copy = run("function sort(a) { return [...a].reverse(); }", [1, 2]);
    expect(copy.returnedSelf).toBe(false);
    expect(copy.returned).toEqual([2, 1]);
    expect(copy.array).toEqual([1, 2]);
  });

  it("does not let console.log print anything while checking", () => {
    const lines: LogLine[] = [];
    const result = execute({ ...plain, code: "function sort(a) { console.log(a); console.table(a); }" }, [[1]], (line) => lines.push(line));
    expect(result.error).toBeUndefined();
    expect(lines).toEqual([]);
  });

  it("in a tagged run compares like numbers and remembers where every value came from", () => {
    const result = run(
      `function sort(a) {
        if (a[0] > a[1]) [a[0], a[1]] = [a[1], a[0]];
        a[2] = 7;
      }`,
      [2, 1, 5],
      true,
    );
    expect(result.array).toEqual([1, 2, 7]);
    expect(result.ids).toEqual([1, 0, null]);
  });

  it("is fast enough to try thousands of inputs", () => {
    const code = `function sort(a) {
      for (let i = 0; i < a.length; i++)
        for (let j = 0; j < a.length - i - 1; j++)
          if (a[j] > a[j + 1]) [a[j], a[j + 1]] = [a[j + 1], a[j]];
    }`;
    const start = performance.now();
    for (let k = 0; k < 4000; k++) run(code, [5, 4, 3, 2, 1]);
    expect(performance.now() - start).toBeLessThan(2000);
  });
});

describe("printed output of the shown input", () => {
  const output = (code: string, input: unknown[]) => printedOutput(code, "sort", [input], runInline);

  it("keeps the lines in order, with their level, also the ones before an error", async () => {
    const lines = await output(
      `console.log("loaded");
      function sort(a) {
        console.log("start", a, a.length);
        console.warn("careful");
        console.error({ i: 1, a });
        return a[5];
      }`,
      [3, 1],
    );
    expect(lines).toEqual([
      { level: "log", text: "loaded" },
      { level: "log", text: "start [3, 1] 2" },
      { level: "warn", text: "careful" },
      { level: "error", text: "{ i: 1, a: [3, 1] }" },
    ]);
  });

  it("printing the array is not an operation with it", () => {
    const code = "function sort(a) { console.log(a); console.log([a]); }";
    const lines: LogLine[] = [];
    const quiet = execute({ ...plain, code }, [[2, 1]]);
    const loud = execute({ ...plain, code, log: true }, [[2, 1]], (line) => lines.push(line));
    expect(lines.map((line) => line.text)).toEqual(["[2, 1]", "[[2, 1]]"]);
    expect(loud.events).toEqual(quiet.events);
    expect(loud.events).toEqual([]);
  });

  it("stops after MAX_LINES lines with one cut line, and shortens long lines", async () => {
    const lines = await output(`function sort(a) { for (let i = 0; i < 1000; i++) console.log(i); console.log("x".repeat(500)); }`, [1]);
    expect(lines).toHaveLength(MAX_LINES + 1);
    expect(lines[MAX_LINES - 1].text).toBe(String(MAX_LINES - 1));
    expect(lines.at(-1)).toEqual({ level: "cut", text: "" });

    const long = await output(`function sort(a) { console.log("x".repeat(500)); }`, [1]);
    expect(long[0].text).toHaveLength(MAX_CHARS);
    expect(long[0].text.endsWith("…")).toBe(true);
  });

  it("a code that hangs after printing: the lines come out before the end", () => {
    // The worker sends every line at once; here the line arrives before the limit stops the run.
    const lines: LogLine[] = [];
    const result = execute({ ...plain, code: `function sort(a) { console.log("before"); while (true) a[0]; }`, log: true }, [[1]], (line) => lines.push(line));
    expect(result.error?.kind).toBe("limit");
    expect(lines).toEqual([{ level: "log", text: "before" }]);
  });

  it("values look like the other values of the mode", () => {
    expect(formatLogValue("text")).toBe("text");
    expect(formatLogValue(["a", 1, null, undefined])).toBe('["a", 1, null, undefined]');
    expect(formatLogValue({})).toBe("{}");
    expect(formatLogValue(function swap() {})).toBe("function swap");
    expect(formatLogValue([[[[1]]]])).toBe("[[[[…]]]]");
  });
});
