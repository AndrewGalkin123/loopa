import type { LogLine, Runner } from "./types";

/*
 * What the student's code prints on one input. The check runs the code silently
 * (check.ts); for the input the page shows, it is run once more with a console that
 * records, so the student sees the output of exactly that case.
 */
export async function printedOutput(
  code: string,
  functionName: string,
  input: unknown[],
  runner: Runner,
  signal?: AbortSignal,
): Promise<LogLine[]> {
  const lines: LogLine[] = [];
  await runner({ code, functionName, inputs: [input], tagged: false, log: true }, () => false, signal, (line) => lines.push(line));
  return lines;
}
