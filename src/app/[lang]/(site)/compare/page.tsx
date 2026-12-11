import type { Metadata } from "next";
import { AiFab } from "@/components/AiFab";
import { CompareWorkspace } from "@/components/compare/CompareWorkspace";
import { getTranslator } from "@/i18n/server";
import { resolveSlots } from "@/lib/compare";
import "./compare.css";
import "../search-model.css";

type Props = { searchParams: Promise<{ a?: string | string[]; b?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { a, b } = await searchParams;
  const [first, second] = resolveSlots(a, b).pair;
  return { title: `${first.name} ✕ ${second.name} — Compare — Loopa` };
}

/** The compare mode. The address chooses the algorithms: /compare?a=bubble-sort&b=quick-sort, /compare?a=binary-search&b=linear-search */
export default async function ComparePage({ searchParams }: Props) {
  const { a, b } = await searchParams;
  const {
    kind,
    pair: [first, second],
  } = resolveSlots(a, b);
  const { t } = await getTranslator();
  return (
    <>
      <main className="page-compare">
        {/* key: another kind has another input, so its player starts anew. */}
        <CompareWorkspace key={kind} kind={kind} slugA={first.slug} slugB={second.slug} />
      </main>
      <AiFab label={t("compare.ask")} ariaLabel={t("compare.askAria")} />
    </>
  );
}
