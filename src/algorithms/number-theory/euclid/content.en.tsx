import { Grid3x3 } from "lucide-react";
import type { AlgorithmContent } from "@/algorithms/types";
import { ComplexityChart, GROWTH } from "@/components/ComplexityChart";
import { IMPLEMENTATIONS, PSEUDOCODE } from "./code";

/* The page of Euclid's algorithm in English (translated from content.cs.tsx). */

const description = (
  <>
    <div className="section-marker">01 / Description</div>
    <h2>
      How the Euclidean algorithm <em>works</em>
    </h2>
    <p>
      <span className="drop">Division with a remainder.</span> We are looking for the largest number that divides both
      a and b. The same number also divides the remainder r left after the division a&nbsp;mod&nbsp;b. So the problem
      for the pair (a, b) becomes a smaller problem for (b, r), and this repeats until the remainder is zero. The last
      non-zero remainder is the greatest common divisor (gcd).
    </p>
    <p>
      For example, for 91 and 35: 91 = 2 · 35 + 21, 35 = 1 · 21 + 14, 21 = 1 · 14 + 7 and 14 = 2 · 7 + 0. Four
      divisions were enough and the gcd is <strong>7</strong>.
    </p>

    <h2>
      Why it <em>holds</em>
    </h2>
    <p>
      From a = q · b + r it follows that a number dividing both a and b also divides r = a − q · b. And the other way
      round: whatever divides both b and r also divides a = q · b + r. So the pairs (a, b) and (b, r) have the same
      common divisors, and therefore the same greatest one: <span className="mono">gcd(a, b) = gcd(b, a mod b)</span>.
      When the remainder is zero, gcd(a, 0) = a.
    </p>

    <h2>
      Rectangle and <em>squares</em>
    </h2>
    <p>
      The player shows the algorithm geometrically. The rectangle a × b is cut into the largest possible squares: the
      division a = q · b + r cuts off q squares b × b and leaves the rectangle b × r. The same is then done with that
      one. The last squares leave nothing over, and their side is the gcd. It is the largest square that can tile the
      whole original rectangle.
    </p>

    <div className="callout">
      <div className="q">What about the version with subtraction?</div>
      <p>
        Euclid originally subtracted: he took the smaller number away from the larger one until the two were equal.
        One subtraction cuts off a single square, one division all q squares at once. For 100 and 1, one division is
        enough instead of 99 subtractions. The counter <em>mod</em> shows the number of divisions and <em>sq</em> the
        number of squares cut off. The version with subtraction would need one step fewer than there are squares: it
        stops when the numbers are equal.
      </p>
    </div>

    <h2>
      When to <em>use it</em>
    </h2>
    <p>
      Whenever you need the gcd: to reduce fractions (91/35 = 13/5) or for the least common multiple
      lcm(a, b) = a · b / gcd(a, b). There is no need to break the numbers into primes. The extended Euclidean algorithm
      also finds whole numbers x, y with a·x + b·y = gcd(a, b). The RSA cipher, for example, uses it to compute the
      private key.
    </p>

    <p className="pull">“The gcd stays the same when you replace the larger number by the remainder.”</p>

    <p>
      In the player, the squares just cut off are <span style={{ color: "var(--viz-active)" }}>green</span>, the
      rectangle left is <span style={{ color: "var(--viz-compared)" }}>yellow</span>, and at the end the squares with the
      side gcd are <span style={{ color: "var(--viz-sorted)" }}>turquoise</span>. The dashed frame shows which side is
      a and which is b at the moment. On the right is the table of all divisions.
    </p>
  </>
);

export const euclidContentEn: AlgorithmContent = {
  readMinutes: 4,
  lede: (
    <>
      The greatest common divisor of two numbers without breaking them into primes. Dividing with a remainder again and
      again is enough, and the remainder shrinks <em>fast</em>.
    </>
  ),
  compareWith: [],
  description,
  pseudocode: PSEUDOCODE,
  implementations: IMPLEMENTATIONS,
  complexityCases: [
    {
      label: "Best case",
      sub: "best case",
      bigO: "O(1)",
      note: <>b divides a: a single division.</>,
      tone: "good",
    },
    {
      label: "Average case",
      sub: "average case",
      bigO: "O(log n)",
      note: <>After every two divisions the remainder is at most half as large; n is the smaller number.</>,
      tone: "good",
    },
    {
      label: "Worst case",
      sub: "worst case",
      bigO: "O(log n)",
      note: <>Neighbouring Fibonacci numbers. By Lamé&apos;s theorem there are at most five times as many divisions as b has digits.</>,
      tone: "good",
    },
    {
      label: "Space",
      sub: "memory",
      bigO: "O(1)",
      note: <>It remembers only two numbers.</>,
      tone: "good",
    },
  ],
  complexityChart: (
    <ComplexityChart
      title="size of the numbers&nbsp;→&nbsp;steps"
      axis="worst case · without constants"
      curves={[
        { label: "division · O(log n)", grows: GROWTH.logN },
        { label: "subtraction · O(n)", grows: GROWTH.n, style: "dash" },
      ]}
    />
  ),
  related: ["binary-search", "sieve-of-eratosthenes"],
  next: {
    name: "Sieve of Eratosthenes",
    group: "number-theory",
    badge: { variant: "optimization", icon: Grid3x3, label: "sieve" },
    complexity: "O(n log log n)",
    level: "beginner",
    href: "/algorithms/sieve-of-eratosthenes",
  },
};
