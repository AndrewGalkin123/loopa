"use client";

import { VizBars } from "@/components/VizBars";
import type { MessageKey } from "@/i18n/translate";
import { mulberry32, seedFrom, seededShuffle } from "@/lib/random";
import { makeArray, type DatasetKind } from "@/models/array/datasets";
import type { ArrayStep } from "@/models/array/types";
import { DatasetChoices, DataSettings } from "./DataControls";
import { lessDiff, timesDiff } from "./diffs";
import type { CompareKindView } from "./kind";

/* The compare mode of sorting algorithms: bars, the same array on both sides. */

const INITIAL_SIZE = 20;

/** The second counter of the sorting algorithms: what it counts besides comparisons (the word in the language is a message). */
const UNITS: Record<string, { name: string; word: MessageKey }> = {
  swp: { name: "Swaps", word: "compare.unit.swp" },
  wrt: { name: "Writes", word: "compare.unit.wrt" },
  shf: { name: "Shifts", word: "compare.unit.shf" },
};

/** A prepared kind of array; an own array ("custom") gets random ones next time. */
const datasetOf = (kind: string): DatasetKind => (kind === "custom" ? "random" : (kind as DatasetKind));

export const sortingView: CompareKindView<number[]> = {
  initialInput: seededShuffle(
    Array.from({ length: INITIAL_SIZE }, (_, i) => i + 1),
    mulberry32(seedFrom("compare")),
  ),
  initialKind: "random",

  Stage: ({ step }) => {
    const { state } = step as ArrayStep;
    return <VizBars values={state.values} classOf={(i) => state.marks[i] ?? ""} />;
  },

  doneText: (_, waiting, t) => (waiting ? t("compare.sortedWaiting") : t("compare.sorted")),
  dataLabel: (input, kind) => `${kind} · n=${input.length}`,

  Choices: ({ input, kind, onLoad }) => (
    <DatasetChoices kind={kind} onChoose={(next) => onLoad(makeArray(next, input.length), next)} />
  ),
  Settings: ({ input, kind, onLoad }) => (
    <DataSettings
      input={input}
      kind={kind}
      onKind={(next) => onLoad(makeArray(next, input.length), next)}
      onSize={(size) => onLoad(makeArray(datasetOf(kind), size), datasetOf(kind))}
      onOwn={(values) => onLoad(values, "custom")}
    />
  ),
  otherInput: (input, kind) => ({ input: makeArray(datasetOf(kind), input.length), kind: datasetOf(kind) }),

  hint: (t) => t("compare.hintOperation"),

  rows: (frame, a, b, t) => {
    const same = t("compare.same");
    // The second counter is called differently when, say, one algorithm swaps and the other writes.
    const secondA = a.counters[1];
    const secondB = b.counters[1];
    const sameUnit = secondA.key === secondB.key;
    const unitA = UNITS[secondA.key];
    const unitB = UNITS[secondB.key];
    return [
      {
        name: "Comparisons",
        sub: t("compare.subComparisons"),
        a: frame.a.counters.cmp,
        b: frame.b.counters.cmp,
        diff: lessDiff(frame.a.counters.cmp, frame.b.counters.cmp, a.name, b.name, same),
      },
      {
        name: sameUnit ? unitA.name : `${unitA.name} / ${unitB.name.toLowerCase()}`,
        sub: sameUnit ? t(unitA.word) : `${t(unitA.word)} / ${t(unitB.word)}`,
        a: `${frame.a.counters[secondA.key]}${sameUnit ? "" : ` ${secondA.label}`}`,
        b: `${frame.b.counters[secondB.key]}${sameUnit ? "" : ` ${secondB.label}`}`,
        // A swap, a write and a shift are different work: no percentage between them.
        diff: sameUnit ? (
          lessDiff(frame.a.counters[secondA.key], frame.b.counters[secondB.key], a.name, b.name, same)
        ) : (
          <span className="tag">{t("compare.otherUnits")}</span>
        ),
      },
      {
        name: "Operations",
        sub: t("compare.subOperations"),
        a: frame.opsA,
        b: frame.opsB,
        diff: timesDiff(frame.opsA, frame.opsB, a.name, b.name, same),
      },
    ];
  },

  remarks: (a, b, _input, _kind, faster, t) => {
    const slower = faster === a ? b : a;
    const unitA = a.counters[1].key;
    const unitB = b.counters[1].key;
    return [
      faster && faster.complexity === "O(n²)" && slower.complexity !== "O(n²)" ? t("compare.worseWon") : "",
      unitA === unitB ? "" : t("compare.unitsWarning", { a: t(UNITS[unitA].word), b: t(UNITS[unitB].word) }),
      a.slug === "merge-sort" || b.slug === "merge-sort" ? t("compare.mergeMemory") : "",
    ]
      .filter(Boolean)
      .join(" ");
  },
};
