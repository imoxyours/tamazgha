"use client";
import { useActionState, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { submitPost, type ShareState } from "./actions";
import { useLocale } from "@/components/LocaleProvider";
import { regionLabel } from "@/lib/utils";
import { u } from "@/i18n/ui";

// يجب أن يطابق MAX_IMAGE_BYTES في src/lib/blob.ts
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

const TXT = {
  ar: {
    name: "الاسم", title: "العنوان", story: "القصة", region: "المنطقة", chooseRegion: "اختر المنطقة",
    image: "الصورة (اختيارية)", imageHint: "JPG أو PNG أو WebP، حتى 4MB",
    send: "إرسال", sending: "جارٍ الإرسال...",
    success: "شكرا لك. تم استلام مشاركتك، وستتم مراجعتها قبل النشر.",
    invalid: "املأ الحقول المطلوبة بشكل صحيح.",
    limit: "محاولات كثيرة، أعد المحاولة بعد قليل.",
    unavail: "الخدمة غير متاحة حاليا، أعد المحاولة لاحقا.",
    image_type: "الصيغ المقبولة للصورة: JPG أو PNG أو WebP.",
    image_size: "حجم الصورة يجب ألا يتجاوز 4MB.",
    image_failed: "تعذر رفع الصورة، أعد المحاولة لاحقا.",
  },
  fr: {
    name: "Nom", title: "Titre", story: "Votre histoire", region: "Région", chooseRegion: "Choisissez la région",
    image: "Photo (facultative)", imageHint: "JPG, PNG ou WebP, jusqu'à 4 Mo",
    send: "Envoyer", sending: "Envoi en cours...",
    success: "Merci. Votre contribution a bien été reçue et sera vérifiée avant publication.",
    invalid: "Remplissez correctement les champs requis.",
    limit: "Trop d'essais, réessayez dans quelques minutes.",
    unavail: "Service indisponible pour le moment, réessayez plus tard.",
    image_type: "Formats acceptés : JPG, PNG ou WebP.",
    image_size: "La photo ne doit pas dépasser 4 Mo.",
    image_failed: "Échec de l'envoi de la photo, réessayez plus tard.",
  },
  en: {
    name: "Name", title: "Title", story: "Your story", region: "Region", chooseRegion: "Choose a region",
    image: "Photo (optional)", imageHint: "JPG, PNG or WebP, up to 4MB",
    send: "Send", sending: "Sending...",
    success: "Thank you. Your contribution was received and will be reviewed before publishing.",
    invalid: "Please fill in the required fields correctly.",
    limit: "Too many attempts, please try again in a few minutes.",
    unavail: "Service unavailable right now, please try again later.",
    image_type: "Accepted formats: JPG, PNG or WebP.",
    image_size: "The photo must not exceed 4MB.",
    image_failed: "Photo upload failed, please try again later.",
  },
} as const;

const field = "w-full rounded-xl border border-line bg-surface px-4 py-3 text-base";

export default function ShareForm({ regions }: { regions: string[] }) {
  const l = useLocale();
  const tx = TXT[l];
  const [s, action, pending] = useActionState(submitPost, null as ShareState);
  const inputRef = useRef<HTMLInputElement>(null);
  const [clientError, setClientError] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const serverError = s && !s.ok && s.error ? tx[s.error] : null;
  const errorText = clientError ?? serverError;

  // فحص الحجم في المتصفح قبل الإرسال
  function onFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file && file.size > MAX_IMAGE_BYTES) {
      e.target.value = "";
      setFileName("");
      setClientError(tx.image_size);
    } else {
      setFileName(file ? file.name : "");
      setClientError(null);
    }
  }
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    const file = inputRef.current?.files?.[0];
    if (file && file.size > MAX_IMAGE_BYTES) {
      e.preventDefault();
      setClientError(tx.image_size);
    }
  }

  return (
    <form action={action} onSubmit={onSubmit} onReset={() => setFileName("")} className="flex flex-col gap-4">
      <label htmlFor="name">{tx.name}</label>
      <input id="name" name="name" maxLength={60} defaultValue={s?.v?.name} className={field} required autoComplete="name" />

      <label htmlFor="title">{tx.title}</label>
      <input id="title" name="title" minLength={3} maxLength={100} defaultValue={s?.v?.title} className={field} required />

      <label htmlFor="story">{tx.story}</label>
      <textarea id="story" name="story" rows={6} minLength={10} maxLength={2000} defaultValue={s?.v?.story} className={field} required />

      <label htmlFor="region">{tx.region}</label>
      <select id="region" name="region" defaultValue={s?.v?.region ?? ""} className={field} required>
        <option value="" disabled>{tx.chooseRegion}</option>
        {regions.map((r) => (
          <option key={r} value={r}>{regionLabel(r, l)}</option>
        ))}
      </select>

      <label htmlFor="image">{tx.image}</label>
      {/* حقل الملف الأصلي مخفي بصريا (يبقى قابلا للتركيز بالكيبورد)، وزر اللغة الحالية يفتحه عبر label. نصا «Choose File» و«No file chosen» من المتصفح لا يظهران */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          id="image"
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={onFileChange}
          className="peer sr-only"
          aria-describedby="image-hint"
        />
        <label htmlFor="image" className="btn-outline cursor-pointer peer-focus-visible:ring-4 peer-focus-visible:ring-[#D9951F]/70">
          {u("share_choose_image", l)}
        </label>
        <span aria-live="polite" className="break-all text-base text-muted">{fileName || u("share_no_file", l)}</span>
      </div>
      <p id="image-hint" className="text-base text-muted">{tx.imageHint}</p>

      {/* honeypot: يجب أن يبقى فارغا */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -start-[9999px]" />

      {errorText && <p role="alert" className="text-base" style={{ color: "#9B2C1F" }}>{errorText}</p>}
      {s?.ok && !clientError && <p role="status" className="text-base text-primary">{tx.success}</p>}

      <button type="submit" className="btn-gold self-start disabled:cursor-not-allowed disabled:opacity-50" disabled={pending} aria-busy={pending}>
        {pending ? tx.sending : tx.send}
      </button>
    </form>
  );
}