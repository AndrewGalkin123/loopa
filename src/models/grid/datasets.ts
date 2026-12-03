import type { Text } from "@/i18n/config";

/* Inputs of the grid model: n from 2 to 100, at most ten rows of ten. */

export const MIN_N = 2;
export const MAX_N = 100;
export const COLUMNS = 10;

export type GridDataset = "small" | "medium" | "full";

/** Prepared sizes. None of them solves a task (e.g. no n between 25 and 48, no n = 30). */
export const GRID_DATASETS: { id: GridDataset; n: number; hint: Text }[] = [
  { id: "small", n: 20, hint: { cs: "n = 20, dvě řady", en: "n = 20, two rows" } },
  { id: "medium", n: 60, hint: { cs: "n = 60", en: "n = 60" } },
  { id: "full", n: 100, hint: { cs: "n = 100, celá mřížka 10 × 10", en: "n = 100, the whole 10 × 10 grid" } },
];
