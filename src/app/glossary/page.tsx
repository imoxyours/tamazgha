import type { Metadata } from "next";
import Link from "@/components/LocLink";
import Breadcrumb from "@/components/Breadcrumb";
import { getLocale } from "@/lib/locale";
import { u } from "@/i18n/ui";
import { t } from "@/lib/utils";
import places from "@/data/places.json";

export const metadata: Metadata = {
  title: "معجم أمازيغي | تامزغا",
  description: "معجم يضم الكلمات الواردة في موقع تامزغا، وسيتم تحديثه قريبا.",
};

const TBD = "سيتم تحديثه قريبا";
const hasTifinagh = (s: string) => /[\u2D30-\u2D7F]/.test(s);

type Entry = { key: string; word: string; tifinagh: string; meaning: string; context?: string };

const ENTRIES: Entry[] = [
  { key: "tamazgha", word: "تامزغا", tifinagh: "ⵜⴰⵎⴰⵣⵖⴰ", meaning: TBD },
  ...places.map((p) => ({
    key: p.slug,
    word: p.nameAr,
    tifinagh: hasTifinagh(p.nameTifinagh) ? p.nameTifinagh : TBD,
    meaning: TBD,
    context: p.description,
  })),
].sort((a, b) => a.word.localeCompare(b.word, "ar"));

export default async function GlossaryPage() {
  const l = await getLocale();
  return (
    <div dir="rtl" lang="ar" className="mx-auto max-w-[720px] px-4 py-16">
      <Breadcrumb items={[{ label: t("nav_home", l), href: "/" }, { label: "معجم أمازيغي" }]} />
      {l !== "ar" && (
        <div dir="ltr" className="mb-6 rounded-xl border border-[#D9951F] bg-[#FAF5EA] p-2 text-center text-sm text-[#2E2418]">
          {u("content_in_arabic", l)}
        </div>
      )}
      <h1 className="mb-4 text-[40px] leading-tight">معجم أمازيغي</h1>
      <p className="mb-16 text-lg text-muted">هذا المعجم يضم الكلمات الواردة في الموقع فقط، وسيتم تحديثه قريبا.</p>

      <ul className="mb-16 flex flex-col gap-6">
        {ENTRIES.map((e) => (
          <li key={e.key} className="card p-6">
            <h2 className="mb-3 text-2xl">{e.word}</h2>
            <dl className="flex flex-col gap-2 text-base">
              <div className="flex flex-wrap gap-2">
                <dt className="text-clay">بالتيفيناغ:</dt>
                {hasTifinagh(e.tifinagh) ? (
                  <dd className="tifinagh text-xl text-primary" lang="zgh">{e.tifinagh}</dd>
                ) : (
                  <dd className="text-muted">{e.tifinagh}</dd>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <dt className="text-clay">المعنى:</dt>
                <dd className="text-muted">{e.meaning}</dd>
              </div>
              {e.context && (
                <div className="flex flex-wrap gap-2">
                  <dt className="text-clay">في الموقع:</dt>
                  <dd dir="auto">{e.context}</dd>
                </div>
              )}
            </dl>
          </li>
        ))}
      </ul>

      <Link href="/" className="btn-gold">العودة إلى الرئيسية</Link>
    </div>
  );
}