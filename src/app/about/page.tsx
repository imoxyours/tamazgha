import type { Metadata } from "next";
import Link from "@/components/LocLink";
import Breadcrumb from "@/components/Breadcrumb";
import { getLocale } from "@/lib/locale";
import { u } from "@/i18n/ui";
import { t } from "@/lib/utils";

export const metadata: Metadata = {
  title: "عن الموقع | تامزغا",
  description: "تامزغا موقع مجاني عن الثقافة الأمازيغية والأماكن في المغرب، فيه أماكن ومقالات ومشاركات المجتمع.",
};

export default async function AboutPage() {
  const l = await getLocale();
  return (
    <div dir="rtl" lang="ar" className="mx-auto max-w-[720px] px-4 py-16">
      <Breadcrumb items={[{ label: t("nav_home", l), href: "/" }, { label: "عن الموقع" }]} />
      {l !== "ar" && (
        <div dir="ltr" className="mb-6 rounded-xl border border-[#D9951F] bg-[#FAF5EA] p-2 text-center text-sm text-[#2E2418]">
          {u("content_in_arabic", l)}
        </div>
      )}
      <h1 className="mb-8 text-[40px] leading-tight">عن موقع تامزغا</h1>

      <section aria-labelledby="what" className="mb-16">
        <h2 id="what" className="mb-4 text-2xl">ما هو موقع تامزغا؟</h2>
        <p className="text-lg">
          موقع مجاني عن الثقافة الأمازيغية والأماكن في المغرب، فيه أماكن ومقالات ومشاركات المجتمع.
        </p>
      </section>

      <section aria-labelledby="offers" className="mb-16">
        <h2 id="offers" className="mb-4 text-2xl">ماذا يقدم الموقع؟</h2>
        <ul className="flex flex-col gap-3 text-lg">
          <li className="list-inside list-disc">صفحات الأماكن.</li>
          <li className="list-inside list-disc">المقالات.</li>
          <li className="list-inside list-disc">البحث.</li>
          <li className="list-inside list-disc">مشاركة الصور والتجارب عبر صفحة «شارك صورتك».</li>
          <li className="list-inside list-disc">عرض المشاركات في صفحة «مساهمات الجمهور» بعد الموافقة عليها.</li>
        </ul>
      </section>

      <section aria-labelledby="not" className="mb-16">
        <h2 id="not" className="mb-4 text-2xl">ماذا لا يقدم الموقع؟</h2>
        <ul className="flex flex-col gap-3 text-lg">
          <li className="list-inside list-disc">لا يبيع شيئا.</li>
          <li className="list-inside list-disc">لا يعرض إعلانات.</li>
          <li className="list-inside list-disc">لا يعرض فيديو ولا موسيقى.</li>
          <li className="list-inside list-disc">لا يجمع بيانات غير ضرورية.</li>
        </ul>
      </section>

      <section aria-labelledby="use" className="mb-16">
        <h2 id="use" className="mb-4 text-2xl">كيف تستعمل الموقع؟</h2>
        <ul className="flex flex-col gap-3 text-lg">
          <li className="list-inside list-disc">
            تصفح <Link href="/places" className="underline underline-offset-4 hover:text-primary">الأماكن</Link>.
          </li>
          <li className="list-inside list-disc">
            اقرأ <Link href="/articles" className="underline underline-offset-4 hover:text-primary">المقالات</Link>.
          </li>
          <li className="list-inside list-disc">
            <Link href="/search" className="underline underline-offset-4 hover:text-primary">ابحث</Link> في الموقع.
          </li>
          <li className="list-inside list-disc">
            <Link href="/share" className="underline underline-offset-4 hover:text-primary">شارك تجربتك</Link>.
          </li>
          <li className="list-inside list-disc">
            <Link href="/contact" className="underline underline-offset-4 hover:text-primary">تواصل معنا</Link>.
          </li>
        </ul>
      </section>

      <Link href="/" className="btn-gold">العودة إلى الرئيسية</Link>
    </div>
  );
}