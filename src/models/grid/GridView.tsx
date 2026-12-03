"use client";

import { pickClass } from "@/core/prediction";
import type { PredictionView } from "@/core/types";
import { useT } from "@/i18n/client";
import { COLUMNS } from "./datasets";
import type { GridState } from "./types";

/* Geometry of the 760 × 330 picture: at most ten rows of ten cells. */
const CELL_WIDTH = 62;
const CELL_HEIGHT = 29;
const GAP = 3;
const LEFT = (760 - (COLUMNS * CELL_WIDTH + (COLUMNS - 1) * GAP)) / 2;
const TOP = 6;
/** Distance of the dots (one per crossing out) in the corner of a cell. */
const DOT_STEP = 7;

/**
 * Player stage of the grid model: the numbers 1 … n, ten in a row. A crossed-out number
 * is struck through and has a dot for every time it was crossed out. During a question
 * of the mode Předpověz the cells can be clicked (mouse, or Tab + Enter).
 */
export function GridView({ state, prediction }: { state: unknown; prediction?: PredictionView }) {
  const { n, marks, hits } = state as GridState;
  const { t } = useT();
  const onPick = prediction?.onPick;

  return (
    <svg className="grid-svg" viewBox="0 0 760 330" aria-hidden={onPick ? undefined : true}>
      {Array.from({ length: n }, (_, i) => {
        const number = i + 1;
        const x = LEFT + (i % COLUMNS) * (CELL_WIDTH + GAP);
        const y = TOP + Math.floor(i / COLUMNS) * (CELL_HEIGHT + GAP);
        const count = hits[number] ?? 0;
        const pick = () => onPick?.(String(number));
        return (
          <g
            key={number}
            className={`grid-cell ${marks[number] ?? ""} ${pickClass(String(number), prediction)}`}
            role={onPick ? "button" : undefined}
            tabIndex={onPick ? 0 : undefined}
            aria-label={onPick ? t("grid.numberAria", { n: number }) : undefined}
            onClick={onPick && pick}
            onKeyDown={
              onPick &&
              ((event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  pick();
                }
              })
            }
          >
            <rect x={x} y={y} width={CELL_WIDTH} height={CELL_HEIGHT} rx={3} />
            <text className="number" x={x + CELL_WIDTH / 2} y={y + CELL_HEIGHT / 2 + 4}>
              {number}
            </text>
            {count > 0 && (
              <>
                <line className="strike" x1={x + 16} x2={x + CELL_WIDTH - 16} y1={y + CELL_HEIGHT / 2} y2={y + CELL_HEIGHT / 2} />
                {Array.from({ length: count }, (_, k) => (
                  <circle key={k} className="dot" cx={x + CELL_WIDTH - 6 - k * DOT_STEP} cy={y + 6} r={2.2} />
                ))}
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
