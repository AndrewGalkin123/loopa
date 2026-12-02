import type { Access, RunError } from "./types";

/*
 * The array the student's function gets is wrapped in a Proxy: every read and write
 * of an element goes through it. It records them (for the checks of "Napiš") and
 * stops what JavaScript would let pass quietly: a[n] would be undefined, a[-1] = x
 * would add a property, a.length = 0 would empty the array.
 */

/** Errors the wrapper can report (without the line, which only execute.ts can work out). */
export type Fault = Extract<RunError, { kind: "out-of-range" | "resize" | "limit" }>;

/** Thrown into the student's code when the wrapper stops it. */
export class FaultError extends Error {
  constructor(
    readonly fault: Fault,
    /** Where it happened: the stack contains the line of the student's code. */
    readonly where: string | undefined,
  ) {
    super(fault.kind);
  }
}

/**
 * A number that remembers its position in the input. Comparisons and arithmetic work as
 * with the number (valueOf), so a sorting function does not see the difference; after
 * the run we know which of two equal values is which (stability).
 */
export class Tagged {
  constructor(
    readonly value: number,
    readonly id: number,
  ) {}
  valueOf() {
    return this.value;
  }
  toString() {
    return String(this.value);
  }
}

/** A value that can leave the worker (postMessage copies only plain data). */
export function plain(value: unknown): unknown {
  if (value instanceof Tagged) return value.value;
  if (typeof value === "symbol") return value.toString();
  if (value === null || (typeof value !== "object" && typeof value !== "function")) return value;
  if (typeof value === "function") return "function";
  if (Array.isArray(value)) return value.map((item) => (Array.isArray(item) ? "[…]" : plain(item)));
  return "{…}";
}

/** The index a property name stands for: "3" → 3, "-1" → -1, "1.5" → 1.5; undefined for "length", "sort" … */
function indexOf(key: string): number | undefined {
  // a[i] with i undefined (a typo, a missing return) is a bad index too.
  if (key === "undefined") return NaN;
  const n = Number(key);
  return key !== "" && String(n) === key ? n : undefined;
}

export interface Instrumented {
  proxy: unknown[];
  events: Access[];
  /** Methods of the array that were looked up, e.g. "sort". */
  methods: Set<string>;
  /** The first stop, also when the student's code caught the error. */
  fault?: FaultError;
}

/** Wraps the array; after `limit` operations every further one throws. */
export function instrument(target: unknown[], limit: number): Instrumented {
  const result: Instrumented = { proxy: target, events: [], methods: new Set() };
  let operations = 0;

  const stop = (fault: Fault): never => {
    const error = new FaultError(fault, new Error().stack);
    result.fault ??= error;
    throw error;
  };
  const count = () => {
    if (++operations > limit) stop({ kind: "limit", limit });
  };
  const inRange = (index: number) => Number.isInteger(index) && index >= 0 && index < target.length;

  result.proxy = new Proxy(target, {
    get(array, key, receiver) {
      if (typeof key !== "string") return Reflect.get(array, key, receiver);
      count();
      const index = indexOf(key);
      if (index === undefined) {
        const value: unknown = Reflect.get(array, key, receiver);
        if (typeof value === "function") result.methods.add(key);
        return value;
      }
      if (!inRange(index)) stop({ kind: "out-of-range", op: "read", at: key, length: array.length });
      result.events.push({ op: "read", at: index });
      return array[index];
    },

    set(array, key, value, receiver) {
      if (typeof key !== "string") return Reflect.set(array, key, value, receiver);
      count();
      if (key === "length") {
        if (value !== array.length) stop({ kind: "resize", length: Number(value) });
        return true;
      }
      const index = indexOf(key);
      if (index === undefined) return Reflect.set(array, key, value, receiver);
      if (!inRange(index)) stop({ kind: "out-of-range", op: "write", at: key, length: array.length });
      result.events.push({ op: "write", at: index, value: plain(value) });
      array[index] = value;
      return true;
    },

    deleteProperty(array, key) {
      if (typeof key !== "string") return Reflect.deleteProperty(array, key);
      count();
      const index = indexOf(key);
      if (index === undefined) return Reflect.deleteProperty(array, key);
      if (!inRange(index)) stop({ kind: "out-of-range", op: "write", at: key, length: array.length });
      // `delete a[i]` leaves a hole: as if undefined was written there.
      result.events.push({ op: "write", at: index, value: undefined });
      return Reflect.deleteProperty(array, key);
    },
  });

  return result;
}
