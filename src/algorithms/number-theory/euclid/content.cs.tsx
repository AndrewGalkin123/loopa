import { Grid3x3 } from "lucide-react";
import type { AlgorithmContent } from "@/algorithms/types";
import { ComplexityChart, GROWTH } from "@/components/ComplexityChart";
import { IMPLEMENTATIONS, PSEUDOCODE } from "./code";

/* Everything the page of Euclid's algorithm shows besides the player. */

const description = (
  <>
    <div className="section-marker">01 / Popis</div>
    <h2>
      Jak Euklidův algoritmus <em>funguje</em>
    </h2>
    <p>
      <span className="drop">Dělení se zbytkem.</span> Hledáme největší číslo, které beze zbytku dělí a&nbsp;i&nbsp;b.
      Stejné číslo dělí i&nbsp;zbytek r, který zůstane po&nbsp;dělení a&nbsp;mod&nbsp;b. Úloha pro&nbsp;dvojici (a, b) se
      tak mění na&nbsp;menší úlohu pro&nbsp;(b, r) a&nbsp;to se opakuje, dokud zbytek není nula. Poslední nenulový zbytek
      je hledaný největší společný dělitel (NSD).
    </p>
    <p>
      Například pro&nbsp;91 a&nbsp;35: 91 = 2 · 35 + 21, 35 = 1 · 21 + 14, 21 = 1 · 14 + 7 a&nbsp;14 = 2 · 7 + 0. Stačily
      čtyři dělení a&nbsp;NSD je <strong>7</strong>.
    </p>

    <h2>
      Proč to <em>platí</em>
    </h2>
    <p>
      Z&nbsp;rovnosti a = q · b + r plyne, že číslo, které dělí a&nbsp;i&nbsp;b, dělí i&nbsp;r = a − q · b. A&nbsp;naopak:
      co dělí b&nbsp;i&nbsp;r, dělí i&nbsp;a = q · b + r. Dvojice (a, b) a&nbsp;(b, r) mají tedy stejné společné dělitele,
      a&nbsp;proto i&nbsp;stejný největší: <span className="mono">NSD(a, b) = NSD(b, a mod b)</span>. Když je zbytek nula,
      platí NSD(a, 0) = a.
    </p>

    <h2>
      Obdélník a&nbsp;<em>čtverce</em>
    </h2>
    <p>
      Přehrávač ukazuje algoritmus geometricky. Obdélník a × b se řeže na&nbsp;co největší čtverce: dělení a = q · b + r
      odřízne q&nbsp;čtverců b × b a&nbsp;zbude obdélník b × r. S&nbsp;ním se pak udělá totéž. Poslední čtverce
      zbytek nenechají a&nbsp;jejich strana je NSD. Je to největší čtverec, kterým jde celý původní obdélník vydláždit.
    </p>

    <div className="callout">
      <div className="q">A&nbsp;verze s&nbsp;odčítáním?</div>
      <p>
        Euklides původně odčítal: od&nbsp;většího čísla odečetl menší, dokud se obě čísla nerovnala. Jedno odečtení
        odřízne jediný čtverec, dělení všech q&nbsp;čtverců najednou. Pro&nbsp;100 a&nbsp;1 tak stačí jedno dělení místo
        99 odčítání. Počítadlo <em>mod</em> ukazuje počet dělení a&nbsp;<em>sq</em> počet odříznutých čtverců. Verze
        s&nbsp;odčítáním by potřebovala o&nbsp;jeden krok méně, než je čtverců: skončí, když se čísla rovnají.
      </p>
    </div>

    <h2>
      Kdy ho <em>použít</em>
    </h2>
    <p>
      Pokaždé, když potřebuješ NSD: při&nbsp;krácení zlomků (91/35 = 13/5) nebo pro&nbsp;nejmenší společný násobek
      nsn(a, b) = a · b / NSD(a, b). Rozkládat čísla na&nbsp;prvočísla přitom není potřeba. Rozšířený Euklidův algoritmus
      navíc najde celá čísla x, y, pro&nbsp;která a·x + b·y = NSD(a, b). Využívá ho například šifra RSA při&nbsp;výpočtu
      soukromého klíče.
    </p>

    <p className="pull">„NSD se nezmění, když větší číslo nahradíš zbytkem.“</p>

    <p>
      V&nbsp;přehrávači jsou právě odříznuté čtverce <span style={{ color: "var(--viz-active)" }}>zelené</span>,
      zbývající obdélník je <span style={{ color: "var(--viz-compared)" }}>žlutý</span> a&nbsp;na&nbsp;konci jsou čtverce
      o&nbsp;straně NSD <span style={{ color: "var(--viz-sorted)" }}>tyrkysové</span>. Čárkovaný rámeček ukazuje, která
      strana je zrovna a&nbsp;a&nbsp;která b. Vpravo je tabulka všech dělení.
    </p>
  </>
);

export const euclidContent: AlgorithmContent = {
  readMinutes: 4,
  lede: (
    <>
      Největší společný dělitel dvou čísel bez&nbsp;rozkladu na&nbsp;prvočísla. Stačí opakovaně dělit se zbytkem
      a&nbsp;zbytek se zmenšuje <em>rychle</em>.
    </>
  ),
  compareWith: [],
  description,
  pseudocode: PSEUDOCODE,
  implementations: IMPLEMENTATIONS,
  complexityCases: [
    {
      label: "Best case",
      sub: "nejlepší případ",
      bigO: "O(1)",
      note: <>b dělí a: jediné dělení.</>,
      tone: "good",
    },
    {
      label: "Average case",
      sub: "průměrný případ",
      bigO: "O(log n)",
      note: <>Po&nbsp;každých dvou děleních je zbytek aspoň o&nbsp;polovinu menší; n je menší z&nbsp;čísel.</>,
      tone: "good",
    },
    {
      label: "Worst case",
      sub: "nejhorší případ",
      bigO: "O(log n)",
      note: <>Sousední Fibonacciho čísla. Podle Lamého věty je dělení nejvýš pětkrát tolik, kolik má b&nbsp;číslic.</>,
      tone: "good",
    },
    {
      label: "Space",
      sub: "paměť",
      bigO: "O(1)",
      note: <>Pamatuje si jen dvě čísla.</>,
      tone: "good",
    },
  ],
  complexityChart: (
    <ComplexityChart
      title="velikost čísel&nbsp;→&nbsp;počet kroků"
      axis="nejhorší případ · bez konstant"
      curves={[
        { label: "dělení · O(log n)", grows: GROWTH.logN },
        { label: "odčítání · O(n)", grows: GROWTH.n, style: "dash" },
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
