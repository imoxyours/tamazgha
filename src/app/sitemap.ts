import type { MetadataRoute } from "next";
import places from "@/data/places.json";
import articles from "@/data/articles.json";
import culture from "@/data/culture.json";
import { siteUrl } from "@/lib/seo";

const STATIC_PATHS = [
  "/", "/places", "/articles", "/gallery", "/culture", "/community", "/share", "/contact",
  "/privacy", "/terms",
  "/about", "/methodology", "/sources", "/glossary",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const paths = [
    ...STATIC_PATHS,
    ...culture.map((c) => `/culture/${c.slug}`),
    ...places.map((p) => `/places/${p.slug}`),
    ...articles.map((a) => `/articles/${a.slug}`),
  ];
  return Array.from(new Set(paths)).map((path) => ({
    url: path === "/" ? `${base}/` : `${base}${path}`,
  }));
}