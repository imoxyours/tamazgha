"use client";
import { useEffect } from "react";
import { addRecentlyViewed } from "@/lib/recently-viewed";
import type { Item } from "@/lib/recently-viewed";

export default function TrackView({ item }: { item: Item }) {
  // الاعتماد على الحقول النصية لا على الكائن نفسه، حتى لا يتكرر التسجيل عند كل تصيير
  useEffect(() => {
    addRecentlyViewed({ kind: item.kind, slug: item.slug, title: item.title, image: item.image, href: item.href });
  }, [item.kind, item.slug, item.title, item.image, item.href]);
  return null;
}