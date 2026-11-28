import type { Metadata } from "next";
import { Search } from "lucide-react";
import Link from "@/components/LocLink";
import PlaceCard from "@/components/PlaceCard";
import ArticleCard from "@/components/ArticleCard";
import CultureImage from "@/components/CultureImage";
import culture from "@/data/culture.json";
import { getArticles, getPlaces, type Article, type Place } from "@/lib/content";
import { getLocale } from "@/lib/locale";

type SP = Promise<{ q?: string | string[] }>;

const MAX_QUERY = 80;
const hasTifinagh = (s: string) => /[\u2D30-\u2D7F]/.test(s);
const outline =
  "inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-[#D9951F] bg-transparent px-5 py-2 text-base font-semibold transition-colors duration-200 hover:bg-[#D9951F]/15";

function readQuery(v: string | string[] | undefined): string {
  const raw = Array.isArray(v) ? v[0] : v;
  return (raw ?? "").trim().replace(/\s+/g, " ").slice(0, MAX_QUERY);
}

// بدون حساسية لحالة الأحرف، وبدون تشكيل، وتوحيد أشكال الألف (أ إ آ ا) والياء
function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")
    .replace(/\u0649/g, "\u064A");
}

function matches(fields: string[], tokens: string[]): boolean {
  const hay = norm(fields.join(" "));
  return tokens.every((t) => hay.includes(t));
}

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const q = readQuery((await searchParams).q);
  return {
    title: "البحث | تامزغا",
    description: "ابحث في الأماكن والمقالات والثقافة الأمازيغية بالمغرب.",
    ...(q ? { robots: { index: false, follow: true } } : {}),
  };
}

function Section({ id, title, count, children }: { id: string; title: string; count: number; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="mb-16">
      <h2 id={id} className="mb-4 text-2xl">{title} ({count})</h2>
      {count === 0 ? <p className="text-base text-muted">لا توجد نتائج في هذا القسم.</p> : children}
    </section>
  );
}

export default async function SearchPage({ searchParams }: { searchParams: SP }) {
  const q = readQuery((await searchParams).q);
  const l = await getLocale();
  const action = l === "ar" ? "/search" : `/${l}/search`;
  const tokens = norm(q).split(" ").filter(Boolean);
  const searching = tokens.length > 0;

  const [places, articles] = await Promise.all([
    searching
      ? getPlaces().then((list) =>
          list.filter((p) =>
            matches([p.nameAr, hasTifinagh(p.nameTifinagh) ? p.nameTifinagh : "", p.description, p.region], tokens),
          ),
        )
      : Promise.resolve<Place[]>([]),
    searching
      ? getArticles().then((list) => list.filter((a) => matches([a.title, a.excerpt, a.region], tokens)))
      : Promise.resolve<Article[]>([]),
  ]);
  const themes = searching ? culture.filter((x) => matches([x.title, x.tifinagh, x.summary], tokens)) : [];
  const total = places.length + articles.length + themes.length;

  return (
    <div dir="rtl" lang="ar" className="mx-auto max-w-[1200px] px-4 py-16">
      <h1 className="mb-4 text-[40px]">البحث</h1>
      <p className="mb-8 max-w-[60ch] text-lg text-muted">
        {searching ? (
          <>نتائج البحث عن «<bdi>{q}</bdi>»: {total}</>
        ) : (
          "ابحث في الأماكن والمقالات والثقافة"
        )}
      </p>

      <form method="get" action={action} role="search" className="mb-16 flex flex-wrap items-center gap-3">
        <label htmlFor="q" className="sr-only">ابحث في الأماكن والمقالات والثقافة</label>
        <div className="relative w-full max-w-[480px]">
          <Search size={20} aria-hidden className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            maxLength={MAX_QUERY}
            placeholder="ابحث في الأماكن والمقالات والثقافة"
            className="min-h-12 w-full rounded-xl border border-line bg-surface py-3 ps-12 pe-4 text-base md:min-h-11"
          />
        </div>
        <button type="submit" className="btn-gold">بحث</button>
        {searching && <Link href="/search" className={outline}>مسح البحث</Link>}
      </form>

      {searching && total === 0 && (
        <div role="status" className="rounded-xl border border-line bg-surface p-8 text-center">
          <p className="text-xl">لا توجد نتائج مطابقة لبحثك</p>
        </div>
      )}

      {searching && total > 0 && (
        <>
          <Section id="r-places" title="الأماكن" count={places.length}>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {places.map((p) => <PlaceCard key={p.slug} p={p} />)}
            </ul>
          </Section>

          <Section id="r-articles" title="المقالات" count={articles.length}>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2">
              {articles.map((a) => <ArticleCard key={a.slug} a={a} />)}
            </ul>
          </Section>

          <Section id="r-culture" title="الثقافة" count={themes.length}>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {themes.map((x) => (
                <li key={x.slug} className="card flex flex-col overflow-hidden">
                  <CultureImage src={`/assets/${x.image}`} alt={x.title} />
                  <div className="flex flex-1 flex-col p-6">
                    <p className="tifinagh mb-2 text-xl text-primary" lang="zgh" aria-hidden>{x.tifinagh}</p>
                    <h3 className="mb-2 text-xl">{x.title}</h3>
                    <p className="mb-6 flex-1 text-base text-muted">{x.summary}</p>
                    <div>
                      <Link href={`/culture/${x.slug}`} className="btn-gold" aria-label={`استكشف المحور: ${x.title}`}>استكشف المحور</Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        </>
      )}
    </div>
  );
}