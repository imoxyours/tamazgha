import type { Metadata } from "next";
import Link from "@/components/LocLink";
import Breadcrumb from "@/components/Breadcrumb";
import { getLocale } from "@/lib/locale";
import { u } from "@/i18n/ui";
import { t } from "@/lib/utils";
import articles from "@/data/articles.json";
import sourcesData from "@/data/article-sources.json";

export const metadata: Metadata = {
  title: "المصادر | تامزغا",
  description: "قائمة المصادر المذكورة في مقالات تامزغا، للقراءة والاستزادة.",
};

type Source = { name: string; url?: string };
const SOURCES = sourcesData as unknown as Record<string, Source[]>;
const TBD = "سيتم تحديثه قريبا";

export default async function SourcesPage() {
  const l = await getLocale();
  return (
    <div dir="rtl" lang="ar" className="mx-auto max-w-[720px] px-4 py-16">
      <Breadcrumb items={[{ label: t("nav_home", l), href: "/" }, { label: "المصادر" }]} />
      {l !== "ar" && (
        <div dir="ltr" className="mb-6 rounded-xl border border-[#D9951F] bg-[#FAF5EA] p-2 text-center text-sm text-[#2E2418]">
          {u("content_in_arabic", l)}
        </div>
      )}
      <h1 className="mb-4 text-[40px] leading-tight">مصادر المقالات</h1>
      <p className="mb-16 text-lg text-muted">هذه المصادر للقراءة والاستزادة فقط.</p>

      {articles.map((a) => {
        const list = SOURCES[a.slug] ?? [];
        return (
          <section key={a.slug} aria-labelledby={`s-${a.slug}`} className="mb-16">
            <h2 id={`s-${a.slug}`} className="mb-4 text-2xl">
              <Link href={`/articles/${a.slug}`} className="underline underline-offset-4 hover:text-primary">{a.title}</Link>
            </h2>
            {list.length === 0 ? (
              <p className="text-base text-muted">{TBD}</p>
            ) : (
              <ul className="flex flex-col gap-3 text-base">
                {list.map((s) => (
                  <li key={s.name} className="list-inside list-disc">
                    {s.url ? (
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-primary">
                        {s.name}
                        <span className="sr-only"> (يفتح في تبويب جديد)</span>
                      </a>
                    ) : (
                      s.name
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}

      <Link href="/" className="btn-gold">العودة إلى الرئيسية</Link>
    </div>
  );
}