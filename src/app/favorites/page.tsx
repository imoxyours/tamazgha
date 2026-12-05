import type { Metadata } from "next";
import FavoritesList from "@/components/FavoritesList";
import { getArticles, getPlaces } from "@/lib/content";

export const metadata: Metadata = {
  title: "المفضلة | تامزغا",
  description: "الأماكن والمقالات التي حفظتها في المفضلة.",
  robots: { index: false, follow: true },
};

export default async function FavoritesPage() {
  const [placesAll, articlesAll] = await Promise.all([getPlaces(), getArticles()]);
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-16">
      <FavoritesList places={placesAll} articles={articlesAll} />
    </div>
  );
}