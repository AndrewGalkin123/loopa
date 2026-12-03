"use client";

import type { PairState, Rect } from "./types";

/* Geometry of the 760 × 330 picture: the rectangle on the left, the table on the right. */
const LEFT = 12;
const TOP = 12;
const AREA_WIDTH = 440;
const AREA_HEIGHT = 262;
/** Distance of the dimension lines (a, b) from the rectangle, below and on the right. */
const GAP = 14;
const TABLE_X = 512;
const ROW_HEIGHT = 23;
/** Squares at least this big (in pixels) have their side written inside. */
const LABELED = 24;

type Box = { x: number; y: number; width: number; height: number };

/**
 * Player stage of the pair model: the rectangle a × b cut into squares, the rectangle
 * the algorithm works on now (dashed, its sides measured below and on the right like
 * in a technical drawing), and the table of the divisions a = q · b + r with the result.
 */
export function PairView({ state }: { state: unknown }) {
  const { width, height, squares, rest, frame, rows, result } = state as PairState;
  const scale = Math.min(AREA_WIDTH / width, AREA_HEIGHT / height);
  const box = ({ x, y, w, h }: Rect): Box => ({ x: LEFT + x * scale, y: TOP + y * scale, width: w * scale, height: h * scale });
  const whole = box({ x: 0, y: 0, w: width, h: height });

  return (
    <svg className="pair-svg" viewBox="0 0 760 330" aria-hidden="true">
      <rect className="pair-outline" {...whole} />

      {squares.map((square, i) => {
        const shape = box({ x: square.x, y: square.y, w: square.size, h: square.size });
        return (
          <g key={i} className={`pair-square ${square.mark}`}>
            <rect {...shape} />
            {shape.width >= LABELED && (
              <text className="side" x={shape.x + shape.width / 2} y={shape.y + shape.height / 2 + 4}>
                {square.size}
              </text>
            )}
          </g>
        );
      })}

      {rest && <rect className={`pair-rest ${rest.mark}`} {...box(rest)} />}

      {frame && <Frame frame={frame} shape={box(frame)} whole={whole} />}

      <text className="pair-head" x={TABLE_X} y={22}>
        a = q · b + r
      </text>
      {rows.map((row, i) => (
        <text key={i} className={row.current ? "pair-row current" : "pair-row"} x={TABLE_X} y={50 + i * ROW_HEIGHT}>
          {row.a} = <tspan className="qb">{row.q} · {row.b}</tspan> + <tspan className="r">{row.r}</tspan>
        </text>
      ))}
      {result !== undefined && (
        <text className="pair-result" x={TABLE_X} y={58 + rows.length * ROW_HEIGHT}>
          gcd = {result}
        </text>
      )}
    </svg>
  );
}

/** The rectangle a × b being worked on: its dashed outline and the lengths of its sides. */
function Frame({ frame, shape, whole }: { frame: PairState["frame"] & {}; shape: Box; whole: Box }) {
  // Which side is a depends on the step: a < b at the start means the first division only swaps them.
  const across = frame.w === frame.a ? "a" : "b";
  const down = across === "a" ? "b" : "a";
  // Below and on the right of the whole picture, so the labels never cover the squares.
  const below = whole.y + whole.height + GAP;
  const right = whole.x + whole.width + GAP;
  const middle = shape.y + shape.height / 2;
  return (
    <g className="pair-frame">
      <rect {...shape} />
      <Dimension x1={shape.x} y1={below} x2={shape.x + shape.width} y2={below} />
      <text className="label" x={shape.x + shape.width / 2} y={below + 16}>
        {across} = {frame.w}
      </text>
      <Dimension x1={right} y1={shape.y} x2={right} y2={shape.y + shape.height} />
      <text className="label" x={right + 16} y={middle} transform={`rotate(-90 ${right + 16} ${middle})`}>
        {down} = {frame.h}
      </text>
    </g>
  );
}

/** A line with short end marks, like a dimension in a technical drawing. */
function Dimension({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const along = y1 === y2; // horizontal: the end marks are vertical
  const tick = (x: number, y: number) =>
    along ? <line x1={x} y1={y - 4} x2={x} y2={y + 4} /> : <line x1={x - 4} y1={y} x2={x + 4} y2={y} />;
  return (
    <g className="dimension">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      {tick(x1, y1)}
      {tick(x2, y2)}
    </g>
  );
}
