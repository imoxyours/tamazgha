export type Item = { kind: "place" | "article"; slug: string; title: string; image: string; href: string };

const KEY = "tamazgha-recently-viewed";
export const RECENTLY_VIEWED_EVENT = "tamazgha-recently-viewed-change";
const MAX_ITEMS = 10;

function valid(x: unknown): x is Item {
  if (typeof x !== "object" || x === null) return false;
  const f = x as Record<string, unknown>;
  return (
    (f.kind === "place" || f.kind === "article") &&
    typeof f.slug === "string" && f.slug.length > 0 &&
    typeof f.title === "string" &&
    typeof f.image === "string" &&
    typeof f.href === "string"
  );
}

// آمنة على السيرفر: بدون window نُرجع قائمة فارغة، وأي خطأ في القراءة أو التحليل يُرجع قائمة فارغة
export function getRecentlyViewed(): Item[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(valid) : [];
  } catch {
    return [];
  }
}

export function addRecentlyViewed(item: Item): void {
  if (typeof window === "undefined") return;
  try {
    const rest = getRecentlyViewed().filter((x) => !(x.kind === item.kind && x.slug === item.slug));
    const next = [item, ...rest].slice(0, MAX_ITEMS);
    window.localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(RECENTLY_VIEWED_EVENT));
  } catch {
    // التخزين غير متاح (تصفح خاص أو امتلاء): نتجاهل بهدوء
  }
}

export function clearRecentlyViewed(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(KEY);
    window.dispatchEvent(new Event(RECENTLY_VIEWED_EVENT));
  } catch {
    // لا شيء نفعله
  }
}