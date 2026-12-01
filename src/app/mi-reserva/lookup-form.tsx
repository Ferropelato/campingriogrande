"use client";

import { useActionState } from "react";
import { formatMoney } from "@/lib/money";
import { lookupReservations, type LookupState } from "./actions";
import type { Lang } from "@/lib/i18n";

const STATUS_LABEL = {
  es: {
    PENDIENTE: { label: "Pendiente de confirmar", className: "bg-sky-50 text-sky-700" },
    SENIADA: { label: "Señada", className: "bg-amber-50 text-amber-700" },
    CONFIRMADA: { label: "Confirmada", className: "bg-emerald-50 text-emerald-700" },
    CANCELADA: { label: "Cancelada", className: "bg-red-50 text-red-700" },
  },
  en: {
    PENDIENTE: { label: "Pending confirmation", className: "bg-sky-50 text-sky-700" },
    SENIADA: { label: "Deposit received", className: "bg-amber-50 text-amber-700" },
    CONFIRMADA: { label: "Confirmed", className: "bg-emerald-50 text-emerald-700" },
    CANCELADA: { label: "Cancelled", className: "bg-red-50 text-red-700" },
  },
};

const T = {
  es: {
    title: "Consultá tu reserva",
    body: "Ingresá el email que dejaste al hacer la consulta y te mostramos el estado.",
    email: "Tu email",
    search: "Buscar",
    searching: "Buscando…",
    none: "No encontramos ninguna solicitud con ese email.",
    depositLabel: "Seña",
    locale: "es-AR",
  },
  en: {
    title: "Check your reservation",
    body: "Enter the email you left when you inquired and we'll show its status.",
    email: "Your email",
    search: "Search",
    searching: "Searching…",
    none: "We couldn't find any request with that email.",
    depositLabel: "Deposit",
    locale: "en-US",
  },
};

const initialState: LookupState = {};

export function LookupForm({ lang = "es" }: { lang?: Lang }) {
  const t = T[lang];
  const statusLabel = STATUS_LABEL[lang];
  const [state, formAction, pending] = useActionState(lookupReservations, initialState);

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-serif text-2xl font-semibold text-stone-900">{t.title}</h1>
      <p className="mt-1 text-sm text-stone-500">{t.body}</p>

      <form action={formAction} className="mt-5 flex gap-2">
        <input
          type="email"
          name="email"
          required
          placeholder={t.email}
          className="flex-1 rounded-lg border border-stone-300 px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {pending ? t.searching : t.search}
        </button>
      </form>

      {state.error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      {state.searched && state.results && state.results.length === 0 && (
        <p className="mt-6 text-sm text-stone-500">{t.none}</p>
      )}

      {state.results && state.results.length > 0 && (
        <ul className="mt-6 flex flex-col gap-3">
          {state.results.map((r) => {
            const status = statusLabel[r.status as keyof typeof statusLabel];
            return (
              <li key={r.id} className="rounded-xl border border-stone-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-stone-800">{r.lodgingName}</p>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${status.className}`}>
                    {status.label}
                  </span>
                </div>
                <p className="mt-1 text-sm text-stone-500">
                  {new Date(r.checkIn).toLocaleDateString(t.locale)} —{" "}
                  {new Date(r.checkOut).toLocaleDateString(t.locale)}
                </p>
                {r.depositCents > 0 && (
                  <p className="mt-1 text-sm text-stone-500">
                    {t.depositLabel}: {formatMoney(r.depositCents)}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
