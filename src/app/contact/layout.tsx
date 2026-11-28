import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "تواصل معنا | تامزغا",
  description: "اكتب لنا رسالتك وسنرد عليك عبر البريد الإلكتروني.",
};

export default function ContactLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}