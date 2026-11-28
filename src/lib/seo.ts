export const FALLBACK_SITE_URL = "https://tamazgha-omega.vercel.app";

export function siteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim();
  const valid = /^https?:\/\//i.test(raw) ? raw : FALLBACK_SITE_URL;
  return valid.replace(/\/+$/, "");
}