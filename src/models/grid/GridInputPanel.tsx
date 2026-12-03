"use client";

import { useState, type SyntheticEvent } from "react";
import { NumberField } from "@/components/NumberField";
import { usePlayer } from "@/core/player/PlayerProvider";
import { useT } from "@/i18n/client";
import { MAX_N, MIN_N } from "./datasets";
import type { GridInput } from "./types";

/** Side panel "Input": the size n as a slider and as a number. */
export function GridInputPanel() {
  const { state, load } = usePlayer();
  const { t } = useT();
  const { n } = state.input as GridInput;
  // The slider is used when it is let go, not while it moves: dragging from 100 to 20
  // would otherwise run the algorithm on every n in between (and could solve a task by chance).
  const [sliding, setSliding] = useState<number | null>(null);
  const release = (event: SyntheticEvent<HTMLInputElement>) => {
    const value = Number(event.currentTarget.value);
    setSliding(null);
    if (value !== n) load({ n: value }, "custom");
  };

  return (
    <div className="panel-card">
      <div className="panel-label">Input</div>
      <NumberField label={t("input.n")} value={n} min={MIN_N} max={MAX_N} onChange={(value) => load({ n: value }, "custom")} />
      <div className="field">
        <input
          type="range"
          min={MIN_N}
          max={MAX_N}
          value={sliding ?? n}
          className="slider"
          aria-label={t("input.n")}
          onChange={(event) => setSliding(Number(event.target.value))}
          onPointerUp={release}
          onKeyUp={release}
          onBlur={(event) => sliding !== null && release(event)}
        />
        <div className="field-note">{t("input.gridRange", { min: MIN_N, max: MAX_N, n: sliding ?? n })}</div>
      </div>
    </div>
  );
}
