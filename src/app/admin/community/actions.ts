"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { del } from "@vercel/blob";
import { isAdmin } from "@/lib/auth";
import { dbConfigured, ensureCommunityTable, getSql } from "@/lib/db";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function guard(id: string) {
  if (!isAdmin((await cookies()).get("admin")?.value)) redirect("/admin");
  if (!dbConfigured) redirect("/admin/community?err=db");
  if (!UUID.test(id)) redirect("/admin/community?err=id");
}

function done(): never {
  revalidatePath("/", "layout");
  redirect("/admin/community");
}

export async function approvePost(id: string) {
  await guard(id);
  await ensureCommunityTable();
  const sql = getSql();
  await sql`UPDATE community_posts SET "status" = 'approved' WHERE id = ${id}::uuid`;
  done();
}

export async function rejectPost(id: string) {
  await guard(id);
  await ensureCommunityTable();
  const sql = getSql();
  const rows = await sql`SELECT "imageUrl" FROM community_posts WHERE id = ${id}::uuid`;
  const imageUrl = String(rows[0]?.imageUrl ?? "");
  await sql`UPDATE community_posts SET "status" = 'rejected', "imageUrl" = '' WHERE id = ${id}::uuid`;
  if (imageUrl.startsWith("http")) await del(imageUrl).catch(() => {});
  done();
}