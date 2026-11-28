"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

export default function AdminPostImage({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = img.current;
    if (!el || !el.complete) return;
    if (el.naturalWidth === 0) setFailed(true);
    else setLoaded(true);
  }, []);

  if (!src || failed) {
    return (
      <div className="photo-frame">
        <span className="photo-missing">ضع صورتك هنا</span>
      </div>
    );
  }

  const open = () => {
    document.body.style.overflow = "hidden";
    dlg.current?.showModal();
  };
  const close = () => dlg.current?.close();

  return (
    <>
      <button type="button" onClick={open} aria-haspopup="dialog" aria-label={`تكبير الصورة: ${alt}`} className="photo-frame block w-full">
        <img
          ref={img}
          src={src}
          alt={alt}
          width={1200}
          height={900}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`transition-opacity duration-300 ease-out ${loaded ? "opacity-100" : "opacity-0"}`}
        />
      </button>
      <dialog
        ref={dlg}
        aria-label="عارض الصورة"
        data-lenis-prevent
        onClose={() => { document.body.style.overflow = ""; }}
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-[#FAF5EA] backdrop:bg-[#211A12]/90"
      >
        <div
          className="flex h-full w-full flex-col items-center justify-center gap-4 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        >
          <div className="flex w-full max-w-[1100px] justify-end">
            <button
              type="button"
              onClick={close}
              aria-label="إغلاق"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-[#D9951F] px-4 py-2 text-base font-semibold text-[#FAF5EA]"
            >
              <X size={20} aria-hidden /> إغلاق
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
              className="mx-auto h-auto max-h-[75vh] w-auto max-w-full rounded-xl object-contain"
            />
            <figcaption dir="auto" className="mt-3 text-lg">{caption}</figcaption>
          </figure>
        </div>
      </dialog>
    </>
  );
}