import { ArrowDown, Zap } from "lucide-react";
import type { ReactNode } from "react";

/** "−87 % Quick Sort": who needed less, and by how much; `same` is the word for a tie. */
export function lessDiff(a: number, b: number, nameA: string, nameB: string, same: string): ReactNode {
  if (a === b) return <span className="tag">{same}</span>;
  const [less, more, name] = a < b ? [a, b, nameA] : [b, a, nameB];
  return (
    <>
      <ArrowDown /> −{Math.round((1 - less / more) * 100)}% <span className="tag">{name}</span>
    </>
  );
}

/** "5.5× Quick Sort": who is faster, and how many times; `same` is the word for a tie. */
export function timesDiff(a: number, b: number, nameA: string, nameB: string, same: string): ReactNode {
  if (a === b) return <span className="tag">{same}</span>;
  const [less, more, name] = a < b ? [a, b, nameA] : [b, a, nameB];
  if (less === 0) return <span className="tag">{name}</span>;
  return (
    <>
      <Zap /> {(more / less).toFixed(1)}× <span className="tag">{name}</span>
    </>
  );
}
