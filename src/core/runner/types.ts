/*
 * The mode "Napiš": the student writes the algorithm in JavaScript and the site runs
 * it on many inputs. These types describe one run of the student's code; they cross
 * the border of the Web Worker, so they hold plain data only.
 */

/** One access of the code to the array (the first argument of the function). */
export type Access = { op: "read"; at: number } | { op: "write"; at: number; value: unknown };

/** Why a run did not finish normally. */
export type RunError =
  /** The code cannot be parsed. */
  | { kind: "syntax"; message: string }
  /** The code throws while it is being loaded, before the function is called. */
  | { kind: "load"; message: string; line?: number }
  /** The code does not define the function of the task. */
  | { kind: "missing" }
  /** The code threw an error of its own (TypeError, ReferenceError, stack overflow …). */
  | { kind: "runtime"; message: string; line?: number }
  /** Reading or writing a[at] where there is no element (JavaScript would quietly give undefined). */
  | { kind: "out-of-range"; op: "read" | "write"; at: string; length: number; line?: number }
  /** The array got shorter or longer (a.length = …, pop, push …). */
  | { kind: "resize"; length: number; line?: number }
  /** Too many operations with the array — most likely an endless loop. */
  | { kind: "limit"; limit: number; line?: number }
  /** The code did not finish in time (an endless loop that does not touch the array). */
  | { kind: "timeout"; seconds: number }
  /** The worker running the code broke down (e.g. out of memory). */
  | { kind: "crash" };

/** What happened during one call of the student's function. */
export interface Run {
  /** The array after the call. */
  array: unknown[];
  /**
   * Only in a tagged run: for every element of `array`, the position it had in the
   * input (null when the code wrote a value that did not come from the array).
   */
  ids?: (number | null)[];
  /** The function returned the array itself. */
  returnedSelf: boolean;
  /** What else the function returned (undefined when nothing). */
  returned: unknown;
  /** Every read and write of an element, in order (empty when the run ended with an error). */
  events: Access[];
  /** Methods of the array the code used, e.g. ["sort"]. */
  methods: string[];
  error?: RunError;
}

/** What the worker is asked to do: call the function once for every input. */
export interface RunRequest {
  code: string;
  functionName: string;
  /** Argument lists, one per call. The first argument is the array that is watched. */
  inputs: unknown[][];
  /** Replace the numbers of the array by values that remember their input position (for stability). */
  tagged: boolean;
  /**
   * Record what the code prints with console.log and send it line by line (onLog of the
   * Runner). Off while checking: thousands of inputs would print thousands of lines.
   */
  log?: boolean;
}

/** One line the student's code printed; "cut" = the rest was left out (too many lines). */
export interface LogLine {
  level: "log" | "warn" | "error" | "cut";
  text: string;
}

/**
 * Runs the code on the inputs and reports every run in order. `onRun` returns false
 * to stop early. With `request.log`, every printed line goes to `onLog` at once, so the
 * lines before an endless loop are not lost. In the browser the code runs in a Web Worker
 * (src/core/runner/CodeRunner.ts), in tests directly (runInline in execute.ts).
 */
export type Runner = (
  request: RunRequest,
  onRun: (index: number, run: Run) => boolean,
  signal?: AbortSignal,
  onLog?: (line: LogLine) => void,
) => Promise<void>;
