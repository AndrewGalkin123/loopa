import { arrayOf, changesOf, loneWrite, sortingExercise } from "@/models/array/exercise";

/*
 * Mode "Napiš": the student writes Selection Sort. Besides the result: it only swaps,
 * once per pass at most (with or without the test `if (m !== i)`).
 */
export const selectionSortExercise = sortingExercise("selectionSort", [
  {
    id: "few-swaps",
    text: {
      cs: "Nejvýš n − 1 výměn a žádné jiné zápisy do pole.",
      en: "At most n − 1 swaps and no other writes to the array.",
    },
    check(args, run) {
      const n = arrayOf(args).length;
      const { swaps, writes } = changesOf(arrayOf(args), run.events);
      if (writes.length > 0) return { why: loneWrite(writes[0]) };
      if (swaps.length <= Math.max(n - 1, 0)) return undefined;
      return {
        why: {
          cs: `výměn je ${swaps.length}, Selection Sort jich udělá nejvýš n − 1 = ${n - 1}`,
          en: `there are ${swaps.length} swaps; Selection Sort makes at most n − 1 = ${n - 1}`,
        },
      };
    },
  },
]);
