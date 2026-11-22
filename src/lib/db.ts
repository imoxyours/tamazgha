import { neon } from "@neondatabase/serverless";

export const COMMUNITY_STATUSES = ["pending", "approved", "rejected"] as const;
export type CommunityStatus = (typeof COMMUNITY_STATUSES)[number];

export type CommunityPost = {
  id: string;
  name: string;
  title: string;
  story: string;
  imageUrl: string;
  region: string;
  status: CommunityStatus;
  createdAt: string | Date;
};

export const dbConfigured = Boolean(process.env.DATABASE_URL);

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return neon(url);
}

let ready: Promise<void> | null = null;

export function ensureCommunityTable(): Promise<void> {
  ready ??= (async () => {
    const sql = getSql();
    await sql`CREATE TABLE IF NOT EXISTS community_posts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "name" text NOT NULL DEFAULT '',
      "title" text NOT NULL,
      "story" text NOT NULL,
      "imageUrl" text NOT NULL,
      "region" text NOT NULL,
      "status" text NOT NULL DEFAULT 'pending' CHECK ("status" IN ('pending', 'approved', 'rejected')),
      "createdAt" timestamptz NOT NULL DEFAULT now()
    )`;
  })().catch((error) => {
    ready = null;
    throw error;
  });
  return ready;
}