"use client";
import { useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { useLocale } from "./LocaleProvider";
import { u } from "@/i18n/ui";
import { FAVORITES_EVENT } from "@/lib/favorites";
import { RECENTLY_VIEWED_EVENT } from "@/lib/recently-viewed";

// مفتاح المفضلة غير مصدَّر من favorites.ts، ومفتاح السجل مصدَّر داخليا فقط، فنكتبهما هنا حرفيا
const KEYS = ["tamazgha-favorites", "tamazgha-recently-viewed"];

export default function ClearLocalData() {
  const l = useLocale();
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  function clearAll() {
    if (typeof window === "undefined") return;
    try {
      // نمسح المفتاحين فقط، لا localStorage كاملا ولا الكوكيز
      for (const key of KEYS) window.localStorage.removeItem(key);
      // نطلق الحدثين لتتحدث الأزرار وقسم «آخر ما زرته» وصفحة المفضلة فورا
      window.dispatchEvent(new Event(FAVORITES_EVENT));
      window.dispatchEvent(new Event(RECENTLY_VIEWED_EVENT));
      setDone(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setDone(false), 2500);
    } catch {
      // التخزين غير متاح (تصفح خاص): لا شيء نفعله
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" onClick={clearAll} aria-label={u("privacy_clear_all", l)} className="btn-outline min-h-11">
        <Trash2 size={20} aria-hidden /> {u("privacy_clear_all", l)}
      </button>
      <span role="status" aria-live="polite" className="text-base text-primary">
        {done ? u("privacy_clear_done", l) : ""}
      </span>
    </div>
  );
}