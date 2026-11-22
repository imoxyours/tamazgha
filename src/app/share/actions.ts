"use server";
import { del } from "@vercel/blob";
import { dbConfigured, ensureCommunityTable, getSql } from "@/lib/db";
import { UploadError, uploadImage } from "@/lib/blob";
import { PLACE_REGIONS } from "@/lib/place-regions";
import { clientIp, rateLimit } from "@/lib/ratelimit";

export type ShareState = {
  ok: boolean;
  error?: "invalid" | "limit" | "unavail" | "image_type" | "image_size" | "image_failed";
  v?: { name: string; title: string; story: string; region: string };
} | null;

// نفس الحدود موجودة في ShareForm.tsx (maxLength)، فاحرص على تطابقها
const MAX_NAME = 60;
const MAX_TITLE = 100;
const MAX_STORY = 2000;

export async function submitPost(_: ShareState, f: FormData): Promise<ShareState> {
  const g = (k: string) => String(f.get(k) ?? "").trim();
  const v = { name: g("name"), title: g("title"), story: g("story"), region: g("region") };

  // honeypot: حقل مخفي، إذا عُمّر فهو روبوت. نُظهر النجاح بدون حفظ شيء
  if (g("website")) return { ok: true };

  // 5 محاولات كحد أقصى في 10 دقائق لكل عنوان IP
  if (rateLimit("community:" + (await clientIp()), 5, 10 * 60 * 1000)) {
    return { ok: false, error: "limit", v };
  }

  if (
    v.name.length < 1 || v.name.length > MAX_NAME ||
    v.title.length < 3 || v.title.length > MAX_TITLE ||
    v.story.length < 10 || v.story.length > MAX_STORY ||
    !PLACE_REGIONS.includes(v.region)
  ) {
    return { ok: false, error: "invalid", v };
  }

  if (!dbConfigured) return { ok: false, error: "unavail", v };

  // الصورة اختيارية. إذا غابت نحفظ نصا فارغا في imageUrl
  let imageUrl = "";
  const file = f.get("image");
  if (file instanceof File && file.size > 0) {
    try {
      imageUrl = await uploadImage(file);
    } catch (e) {
      if (e instanceof UploadError) {
        const map = { type: "image_type", size: "image_size", config: "unavail", failed: "image_failed", empty: "invalid" } as const;
        return { ok: false, error: map[e.code], v };
      }
      return { ok: false, error: "image_failed", v };
    }
  }

  try {
    await ensureCommunityTable();
    const sql = getSql();
    await sql`INSERT INTO community_posts ("name", "title", "story", "imageUrl", "region", "status")
      VALUES (${v.name}, ${v.title}, ${v.story}, ${imageUrl}, ${v.region}, 'pending')`;
  } catch {
    console.error("community post insert failed");
    if (imageUrl) await del(imageUrl).catch(() => {}); // لا نترك صورة يتيمة في Blob
    return { ok: false, error: "unavail", v };
  }

  return { ok: true };
}