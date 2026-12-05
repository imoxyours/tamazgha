"use client";
import { useRouter } from "next/navigation";
import { MapPin, Newspaper } from "lucide-react";
import { useLocale } from "./LocaleProvider";
import type { Article, Place } from "@/lib/content";

export default function DiscoverRandom({ places, articles }: { places: Place[]; articles: Article[] }) {
  const router = useRouter();
  const l = useLocale();

  // لا شيء نعرضه إن لم توجد بيانات
  if (places.length === 0 && articles.length === 0) return null;

  // الاختيار العشوائي داخل معالج الضغط فقط، لا في التصيير، حتى لا يحدث اختلاف بين السيرفر والمتصفح
  const go = (path: string) => router.push(l === "ar" ? path : `/${l}${path}`);
  const randomPlace = () => {
    const p = places[Math.floor(Math.random() * places.length)];
    go(`/places/${p.id}`);
  };
  const randomArticle = () => {
    const a = articles[Math.floor(Math.random() * articles.length)];
    go(`/articles/${a.slug}`);
  };

  return (
    <section
      dir="rtl"
      lang="ar"
      aria-labelledby="discover-random"
      className="flex flex-col items-center gap-4 rounded-xl border border-line bg-surface p-8 text-center"
    >
      <h2 id="discover-random" className="text-2xl">اكتشف عشوائياً</h2>
      <p className="text-lg text-muted">دع الموقع يختار لك مكاناً أو مقالاً</p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        {places.length > 0 && (
          <button
            type="button"
            onClick={randomPlace}
            aria-label="مكان عشوائي: افتح صفحة مكان يختاره الموقع"
            className="btn-gold min-h-11"
          >
            <MapPin size={20} aria-hidden /> مكان عشوائي
          </button>
        )}
        {articles.length > 0 && (
          <button
            type="button"
            onClick={randomArticle}
            aria-label="مقال عشوائي: افتح مقالاً يختاره الموقع"
            className="btn-outline min-h-11"
          >
            <Newspaper size={20} aria-hidden /> مقال عشوائي
          </button>
        )}
      </div>
    </section>
  );
}