"use client";

import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { bracketMatching, ensureSyntaxTree, HighlightStyle, indentOnInput, syntaxHighlighting } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { drawSelection, EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { useEffect, useRef } from "react";

/*
 * A JavaScript editor (CodeMirror 6) in the colours of the code on the site
 * (--code-* variables, so it follows the light and the dark theme). The text is kept in
 * localStorage under `storageKey`, so it survives a reload. Loaded only in the browser.
 */

export interface EditorControls {
  /** Replaces the whole text; Ctrl+Z brings the old one back. */
  replace(text: string): void;
  /** Line of the first syntax error the editor sees (the browser does not tell it for new Function). */
  errorLine(): number | undefined;
}

interface Props {
  /** The text when nothing is saved yet. */
  initial: string;
  storageKey: string;
  label: string;
  /** Every change of the text, and once with the starting text. */
  onChange(code: string): void;
  /** Ctrl+Enter / ⌘+Enter. */
  onRun(): void;
  /** Called with the controls once the editor is there, and with null when it goes away. */
  controls?(controls: EditorControls | null): void;
}

const highlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.definitionKeyword, tags.operatorKeyword, tags.moduleKeyword], color: "var(--code-keyword)" },
  { tag: [tags.string, tags.special(tags.string), tags.regexp], color: "var(--code-string)" },
  { tag: [tags.number, tags.bool, tags.null], color: "var(--code-number)" },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: "var(--code-comment)", fontStyle: "italic" },
  { tag: [tags.function(tags.variableName), tags.function(tags.definition(tags.variableName)), tags.function(tags.propertyName)], color: "var(--code-fn)" },
  { tag: [tags.punctuation, tags.bracket, tags.operator], color: "var(--color-text-muted)" },
]);

const theme = EditorView.theme({
  "&": { color: "var(--color-text)", backgroundColor: "var(--color-bg)", fontSize: "13px" },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": { fontFamily: "var(--font-mono), monospace", lineHeight: "1.7" },
  ".cm-content": { padding: "12px 0", caretColor: "var(--color-accent)" },
  ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--color-accent)", borderLeftWidth: "2px" },
  ".cm-gutters": { backgroundColor: "transparent", color: "var(--color-text-dim)", border: "none" },
  ".cm-lineNumbers .cm-gutterElement": { padding: "0 12px 0 16px" },
  ".cm-activeLine": { backgroundColor: "color-mix(in srgb, var(--color-accent) 5%, transparent)" },
  ".cm-activeLineGutter": { backgroundColor: "transparent", color: "var(--color-text-muted)" },
  "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection": {
    backgroundColor: "color-mix(in srgb, var(--color-accent) 22%, transparent)",
  },
  ".cm-matchingBracket": { backgroundColor: "color-mix(in srgb, var(--color-accent) 18%, transparent)", outline: "none" },
});

function load(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function save(key: string, text: string) {
  try {
    localStorage.setItem(key, text);
  } catch {
    // Without the storage the text lives until the page is closed.
  }
}

export default function CodeEditor(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  // The latest props for the editor, which is created only once.
  const latest = useRef(props);
  useEffect(() => {
    latest.current = props;
  });

  const { storageKey } = props;
  useEffect(() => {
    const { initial, label, onChange, controls } = latest.current;
    const doc = load(storageKey) ?? initial;
    const view = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightActiveLine(),
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          javascript(),
          syntaxHighlighting(highlight),
          theme,
          EditorState.tabSize.of(2),
          keymap.of([
            { key: "Mod-Enter", run: () => (latest.current.onRun(), true) },
            ...defaultKeymap,
            ...historyKeymap,
            // Tab indents; Esc and then Tab leaves the editor (CodeMirror's rule for keyboard users).
            indentWithTab,
          ]),
          EditorView.contentAttributes.of({ "aria-label": label }),
          EditorView.updateListener.of((update) => {
            if (!update.docChanged) return;
            const text = update.state.doc.toString();
            save(storageKey, text);
            latest.current.onChange(text);
          }),
        ],
      }),
    });
    onChange(doc);
    controls?.({
      replace: (text) => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } }),
      errorLine() {
        let line: number | undefined;
        ensureSyntaxTree(view.state, view.state.doc.length, 200)?.iterate({
          enter(node) {
            if (line !== undefined) return false;
            if (node.type.isError) line = view.state.doc.lineAt(node.from).number;
          },
        });
        return line;
      },
    });
    return () => {
      latest.current.controls?.(null);
      view.destroy();
    };
  }, [storageKey]);

  return <div ref={host} className="code-editor" />;
}
