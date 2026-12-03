import type { NotePart } from "@/core/types";
import type { Rect } from "./types";

/* Helpers for algorithms on two numbers: cutting the rectangle and the status line. */

/**
 * Cuts `count` squares off the rectangle along its longer side; their side is the shorter
 * side. That is one division a = q · b + r: from the rectangle a × b, q squares b × b go,
 * and the rectangle r × b is left (none when r = 0).
 */
export function cutSquares(rect: Rect, count: number): { squares: Rect[]; rest?: Rect } {
  const size = Math.min(rect.w, rect.h);
  const across = rect.w >= rect.h;
  const squares = Array.from({ length: count }, (_, i) => ({
    x: across ? rect.x + i * size : rect.x,
    y: across ? rect.y : rect.y + i * size,
    w: size,
    h: size,
  }));
  const used = count * size;
  const rest = across
    ? { x: rect.x + used, y: rect.y, w: rect.w - used, h: rect.h }
    : { x: rect.x, y: rect.y + used, w: rect.w, h: rect.h - used };
  return { squares, rest: rest.w > 0 && rest.h > 0 ? rest : undefined };
}

/** "91 = 2 · 35 + 21": the squares cut off in the colour of "active", the rest in the colour of "compared". */
export function divisionNote(a: number, b: number, q: number, r: number): NotePart[] {
  return [`${a} =`, { text: `${q} · ${b}`, mark: "active" }, "+", { text: String(r), mark: "compared" }];
}
