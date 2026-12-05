"use client";
import { useEffect, useState } from "react";
import { ArrowUp, Heart } from "lucide-react";
import Link from "./LocLink";
import { useLocale } from "./LocaleProvider";
import { u } from "@/i18n/ui";
import { FAVORITES_EVENT, getFavorites } from "@/lib/favorites";

// نفس مقاس اللمس في الهاتف (48px) والحاسوب (56px)، وألوان الموقع الدافئة فقط
const btn =
  "relative flex h-12 w-12 min-h-11 min-w-11 items-center justify-center rounded-xl border-2 border-[#D9951F] bg-[#FAF5EA] text-[#2E2418] transition-colors duration-200 hover:bg-[#D9951F]/15 sm:h-14 sm:w-14";

export default function FloatingActions() {
  const l = useLocale();
  // الحالة الأولى 0 ثم نقرأ localStorage بعد التحميل، لتفادي اختلاف السيرفر والمتصفح
  const [count, setCount] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const sync = () => setCount(getFavorites().length);
    sync();
    window.addEventListener(FAVORITES_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(FAVORITES_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 300);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const goTop = () =>
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });

  // غير متأكد من ارتفاع CookieBanner على الهاتف (سطران تقريبا، z-50). رفعنا الأزرار إلى bottom-24 هناك، وعلى الحاسوب تنتقل إلى منتصف الحافة اليسرى
  return (
    <div className="fixed bottom-24 left-4 z-40 flex flex-col gap-3 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2">
      <Link href="/favorites" aria-label={u("favorites_title", l)} className={btn}>
        <Heart size={22} aria-hidden />
        {count > 0 && (
          <span
            aria-hidden
            className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D9951F] px-1 text-xs font-bold text-[#2E2418]"
          >
            {count}
          </span>
        )}
      </Link>

      <button
        type="button"
        onClick={goTop}
        aria-label={u("back_to_top", l)}
        tabIndex={showTop ? 0 : -1}
        className={`${btn} transition-opacity duration-200 ${showTop ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <ArrowUp size={22} aria-hidden />
      </button>
    </div>
  );
}