"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { del } from "@vercel/blob";
import { isAdmin } from "@/lib/auth";
import { dbConfigured, ensureCommunityTable, getSql } from "@/lib/db";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TABS = ["all", "pending", "approved", "rejected"];
type Msg = "approved" | "rejected" | "deleted" | "failed";

function back(tab: string | undefined, msg: Msg): string {
  const t = tab && TABS.includes(tab) ? tab : "all";
  return `/admin/community?tab=${t}&msg=${msg}`;
}

async function guard(id: string) {
  if (!isAdmin((await cookies()).get("admin")?.value)) redirect("/admin");
  if (!dbConfigured) redirect("/admin/community?err=db");
  if (!UUID.test(id)) redirect("/admin/community?err=id");
}

function finish(tab: string | undefined, msg: Msg): never {
  revalidatePath("/", "layout");
  redirect(back(tab, msg));
}

export async function approvePost(id: string, tab?: string) {
  await guard(id);
  let ok = true;
  try {
    await ensureCommunityTable();
    const sql = getSql();
    const rows = await sql`UPDATE community_posts SET "status" = 'approved' WHERE id = ${id}::uuid RETURNING id`;
    ok = rows.length > 0;
  } catch {
    ok = false;
  }
  finish(tab, ok ? "approved" : "failed");
}

export async function rejectPost(id: string, tab?: string) {
  await guard(id);
  let ok = true;
  let imageUrl = "";
  try {
    await ensureCommunityTable();
    const sql = getSql();
    const found = await sql`SELECT "imageUrl" FROM community_posts WHERE id = ${id}::uuid`;
    if (found.length === 0) {
      ok = false;
    } else {
      imageUrl = String(found[0]?.imageUrl ?? "");
      await sql`UPDATE community_posts SET "status" = 'rejected', "imageUrl" = '' WHERE id = ${id}::uuid`;
    }
  } catch {
    ok = false;
  }
  if (ok && imageUrl.startsWith("http")) await del(imageUrl).catch(() => {});
  finish(tab, ok ? "rejected" : "failed");
}

export async function deletePost(id: string, tab?: string) {
  await guard(id);
  let ok = true;
  let imageUrl = "";
  try {
    await ensureCommunityTable();
    const sql = getSql();
    const rows = await sql`DELETE FROM community_posts WHERE id = ${id}::uuid RETURNING "imageUrl"`;
    if (rows.length === 0) ok = false;
    else imageUrl = String(rows[0]?.imageUrl ?? "");
  } catch {
    ok = false;
  }
  if (ok && imageUrl.startsWith("http")) await del(imageUrl).catch(() => {});
  finish(tab, ok ? "deleted" : "failed");
}