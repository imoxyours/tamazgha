"use client";
import Link from "./LocLink";
import CultureImage from "./CultureImage";
import FavoriteButton from "./FavoriteButton";
import { t, regionLabel } from "@/lib/utils";
import { countWords, readingTime } from "@/lib/time";
import { useLocale } from "./LocaleProvider";
import type { Article } from "@/lib/content";
export type { Article } from "@/lib/content";
const SLUG_IMAGE: Record<string, string> = { "silver-tiznit": "article-silver.webp" };
export default function ArticleCard({ a }: { a: Article }) {
  const l = useLocale();
  const image = (a as Article & { image?: string }).image || SLUG_IMAGE[a.slug] || `article-${a.slug}.webp`;
  // وقت القراءة: غير متأكد من حسابه من excerpt أو body، فهما ملخصان قصيران (أقل من 200 كلمة)
  // ويعطيان دائما «أقل من دقيقة»، بينما صفحة المقال تحسبه من النص الكامل. لذلك أحسبه
  // فقط من الحقل content إن وُجد (غير موجود حاليا في البيانات). countWords و readingTime
  // دالتان نقيتان في lib/time بلا أي استيراد من الخادم.
  const fullText = (a as Article & { content?: string }).content;
  const words = fullText ? countWords(fullText) : 0;
  const minutes = words > 0 ? readingTime(words) : null;
  return (
    <li className="card relative flex flex-col overflow-hidden">
      <div className="absolute right-4 top-4 z-10">
        <FavoriteButton kind="article" slug={a.slug} title={a.title} />
      </div>
      <CultureImage src={`/assets/${image}`} alt={a.title} />
      <div className="flex flex-1 flex-col p-6">
        <p className="mb-2 text-base text-clay">{regionLabel(a.region, l)}</p>
        <h3 dir="auto" className="mb-2 text-xl">{a.title}</h3>
        {minutes && <p className="mb-2 text-base text-muted">وقت القراءة: {minutes}</p>}
        <p dir="auto" className="mb-6 flex-1 text-base text-muted">{a.excerpt}</p>
        <div><Link href={`/articles/${a.slug}`} className="btn-gold" aria-label={`${t("read_more", l)}: ${a.title}`}>{t("read_more", l)}</Link></div>
      </div>
    </li>
  );
}