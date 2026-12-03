import { Divide } from "lucide-react";
import { definePairAlgorithm } from "@/models/pair/types";
import { euclidTasks } from "./tasks";
import { euclidTrace } from "./trace";

const COUNTERS = [
  { key: "mod", label: "mod" },
  { key: "sq", label: "sq" },
];

export const euclid = definePairAlgorithm({
  slug: "euclid",
  name: "Euclidean Algorithm",
  group: "number-theory",
  level: "beginner",
  complexity: "O(log n)",
  card: {
    tagline: "remainder",
    description: {
      cs: "Největší společný dělitel dvou čísel. Větší číslo nahrazuje zbytkem po\u00a0dělení, dokud zbytek není nula.",
      en: "The greatest common divisor of two numbers. It replaces the larger number by the remainder of a division until the remainder is zero.",
    },
    badge: { variant: "optimization", icon: Divide, label: "gcd" },
  },
  trace: euclidTrace,
  tasks: euclidTasks,
  // 2 (the condition) leads to the division, 4 to the step that moves both numbers.
  lineAliases: { 2: 3, 4: 5 },
  counters: COUNTERS,
  legend: ["default", "active", "compared", "sorted"],
  legendDescriptions: { sorted: { cs: "čtverce o\u00a0straně NSD", en: "squares with the side gcd" } },
  initialInput: { a: 91, b: 35 },
  initialInputKind: "random",
});
