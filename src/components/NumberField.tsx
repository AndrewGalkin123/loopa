"use client";

import { useState } from "react";

/**
 * A field of the side panel for one whole number. The number is used on Enter or when
 * the field is left, not after every key: typing 35 would otherwise run the algorithm
 * on 3 first (and could solve a task by chance). A number outside min…max is ignored
 * and the field shows the current value again.
 */
export function NumberField({ label, value, min, max, onChange }: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  // The text being typed; null = show the current value.
  const [draft, setDraft] = useState<string | null>(null);
  const apply = () => {
    const typed = Number(draft);
    if (draft !== null && draft !== "" && Number.isInteger(typed) && typed >= min && typed <= max && typed !== value) {
      onChange(typed);
    }
    setDraft(null);
  };
  return (
    <div className="field">
      <div className="flabel">
        <span className="name">{label}</span>
        <span className="num">{value}</span>
      </div>
      <input
        type="number"
        className="input-mono"
        min={min}
        max={max}
        value={draft ?? value}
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
