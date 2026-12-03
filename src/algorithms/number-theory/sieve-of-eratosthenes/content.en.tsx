import { TrendingDown } from "lucide-react";
import type { AlgorithmContent } from "@/algorithms/types";
import { ComplexityChart, GROWTH } from "@/components/ComplexityChart";
import { IMPLEMENTATIONS, PSEUDOCODE } from "./code";

/* The page of the sieve of Eratosthenes in English (translated from content.cs.tsx). */

const description = (
  <>
    <div className="section-marker">01 / Description</div>
    <h2>
      How the sieve of Eratosthenes <em>works</em>
    </h2>
    <p>
      <span className="drop">Crossing out.</span> Write down all numbers from 2 to n. The smallest number not crossed
      out is a prime, because no smaller number divides it. Cross out all its multiples and take the next number not
      crossed out. That is a prime again, so cross out its multiples too. Whatever is left at the end are exactly the
      primes.
    </p>
    <p>
      The sieve never divides. It only adds p and crosses out, which is why it finds all primes up to n much faster
      than trying divisors for each number separately.
    </p>

    <h2>
      Two <em>shortcuts</em>
    </h2>
    <div className="callout">
      <div className="q">Why start crossing out at p · p?</div>
      <p>
        The smaller multiples of p are k · p with k &lt; p. Each of them has a smaller prime factor (the one dividing
        k), so it has been crossed out earlier. For p = 7, for example, 14, 21, 28, 35 and 42 are crossed out by 2, 3
        or 5. The first new multiple is 49.
      </p>
    </div>
    <div className="callout">
      <div className="q">Why stop once p · p &gt; n?</div>
      <p>
        A composite number up to n has at least one prime factor no larger than √n: if both factors were larger than
        √n, their product would be larger than n. Once p · p exceeds n, every composite number is crossed out already
        and the numbers left are primes. For n = 100 it is enough to cross out the multiples of 2, 3, 5 and 7.
      </p>
    </div>

    <h2>
      When to <em>use it</em>
    </h2>
    <p>
      When you need <strong>all</strong> primes up to some limit, or when you will ask about primes many times. The
      sieve needs an array of size n, so it suits limits of millions or tens of millions. To find out whether one large
      number is a prime, trying divisors up to √n or a probabilistic test is better.
    </p>

    <p className="pull">“What nobody crossed out is a prime.”</p>

    <p>
      In the player, the number p being looked at is <span style={{ color: "var(--viz-active)" }}>green</span>, the
      number just crossed out <span style={{ color: "var(--viz-compared)" }}>yellow</span>, and the primes{" "}
      <span style={{ color: "var(--viz-sorted)" }}>turquoise</span>. The dots in the corner show how many times a
      number was crossed out: 30, for example, is crossed out by 2, 3 and 5. With ten in a row, the multiples of 2 and
      5 form columns and those of 3 and 7 diagonals.
    </p>
  </>
);

export const sieveOfEratosthenesContentEn: AlgorithmContent = {
  readMinutes: 4,
  lede: (
    <>
      All primes up to n without a single division. Crossing out multiples is enough, and what is <em>left</em> are the
      primes.
    </>
  ),
  compareWith: [],
  description,
  pseudocode: PSEUDOCODE,
  implementations: IMPLEMENTATIONS,
  complexityCases: [
    {
      label: "Time",
      sub: "time",
      bigO: "O(n log log n)",
      note: (
        <>
          There are about n / p multiples of p; the sum over the primes p ≤ √n grows like n log log n. For n = 100 that is
          104 crossings, although there are only 74 composite numbers: some are crossed out more than once.
        </>
      ),
      tone: "good",
    },
    {
      label: "Trial division",
      sub: "trying divisors",
      bigO: "O(n√n)",
      note: <>Trying divisors up to the square root of each number is slower for all numbers up to n.</>,
      tone: "bad",
    },
    {
      label: "Space",
      sub: "memory",
      bigO: "O(n)",
      note: <>One true/false value for each number up to n.</>,
    },
  ],
  complexityChart: (
    <ComplexityChart
      title="limit n&nbsp;→&nbsp;time"
      axis="all primes up to n · without constants"
      curves={[
        { label: "sieve · O(n log log n)", grows: GROWTH.nLogLogN },
        { label: "trial division · O(n√n)", grows: GROWTH.nSqrtN, style: "dash" },
      ]}
    />
  ),
  related: ["euclid", "gradient-descent"],
  next: {
    name: "Gradient Descent",
    group: "optimization",
    badge: { variant: "optimization", icon: TrendingDown, label: "opt" },
    complexity: "iterative",
    level: "advanced",
    href: "/algorithms",
  },
};
