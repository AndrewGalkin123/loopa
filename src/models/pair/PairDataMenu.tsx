"use client";

import { ChevronDown } from "lucide-react";
import { Dropdown } from "@/components/Dropdown";
import { usePlayer } from "@/core/player/PlayerProvider";
import { useT } from "@/i18n/client";
import { makePair, PAIR_DATASETS } from "./datasets";
import type { PairInput } from "./types";

/** The "pair" button under the player: a random pair, coprime numbers, or numbers with a large common divisor. */
export function PairDataMenu() {
  const { state, load, definition } = usePlayer();
  const { t, tx } = useT();
  const { a, b } = state.input as PairInput;
  const hints = definition.inputHints ?? {};

  return (
    <Dropdown
      wrapClassName="chip-wrap"
      buttonClassName="chip-control"
      menuClassName="chip-menu"
      label={
        <>
          <span className="lbl">pair</span> {state.inputKind} · {a}, {b}{" "}
          <ChevronDown size={12} style={{ color: "var(--color-text-subtle)" }} />
        </>
      }
    >
      <div className="head">{t("data.head")}</div>
      {PAIR_DATASETS.map((dataset) => (
        <button
          key={dataset.id}
          className={dataset.id === state.inputKind ? "on" : undefined}
          onClick={() => load(makePair(dataset.id), dataset.id)}
        >
          {dataset.id} <span className="c">{tx(hints[dataset.id] ?? dataset.hint)}</span>
        </button>
      ))}
    </Dropdown>
  );
}
