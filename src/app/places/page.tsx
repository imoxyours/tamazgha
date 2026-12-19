import Link from "@/components/LocLink";

import PlacesExplorer from "@/components/PlacesExplorer";

import Breadcrumb from "@/components/Breadcrumb";

import { getPlaces } from "@/lib/content";

import { getLocale } from "@/lib/locale";

import { PLACE_REGIONS } from "@/lib/place-regions";

import { u } from "@/i18n/ui";

import { regionLabel, t } from "@/lib/utils";

export const metadata = { title: "دليل الأماكن | تامزغا", description: "أماكن أمازيغية في سوس والأطلس والريف والجنوب الشرقي." };

type SP = Promise<{ region?: string | string[] }>;

// PLACE_REGIONS مشتق من places.json نفسه (انظر src/lib/place-regions.ts)، فالقيم متطابقة

const REGIONS_SORTED = [...PLACE_REGIONS].sort((a, b) => a.localeCompare(b, "ar"));

const hrefFor = (r: string) => (r ? `/places?region=${encodeURIComponent(r)}` : "/places");

export default async function Places({ searchParams }: { searchParams: SP }) {

  const l = await getLocale();

  const sp = await searchParams;

  const raw = Array.isArray(sp.region) ? sp.region[0] : sp.region;

  // قيمة غير موجودة في places.json: نعرض كل الأماكن، بدون خطأ

  const region = raw && PLACE_REGIONS.includes(raw) ? raw : "";

  const all = await getPlaces();

  const list = region ? all.filter((p) => p.region === region) : all;

  const items = [{ value: "", label: t("r_all", l) }, ...REGIONS_SORTED.map((r) => ({ value: r, label: regionLabel(r, l) }))];

  return (

    <div className="mx-auto max-w-[1200px] px-4 py-16">

      <Breadcrumb items={[{ label: t("nav_home", l), href: "/" }, { label: t("nav_places", l) }]} />

      <h1 className="mb-4 text-[40px]">{t("places_title", l)}</h1>

      <p className="mb-8 max-w-[60ch] text-lg text-muted">{u("places_intro", l)}</p>

      <nav aria-label={t("region_label", l)} className="mb-8 flex flex-wrap gap-3">

        {items.map(({ value, label }) => {

          const active = value === region;

          return (

            <Link

              key={value || "all"}

              href={hrefFor(value)}

              aria-current={active ? "page" : undefined}

              className={active ? "btn-gold" : "btn-outline"}

            >

              {label}

            </Link>

          );

        })}

      </nav>

      {/* الفلتر الداخلي في PlacesExplorer بحالة محلية، أخفيناه لأن فلتر الرابط أعلاه هو المرجع. للتراجع احذف وسم style */}

      <style>{`.places-explorer [role="group"]{display:none}`}</style>

      <div className="places-explorer">

        <PlacesExplorer places={list} />

      </div>

    </div>

  );

}