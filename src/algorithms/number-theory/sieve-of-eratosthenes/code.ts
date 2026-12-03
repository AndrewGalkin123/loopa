import { highlight } from "@/components/code/highlight";

/* Pseudocode and implementations of the sieve of Eratosthenes, as plain text (highlighted by highlight()). */

export const PSEUDOCODE = highlight(
  `
procedure sieve(n)
  prime[2..n] ← true
  p ← 2
  while p · p ≤ n do
    if prime[p] then
      for k ← p · p to n step p do
        prime[k] ← false
    p ← p + 1
  return { k : prime[k] }
`,
  "pseudo",
  ["step"],
);

const JS = `
function sieve(n) {
  const prime = new Array(n + 1).fill(true);
  prime[0] = prime[1] = false;
  for (let p = 2; p * p <= n; p++) {
    if (!prime[p]) continue;
    for (let k = p * p; k <= n; k += p) prime[k] = false;
  }
  return prime.flatMap((isPrime, k) => (isPrime ? [k] : []));
}
`;

const PYTHON = `
def sieve(n):
    prime = [True] * (n + 1)
    prime[0] = prime[1] = False
    p = 2
    while p * p <= n:
        if prime[p]:
            for k in range(p * p, n + 1, p):
                prime[k] = False
        p += 1
    return [k for k in range(n + 1) if prime[k]]
`;

const JAVA = `
static List<Integer> sieve(int n) {
  boolean[] composite = new boolean[n + 1];   // false = may be a prime
  List<Integer> primes = new ArrayList<>();
  for (int p = 2; p * p <= n; p++) {
    if (composite[p]) continue;
    for (int k = p * p; k <= n; k += p) composite[k] = true;
  }
  for (int k = 2; k <= n; k++) if (!composite[k]) primes.add(k);
  return primes;
}
`;

export const IMPLEMENTATIONS = [
  { id: "js", label: "JavaScript", lines: highlight(JS, "js") },
  { id: "py", label: "Python", lines: highlight(PYTHON, "py") },
  { id: "java", label: "Java", lines: highlight(JAVA, "java") },
];
