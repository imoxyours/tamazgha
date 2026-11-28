"use server";
import { Resend } from "resend";
import { clientIp, rateLimit } from "@/lib/ratelimit";

export type ContactField = "name" | "email" | "subject" | "message";
export type ContactState = {
  ok: boolean;
  error?: "invalid" | "limit" | "send";
  fieldErrors?: Partial<Record<ContactField, string>>;
  v?: Record<ContactField, string>;
} | null;

const MAIL_SUBJECT = "رسالة جديدة من موقع Tamazgha";
const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "ماي", "يونيو", "يوليوز", "غشت", "شتنبر", "أكتوبر", "نونبر", "دجنبر"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function stamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()} - ${p(d.getUTCHours())}:${p(d.getUTCMinutes())} (توقيت UTC)`;
}

export async function send(_: ContactState, f: FormData): Promise<ContactState> {
  const g = (k: string) => String(f.get(k) ?? "").trim();
  const v = { name: g("name"), email: g("email"), subject: g("subject"), message: g("message") };

  // honeypot: حقل مخفي، إن كان مملوءا فهو روبوت. نرفض بهدوء دون إرسال أي بريد
  if (g("website")) return { ok: true };

  // 5 محاولات كحد أقصى في 10 دقائق لكل عنوان IP
  if (rateLimit("contact:" + (await clientIp()), 5, 10 * 60 * 1000)) {
    return { ok: false, error: "limit", v };
  }

  const fieldErrors: Partial<Record<ContactField, string>> = {};
  if (v.name.length < 2 || v.name.length > 80) fieldErrors.name = "الاسم مطلوب، من حرفين إلى 80 حرفا.";
  if (!EMAIL.test(v.email) || v.email.length > 254) fieldErrors.email = "أدخل بريدا إلكترونيا صحيحا.";
  if (v.subject.length < 2 || v.subject.length > 120) fieldErrors.subject = "الموضوع مطلوب، من حرفين إلى 120 حرفا.";
  if (v.message.length < 10 || v.message.length > 2000) fieldErrors.message = "الرسالة مطلوبة، من 10 إلى 2000 حرف.";
  if (Object.keys(fieldErrors).length > 0) return { ok: false, error: "invalid", fieldErrors, v };

  const key = process.env.RESEND_API_KEY;
  const to = (process.env.CONTACT_TO_EMAIL ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!key || to.length === 0 || !from) {
    console.error("contact email: missing environment variables");
    return { ok: false, error: "send", v };
  }

  const text = [
    "رسالة جديدة من نموذج التواصل في موقع Tamazgha",
    "",
    `الاسم: ${v.name}`,
    `البريد الإلكتروني: ${v.email}`,
    `الموضوع: ${v.subject}`,
    `التاريخ: ${stamp()}`,
    "",
    "الرسالة:",
    v.message,
  ].join("\n");

  try {
    const resend = new Resend(key);
    const { error } = await resend.emails.send({ from, to, subject: MAIL_SUBJECT, replyTo: v.email, text });
    if (error) throw new Error(error.name);
  } catch (e) {
    // نسجل نوع الخطأ فقط في سجلات الخادم، دون المفتاح ودون محتوى الرسالة
    console.error("contact email failed", e instanceof Error ? e.message : "unknown");
    return { ok: false, error: "send", v };
  }

  return { ok: true };
}