import { execute } from "./execute";
import type { LogLine, Run, RunRequest } from "./types";

/*
 * The Web Worker in which the student's code runs (started by CodeRunner.ts). The page
 * stays responsive meanwhile, and an endless loop is stopped by ending the whole worker.
 * The worker has no access to the page (no DOM, no localStorage).
 */

export type WorkerMessage = { ready: true } | { index: number; run: Run } | { log: LogLine } | { done: true };

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<RunRequest>) => void) | null;
  postMessage(message: WorkerMessage): void;
};

scope.onmessage = ({ data: request }) => {
  // One message per input, so after a hang the page knows which input it was.
  // Printed lines go out at once, so they reach the page even when the code then hangs.
  const onLog = (line: LogLine) => scope.postMessage({ log: line });
  request.inputs.forEach((args, index) => scope.postMessage({ index, run: execute(request, args, onLog) }));
  scope.postMessage({ done: true });
};

scope.postMessage({ ready: true });
