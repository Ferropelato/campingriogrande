"use client";

import { useActionState } from "react";
import { createAvailabilityAlert, type AlertFormState } from "./actions";
import type { Lang } from "@/lib/i18n";

const T = {
  es: {
    title: "¿No encontraste lugar para esas fechas?",
    body: "Dejanos tu email y te avisamos apenas se libere algo.",
    name: "Tu nombre (opcional)",
    email: "Tu email",
    type: "Tipo de alojamiento",
    any: "Cualquiera",
    parcela: "Parcela",
    cabana: "Cabaña",
    dormi: "Dormi",
    send: "Avisame si se libera",
    sending: "Guardando…",
    thanks: "¡Listo! Te vamos a escribir si se libera algo para esas fechas.",
  },
  en: {
    title: "Didn't find a spot for those dates?",
    body: "Leave your email and we'll let you know as soon as something opens up.",
    name: "Your name (optional)",
    email: "Your email",
    type: "Lodging type",
    any: "Any",
    parcela: "Tent site",
    cabana: "Cabin",
    dormi: "Dorm",
    send: "Notify me if it opens up",
    sending: "Saving…",
    thanks: "Done! We'll write to you if something opens up for those dates.",
  },
};

const initialState: AlertFormState = {};

export function AvailabilityAlertForm({
  lang = "es",
  checkIn,
  checkOut,
  guests,
}: {
  lang?: Lang;
  checkIn: string;
  checkOut: string;
  guests: string;
}) {
  const t = T[lang];
  const [state, formAction, pending] = useActionState(
    createAvailabilityAlert,
    initialState
  );

  if (state.ok) {
    return (
      <div className="mt-5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
        {t.thanks}
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="mt-5 flex flex-col gap-3 rounded-xl border border-sky-200 bg-sky-50 p-4"
    >
      <div>
        <p className="text-sm font-semibold text-sky-900">{t.title}</p>
        <p className="text-xs text-sky-700">{t.body}</p>
      </div>
      <input type="hidden" name="checkIn" value={checkIn} />
      <input type="hidden" name="checkOut" value={checkOut} />
      <input type="hidden" name="guests" value={guests} />
      <div className="grid gap-2 sm:grid-cols-3">
        <input
          name="name"
          placeholder={t.name}
          className="rounded-lg border border-sky-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
        />
        <input
          name="email"
          type="email"
          required
          placeholder={t.email}
          className="rounded-lg border border-sky-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
        />
        <select
          name="lodgingType"
          defaultValue=""
          className="rounded-lg border border-sky-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
        >
          <option value="">{t.any}</option>
          <option value="PARCELA">{t.parcela}</option>
          <option value="CABANA">{t.cabana}</option>
          <option value="DORMI">{t.dormi}</option>
        </select>
      </div>
      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-sky-700 py-2 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60"
      >
        {pending ? t.sending : t.send}
      </button>
    </form>
  );
}
