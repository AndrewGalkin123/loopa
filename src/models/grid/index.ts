import type { Model } from "@/core/types";
import { GridDataMenu } from "./GridDataMenu";
import { GridInputPanel } from "./GridInputPanel";
import { GridView } from "./GridView";

/** The grid model: the numbers 1 … n ten in a row in the player, the size n in the side panel. */
export const gridModel: Model = {
  View: GridView,
  InputPanel: GridInputPanel,
  DataMenu: GridDataMenu,
  legend: {
    default: { color: "var(--viz-default)", desc: { cs: "zatím nerozhodnuto", en: "not decided yet" } },
    active: { color: "var(--viz-active)", desc: { cs: "právě zkoumané číslo", en: "the number looked at" } },
    compared: { color: "var(--viz-compared)", desc: { cs: "právě škrtnuté", en: "crossed out right now" } },
    dimmed: { color: "var(--viz-default)", desc: { cs: "škrtnuté", en: "crossed out" }, dim: true },
    sorted: { color: "var(--viz-sorted)", desc: { cs: "prvočíslo", en: "a prime" } },
  },
};
