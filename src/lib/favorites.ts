export type Fav = { kind: "place" | "article"; slug: string };

const KEY = "tamazgha-favorites";
export const MAX_FAVORITES = 100;
// حدث داخلي لمزامنة الأزرار والقائمة في نفس التبويب
export const FAVORITES_EVENT = "tamazgha-favorites-change";

function valid(x: unknown): x is Fav {
  if (typeof x !== "object" || x === null) return false;
  const f = x as Record<string, unknown>;
  return (f.kind === "place" || f.kind === "article") && typeof f.slug === "string" && f.slug.length > 0;
}

export function getFavorites(): Fav[] {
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

export function isFavorite(kind: Fav["kind"], slug: string): boolean {
  return getFavorites().some((f) => f.kind === kind && f.slug === slug);
}

// يُرجع القائمة الجديدة. عند بلوغ 100 لا تُضاف عناصر جديدة (القائمة تبقى كما هي)
export function toggleFavorite(kind: Fav["kind"], slug: string): Fav[] {
  const list = getFavorites();
  const exists = list.some((f) => f.kind === kind && f.slug === slug);
  let next: Fav[];
  if (exists) next = list.filter((f) => !(f.kind === kind && f.slug === slug));
  else if (list.length >= MAX_FAVORITES) return list;
  else next = [...list, { kind, slug }];
  if (typeof window === "undefined") return list;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(FAVORITES_EVENT));
    return next;
  } catch {
    // التخزين غير متاح (تصفح خاص أو امتلاء): نُبقي القائمة كما هي
    return list;
  }
}