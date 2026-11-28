import { getArticles, type Article } from "@/lib/content";
import { SITE_URL } from "@/lib/site";
import { t } from "@/lib/utils";
import seed from "@/data/articles.json";

export const revalidate = 3600;

const SEED_DATES = new Map<string, string | undefined>(
  (seed as { slug: string; publishedAt?: string }[]).map((x) => [x.slug, x.publishedAt] as const),
);

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  let articles: Article[];
  try {
    articles = await getArticles();
  } catch {
    articles = seed as Article[];
  }

  const items = articles
    .map((a) => {
      const link = `${SITE_URL}/articles/${a.slug}`;
      const raw = a.publishedAt ?? SEED_DATES.get(a.slug);
      const date = raw ? new Date(raw) : null;
      const pubDate = date && !Number.isNaN(date.getTime()) ? `<pubDate>${date.toUTCString()}</pubDate>` : "";
      return `<item><title>${esc(a.title)}</title><link>${esc(link)}</link><guid isPermaLink="true">${esc(link)}</guid><description>${esc(a.excerpt)}</description>${pubDate}</item>`;
    })
    .join("");

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>` +
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>` +
    `<title>${esc(t("site", "ar"))}</title>` +
    `<link>${esc(SITE_URL)}</link>` +
    `<description>${esc(t("tagline", "ar"))}</description>` +
    `<language>ar</language>` +
    `<atom:link href="${esc(SITE_URL)}/rss.xml" rel="self" type="application/rss+xml" />` +
    items +
    `</channel></rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}