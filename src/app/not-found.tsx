import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "الصفحة غير موجودة | تامزغا",
};

const outline =
  "inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-[#D9951F] bg-transparent px-6 py-3 text-base font-semibold transition-colors duration-200 hover:bg-[#D9951F]/15";

export default function NotFound() {
  return (
    <div dir="rtl" lang="ar" className="mx-auto max-w-[1200px] px-4 py-16 text-center">
      <p className="tifinagh mb-4 text-[clamp(48px,12vw,96px)] leading-none text-primary" aria-hidden>
        ⵜⴰⵎⴰⵣⵖⴰ
      </p>
      <h1 className="mb-4 text-[40px]">الصفحة غير موجودة</h1>
      <p className="mx-auto mb-8 max-w-[60ch] text-lg text-muted">
        عذرا، الصفحة التي تبحث عنها غير موجودة أو تم نقلها.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link href="/" className="btn-gold">العودة إلى الرئيسية</Link>
        <Link href="/search" className={outline}>البحث في الموقع</Link>
      </div>
    </div>
  );
}