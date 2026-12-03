import type { NotePart, Question } from "@/core/types";
import { tx, type Locale, type Localized } from "@/i18n/config";
import type { GridStep } from "@/models/grid/types";

/*
 * Questions of the mode Předpověz for the sieve of Eratosthenes:
 *   - when a prime p comes up: from which number will its multiples be crossed out?
 *     (click a cell; the answer is p · p — the main idea of the algorithm);
 *   - before the next prime: will its multiples be crossed out at all? (yes / no;
 *     the last one is "no", because the loop stops once p · p > n).
 */
export function sieveQuestions(steps: GridStep[], locale: Locale): Question[] {
  const say = (text: Localized<string>) => tx(text, locale);
  const { n } = steps[0].state;
  const questions: Question[] = [];

  steps.forEach((step, at) => {
    if (step.event.type !== "check" || !step.event.prime) return;
    const { p } = step.event;
    // Will it be crossed out at all? Asked one step before p comes up (not for 2, the very first).
    if (p > 2) {
      questions.push({
        at: at - 1,
        prompt: willCross(p, say),
        answer: { kind: "yes-no", correct: true },
        explain: [
          say({
            cs: `Ano. ${p} není škrtnuté, takže je to prvočíslo, a podmínka cyklu p · p ≤ n ještě platí.`,
            en: `Yes. ${p} is not crossed out, so it is a prime, and the loop condition p · p ≤ n still holds.`,
          }),
        ],
      });
    }
    questions.push({
      at,
      prompt: [
        number(p),
        say({
          cs: "je prvočíslo. Od kterého čísla začne škrtat jeho násobky? Klikni na buňku.",
          en: "is a prime. From which number will its multiples be crossed out? Click a cell.",
        }),
      ],
      answer: { kind: "pick", correct: [String(p * p)] },
      explain: [say(startExplained(p))],
    });
  });

  // The last question: the next number that is not crossed out will not get its own round.
  const stopAt = steps.findIndex((step) => step.event.type === "stop");
  const stop = steps[stopAt].event;
  const processed = steps.flatMap((step) => (step.event.type === "check" && step.event.prime ? [step.event.p] : []));
  const after = processed.at(-1) ?? 1;
  const { hits } = steps[stopAt].state;
  const next = Array.from({ length: n - after }, (_, i) => after + 1 + i).find((k) => !hits[k]);
  if (stop.type === "stop" && next !== undefined && stopAt > 0) {
    questions.push({
      at: stopAt - 1,
      prompt: willCross(next, say),
      answer: { kind: "yes-no", correct: false },
      explain: [say(stopExplained(next, stop.p, n))],
    });
  }

  return questions.sort((x, y) => x.at - y.at);
}

const number = (p: number): NotePart => ({ text: String(p), mark: "active" });

/** "Násobky 3 — bude je algoritmus škrtat?" (the number is not followed by the question mark: parts are joined by spaces). */
function willCross(p: number, say: (text: Localized<string>) => string): NotePart[] {
  return [
    say({ cs: "Násobky", en: "The multiples of" }),
    number(p),
    say({ cs: "— bude je algoritmus škrtat?", en: "— will the algorithm cross them out?" }),
  ];
}

/** Why the multiples of p are crossed out from p · p. */
function startExplained(p: number): Localized<string> {
  if (p === 2) {
    return {
      cs: "Od 4 = 2 · 2. Samotná 2 je prvočíslo a zůstává, první její násobek ke škrtnutí je 4.",
      en: "From 4 = 2 · 2. The 2 itself is a prime and stays; its first multiple to cross out is 4.",
    };
  }
  const smaller = Array.from({ length: p - 2 }, (_, i) => (i + 2) * p).join(", ");
  return {
    cs: `Od ${p * p} = ${p} · ${p}. Menší násobky (${smaller}) mají menší prvočíselný dělitel, takže už jsou škrtnuté.`,
    en: `From ${p * p} = ${p} · ${p}. The smaller multiples (${smaller}) have a smaller prime factor, so they are crossed out already.`,
  };
}

/** Why the multiples of `next` are not crossed out: the loop stops at p (p · p > n). */
function stopExplained(next: number, p: number, n: number): Localized<string> {
  const multiples = Array.from({ length: Math.floor(n / next) - 1 }, (_, i) => (i + 2) * next).join(", ");
  const cs = next === p ? `Ne. ${p} · ${p} = ${p * p} > ${n}, takže cyklus skončí.` : `Ne. Cyklus skončí už u\u00a0p = ${p}: ${p} · ${p} = ${p * p} > ${n}.`;
  const en = next === p ? `No. ${p} · ${p} = ${p * p} > ${n}, so the loop ends.` : `No. The loop already ends at p = ${p}: ${p} · ${p} = ${p * p} > ${n}.`;
  return multiples
    ? {
        cs: `${cs} Násobky ${next} do\u00a0${n} (${multiples}) už škrtla menší prvočísla. Co zbylo, jsou prvočísla.`,
        en: `${en} The multiples of ${next} up to ${n} (${multiples}) are crossed out by smaller primes already. What is left are primes.`,
      }
    : { cs: `${cs} Co zbylo, jsou prvočísla.`, en: `${en} What is left are primes.` };
}
