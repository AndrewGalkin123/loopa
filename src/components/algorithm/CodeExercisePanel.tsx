"use client";

import { Check, CircleHelp, Play, RotateCcw, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { EditorControls } from "@/components/code/CodeEditor";
import { usePlayer } from "@/core/player/PlayerProvider";
import { checkCode, type Verdict } from "@/core/runner/check";
import { TIMEOUT_SECONDS, workerRunner } from "@/core/runner/CodeRunner";
import { formatValue } from "@/core/runner/format";
import type { RunError } from "@/core/runner/types";
import { useT } from "@/i18n/client";
import type { Translator } from "@/i18n/translate";

/*
 * The mode "Napiš" under the player: the student writes the algorithm, the page runs it
 * on thousands of inputs in a Web Worker (src/core/runner) and shows the smallest input
 * where it fails, or the rule of the algorithm it breaks.
 */

// CodeMirror needs the browser; until it loads, the text is shown as it is.
const CodeEditor = dynamic(() => import("@/components/code/CodeEditor"), {
  ssr: false,
  loading: () => <pre className="code-editor-loading" />,
});

type State =
  | { kind: "idle" }
  | { kind: "running"; done: number; total: number }
  | { kind: "done"; verdict: Verdict; syntaxLine?: number };

export function CodeExercisePanel() {
  const { definition } = usePlayer();
  const { t, tx, locale } = useT();
  const exercise = definition.exercise;
  const code = useRef("");
  const editor = useRef<EditorControls | null>(null);
  // Leaving the page stops a check that is still running.
  const leaving = useRef<AbortController | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    leaving.current = controller;
    return () => controller.abort();
  }, []);
  const busy = useRef(false);
  const [state, setState] = useState<State>({ kind: "idle" });

  if (!exercise) return null;
  const running = state.kind === "running";

  const run = async () => {
    // Ctrl+Enter pressed again while checking.
    if (busy.current) return;
    busy.current = true;
    setState({ kind: "running", done: 0, total: 0 });
    const verdict = await checkCode(exercise, code.current, workerRunner, {
      signal: leaving.current?.signal,
      // Not after every input: thousands of updates of the page would only slow it down.
      onProgress: (done, total) => {
        if (done % 250 === 0 || done === total) setState({ kind: "running", done, total });
      },
    });
    busy.current = false;
    if (!verdict) return;
    const syntaxLine = verdict.kind === "broken" && verdict.error.kind === "syntax" ? editor.current?.errorLine() : undefined;
    setState({ kind: "done", verdict, syntaxLine });
  };

  return (
    <section className="exercise">
      <div className="exercise-head">
        <div className="block-title">{t("exercise.title")}</div>
        <span className="exercise-lang">JavaScript</span>
      </div>
      <p className="exercise-intro">{t("exercise.intro", { name: definition.name })}</p>

      <div className="exercise-editor">
        <CodeEditor
          initial={tx(exercise.template)}
          storageKey={`loopa-code-${definition.slug}`}
          label={t("exercise.editor")}
          onChange={(text) => (code.current = text)}
          onRun={() => void run()}
          controls={(controls) => (editor.current = controls)}
        />
      </div>

      <div className="exercise-actions">
        <button className="btn btn-primary btn-sm" onClick={() => void run()} disabled={running}>
          <Play size={13} /> {t("exercise.check")}
        </button>
        <span className="kbd-inline">Ctrl/⌘ + Enter</span>
        <button className="btn btn-ghost btn-sm" onClick={() => editor.current?.replace(tx(exercise.template))}>
          <RotateCcw size={13} /> {t("exercise.reset")}
        </button>
      </div>

      <div className="exercise-result" aria-live="polite">
        {state.kind === "idle" && <p className="verdict-note">{t("exercise.idle")}</p>}
        {state.kind === "running" && (
          <p className="verdict-note">
            {t("exercise.checking", { done: number(state.done, locale), total: number(state.total, locale) })}
          </p>
        )}
        {state.kind === "done" && (
          <VerdictView verdict={state.verdict} syntaxLine={state.syntaxLine} functionName={exercise.functionName} />
        )}
      </div>
    </section>
  );
}

const number = (n: number, locale: string) => new Intl.NumberFormat(locale).format(n);

function VerdictView({ verdict, syntaxLine, functionName }: { verdict: Verdict; syntaxLine?: number; functionName: string }) {
  const translator = useT();
  const { t, tx, locale } = translator;
  const call = (args: unknown[]) => `${functionName}(${args.map(formatValue).join(", ")})`;
  // Nothing to say about the very first input (the empty array): nothing was tried before it.
  const where = (smallest: boolean, index: number) =>
    index > 0 && <p className="verdict-note">{t(smallest ? "exercise.smallest" : "exercise.longer")}</p>;

  switch (verdict.kind) {
    case "broken":
      return (
        <div className="verdict fail">
          <Title icon={<X size={16} />}>{t("exercise.broken")}</Title>
          <p className="verdict-text">
            {verdict.error.kind === "missing"
              ? t("exercise.missing", { name: functionName })
              : withLine(describeError(verdict.error, translator), lineOf(verdict.error) ?? syntaxLine, translator)}
          </p>
        </div>
      );

    case "fail": {
      const { run, mismatch } = verdict;
      return (
        <div className="verdict fail">
          <Title icon={<X size={16} />}>{t("exercise.fail")}</Title>
          <dl className="verdict-data">
            <dt>{t("exercise.call")}</dt>
            <dd>
              <code>{call(verdict.input)}</code>
            </dd>
            {run.error && (
              <>
                <dt>{t("exercise.error")}</dt>
                <dd>{withLine(describeError(run.error, translator), lineOf(run.error), translator)}</dd>
              </>
            )}
            {mismatch && (
              <>
                <dt>{t("exercise.got")}</dt>
                <dd>
                  <code className="got">{formatValue(mismatch.got)}</code>
                </dd>
                <dt>{t("exercise.expected")}</dt>
                <dd>
                  <code>{formatValue(mismatch.expected)}</code>
                </dd>
              </>
            )}
          </dl>
          {mismatch?.hint && <p className="verdict-hint">{tx(mismatch.hint)}</p>}
          {where(verdict.smallest, verdict.index)}
        </div>
      );
    }

    case "property":
      return (
        <div className="verdict fail">
          <Title icon={<X size={16} />}>{t("exercise.property")}</Title>
          <p className="verdict-rule">{tx(verdict.property.text)}</p>
          <dl className="verdict-data">
            <dt>{t("exercise.call")}</dt>
            <dd>
              <code>{call(verdict.input)}</code>
            </dd>
            <dt>{t("exercise.why")}</dt>
            <dd>{tx(verdict.why)}</dd>
          </dl>
          {where(verdict.smallest, verdict.index)}
        </div>
      );

    case "pass":
      return (
        <div className="verdict pass">
          <Title icon={<Check size={16} />}>{t("exercise.pass")}</Title>
          <p className="verdict-text">{t("exercise.passed", { n: number(verdict.tried, locale), inputs: tx(verdict.description) })}</p>
          <ul className="verdict-rules">
            {verdict.properties.map(({ property, verified }) => (
              <li key={property.id} className={verified ? "ok" : "unknown"}>
                {verified ? <Check size={14} /> : <CircleHelp size={14} />}
                <span>
                  {tx(property.text)}
                  {!verified && <span className="unverified"> {t("exercise.unverified")}</span>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      );
  }
}

function Title({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="verdict-title">
      {icon} {children}
    </div>
  );
}

function lineOf(error: RunError): number | undefined {
  return "line" in error ? error.line : undefined;
}

function withLine(text: string, line: number | undefined, { t }: Translator): string {
  return line === undefined ? text : `${text} (${t("exercise.line", { line })})`;
}

function describeError(error: RunError, { t, locale }: Translator): string {
  switch (error.kind) {
    case "syntax":
      return t("exercise.error.syntax", { message: error.message });
    case "load":
      return t("exercise.error.load", { message: error.message });
    case "runtime":
      return t("exercise.error.runtime", { message: error.message });
    case "out-of-range":
      return t(error.op === "read" ? "exercise.error.read" : "exercise.error.write", { at: error.at, length: error.length });
    case "resize":
      return t("exercise.error.resize", { length: error.length });
    case "limit":
      return t("exercise.error.limit", { limit: number(error.limit, locale) });
    case "timeout":
      return t("exercise.error.timeout", { seconds: TIMEOUT_SECONDS });
    case "crash":
      return t("exercise.error.crash");
    case "missing":
      return "";
  }
}
