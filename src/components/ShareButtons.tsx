"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Link as LinkIcon, MessageCircle, Share2 } from "lucide-react";

// url اختياري: بدونه يظهر فقط زر «شارك» الأصلي (إن كان متوفرا)، ويختفي واتساب ونسخ الرابط
type Props = { title: string; url?: string };

// احتياط للمتصفحات التي لا تدعم navigator.clipboard
function legacyCopy(text: string): boolean {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch { ok = false; }
  document.body.removeChild(ta);
  return ok;
}

export default function ShareButtons({ title, url }: Props) {
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const link = url?.trim() ?? "";

  // navigator غير موجود في السيرفر: نفحصه بعد التحميل فقط، فلا يظهر زر معطل
  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, []);

  async function nativeShare() {
    try {
      await navigator.share(link ? { title, url: link } : { title });
    } catch {
      // ألغى المستخدم المشاركة، لا شيء نفعله
    }
  }

  async function copy() {
    if (!link) return;
    let ok = false;
    try {
      await navigator.clipboard.writeText(link);
      ok = true;
    } catch {
      ok = legacyCopy(link);
    }
    if (!ok) return;
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }

  // حد طول رابط واتساب: نقتطع العنوان إلى 100 حرف قبل الترميز
  const short = Array.from(title).slice(0, 100).join("");
  const whatsapp = link ? `https://wa.me/?text=${encodeURIComponent(`${short} — ${link}`)}` : "";

  // نستعمل btn-gold و btn-outline الموجودين في globals.css (الانتقال 200ms). غير متأكد من تغييره إلى 300ms بدون لمس globals.css
  return (
    <div className="flex flex-wrap gap-3">
      {canShare && (
        <button type="button" onClick={nativeShare} aria-label="شارك الصفحة" className="btn-outline">
          <Share2 size={20} aria-hidden /> شارك
        </button>
      )}

      {link && (
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="واتساب: مشاركة الرابط (يفتح في تبويب جديد)"
          className="btn-gold"
        >
          <MessageCircle size={20} aria-hidden /> واتساب
        </a>
      )}

      {link && (
        <button type="button" onClick={copy} aria-label={copied ? "تم النسخ" : "نسخ الرابط"} className="btn-outline">
          {copied ? <Check size={20} aria-hidden /> : <LinkIcon size={20} aria-hidden />}
          {copied ? "تم النسخ" : "نسخ الرابط"}
        </button>
      )}

      <span role="status" aria-live="polite" className="sr-only">{copied ? "تم نسخ الرابط بنجاح" : ""}</span>
    </div>
  );
}