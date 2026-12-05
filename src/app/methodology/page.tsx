import type { Metadata } from "next";
import Link from "@/components/LocLink";
import Breadcrumb from "@/components/Breadcrumb";
import { getLocale } from "@/lib/locale";
import { u } from "@/i18n/ui";
import { t } from "@/lib/utils";

export const metadata: Metadata = {
  title: "منهجية التوثيق | تامزغا",
  description: "كيف نكتب المقالات ونوثق الأماكن ونتعامل مع الصور ومشاركات المجتمع والمعلومات غير المؤكدة.",
};

export default async function MethodologyPage() {
  const l = await getLocale();
  return (
    <div dir="rtl" lang="ar" className="mx-auto max-w-[720px] px-4 py-16">
      <Breadcrumb items={[{ label: t("nav_home", l), href: "/" }, { label: "منهجية التوثيق" }]} />
      {l !== "ar" && (
        <div dir="ltr" className="mb-6 rounded-xl border border-[#D9951F] bg-[#FAF5EA] p-2 text-center text-sm text-[#2E2418]">
          {u("content_in_arabic", l)}
        </div>
      )}
      <h1 className="mb-8 text-[40px] leading-tight">منهجية التوثيق</h1>

      <section aria-labelledby="articles" className="mb-16">
        <h2 id="articles" className="mb-4 text-2xl">كيف نكتب المقالات؟</h2>
        <p className="text-lg">
          تُكتب المقالات بالعربية الفصحى، وفيها أقسام وفهرس ومصادر وأسئلة شائعة.
        </p>
      </section>

      <section aria-labelledby="places" className="mb-16">
        <h2 id="places" className="mb-4 text-2xl">كيف نوثق الأماكن؟</h2>
        <p className="mb-4 text-lg">
          نعرض اسم المكان بالعربية وبالتيفيناغ إن وُجد، ثم الوصف والمنطقة. وتضم صفحة المكان:
        </p>
        <ul className="flex flex-col gap-3 text-lg">
          <li className="list-inside list-disc">ما تراه.</li>
          <li className="list-inside list-disc">أفضل وقت للزيارة.</li>
          <li className="list-inside list-disc">كيف تصل.</li>
          <li className="list-inside list-disc">نصائح عملية.</li>
        </ul>
      </section>

      <section aria-labelledby="images" className="mb-16">
        <h2 id="images" className="mb-4 text-2xl">كيف نتعامل مع الصور؟</h2>
        <p className="text-lg">
          إن لم تكن الصورة موجودة، نعرض عبارة «ضع صورتك هنا»، ولا نضع صورة مخترعة.
        </p>
      </section>

      <section aria-labelledby="community" className="mb-16">
        <h2 id="community" className="mb-4 text-2xl">كيف نراجع مشاركات المجتمع؟</h2>
        <p className="text-lg">
          تبقى المشاركة معلقة حتى يوافق عليها المشرف في لوحة التحكم، ثم تظهر في صفحة{" "}
          <Link href="/community" className="underline underline-offset-4 hover:text-primary">مساهمات الجمهور</Link>.
        </p>
      </section>

      <section aria-labelledby="unsure" className="mb-16">
        <h2 id="unsure" className="mb-4 text-2xl">كيف نتعامل مع المعلومة غير المؤكدة؟</h2>
        <p className="text-lg">
          نكتب «سيتم تحديثه قريبا»، ولا نخترع شيئا.
        </p>
      </section>

      <Link href="/" className="btn-gold">العودة إلى الرئيسية</Link>
    </div>
  );
}