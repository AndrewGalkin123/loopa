import { outcome, type PairTask } from "@/models/pair/tasks";

/** The most divisions for 1 ≤ b ≤ a ≤ 100: 9, at 89 and 55 (tasks.test.ts checks it on all pairs). */
export const MOST_DIVISIONS = 9;

/* Tasks "find an input such that …" for Euclid's algorithm. */
export const euclidTasks: PairTask[] = [
  {
    id: "one-division",
    text: {
      cs: "Najdi čísla a, b, pro která stačí jediné dělení.",
      en: "Find numbers a, b for which a single division is enough.",
    },
    hint: { cs: "Kdy vyjde zbytek hned nula?", en: "When is the remainder zero straight away?" },
    explain: {
      cs: "Když b dělí a, vyjde zbytek hned nula a\u00a0NSD je samo b. Obdélník se rozřeže na\u00a0čtverce b × b beze zbytku.",
      en: "When b divides a, the remainder is zero at once and the gcd is b itself. The rectangle splits into squares b × b with nothing left.",
    },
    check: (_, steps) => {
      const { divisions } = outcome(steps);
      return { done: divisions === 1, status: { cs: `dělení: ${divisions} · cíl 1`, en: `divisions: ${divisions} · goal 1` } };
    },
  },
  {
    id: "most-divisions",
    text: {
      cs: "Najdi čísla a, b do\u00a0100, pro která algoritmus potřebuje co nejvíc dělení.",
      en: "Find numbers a, b up to 100 that make the algorithm divide as many times as possible.",
    },
    hint: {
      cs: "Zbytek má klesat co nejpomaleji: každé dělení by mělo odříznout jen jeden čtverec.",
      en: "The remainder should shrink as slowly as possible: each division should cut off only one square.",
    },
    explain: {
      cs: "Nejhorší jsou sousední Fibonacciho čísla, třeba 89 a\u00a055: každý podíl kromě posledního je 1, takže zbytky jsou zase Fibonacciho čísla 34, 21, 13, … Lamého věta říká, že pro\u00a0a ≥ b není dělení nikdy víc než pětkrát tolik, kolik má b číslic. Zadáš-li čísla obráceně (55 a\u00a089), přibude ještě jedno dělení, které je jen prohodí.",
      en: "The worst are neighbouring Fibonacci numbers, such as 89 and 55: every quotient but the last is 1, so the remainders are Fibonacci numbers again, 34, 21, 13, … Lamé's theorem says that for a ≥ b there are never more divisions than five times the number of digits of b. Enter them the other way round (55 and 89) and one more division is added, which only swaps them.",
    },
    check: (_, steps) => {
      const { divisions } = outcome(steps);
      return {
        done: divisions >= MOST_DIVISIONS,
        status: { cs: `dělení: ${divisions} · cíl ${MOST_DIVISIONS}`, en: `divisions: ${divisions} · goal ${MOST_DIVISIONS}` },
      };
    },
  },
  {
    id: "many-squares",
    text: {
      cs: "Najdi čísla a, b, při kterých je čtverců aspoň desetkrát víc než dělení.",
      en: "Find numbers a, b where there are at least ten times as many squares as divisions.",
    },
    hint: {
      cs: "Jedno dělení odřízne tolik čtverců, kolikrát se b vejde do\u00a0a. Zkus b hodně malé.",
      en: "One division cuts off as many squares as b fits into a. Try a very small b.",
    },
    explain: {
      cs: "Verze s\u00a0odčítáním odřízne jedním krokem jen jeden čtverec, dělení všechny najednou. Proto pro\u00a0100 a\u00a03 stačí 2 dělení, kdežto verze s\u00a0odčítáním potřebuje 35 kroků.",
      en: "The version with subtraction cuts off one square per step, division all of them at once. That is why 100 and 3 need 2 divisions, while the version with subtraction needs 35 steps.",
    },
    check: (_, steps) => {
      const { divisions, squares } = outcome(steps);
      return {
        done: squares >= 10 * divisions,
        status: { cs: `čtverce: ${squares} · dělení: ${divisions}`, en: `squares: ${squares} · divisions: ${divisions}` },
      };
    },
  },
  {
    id: "more-divisions",
    text: {
      cs: "Najdi čísla a, b, při kterých algoritmus dělí víckrát, než kolik odřízne čtverců.",
      en: "Find numbers a, b where the algorithm divides more times than it cuts off squares.",
    },
    hint: {
      cs: "Kolik čtverců odřízne jedno dělení? Může to být nula?",
      en: "How many squares does one division cut off? Can it be zero?",
    },
    explain: {
      cs: "Nejde to. Každé dělení odřízne aspoň jeden čtverec. Jedinou výjimkou je první dělení, když a < b: neodřízne nic, jen čísla prohodí. Poslední dělení ale pak odřízne aspoň dva čtverce, takže se to vyrovná. Počet dělení proto nikdy nepřeroste počet čtverců.",
      en: "It cannot be done. Every division cuts off at least one square. The only exception is the first division when a < b: it cuts off nothing and only swaps the numbers. But then the last division cuts off at least two squares, so it evens out. So the divisions never outnumber the squares.",
    },
    impossible: true,
    check: (_, steps) => {
      const { divisions, squares } = outcome(steps);
      return {
        done: divisions > squares,
        status: { cs: `dělení: ${divisions} · čtverce: ${squares}`, en: `divisions: ${divisions} · squares: ${squares}` },
      };
    },
  },
];
