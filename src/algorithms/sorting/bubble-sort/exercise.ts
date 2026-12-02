import { arrayOf, changesOf, loneWrite, sortingExercise } from "@/models/array/exercise";

/* Mode "Napiš": the student writes Bubble Sort. Besides the result, its swaps are checked. */
export const bubbleSortExercise = sortingExercise("bubbleSort", [
  {
    id: "neighbour-swaps",
    text: {
      cs: "Pole se mění jen výměnami sousedních prvků.",
      en: "The array changes only by swapping neighbouring elements.",
    },
    check(args, run) {
      const { swaps, writes } = changesOf(arrayOf(args), run.events);
      if (writes.length > 0) return { why: loneWrite(writes[0]) };
      const far = swaps.find(([p, q]) => Math.abs(p - q) !== 1);
      if (!far) return undefined;
      const swap = `a[${far[0]}] ↔ a[${far[1]}]`;
      return {
        why: {
          cs: `výměna ${swap} — prvky nejsou sousední`,
          en: `the swap ${swap} — the elements are not neighbours`,
        },
      };
    },
  },
]);
