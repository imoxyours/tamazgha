"use client";

import { useActionState } from "react";

import { send, type ContactField, type ContactState } from "./actions";

import Breadcrumb from "@/components/Breadcrumb";

const SUCCESS = "تم إرسال رسالتك بنجاح، سنرد عليك قريبا.";

const FAILED = "تعذر إرسال الرسالة، أعد المحاولة لاحقا.";

const LIMIT = "أرسلت رسائل كثيرة، أعد المحاولة لاحقا.";

const INVALID = "تحقق من الحقول المحددة أدناه.";

const field = "min-h-12 w-full rounded-xl border border-line bg-surface px-4 py-3 text-base md:min-h-11";

const errorCls = "text-base text-[#9B2C1F] dark:text-[#E0907F]";

const FIELDS: { name: ContactField; label: string; type?: string; max: number; area?: boolean; auto?: string }[] = [

  { name: "name", label: "الاسم", max: 80, auto: "name" },

  { name: "email", label: "البريد الإلكتروني", type: "email", max: 254, auto: "email" },

  { name: "subject", label: "الموضوع", max: 120 },

  { name: "message", label: "الرسالة", max: 2000, area: true },

];

export default function Contact() {

  const [s, action, pending] = useActionState(send, null as ContactState);

  const formError =

    s && !s.ok && s.error

      ? s.error === "limit" ? LIMIT : s.error === "send" ? FAILED : INVALID

      : null;

  return (

    <div dir="rtl" lang="ar" className="mx-auto max-w-[600px] px-4 py-16">

      <Breadcrumb items={[{ label: "الرئيسية", href: "/" }, { label: "تواصل معنا" }]} />

      <h1 className="mb-4 text-[40px]">تواصل معنا</h1>

      <p className="mb-16 text-lg text-muted">اكتب لنا رسالتك وسنرد عليك عبر البريد الإلكتروني.</p>

      <form action={action} className="flex flex-col gap-4" noValidate>

        {FIELDS.map((f) => {

          const err = s?.fieldErrors?.[f.name];

          const common = {

            id: f.name,

            name: f.name,

            maxLength: f.max,

            defaultValue: s?.v?.[f.name],

            required: true,

            className: field,

            "aria-invalid": err ? true : undefined,

            "aria-describedby": err ? `${f.name}-error` : undefined,

          } as const;

          return (

            <div key={f.name} className="flex flex-col gap-2">

              <label htmlFor={f.name}>{f.label}</label>

              {f.area ? (

                <textarea {...common} rows={6} />

              ) : (

                <input {...common} type={f.type ?? "text"} autoComplete={f.auto} />

              )}

              {err && <p id={`${f.name}-error`} className={errorCls}>{err}</p>}

            </div>

          );

        })}

        {/* honeypot: يجب أن يبقى فارغا */}

        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -start-[9999px]" />

        {formError && <p role="alert" className={errorCls}>{formError}</p>}

        {s?.ok && <p role="status" className="text-base text-primary">{SUCCESS}</p>}

        <button

          type="submit"

          className="btn-gold self-start disabled:cursor-not-allowed disabled:opacity-50"

          disabled={pending}

          aria-busy={pending}

        >

          {pending ? (

            <>

              <span aria-hidden className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-e-transparent" />

              جارٍ الإرسال...

            </>

          ) : (

            "إرسال الرسالة"

          )}

        </button>

      </form>

    </div>

  );

}