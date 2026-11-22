import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { dbConfigured, ensureCommunityTable, getSql } from "@/lib/db";
import { approvePost, rejectPost } from "./actions";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

type AdminPost = {
  id: string; name: string; title: string; story: string; imageUrl: string;
  region: string; status: string; createdAt: string;
};

const wrap = "mx-auto max-w-[1200px] px-4 py-16";
const ERRORS: Record<string, string> = {
  db: "قاعدة البيانات غير مربوطة (DATABASE_URL). المراجعة متوقفة.",
  id: "معرّف المشاركة غير صالح.",
};

function formatDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

async function loadPosts(): Promise<AdminPost[]> {
  if (!dbConfigured) return [];
  await ensureCommunityTable();
  const sql = getSql();
  const rows = await sql`SELECT id, "name", "title", "story", "imageUrl", "region", "status", "createdAt"
    FROM community_posts
    ORDER BY CASE "status" WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, "createdAt" DESC`;
  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name ?? ""),
    title: String(r.title ?? ""),
    story: String(r.story ?? ""),
    imageUrl: String(r.imageUrl ?? ""),
    region: String(r.region ?? ""),
    status: String(r.status ?? ""),
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt ?? ""),
  }));
}

function PostCard({ p }: { p: AdminPost }) {
  return (
    <li className="card flex flex-wrap gap-6 p-4">
      {p.imageUrl ? (
        <img src={p.imageUrl} alt={p.title} width={160} height={120} loading="lazy" className="h-[120px] w-[160px] shrink-0 rounded-xl object-cover" />
      ) : (
        <div className="flex h-[120px] w-[160px] shrink-0 items-center justify-center rounded-xl bg-line text-base text-muted">بلا صورة</div>
      )}
      <div className="min-w-[240px] flex-1">
        <p className="text-base text-clay">{p.region}{formatDate(p.createdAt) ? ` · ${formatDate(p.createdAt)}` : ""}</p>
        <h3 dir="auto" className="mb-1 text-xl">{p.title}</h3>
        <p dir="auto" className="mb-2 text-base text-muted">{p.name || "—"}</p>
        <p dir="auto" className="whitespace-pre-line text-base">{p.story}</p>
      </div>
      <div className="flex items-start gap-3">
        {p.status !== "approved" && (
          <form action={approvePost.bind(null, p.id)}><button type="submit" className="btn-gold">قبول</button></form>
        )}
        {p.status !== "rejected" && (
          <form action={rejectPost.bind(null, p.id)}>
            <button type="submit" className="btn" style={{ background: "#9B2C1F", color: "#FAF5EA", borderColor: "#9B2C1F" }}>رفض</button>
          </form>
        )}
      </div>
    </li>
  );
}

function Group({ title, posts }: { title: string; posts: AdminPost[] }) {
  return (
    <section className="mb-12">
      <h2 className="mb-4 text-2xl">{title} ({posts.length})</h2>
      {posts.length === 0 ? (
        <p className="text-base text-muted">لا توجد مشاركات.</p>
      ) : (
        <ul className="flex flex-col gap-4">{posts.map((p) => <PostCard key={p.id} p={p} />)}</ul>
      )}
    </section>
  );
}

export default async function AdminCommunity({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  if (!isAdmin((await cookies()).get("admin")?.value)) redirect("/admin");
  const { err } = await searchParams;
  let posts: AdminPost[] = [];
  let loadFailed = false;
  try {
    posts = await loadPosts();
  } catch {
    loadFailed = true;
  }
  return (
    <div className={wrap}>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[40px]">مشاركات الجمهور</h1>
        <Link href="/admin" className="text-primary underline">العودة إلى لوحة الإدارة</Link>
      </div>
      {(err && ERRORS[err]) && <p role="alert" className="card mb-8 p-4">{ERRORS[err]}</p>}
      {!dbConfigured && <p role="alert" className="card mb-8 p-4">{ERRORS.db}</p>}
      {loadFailed && <p role="alert" className="card mb-8 p-4">تعذر تحميل المشاركات، أعد المحاولة لاحقا.</p>}
      <Group title="قيد المراجعة" posts={posts.filter((p) => p.status === "pending")} />
      <Group title="مقبولة" posts={posts.filter((p) => p.status === "approved")} />
      <Group title="مرفوضة" posts={posts.filter((p) => p.status === "rejected")} />
    </div>
  );
}