"use client";

import { useT } from "@/i18n/client";
import { mulberry32, seedFrom } from "@/lib/random";
import { MAX_SIZE } from "@/models/array/datasets";
import { makeValues, SORTED_DATASETS, targetInside, targetOutside, type SearchDataset } from "@/models/search/datasets";
import { SearchView } from "@/models/search/SearchView";
import type { SearchInput, SearchStep } from "@/models/search/types";
import { timesDiff } from "./diffs";
import type { CompareKindView, DataProps } from "./kind";

/*
 * The compare mode of search algorithms: the same sorted array and the same wanted
 * value on both sides. Linear search works on a sorted array too, so any two of the
 * three can be compared.
 */

const INITIAL_SIZE = 20;
const SLIDER_MIN = 5;

const datasetOf = (kind: string): SearchDataset => (SORTED_DATASETS.some((d) => d.id === kind) ? (kind as SearchDataset) : "random");

/** New values of a kind; the wanted value is again in the array, or again outside it. */
function newInput(kind: SearchDataset, size: number, inside: boolean): SearchInput {
  const values = makeValues(kind, size);
  return { values, target: inside ? targetInside(values) : targetOutside(values) };
}

const initialRandom = mulberry32(seedFrom("compare-search"));
const initialValues = makeValues("random", INITIAL_SIZE, initialRandom);

function Choices({ input, kind, onLoad }: DataProps<SearchInput>) {
  const { tx } = useT();
  const inside = input.values.includes(input.target);
  return SORTED_DATASETS.map((dataset) => (
    <button
      key={dataset.id}
      className={dataset.id === kind ? "on" : undefined}
      onClick={() => onLoad(newInput(dataset.id, input.values.length, inside), dataset.id)}
    >
      {dataset.id} <span className="c">{tx(dataset.hint)}</span>
    </button>
  ));
}

/** Content of "Nastavení dat": kind of the array, its size and whether the wanted value is in it. */
function Settings({ input, kind, onLoad }: DataProps<SearchInput>) {
  const { t } = useT();
  const { values, target } = input;
  const inside = values.includes(target);
  return (
    <>
      <div className="grp">{t("data.head")}</div>
      <div className="data-kinds">
        <Choices input={input} kind={kind} onLoad={onLoad} />
      </div>
      <div className="divline" />
      <div className="data-field">
        <div className="flabel">
          <span>{t("input.size")}</span>
          <span className="num">{values.length}</span>
        </div>
        <input
          type="range"
          className="slider"
          min={SLIDER_MIN}
          max={MAX_SIZE}
          value={values.length}
          aria-label={t("input.size")}
          onChange={(event) => onLoad(newInput(datasetOf(kind), Number(event.target.value), inside), datasetOf(kind))}
        />
      </div>
      <div className="divline" />
      <div className="grp">
        {t("input.target")}: {target}
      </div>
      <div className="data-kinds">
        <button className={inside ? "on" : undefined} onClick={() => onLoad({ values, target: targetInside(values) }, kind)}>
          {t("input.targetInside")}
        </button>
        <button className={inside ? undefined : "on"} onClick={() => onLoad({ values, target: targetOutside(values) }, kind)}>
          {t("input.targetOutside")}
        </button>
      </div>
    </>
  );
}

/** Where the search ended: the index of the wanted value, or null. */
const foundOf = (step: SearchStep) => (step.event.type === "done" ? step.event.found : null);

export const searchView: CompareKindView<SearchInput> = {
  initialInput: { values: initialValues, target: targetInside(initialValues, initialRandom) },
  initialKind: "random",

  Stage: ({ step }) => <SearchView state={step.state} />,

  doneText: (step, waiting, t) => {
    const { state } = step as SearchStep;
    const found = foundOf(step as SearchStep);
    const text = found === null ? t("compare.notFound", { x: state.target }) : t("compare.found", { i: found });
    return waiting ? text + t("compare.waiting") : text;
  },
  dataLabel: (input, kind) => `${kind} · n=${input.values.length} · x=${input.target}`,

  Choices,
  Settings,
  otherInput: (input, kind) => ({
    input: newInput(datasetOf(kind), input.values.length, input.values.includes(input.target)),
    kind: datasetOf(kind),
  }),

  hint: (t) => t("compare.hintProbe"),

  rows: (frame, a, b, t) => {
    const result = (step: SearchStep) => {
      const found = foundOf(step);
      if (step.event.type !== "done") return "…";
      return found === null ? t("compare.notInArray") : `A[${found}]`;
    };
    return [
      {
        name: "Probes",
        sub: t("compare.subProbes"),
        a: frame.opsA,
        b: frame.opsB,
        diff: timesDiff(frame.opsA, frame.opsB, a.name, b.name, t("compare.same")),
      },
      {
        name: "Result",
        sub: t("compare.subResult"),
        a: result(frame.a as SearchStep),
        b: result(frame.b as SearchStep),
        diff: "",
      },
    ];
  },

  remarks: (a, b, input, kind, _faster, t) => {
    const slugs = [a.slug, b.slug];
    return [
      slugs.includes("linear-search") && !input.values.includes(input.target) ? t("compare.searchMissing") : "",
      slugs.includes("interpolation-search") && kind === "uniform" ? t("compare.searchUniform") : "",
      slugs.includes("interpolation-search") && kind === "skewed" ? t("compare.searchSkewed") : "",
    ]
      .filter(Boolean)
      .join(" ");
  },
};
