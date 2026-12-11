import { Tagged } from "./instrument";
import type { LogLine } from "./types";

/*
 * The console the student's code gets when its output is wanted: the run of the one
 * input the page shows (fail or broken property). Lines go out one by one, so the page
 * keeps them even when the code then hangs and the worker is ended.
 */

/** At most this many lines of one run; then one "cut" line and nothing more. */
export const MAX_LINES = 50;
/** A longer line is shortened. */
export const MAX_CHARS = 200;

const LEVELS: Record<string, LogLine["level"]> = {
  log: "log",
  info: "log",
  debug: "log",
  table: "log",
  dir: "log",
  warn: "warn",
  error: "error",
};

const same = (value: unknown) => value;

/**
 * How a printed value looks: like the values of "Napiš" ([1, 2, 3], "text"), a string at
 * the top level as it is. `unwrap` is applied at every level (the array can be inside an object).
 */
export function formatLogValue(raw: unknown, unwrap: (value: unknown) => unknown = same, nested = false, depth = 0): string {
  const value = unwrap(raw);
  if (value instanceof Tagged) return String(value.value);
  if (typeof value === "string") return nested ? JSON.stringify(value) : value;
  if (typeof value === "function") return `function ${value.name}`.trim();
  if (typeof value === "symbol") return value.toString();
  if (value === null || typeof value !== "object") return String(value);
  if (depth >= 3) return Array.isArray(value) ? "[…]" : "{…}";
  if (Array.isArray(value)) return `[${value.map((item) => formatLogValue(item, unwrap, true, depth + 1)).join(", ")}]`;
  try {
    const entries = Object.entries(value).map(([key, item]) => `${key}: ${formatLogValue(item, unwrap, true, depth + 1)}`);
    return `{ ${entries.join(", ")} }`.replace("{  }", "{}");
  } catch {
    return "{…}";
  }
}

/**
 * A console that sends every printed line to `onLog`. `unwrap` swaps the watched array
 * for the array itself, so printing it is not counted as reading its elements.
 */
export function recordingConsole(onLog: (line: LogLine) => void, unwrap: (value: unknown) => unknown): unknown {
  let lines = 0;
  const print = (level: LogLine["level"], args: unknown[]) => {
    lines++;
    if (lines > MAX_LINES + 1) return;
    if (lines === MAX_LINES + 1) return onLog({ level: "cut", text: "" });
    const text = args.map((arg) => formatLogValue(arg, unwrap)).join(" ");
    onLog({ level, text: text.length > MAX_CHARS ? `${text.slice(0, MAX_CHARS - 1)}…` : text });
  };
  // Other methods (time, group, assert …) do nothing.
  return new Proxy(
    {},
    {
      get: (_, name) => {
        const level = typeof name === "string" ? LEVELS[name] : undefined;
        return level ? (...args: unknown[]) => print(level, args) : () => undefined;
      },
    },
  );
}
