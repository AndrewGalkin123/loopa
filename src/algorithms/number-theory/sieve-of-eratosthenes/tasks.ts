import { crossedBy, mostHits, type GridTask } from "@/models/grid/tasks";

/** The smallest n at which some number is crossed out three times: 30 = 2 · 3 · 5 (tasks.test.ts checks it). */
export const THRICE_FROM = 30;

/* Tasks "find an input such that …" for the sieve of Eratosthenes. */
export const sieveTasks: GridTask[] = [
  {
    id: "five-not-seven",
    text: {
      cs: "Najdi n, při kterém se ještě škrtají násobky 5, ale už ne násobky 7.",
      en: "Find n at which the multiples of 5 are still crossed out, but those of 7 are not.",
    },
    hint: {
      cs: "Od kterého čísla začíná škrtání násobků 5 a\u00a0od kterého násobků 7?",
      en: "From which number does crossing out the multiples of 5 start, and from which those of 7?",
    },
    explain: {
      cs: "Násobky p se škrtají jen tehdy, když p · p ≤ n. Pro\u00a05 to znamená n ≥ 25, pro\u00a07 n ≥ 49. Hodí se tedy každé n od\u00a025 do\u00a048.",
      en: "The multiples of p are crossed out only when p · p ≤ n. For 5 that means n ≥ 25, for 7 n ≥ 49. So any n from 25 to 48 works.",
    },
    check: (_, steps) => {
      const primes = crossedBy(steps);
      return {
        done: primes.includes(5) && !primes.includes(7),
        status: {
          cs: `škrtají se násobky: ${primes.join(", ") || "žádné"}`,
          en: `multiples crossed out: ${primes.join(", ") || "none"}`,
        },
      };
    },
  },
  {
    id: "thrice",
    text: {
      cs: "Najdi nejmenší n, při kterém se některé číslo škrtne třikrát.",
      en: "Find the smallest n at which some number is crossed out three times.",
    },
    hint: {
      cs: "Číslo se škrtne jednou za\u00a0každého svého prvočíselného dělitele p, pro\u00a0kterého p · p ≤ n. Hledej číslo se třemi různými.",
      en: "A number is crossed out once for each of its prime factors p with p · p ≤ n. Look for one with three different ones.",
    },
    explain: {
      cs: "30 = 2 · 3 · 5 je nejmenší číslo se třemi různými prvočíselnými děliteli a\u00a0pro\u00a0n = 30 platí 5 · 5 ≤ 30. Škrtne ho postupně 2, 3 i\u00a05. Síto tedy dělá zbytečnou práci, a\u00a0proto je jeho složitost O(n log log n), ne O(n).",
      en: "30 = 2 · 3 · 5 is the smallest number with three different prime factors, and for n = 30, 5 · 5 ≤ 30. It is crossed out by 2, then 3, then 5. So the sieve does needless work, which is why it takes O(n log log n), not O(n).",
    },
    check: ({ n }, steps) => {
      const { number, hits } = mostHits(steps);
      if (hits < 3) {
        return { done: false, status: { cs: `nejvíc škrtnutí jednoho čísla: ${hits} · cíl 3`, en: `most crossings of one number: ${hits} · goal 3` } };
      }
      return {
        done: n === THRICE_FROM,
        status:
          n === THRICE_FROM
            ? { cs: `${number} se škrtlo třikrát`, en: `${number} was crossed out three times` }
            : { cs: `${number} se škrtlo třikrát · zkus menší n`, en: `${number} was crossed out three times · try a smaller n` },
      };
    },
  },
  {
    id: "eleven",
    text: {
      cs: "Najdi n (nejvýš 100), při kterém algoritmus škrtá násobky 11.",
      en: "Find n (at most 100) at which the algorithm crosses out the multiples of 11.",
    },
    hint: {
      cs: "Od kterého čísla by se škrtaly násobky 11?",
      en: "From which number would the multiples of 11 be crossed out?",
    },
    explain: {
      cs: "Nejde to. Škrtalo by se od\u00a011 · 11 = 121, a\u00a0to je víc než 100. Menší násobky 11 (22, 33, …, 99) mají menší prvočíselný dělitel, takže je škrtla už 2, 3, 5 nebo 7.",
      en: "It cannot be done. Crossing out would start at 11 · 11 = 121, which is more than 100. The smaller multiples of 11 (22, 33, …, 99) have a smaller prime factor, so 2, 3, 5 or 7 crossed them out already.",
    },
    impossible: true,
    check: (_, steps) => {
      const primes = crossedBy(steps);
      return {
        done: primes.includes(11),
        status: {
          cs: `škrtají se násobky: ${primes.join(", ") || "žádné"}`,
          en: `multiples crossed out: ${primes.join(", ") || "none"}`,
        },
      };
    },
  },
];
