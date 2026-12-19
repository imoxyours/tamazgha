"use client";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import CultureImage from "./CultureImage";
import Link from "./LocLink";
import { useLocale } from "./LocaleProvider";
import { u } from "@/i18n/ui";
import { imgSrc } from "@/lib/utils";
import { RECENTLY_VIEWED_EVENT, clearRecentlyViewed, getRecentlyViewed, type Item } from "@/lib/recently-viewed";

export default function RecentlyViewed() {
  const l = useLocale();
  // الحالة الأولى فارغة ثم نقرأ localStorage بعد التحميل، لتفادي اختلاف السيرفر والمتصفح
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    const sync = () => setItems(getRecentlyViewed());
    sync();
    window.addEventListener(RECENTLY_VIEWED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(RECENTLY_VIEWED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  // لا شيء نعرضه حتى يوجد سجل
  if (items.length === 0) return null;

  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-16">
      <section aria-labelledby="recently-viewed">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="recently-viewed" className="text-2xl">{u("recently_viewed", l)}</h2>
          <button
            type="button"
            onClick={clearRecentlyViewed}
            aria-label={u("recently_viewed_clear", l)}
            className="btn-outline min-h-11"
          >
            <X size={20} aria-hidden /> {u("recently_viewed_clear", l)}
          </button>
        </div>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.slice(0, 3).map((it) => (
            <li key={`${it.kind}-${it.slug}`} className="card overflow-hidden">
              <Link href={it.href} className="block" aria-label={it.title}>
                <CultureImage src={imgSrc(it.image)} alt={it.title} />
                <p dir="auto" className="p-4 text-xl">{it.title}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}