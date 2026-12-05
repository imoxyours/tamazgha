"use client";
import { useRef } from "react";
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { useLocale } from "./LocaleProvider";
import { u } from "@/i18n/ui";

// نفس نمط AdminPostImage: <dialog> + showModal() يعطي Esc والتركيز والخلفية وقفل التمرير
// children: الصورة (CultureImage) التي تظهر داخل زر التكبير
// caption اختياري: عنوان يُعرض تحت الصورة المكبرة. إن لم يوجد نعرض alt كما كان. alt نفسه يبقى للوصول
export default function ImageLightbox({
  src,
  alt,
  caption,
  children,
}: {
  src: string;
  alt: string;
  caption?: string;
  children: ReactNode;
}) {
  const l = useLocale();
  const dlg = useRef<HTMLDialogElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  const open = () => {
    document.body.style.overflow = "hidden";
    dlg.current?.showModal();
    closeBtn.current?.focus();
  };
  const close = () => dlg.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-label={`${u("lightbox_aria_open", l)}: ${alt}`}
        className="block w-full cursor-zoom-in"
      >
        {children}
      </button>
      <dialog
        ref={dlg}
        aria-label={u("lightbox_aria_dialog", l)}
        data-lenis-prevent
        onClose={() => { document.body.style.overflow = ""; }}
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-[#FAF5EA] backdrop:bg-[#211A12]/90"
      >
        <div
          className="flex h-full w-full flex-col items-center justify-center gap-4 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        >
          <div className="flex w-full max-w-4xl justify-end">
            <button ref={closeBtn} type="button" onClick={close} aria-label={u("lightbox_close", l)} className="btn-outline text-[#FAF5EA]">
              <X size={20} aria-hidden /> {u("lightbox_close", l)}
            </button>
          </div>
          <figure className="min-w-0 text-center">
            <img
              src={src}
              alt={alt}
              width={1200}
              height={900}
              loading="lazy"
              decoding="async"
              onError={close}
              className="mx-auto h-auto max-h-[90vh] w-auto max-w-4xl rounded-xl object-contain"
            />
            <figcaption dir="auto" className="mt-3 text-lg">{caption ?? alt}</figcaption>
          </figure>
        </div>
      </dialog>
    </>
  );
}