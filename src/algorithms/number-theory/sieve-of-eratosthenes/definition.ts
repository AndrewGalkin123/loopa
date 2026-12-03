import { Grid3x3 } from "lucide-react";
import { defineGridAlgorithm } from "@/models/grid/types";
import { sieveQuestions } from "./questions";
import { sieveTasks } from "./tasks";
import { sieveTrace } from "./trace";

const COUNTERS = [
  { key: "cross", label: "cross" },
  { key: "primes", label: "primes" },
];

export const sieveOfEratosthenes = defineGridAlgorithm({
  slug: "sieve-of-eratosthenes",
  name: "Sieve of Eratosthenes",
  group: "number-theory",
  level: "beginner",
  complexity: "O(n log log n)",
  card: {
    tagline: "cross out",
    description: {
      cs: "Všechna prvočísla do\u00a0n. Postupně škrtá násobky každého prvočísla; co zbude, jsou prvočísla.",
      en: "All primes up to n. It crosses out the multiples of each prime in turn; what is left are the primes.",
    },
    badge: { variant: "optimization", icon: Grid3x3, label: "sieve" },
  },
  trace: sieveTrace,
  questions: sieveQuestions,
  tasks: sieveTasks,
  // 1 leads to the start, 3 to the first p, 6 to the first crossing out, 8 to the next p.
  lineAliases: { 1: 2, 3: 5, 6: 7, 8: 5 },
  counters: COUNTERS,
  legend: ["default", "active", "compared", "dimmed", "sorted"],
  initialInput: { n: 100 },
  initialInputKind: "full",
});
