"use client";

import { Shuffle } from "lucide-react";
import { useState } from "react";
import { usePlayer } from "@/core/player/PlayerProvider";
import { useT } from "@/i18n/client";
import { inRange, makePair, MAX_NUMBER, MIN_NUMBER, type PairDataset } from "./datasets";
import type { PairInput } from "./types";

/** Side panel "Input": the numbers a and b, and a new random pair of the current kind. */
export function PairInputPanel() {
  const { state, load } = usePlayer();
  const { t } = useT();
  const input = state.input as PairInput;
  const kind: PairDataset = state.inputKind === "custom" ? "random" : (state.inputKind as PairDataset);

  return (
    <div className="panel-card">
      <div className="panel-label">Input</div>
      <NumberField name="a" label={t("input.a")} input={input} onChange={(a) => load({ ...input, a }, "custom")} />
      <NumberField name="b" label={t("input.b")} input={input} onChange={(b) => load({ ...input, b }, "custom")} />
      <div className="field">
        <div className="field-note">{t("input.pairRange", { min: MIN_NUMBER, max: MAX_NUMBER })}</div>
      </div>
      <div className="field">
        <button className="btn btn-secondary btn-sm" onClick={() => load(makePair(kind), kind)}>
          <Shuffle size={13} /> {t("input.randomPair")}
        </button>
      </div>
    </div>
  );
}

/**
 * One of the two numbers. It is used on Enter or when the field is left, not after every
 * key: typing 35 would otherwise run the algorithm on 3 first (and could solve a task by chance).
 * A number outside the range is ignored and the field shows the number in the player again.
 */
function NumberField({ name, label, input, onChange }: {
  name: keyof PairInput;
  label: string;
  input: PairInput;
  onChange: (value: number) => void;
}) {
  // The text being typed; null = show the number in the player.
  const [draft, setDraft] = useState<string | null>(null);
  const apply = () => {
    const value = Number(draft);
    if (draft !== null && draft !== "" && inRange(value) && value !== input[name]) onChange(value);
    setDraft(null);
  };
  return (
    <div className="field">
      <div className="flabel">
        <span className="name">{label}</span>
        <span className="num">{input[name]}</span>
      </div>
      <input
        type="number"
        className="input-mono"
        min={MIN_NUMBER}
        max={MAX_NUMBER}
        value={draft ?? input[name]}
        aria-label={label}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={apply}
        onKeyDown={(event) => {
          if (event.key === "Enter") apply();
        }}
      />
    </div>
  );
}
