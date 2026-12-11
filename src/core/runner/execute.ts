import { instrument, plain, Tagged } from "./instrument";
import { recordingConsole } from "./log";
import type { LogLine, Run, RunError, RunRequest, Runner } from "./types";

/*
 * One call of the student's function on one input. Used inside the Web Worker
 * (worker.ts) and directly in tests (runInline). The code is compiled again for every
 * input, so nothing the code keeps outside the function carries over to the next call.
 */

/** Operations with the array allowed in one call; a correct sort of 10 numbers needs a few hundred. */
export const LIMIT = 100_000;

// Strict mode: a forgotten `let` is an error instead of a new global variable.
const PREFIX = '"use strict";\n';

// While checking, console.log of the student would print thousands of lines (one call per
// input), so it is silenced. Only the run of the shown input records it (request.log).
const SILENT_CONSOLE = new Proxy({}, { get: () => () => undefined });

/** Turns the source into a function returning the student's function (or undefined). */
function compile(code: string, functionName: string) {
  return new Function(
    "console",
    `${PREFIX}${code}\n;return typeof ${functionName} === "function" ? ${functionName} : undefined;`,
  ) as (console: unknown) => unknown;
}

// Where the compiled code appears in a stack trace: Chrome "<anonymous>:6:20", Firefox "> Function:6:20".
const LOCATION = /(?:<anonymous>|> Function|> eval):(\d+):\d+/;
let offset: number | null | undefined;

/** How many lines the browser puts in front of the code (found once by throwing on the first line). */
function measureOffset(): number | null {
  try {
    (new Function("console", `${PREFIX}throw new Error();`) as () => void)();
  } catch (error) {
    const match = LOCATION.exec(stackOf(error) ?? "");
    if (match) return Number(match[1]) - 1;
  }
  return null;
}

/** The line of the student's code (1-based) where an error happened, if the browser tells. */
function codeLine(stack: string | undefined): number | undefined {
  const match = LOCATION.exec(stack ?? "");
  if (!match) return undefined;
  offset ??= measureOffset();
  return offset === null ? undefined : Number(match[1]) - offset;
}

function stackOf(error: unknown): string | undefined {
  return error instanceof Error ? error.stack : undefined;
}

function describe(error: unknown): string {
  try {
    return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  } catch {
    return "error";
  }
}

export function execute(
  request: Pick<RunRequest, "code" | "functionName" | "tagged" | "log">,
  args: unknown[],
  onLog?: (line: LogLine) => void,
): Run {
  const input = Array.isArray(args[0]) ? args[0] : [];
  // A tagged run gets values that remember their position (for the check of stability).
  const target: unknown[] = request.tagged ? input.map((value, id) => new Tagged(Number(value), id)) : [...input];
  const watch = instrument(target, LIMIT);
  const run: Run = { array: [], returnedSelf: false, returned: undefined, events: [], methods: [] };

  const finish = (error?: RunError): Run => {
    run.array = Array.from(target, plain);
    if (request.tagged) run.ids = Array.from(target, (value) => (value instanceof Tagged ? value.id : null));
    run.methods = [...watch.methods];
    if (error) run.error = error;
    else run.events = watch.events;
    return run;
  };

  let factory: (console: unknown) => unknown;
  try {
    factory = compile(request.code, request.functionName);
  } catch (error) {
    return finish({ kind: "syntax", message: describe(error) });
  }

  let fn: unknown;
  try {
    // The printed array shows the values without going through the watch (printing is not an operation).
    const unwrap = (value: unknown) => (value === watch.proxy ? target : value);
    fn = factory(request.log && onLog ? recordingConsole(onLog, unwrap) : SILENT_CONSOLE);
  } catch (error) {
    return finish({ kind: "load", message: describe(error), line: codeLine(stackOf(error)) });
  }
  if (typeof fn !== "function") return finish({ kind: "missing" });

  try {
    const returned: unknown = fn(watch.proxy, ...args.slice(1));
    run.returnedSelf = returned === watch.proxy || returned === target;
    run.returned = run.returnedSelf ? undefined : plain(returned);
  } catch (error) {
    if (!watch.fault) return finish({ kind: "runtime", message: describe(error), line: codeLine(stackOf(error)) });
  }
  // Reported even when the student's code caught the error itself.
  if (watch.fault) return finish({ ...watch.fault.fault, line: codeLine(watch.fault.where) });
  return finish();
}

/** Runs the inputs one after another in this thread (tests; an endless loop would hang it). */
export const runInline: Runner = async (request, onRun, signal, onLog) => {
  for (let i = 0; i < request.inputs.length && !signal?.aborted; i++) {
    if (!onRun(i, execute(request, request.inputs[i], onLog))) return;
  }
};
