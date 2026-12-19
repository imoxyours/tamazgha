import Link from "@/components/LocLink";
import Breadcrumb from "@/components/Breadcrumb";
import CultureImage from "@/components/CultureImage";
import culture from "@/data/culture.json";
import { getLocale } from "@/lib/locale";
import { siteUrl } from "@/lib/seo";
import { u } from "@/i18n/ui";
import { t } from "@/lib/utils";
export const metadata = { title: "الثقافة الأمازيغية | تامزغا", description: "اللغة والتاريخ والموسيقى والأكل والحرف ويناير." };
const ld = (o: object) => JSON.stringify(o).replace(/</g, "\\u003c");
export default async function Culture() {
  const l = await getLocale();
  const base = siteUrl();
  const pageUrl = `${base}/culture`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t("nav_home", l), item: `${base}/` },
          { "@type": "ListItem", position: 2, name: t("nav_culture", l), item: pageUrl },
        ],
      },
      {
        "@type": "WebPage",
        "@id": pageUrl,
        url: pageUrl,
        name: "الثقافة الأمازيغية",
        description: "اللغة والتاريخ والموسيقى والأكل والحرف ويناير.",
        inLanguage: "ar",
      },
    ],
  };
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(jsonLd) }} />
      <Breadcrumb items={[{ label: t("nav_home", l), href: "/" }, { label: t("nav_culture", l) }]} />
      {l !== "ar" && (
        <div dir="ltr" className="mb-6 rounded-xl border border-[#D9951F] bg-[#FAF5EA] p-2 text-center text-sm text-[#2E2418]">
          {u("content_in_arabic", l)}
        </div>
      )}
      <h1 className="mb-4 text-[40px]">{t("culture_title", l)}</h1>
      <p className="mb-12 max-w-[60ch] text-lg text-muted">{t("culture_intro", l)}</p>
      <ul className="flex flex-col gap-12">
        {culture.map((x, i) => (
          <li key={x.slug} data-reveal className="grid items-center gap-8 md:grid-cols-2">
            <div className={`overflow-hidden rounded-xl ${i % 2 === 1 ? "md:order-2" : ""}`}>
              <CultureImage src={`/assets/${x.image}`} />
            </div>
            <div dir="rtl" lang="ar">
              <p className="tifinagh mb-2 text-2xl text-primary" aria-hidden>{x.tifinagh}</p>
              <h2 className="mb-2 text-2xl">{x.title}</h2>
              <p className="mb-6 text-base text-muted">{x.summary}</p>
              <Link href={`/culture/${x.slug}`} className="btn-gold" aria-label={`${u("explore", l)}: ${x.title}`}>{u("explore", l)}</Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}