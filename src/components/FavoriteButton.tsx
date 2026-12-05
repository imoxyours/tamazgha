"use client";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { FAVORITES_EVENT, isFavorite, toggleFavorite } from "@/lib/favorites";
import { useLocale } from "./LocaleProvider";
import { u } from "@/i18n/ui";

type Props = { kind: "place" | "article"; slug: string; title: string };

export default function FavoriteButton({ kind, slug, title }: Props) {
  const l = useLocale();
  // الحالة الأولى false ثم نقرأ localStorage بعد التحميل، لتفادي اختلاف السيرفر والمتصفح
  const [fav, setFav] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const sync = () => setFav(isFavorite(kind, slug));
    sync();
    window.addEventListener(FAVORITES_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(FAVORITES_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [kind, slug]);

  function onClick() {
    const wasFav = fav;
    const next = toggleFavorite(kind, slug);
    const now = next.some((f) => f.kind === kind && f.slug === slug);
    setFav(now);
    // حاولنا الإضافة ولم تتم: الحد الأقصى أو التخزين غير متاح
    setFailed(!wasFav && !now);
  }

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        aria-label={fav ? `${u("fav_remove", l)}: ${title}` : `${u("fav_add", l)}: ${title}`}
        className="btn-outline btn-icon min-h-11 min-w-11"
        // خلفية بيج صريحة ليظهر الزر فوق الصورة (btn-outline شفاف)
        style={{ background: "#FAF5EA" }}
      >
        <Heart
          size={22}
          aria-hidden
          fill={fav ? "#D9951F" : "none"}
          className={fav ? "text-[#D9951F]" : "text-[#2E2418]"}
        />
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {failed ? u("fav_failed", l) : ""}
      </span>
    </>
  );
}