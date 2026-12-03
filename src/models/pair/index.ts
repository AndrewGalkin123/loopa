import type { Model } from "@/core/types";
import { PairDataMenu } from "./PairDataMenu";
import { PairInputPanel } from "./PairInputPanel";
import { PairView } from "./PairView";

/** The pair model: the rectangle a × b cut into squares in the player, the numbers a and b in the side panel. */
export const pairModel: Model = {
  View: PairView,
  InputPanel: PairInputPanel,
  DataMenu: PairDataMenu,
  legend: {
    default: { color: "var(--viz-default)", desc: { cs: "odříznuto dřív", en: "cut off earlier" } },
    active: { color: "var(--viz-active)", desc: { cs: "právě odříznuto", en: "cut off right now" } },
    compared: { color: "var(--viz-compared)", desc: { cs: "zbývající obdélník", en: "the rectangle left" } },
    sorted: { color: "var(--viz-sorted)", desc: { cs: "výsledek", en: "the result" } },
  },
};
