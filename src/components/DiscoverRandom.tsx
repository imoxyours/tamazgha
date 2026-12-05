"use client";
import { useRouter } from "next/navigation";
import { MapPin, Newspaper } from "lucide-react";
import { useLocale } from "./LocaleProvider";
import { u } from "@/i18n/ui";

// الخصائص صارت قوائم نصية خفيفة (id للأماكن و slug للمقالات) بدل الكائنات الكاملة، لتقليل حجم الصفحة الرئيسية
export default function DiscoverRandom({ placeIds, articleSlugs }: { placeIds: string[]; articleSlugs: string[] }) {
  const router = useRouter();
  const l = useLocale();

  // لا شيء نعرضه إن لم توجد بيانات
  if (placeIds.length === 0 && articleSlugs.length === 0) return null;

  // go تضيف بادئة اللغة (/fr أو /en)، فلا نستعمل router.push مباشرة
  const go = (path: string) => router.push(l === "ar" ? path : `/${l}${path}`);
  // الاختيار العشوائي داخل معالج الضغط فقط، لا في التصيير، حتى لا يحدث اختلاف بين السيرفر والمتصفح
  const randomPlace = () => {
    const id = placeIds[Math.floor(Math.random() * placeIds.length)];
    go("/places/" + id);
  };
  const randomArticle = () => {
    const slug = articleSlugs[Math.floor(Math.random() * articleSlugs.length)];
    go("/articles/" + slug);
  };

  return (
    <section
      aria-labelledby="discover-random"
      className="flex flex-col items-center gap-4 rounded-xl border border-line bg-surface p-8 text-center"
    >
      <h2 id="discover-random" className="text-2xl">{u("discover_random_title", l)}</h2>
      <p className="text-lg text-muted">{u("discover_random_desc", l)}</p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        {placeIds.length > 0 && (
          <button
            type="button"
            onClick={randomPlace}
            aria-label={u("discover_random_place_aria", l)}
            className="btn-gold min-h-11"
          >
            <MapPin size={20} aria-hidden /> {u("discover_random_place", l)}
          </button>
        )}
        {articleSlugs.length > 0 && (
          <button
            type="button"
            onClick={randomArticle}
            aria-label={u("discover_random_article_aria", l)}
            className="btn-outline min-h-11"
          >
            <Newspaper size={20} aria-hidden /> {u("discover_random_article", l)}
          </button>
        )}
      </div>
    </section>
  );
}