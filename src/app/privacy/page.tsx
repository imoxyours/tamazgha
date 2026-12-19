import ClearLocalData from "@/components/ClearLocalData";

import Breadcrumb from "@/components/Breadcrumb";

import { getLocale } from "@/lib/locale";

import { u } from "@/i18n/ui";

import { t } from "@/lib/utils";

export const metadata = { title: "سياسة الخصوصية | تامزغا", description: "كيف نتعامل مع البيانات الشخصية في موقع تامزغا." };

export default async function Privacy() {

  const l = await getLocale();

  const dir = l === "ar" ? "rtl" : "ltr";

  return (

    <article dir="rtl" lang="ar" className="mx-auto max-w-[720px] px-4 py-16 leading-loose">

      <Breadcrumb items={[{ label: t("nav_home", l), href: "/" }, { label: "سياسة الخصوصية" }]} />

      <h1 className="mb-8 text-[40px]">سياسة الخصوصية</h1>

      <p className="mb-4 text-sm text-muted">آخر تحديث: نونبر 2026</p>

      <h2 className="mt-8 mb-2 text-2xl">ما الذي نجمعه</h2><p>لا يتيح الموقع إنشاء حسابات للزوار. وعند إرسال رسالة عبر صفحة التواصل (عند تفعيلها) نتلقى الاسم والبريد الإلكتروني ونص الرسالة، ونستخدمها للرد عليك فقط.</p>

      <h2 className="mt-8 mb-2 text-2xl">الإحصاءات وملفات تعريف الارتباط</h2><p>لا نُحمّل أداة الإحصاءات (Plausible) إلا بعد موافقتك عبر شريط ملفات تعريف الارتباط. وإذا رفضت فلن يُحمَّل شيء. ويوجد ملف ارتباط تقني واحد خاص بالإدارة فقط.</p>

      <h2 className="mt-8 mb-2 text-2xl">حقوقك</h2><p>يمكنك طلب الاطلاع على بياناتك أو حذفها عبر وسائل التواصل المذكورة أسفل الصفحة.</p>

      <section aria-labelledby="privacy-local" dir={dir} className="mt-12 rounded-xl border-2 border-[#D9951F] bg-[#FAF5EA] p-6 leading-normal text-[#2E2418]">

        <h2 id="privacy-local" className="mb-4 text-2xl">{u("privacy_local_title", l)}</h2>

        <ul className="mb-6 flex flex-col gap-3 text-lg">

          <li className="list-inside list-disc">{u("privacy_local_fav", l)}</li>

          <li className="list-inside list-disc">{u("privacy_local_recent", l)}</li>

          <li className="list-inside list-disc">{u("privacy_local_note", l)}</li>

        </ul>

        <ClearLocalData />

      </section>

    </article>

  );

}