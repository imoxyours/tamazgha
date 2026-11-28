import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import AdminPostImage from "@/components/AdminPostImage";
import { isAdmin } from "@/lib/auth";
import { dbConfigured, ensureCommunityTable, getSql } from "@/lib/db";
import { PLACE_REGIONS } from "@/lib/place-regions";
import { approvePost, deletePost, rejectPost } from "./actions";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

type AdminPost = {
  id: string; name: string; title: string; story: string; imageUrl: string;
  region: string; status: string; createdAt: string;
};

const TBD = "سيتم تحديثه قريبا";
const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "ماي", "يونيو", "يوليوز", "غشت", "شتنبر", "أكتوبر", "نونبر", "دجنبر"];
const TABS = [
  { key: "all", label: "الكل" },
  { key: "pending", label: "المعلقة" },
  { key: "approved", label: "المقبولة" },
  { key: "rejected", label: "المرفوضة" },
] as const;
const STATUS: Record<string, { label: string; cls: string }> = {
  pending: { label: "معلقة", cls: "bg-[#D9951F] text-[#2E2418]" },
  approved: { label: "مقبولة", cls: "bg-[#566032] text-[#FAF5EA]" },
  rejected: { label: "مرفوضة", cls: "bg-[#9B2C1F] text-[#FAF5EA]" },
};
const EMPTY: Record<string, string> = {
  all: "لا توجد مشاركات بعد.",
  pending: "لا توجد مشاركات معلقة.",
  approved: "لا توجد مشاركات مقبولة بعد.",
  rejected: "لا توجد مشاركات مرفوضة.",
};
const MESSAGES: Record<string, { text: string; ok: boolean }> = {
  approved: { text: "تم قبول المشاركة بنجاح", ok: true },
  rejected: { text: "تم رفض المشاركة", ok: true },
  deleted: { text: "تم حذف المشاركة", ok: true },
  failed: { text: "تعذر تنفيذ العملية، أعد المحاولة.", ok: false },
};
const ERRORS: Record<string, string> = {
  db: "قاعدة البيانات غير مربوطة (DATABASE_URL). المراجعة متوقفة.",
  id: "معرّف المشاركة غير صالح.",
};

const wrap = "mx-auto max-w-[1200px] px-4 py-16";
const outline = "inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-[#D9951F] bg-transparent px-5 py-2 text-base font-semibold transition-colors duration-200 hover:bg-[#D9951F]/15";
const danger = "inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-[#9B2C1F] bg-[#9B2C1F] px-5 py-2 text-base font-semibold text-[#FAF5EA] transition-colors duration-200 hover:bg-[#7F2318]";

function formatDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return TBD;
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function excerpt(story: string): string {
  const s = story.trim();
  return s.length > 180 ? `${s.slice(0, 180).trimEnd()}…` : s;
}

async function loadPosts(): Promise<AdminPost[]> {
  await ensureCommunityTable();
  const sql = getSql();
  const rows = await sql`SELECT id, "name", "title", "story", "imageUrl", "region", "status", "createdAt"
    FROM community_posts
    ORDER BY "createdAt" DESC`;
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

function PostCard({ p, tab }: { p: AdminPost; tab: string }) {
  const status = STATUS[p.status] ?? { label: p.status, cls: "bg-line text-ink" };
  const region = PLACE_REGIONS.includes(p.region) ? p.region : TBD;
  return (
    <li className="card flex flex-col overflow-hidden">
      <AdminPostImage src={p.imageUrl} alt={p.title} caption={`${p.title} — ${p.name || "—"}`} />
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <span className={`rounded-full px-3 py-1 text-base font-semibold ${status.cls}`}>{status.label}</span>
          <span className="text-base text-clay">{region}</span>
          <span className="text-base text-muted">{formatDate(p.createdAt)}</span>
        </div>
        <h3 dir="auto" className="mb-1 text-xl">{p.title}</h3>
        <p className="mb-3 text-base text-muted">الاسم: <span dir="auto">{p.name || "—"}</span></p>
        <p dir="auto" className="mb-6 flex-1 whitespace-pre-line text-base">{excerpt(p.story)}</p>
        <div className="flex flex-wrap items-start gap-3">
          {p.status !== "approved" && (
            <form action={approvePost.bind(null, p.id, tab)}>
              <button type="submit" className="btn-gold">قبول</button>
            </form>
          )}
          {p.status !== "rejected" && (
            <form action={rejectPost.bind(null, p.id, tab)}>
              <button type="submit" className={outline}>رفض</button>
            </form>
          )}
          <details className="w-full">
            <summary className={`${danger} cursor-pointer list-none`}>حذف</summary>
            <div className="mt-3 rounded-xl border border-line p-4">
              <p className="mb-3 text-base">هل أنت متأكد من حذف هذه المشاركة؟</p>
              <form action={deletePost.bind(null, p.id, tab)}>
                <button type="submit" className={danger}>نعم، احذف نهائيا</button>
              </form>
            </div>
          </details>
        </div>
      </div>
    </li>
  );
}

export default async function AdminCommunity({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; q?: string; msg?: string; err?: string }>;
}) {
  if (!isAdmin((await cookies()).get("admin")?.value)) redirect("/admin");
  const sp = await searchParams;
  const tab = TABS.some((t) => t.key === sp.tab) ? (sp.tab as string) : "all";
  const q = (sp.q ?? "").trim().slice(0, 80);
  const message = sp.msg ? MESSAGES[sp.msg] : undefined;
  const error = sp.err ? ERRORS[sp.err] : undefined;

  let posts: AdminPost[] = [];
  let loadFailed = false;
  if (dbConfigured) {
    try {
      posts = await loadPosts();
    } catch {
      loadFailed = true;
    }
  }

  const counts: Record<string, number> = {
    all: posts.length,
    pending: posts.filter((p) => p.status === "pending").length,
    approved: posts.filter((p) => p.status === "approved").length,
    rejected: posts.filter((p) => p.status === "rejected").length,
  };
  const needle = q.toLowerCase();
  const shown = posts
    .filter((p) => tab === "all" || p.status === tab)
    .filter((p) => !needle || `${p.name} ${p.title}`.toLowerCase().includes(needle));
  const tabHref = (key: string) => `/admin/community?tab=${key}${q ? `&q=${encodeURIComponent(q)}` : ""}`;

  return (
    <div className={wrap}>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[40px]">مشاركات الجمهور</h1>
        <Link href="/admin" className="text-primary underline">العودة إلى لوحة الإدارة</Link>
      </div>

      {message && (
        <p
          role="status"
          className="card mb-8 p-4 text-base"
          style={{ borderInlineStart: `4px solid ${message.ok ? "#566032" : "#9B2C1F"}` }}
        >
          {message.text}
        </p>
      )}
      {error && <p role="alert" className="card mb-8 p-4 text-base">{error}</p>}
      {!dbConfigured && <p role="alert" className="card mb-8 p-4 text-base">{ERRORS.db}</p>}
      {loadFailed && <p role="alert" className="card mb-8 p-4 text-base">تعذر تحميل المشاركات، أعد المحاولة لاحقا.</p>}

      <nav aria-label="تصنيف المشاركات" className="mb-6 flex flex-wrap gap-3">
        {TABS.map((t) => {
          const active = t.key === tab;
          return (
            <Link
              key={t.key}
              href={tabHref(t.key)}
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-xl border-2 border-[#D9951F] px-4 py-2 text-base font-semibold transition-colors duration-200 ${
                active ? "bg-[#D9951F] text-[#2E2418]" : "hover:bg-[#D9951F]/15"
              }`}
            >
              {t.label} ({counts[t.key]})
            </Link>
          );
        })}
      </nav>

      <form method="get" action="/admin/community" role="search" className="mb-8 flex flex-wrap items-center gap-3">
        <input type="hidden" name="tab" value={tab} />
        <label htmlFor="q" className="sr-only">بحث بالاسم أو العنوان</label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          maxLength={80}
          placeholder="بحث بالاسم أو العنوان"
          className="min-h-11 w-full max-w-[400px] rounded-xl border border-line bg-surface px-4 py-2 text-base"
        />
        <button type="submit" className="btn-gold">بحث</button>
        {q && <Link href={`/admin/community?tab=${tab}`} className={outline}>إعادة تعيين البحث</Link>}
      </form>

      {shown.length === 0 ? (
        <div role="status" className="rounded-xl border border-line bg-surface p-8 text-center">
          <p className="text-xl">{q ? "لا توجد نتائج مطابقة للبحث." : EMPTY[tab]}</p>
        </div>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2">
          {shown.map((p) => <PostCard key={p.id} p={p} tab={tab} />)}
        </ul>
      )}
    </div>
  );
}