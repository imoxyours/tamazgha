import { cookies } from "next/headers";
import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { dbConfigured, ensureCommunityTable, getSql } from "@/lib/db";
import { logout } from "./actions";
import LoginForm from "./LoginForm";
import { t } from "@/lib/utils";
import places from "@/data/places.json";
import articles from "@/data/articles.json";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };
const wrap = "mx-auto max-w-[1200px] px-4 py-16";

type Stats = { total: number; pending: number; approved: number; rejected: number };

async function loadStats(): Promise<Stats | null> {
  if (!dbConfigured) return null;
  try {
    await ensureCommunityTable();
    const sql = getSql();
    const rows = await sql`SELECT "status", count(*)::int AS n FROM community_posts GROUP BY "status"`;
    const s: Stats = { total: 0, pending: 0, approved: 0, rejected: 0 };
    for (const r of rows) {
      const n = Number(r.n ?? 0);
      s.total += n;
      if (r.status === "pending") s.pending = n;
      if (r.status === "approved") s.approved = n;
      if (r.status === "rejected") s.rejected = n;
    }
    return s;
  } catch {
    return null;
  }
}

function StatCard({ label, value, href }: { label: string; value: number | null; href?: string }) {
  const body = (
    <>
      <p className="mb-1 text-base text-muted">{label}</p>
      <p className="text-[40px] leading-tight">{value === null ? "—" : value}</p>
    </>
  );
  return href ? (
    <Link href={href} className="card block p-6 transition-transform duration-300 ease-out hover:-translate-y-1">{body}</Link>
  ) : (
    <div className="card p-6">{body}</div>
  );
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const ok = isAdmin((await cookies()).get("admin")?.value);
  const { err } = await searchParams;
  if (!ok) {
    return (
      <div className={wrap}>
        <h1 className="mb-8 text-[40px]">{t("admin_title")}</h1>
        <LoginForm />
      </div>
    );
  }
  const stats = await loadStats();
  return (
    <div className={wrap}>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[40px]">{t("admin_title")}</h1>
        <form action={logout}><button type="submit" className="btn">{t("logout")}</button></form>
      </div>

      {(err === "db" || !dbConfigured) && (
        <p role="alert" className="card mb-8 p-4 text-base">قاعدة البيانات غير مربوطة (DATABASE_URL). الأرقام المأخوذة منها غير متاحة.</p>
      )}
      {dbConfigured && stats === null && (
        <p role="alert" className="card mb-8 p-4 text-base">تعذر تحميل إحصائيات المشاركات، أعد المحاولة لاحقا.</p>
      )}

      <section aria-labelledby="stats" className="mb-16">
        <h2 id="stats" className="sr-only">الإحصائيات</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard label="إجمالي مشاركات الجمهور" value={stats?.total ?? null} href="/admin/community?tab=all" />
          <StatCard label="المعلقة" value={stats?.pending ?? null} href="/admin/community?tab=pending" />
          <StatCard label="المقبولة" value={stats?.approved ?? null} href="/admin/community?tab=approved" />
          <StatCard label="المرفوضة" value={stats?.rejected ?? null} href="/admin/community?tab=rejected" />
          <StatCard label="عدد الأماكن" value={places.length} />
          <StatCard label="عدد المقالات" value={articles.length} />
        </div>
      </section>

      <section aria-labelledby="community" className="card mb-12 flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <h2 id="community" className="mb-1 text-2xl">مشاركات الجمهور</h2>
          <p className="text-base text-muted">
            {stats ? `${stats.pending} قيد المراجعة من أصل ${stats.total}` : "سيتم تحديثه قريبا"}
          </p>
        </div>
        <Link href="/admin/community" className="btn-gold">إدارة المشاركات</Link>
      </section>

      <section aria-labelledby="articles" className="card mb-12 p-6">
        <h2 id="articles" className="mb-1 text-2xl">المقالات ({articles.length})</h2>
        <p className="mb-4 text-base text-muted">عرض فقط.</p>
        <ul className="flex flex-col gap-2 text-base">
          {articles.map((a) => <li key={a.slug} dir="auto" className="list-inside list-disc">{a.title}</li>)}
        </ul>
      </section>

      <section aria-labelledby="places" className="card p-6">
        <h2 id="places" className="mb-1 text-2xl">الأماكن ({places.length})</h2>
        <p className="mb-4 text-base text-muted">عرض فقط.</p>
        <ul className="flex flex-col gap-2 text-base">
          {places.map((p) => <li key={p.slug} dir="auto" className="list-inside list-disc">{p.nameAr}</li>)}
        </ul>
      </section>
    </div>
  );
}