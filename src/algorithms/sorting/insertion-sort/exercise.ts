import { arrayOf, sortingExercise, sortsRight } from "@/models/array/exercise";

/*
 * Mode "Napiš": the student writes Insertion Sort. Besides the result, stability is
 * checked: a run with values that remember their input position (only inputs with
 * repeated values can show it).
 */
export const insertionSortExercise = sortingExercise("insertionSort", [
  {
    id: "stable",
    text: {
      cs: "Řazení je stabilní: stejné hodnoty zůstanou v původním pořadí.",
      en: "The sort is stable: equal values keep their original order.",
    },
    tagged: true,
    applies: (args) => new Set(arrayOf(args)).size < arrayOf(args).length,
    check(args, run) {
      const { ids, array } = run;
      // The code worked with the tagged values differently than with numbers: no verdict here.
      if (!ids || ids.includes(null) || !sortsRight(args, run)) return "unknown";
      const k = ids.findIndex((id, i) => i + 1 < ids.length && array[i] === array[i + 1] && id! > ids[i + 1]!);
      if (k < 0) return undefined;
      const [first, second] = [ids[k + 1], ids[k]];
      const value = String(array[k]);
      return {
        why: {
          cs: `stejné hodnoty ${value} z pozic ${first} a ${second} skončily v obráceném pořadí`,
          en: `the equal values ${value} from positions ${first} and ${second} ended up in reverse order`,
        },
      };
    },
  },
]);
