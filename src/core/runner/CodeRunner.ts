import type { Run, RunError, Runner } from "./types";
import type { WorkerMessage } from "./worker";

/*
 * Runs the student's code in a Web Worker (worker.ts) and watches it: if no input
 * finishes within TIMEOUT_SECONDS, the worker is ended and the input is reported as a
 * timeout. A new worker for every check, so nothing is left over from the last one.
 */

export const TIMEOUT_SECONDS = 2;
// Loading the worker; on the dev server it is compiled on the first use.
const STARTUP_MS = 20_000;

const failedRun = (error: RunError): Run => ({ array: [], returnedSelf: false, returned: undefined, events: [], methods: [], error });

export const workerRunner: Runner = (request, onRun, signal, onLog) =>
  new Promise((resolve) => {
    const worker = new Worker(new URL("./worker.ts", import.meta.url));
    let next = 0;
    let finished = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      signal?.removeEventListener("abort", finish);
      worker.terminate();
      resolve();
    };
    const fail = (error: RunError) => {
      if (!finished) onRun(next, failedRun(error));
      finish();
    };
    const watch = () => {
      clearTimeout(timer);
      timer = setTimeout(() => fail({ kind: "timeout", seconds: TIMEOUT_SECONDS }), TIMEOUT_SECONDS * 1000);
    };

    worker.onmessage = ({ data }: MessageEvent<WorkerMessage>) => {
      if (finished) return;
      if ("ready" in data) return watch();
      if ("log" in data) return onLog?.(data.log);
      if ("done" in data) return finish();
      next = data.index + 1;
      if (!onRun(data.index, data.run)) return finish();
      watch();
    };
    worker.onerror = (event) => {
      event.preventDefault();
      fail({ kind: "crash" });
    };
    signal?.addEventListener("abort", finish);
    timer = setTimeout(() => fail({ kind: "crash" }), STARTUP_MS);
    worker.postMessage(request);
  });
