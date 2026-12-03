import { TrendingDown } from "lucide-react";
import type { AlgorithmContent } from "@/algorithms/types";
import { ComplexityChart, GROWTH } from "@/components/ComplexityChart";
import { IMPLEMENTATIONS, PSEUDOCODE } from "./code";

/* Everything the page of the sieve of Eratosthenes shows besides the player. */

const description = (
  <>
    <div className="section-marker">01 / Popis</div>
    <h2>
      Jak Eratosthenovo síto <em>funguje</em>
    </h2>
    <p>
      <span className="drop">Škrtání.</span> Napiš všechna čísla od&nbsp;2 do&nbsp;n. Nejmenší neškrtnuté číslo je
      prvočíslo, protože ho nedělí žádné menší. Škrtni všechny jeho násobky a&nbsp;vezmi další neškrtnuté číslo. To je
      zase prvočíslo, takže škrtni i&nbsp;jeho násobky. Co na&nbsp;konci zůstane neškrtnuté, jsou právě prvočísla.
    </p>
    <p>
      Síto nikdy nedělí. Jen přičítá p a&nbsp;škrtá, a&nbsp;proto najde všechna prvočísla do&nbsp;n mnohem rychleji, než
      kdyby se u&nbsp;každého čísla zvlášť zkoušeli dělitelé.
    </p>

    <h2>
      Dvě <em>zkratky</em>
    </h2>
    <div className="callout">
      <div className="q">Proč škrtat až od&nbsp;p · p?</div>
      <p>
        Menší násobky p jsou k · p pro&nbsp;k &lt; p. Každý z&nbsp;nich má menší prvočíselný dělitel (ten, který dělí k),
        a&nbsp;tak už je škrtnutý dřív. Například u&nbsp;p = 7 jsou 14, 21, 28, 35 a&nbsp;42 škrtnuté dvojkou, trojkou
        nebo pětkou. První nový násobek je 49.
      </p>
    </div>
    <div className="callout">
      <div className="q">Proč skončit, když p · p &gt; n?</div>
      <p>
        Složené číslo do&nbsp;n má aspoň jeden prvočíselný dělitel nejvýš √n: kdyby byly oba činitele větší než √n, jejich
        součin by byl větší než n. Až p · p přesáhne n, je každé složené číslo už škrtnuté a&nbsp;zbylá čísla jsou
        prvočísla. Pro&nbsp;n = 100 tak stačí škrtat násobky 2, 3, 5 a&nbsp;7.
      </p>
    </div>

    <h2>
      Kdy ho <em>použít</em>
    </h2>
    <p>
      Když potřebuješ <strong>všechna</strong> prvočísla do&nbsp;nějaké meze, nebo když se budeš na&nbsp;prvočísla ptát
      mnohokrát. Síto potřebuje pole velikosti n, takže se hodí do&nbsp;milionů či desítek milionů. Chceš-li vědět, jestli
      je prvočíslem jedno velké číslo, je lepší zkoušet dělitele do&nbsp;√n nebo použít pravděpodobnostní test.
    </p>

    <p className="pull">„Co nikdo neškrtl, je prvočíslo.“</p>

    <p>
      V&nbsp;přehrávači je zkoumané číslo p <span style={{ color: "var(--viz-active)" }}>zelené</span>, právě škrtnuté
      číslo <span style={{ color: "var(--viz-compared)" }}>žluté</span> a&nbsp;prvočísla{" "}
      <span style={{ color: "var(--viz-sorted)" }}>tyrkysová</span>. Tečky v&nbsp;rohu ukazují, kolikrát bylo číslo
      škrtnuté: třeba 30 škrtne dvojka, trojka i&nbsp;pětka. Po&nbsp;deseti v&nbsp;řadě tvoří násobky 2 a&nbsp;5 sloupce
      a&nbsp;násobky 3 a&nbsp;7 úhlopříčky.
    </p>
  </>
);

export const sieveOfEratosthenesContent: AlgorithmContent = {
  readMinutes: 4,
  lede: (
    <>
      Všechna prvočísla do&nbsp;n bez&nbsp;jediného dělení. Stačí škrtat násobky a&nbsp;to, co <em>zbude</em>, jsou
      prvočísla.
    </>
  ),
  compareWith: [],
  description,
  pseudocode: PSEUDOCODE,
  implementations: IMPLEMENTATIONS,
  complexityCases: [
    {
      label: "Time",
      sub: "čas",
      bigO: "O(n log log n)",
      note: (
        <>
          Násobků p je zhruba n / p; součet přes prvočísla p ≤ √n roste jako n log log n. Pro&nbsp;n = 100 je to 104
          škrtnutí, ale složených čísel je jen 74: některá se škrtají víckrát.
        </>
      ),
      tone: "good",
    },
    {
      label: "Trial division",
      sub: "zkoušení dělitelů",
      bigO: "O(n√n)",
      note: <>Zkoušet u&nbsp;každého čísla dělitele do&nbsp;jeho odmocniny je pro&nbsp;všechna čísla do&nbsp;n pomalejší.</>,
      tone: "bad",
    },
    {
      label: "Space",
      sub: "paměť",
      bigO: "O(n)",
      note: <>Jedna hodnota pravda/nepravda pro&nbsp;každé číslo do&nbsp;n.</>,
    },
  ],
  complexityChart: (
    <ComplexityChart
      title="mez n&nbsp;→&nbsp;čas"
      axis="všechna prvočísla do n · bez konstant"
      curves={[
        { label: "síto · O(n log log n)", grows: GROWTH.nLogLogN },
        { label: "zkoušení dělitelů · O(n√n)", grows: GROWTH.nSqrtN, style: "dash" },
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
