import type { Metadata } from "next";
import CommunityPosts, { type PublicPost } from "@/components/CommunityPosts";
import { dbConfigured, ensureCommunityTable, getSql } from "@/lib/db";
import { getLocale } from "@/lib/locale";
import { t } from "@/lib/utils";

export const metadata: Metadata = {
  title: "مساهمات الجمهور | تامزغا",
  description: "قصص وصور شاركها الزوار عن الثقافة الأمازيغية بالمغرب، بعد مراجعتها.",
};

const INTRO = {
  ar: "قصص وصور شاركها الزوار عن الثقافة الأمازيغية والأماكن التي زاروها، وتُنشر بعد مراجعتها.",
  fr: "Récits et photos partagés par les visiteurs sur la culture amazighe et les lieux visités, publiés après vérification.",
  en: "Stories and photos shared by visitors about Amazigh culture and the places they visited, published after review.",
} as const;

async function loadApproved(): Promise<PublicPost[]> {
  if (!dbConfigured) return [];
  try {
    await ensureCommunityTable();
    const sql = getSql();
    const rows = await sql`SELECT id, "name", "title", "story", "imageUrl", "region"
      FROM community_posts
      WHERE "status" = 'approved'
      ORDER BY "createdAt" DESC`;
    return rows.map((r) => ({
      id: String(r.id),
      name: String(r.name ?? ""),
      title: String(r.title ?? ""),
      story: String(r.story ?? ""),
      imageUrl: String(r.imageUrl ?? ""),
      region: String(r.region ?? ""),
    }));
  } catch {
    console.error("community posts load failed");
    return [];
  }
}

export default async function Community() {
  const l = await getLocale();
  const posts = await loadApproved();
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-16">
      <h1 className="mb-4 text-[40px]">{t("community_title", l)}</h1>
      <p className="mb-16 max-w-[60ch] text-lg text-muted">{INTRO[l]}</p>
      <CommunityPosts posts={posts} />
    </div>
  );
}