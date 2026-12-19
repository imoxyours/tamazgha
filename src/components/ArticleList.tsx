"use client";
import { useState } from "react";
import SearchBar from "./SearchBar";
import ArticleCard, { Article } from "./ArticleCard";
import EmptyState from "./EmptyState";
import { useLocale } from "./LocaleProvider";
import { regionLabel } from "@/lib/utils";
import { norm } from "@/lib/search-utils";
export default function ArticleList({ items }: { items: Article[] }) {
  const l = useLocale();
  const [q, setQ] = useState("");
  // نص البحث بعد التطبيع (حروف صغيرة + توحيد الهمزات). إن كان فارغا نعرض الكل كما قبل
  const needle = norm(q.trim());
  const has = (field: string | null | undefined) => norm(field ?? "").includes(needle);
  const list = items.filter((a) => !needle || has(a.title) || has(a.excerpt) || has(regionLabel(a.region, l)));
  return (
    <div>
      <SearchBar value={q} onChange={setQ} />
      {list.length === 0 ? (
        <EmptyState onReset={() => setQ("")} />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2">{list.map((a) => <ArticleCard key={a.slug} a={a} />)}</ul>
      )}
    </div>
  );
}