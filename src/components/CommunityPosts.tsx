"use client";
import { useState } from "react";
import Link from "./LocLink";
import CultureImage from "./CultureImage";
import RegionFilter from "./RegionFilter";
import { useLocale } from "./LocaleProvider";
import { regionLabel, t } from "@/lib/utils";

export type PublicPost = {
  id: string;
  name: string;
  title: string;
  story: string;
  imageUrl: string;
  region: string;
};

const TXT = {
  ar: { empty: "لا توجد مشاركات بعد. كن أول من يشارك.", share: "شارك مشاركتك", reset: "إعادة تعيين الفلتر" },
  fr: { empty: "Aucune contribution pour l'instant. Soyez le premier à partager.", share: "Partager", reset: "Réinitialiser le filtre" },
  en: { empty: "No contributions yet. Be the first to share.", share: "Share yours", reset: "Reset filter" },
} as const;

const secondary =
  "inline-flex items-center justify-center rounded-xl border-2 border-[#D9951F] bg-transparent px-6 py-3 text-base font-semibold transition-colors duration-200 hover:bg-[#D9951F]/15";

export default function CommunityPosts({ posts }: { posts: PublicPost[] }) {
  const l = useLocale();
  const tx = TXT[l];
  const [region, setRegion] = useState("");
  const list = posts.filter((p) => !region || p.region === region);

  return (
    <div>
      {posts.length > 0 && <RegionFilter value={region} onChange={setRegion} />}

      {list.length === 0 ? (
        <div role="status" className="rounded-xl border border-line bg-surface p-8 text-center">
          <p className="mb-6 text-xl">{tx.empty}</p>
          <div className="flex flex-wrap justify-center gap-4">
            {region && (
              <button type="button" onClick={() => setRegion("")} className={secondary}>{tx.reset}</button>
            )}
            <Link href="/share" className="btn-gold">{tx.share}</Link>
          </div>
        </div>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <li key={p.id} className="card flex flex-col overflow-hidden">
              {p.imageUrl && <CultureImage src={p.imageUrl} alt={p.title} />}
              <div className="flex flex-1 flex-col p-6">
                <p className="mb-2 text-base text-clay">{regionLabel(p.region, l)}</p>
                <h3 dir="auto" className="mb-2 text-xl">{p.title}</h3>
                <p dir="auto" className="mb-4 flex-1 whitespace-pre-line text-base">{p.story}</p>
                <p dir="auto" className="text-base text-muted">{t("by", l)} {p.name}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}