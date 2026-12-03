"use client";

import { Shuffle } from "lucide-react";
import { NumberField } from "@/components/NumberField";
import { usePlayer } from "@/core/player/PlayerProvider";
import { useT } from "@/i18n/client";
import { makePair, MAX_NUMBER, MIN_NUMBER, type PairDataset } from "./datasets";
import type { PairInput } from "./types";

/** Side panel "Input": the numbers a and b, and a new random pair of the current kind. */
export function PairInputPanel() {
  const { state, load } = usePlayer();
  const { t } = useT();
  const input = state.input as PairInput;
  const kind: PairDataset = state.inputKind === "custom" ? "random" : (state.inputKind as PairDataset);
  const range = { min: MIN_NUMBER, max: MAX_NUMBER };

  return (
    <div className="panel-card">
      <div className="panel-label">Input</div>
      <NumberField label={t("input.a")} value={input.a} {...range} onChange={(a) => load({ ...input, a }, "custom")} />
      <NumberField label={t("input.b")} value={input.b} {...range} onChange={(b) => load({ ...input, b }, "custom")} />
      <div className="field">
        <div className="field-note">{t("input.pairRange", range)}</div>
      </div>
      <div className="field">
        <button className="btn btn-secondary btn-sm" onClick={() => load(makePair(kind), kind)}>
          <Shuffle size={13} /> {t("input.randomPair")}
        </button>
      </div>
    </div>
  );
}
