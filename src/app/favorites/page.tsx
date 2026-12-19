import type { Metadata } from "next";

import FavoritesList from "@/components/FavoritesList";

import Breadcrumb from "@/components/Breadcrumb";

import { getArticles, getPlaces } from "@/lib/content";

import { getLocale } from "@/lib/locale";

import { u } from "@/i18n/ui";

import { t } from "@/lib/utils";

// generateMetadata بدل metadata الثابت، لأنه يستطيع قراءة اللغة. robots من 10هـ محفوظ

export async function generateMetadata(): Promise<Metadata> {

  const l = await getLocale();

  return {

    title: `${u("favorites_title", l)} | ${t("site", l)}`,

    description: u("favorites_desc", l),

    robots: { index: false, follow: true },

  };

}

export default async function FavoritesPage() {

  const l = await getLocale();

  const [placesAll, articlesAll] = await Promise.all([getPlaces(), getArticles()]);

  return (

    <div className="mx-auto max-w-[1200px] px-4 py-16">

      <Breadcrumb items={[{ label: t("nav_home", l), href: "/" }, { label: u("favorites_title", l) }]} />

      <FavoritesList places={placesAll} articles={articlesAll} />

    </div>

  );

}