import type { Metadata } from "next";
import ShareForm from "./ShareForm";
import { PLACE_REGIONS } from "@/lib/place-regions";
import { getLocale } from "@/lib/locale";
import { t } from "@/lib/utils";

export const metadata: Metadata = {
  title: "شارك صورتك | تامزغا",
  description: "شارك قصة أو صورة عن الثقافة الأمازيغية أو عن مكان زرته، وستتم مراجعتها قبل النشر.",
};

export default async function Share() {
  const l = await getLocale();
  return (
    <div className="mx-auto max-w-[600px] px-4 py-16">
      <h1 className="mb-4 text-[40px]">{t("share_title", l)}</h1>
      <p className="mb-16 text-lg text-muted">{t("share_intro", l)}</p>
      <ShareForm regions={PLACE_REGIONS} />
    </div>
  );
}