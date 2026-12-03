import { highlight } from "@/components/code/highlight";

/* Pseudocode and implementations of Euclid's algorithm, as plain text (highlighted by highlight()). */

export const PSEUDOCODE = highlight(
  `
procedure gcd(a, b)
  while b ≠ 0 do
    r ← a mod b
    a ← b
    b ← r
  return a
`,
  "pseudo",
  ["mod"],
);

const JS = `
function gcd(a, b) {
  while (b !== 0) {
    const r = a % b;
    a = b;
    b = r;
  }
  return a;
}
`;

const PYTHON = `
def gcd(a, b):
    while b != 0:
        a, b = b, a % b
    return a

# The standard library has it too: math.gcd(a, b)
`;

const JAVA = `
static int gcd(int a, int b) {
  while (b != 0) {
    int r = a % b;
    a = b;
    b = r;
  }
  return a;
}
`;

export const IMPLEMENTATIONS = [
  { id: "js", label: "JavaScript", lines: highlight(JS, "js") },
  { id: "py", label: "Python", lines: highlight(PYTHON, "py") },
  { id: "java", label: "Java", lines: highlight(JAVA, "java") },
];
