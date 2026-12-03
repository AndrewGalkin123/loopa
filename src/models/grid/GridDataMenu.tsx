"use client";

import { ChevronDown } from "lucide-react";
import { Dropdown } from "@/components/Dropdown";
import { usePlayer } from "@/core/player/PlayerProvider";
import { useT } from "@/i18n/client";
import { GRID_DATASETS } from "./datasets";
import type { GridInput } from "./types";

/** The "grid" button under the player: prepared sizes n. */
export function GridDataMenu() {
  const { state, load, definition } = usePlayer();
  const { t, tx } = useT();
  const { n } = state.input as GridInput;
  const hints = definition.inputHints ?? {};

  return (
    <Dropdown
      wrapClassName="chip-wrap"
      buttonClassName="chip-control"
      menuClassName="chip-menu"
      label={
        <>
          <span className="lbl">grid</span> {state.inputKind} · n={n}{" "}
          <ChevronDown size={12} style={{ color: "var(--color-text-subtle)" }} />
        </>
      }
    >
      <div className="head">{t("data.head")}</div>
      {GRID_DATASETS.map((dataset) => (
        <button
          key={dataset.id}
          className={dataset.id === state.inputKind ? "on" : undefined}
          onClick={() => load({ n: dataset.n }, dataset.id)}
        >
          {dataset.id} <span className="c">{tx(hints[dataset.id] ?? dataset.hint)}</span>
        </button>
      ))}
    </Dropdown>
  );
}
