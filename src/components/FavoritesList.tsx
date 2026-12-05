"use client";
import { useEffect, useState } from "react";
import Link from "./LocLink";
import PlaceCard from "./PlaceCard";
import ArticleCard from "./ArticleCard";
import { FAVORITES_EVENT, getFavorites, type Fav } from "@/lib/favorites";
import type { Article, Place } from "@/lib/content";

export default function FavoritesList({ places, articles }: { places: Place[]; articles: Article[] }) {
  // null = لم نقرأ localStorage بعد، حتى لا تظهر «لا توجد مفضلة بعد» خطأً لحظة التحميل
  const [favs, setFavs] = useState<Fav[] | null>(null);

  useEffect(() => {
    const sync = () => setFavs(getFavorites());
    sync();
    window.addEventListener(FAVORITES_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(FAVORITES_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  // العناصر التي لم يُعثر على slug لها تُتجاهل
  const favPlaces = (favs ?? [])
    .filter((f) => f.kind === "place")
    .map((f) => places.find((p) => p.slug === f.slug))
    .filter((p): p is Place => Boolean(p));
  const favArticles = (favs ?? [])
    .filter((f) => f.kind === "article")
    .map((f) => articles.find((a) => a.slug === f.slug))
    .filter((a): a is Article => Boolean(a));
  const empty = favs !== null && favPlaces.length === 0 && favArticles.length === 0;

  return (
    <div dir="rtl" lang="ar">
      <h1 className="mb-16 text-[40px] leading-tight">المفضلة</h1>

      {favs === null && <p role="status" className="text-base text-muted">جارٍ التحميل...</p>}

      {empty && (
        <div role="status" className="flex flex-col items-center gap-6 rounded-xl border border-line bg-surface p-8 text-center">
          <p className="text-xl">لا توجد مفضلة بعد</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/places" className="btn-gold">تصفح الأماكن</Link>
            <Link href="/articles" className="btn-gold">تصفح المقالات</Link>
          </div>
        </div>
      )}

      {favPlaces.length > 0 && (
        <section aria-labelledby="fav-places" className="mb-16">
          <h2 id="fav-places" className="mb-4 text-2xl">الأماكن المفضلة</h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {favPlaces.map((p) => <PlaceCard key={p.slug} p={p} />)}
          </ul>
        </section>
      )}

      {favArticles.length > 0 && (
        <section aria-labelledby="fav-articles" className="mb-16">
          <h2 id="fav-articles" className="mb-4 text-2xl">المقالات المفضلة</h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {favArticles.map((a) => <ArticleCard key={a.slug} a={a} />)}
          </ul>
        </section>
      )}
    </div>
  );
}