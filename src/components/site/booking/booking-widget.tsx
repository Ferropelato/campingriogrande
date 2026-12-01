"use client";

import Link from "next/link";
import { useActionState, useRef, useState, useTransition } from "react";
import {
  checkAvailability,
  requestReservation,
  type LodgingAvailability,
  type BookingRequestState,
} from "./actions";
import { AvailabilityPreview } from "./availability-preview";
import { AvailabilityAlertForm } from "./availability-alert-form";
import { formatMoney } from "@/lib/money";
import type { Lang } from "@/lib/i18n";

const TYPE_LABEL: Record<Lang, Record<string, string>> = {
  es: { PARCELA: "Parcela", CABANA: "Cabaña", DORMI: "Dormi" },
  en: { PARCELA: "Tent site", CABANA: "Cabin", DORMI: "Dorm" },
};

const T = {
  es: {
    heading: "Consultá disponibilidad",
    subheading:
      "Elegí tus fechas y vas a ver qué parcelas, cabañas o dormis están libres.",
    checkIn: "Check-in",
    checkOut: "Check-out",
    guests: "Huéspedes",
    searching: "Buscando…",
    search: "Ver disponibilidad",
    upTo: "hasta",
    people: "personas",
    free: "Libre",
    occupied: "Ocupado",
    booking: "Reservando",
    from: "del",
    to: "al",
    yourName: "Tu nombre",
    contact: "WhatsApp o email",
    comments: "Comentarios (opcional)",
    sending: "Enviando…",
    send: "Enviar solicitud de reserva",
    disclaimer:
      "Esto no confirma la reserva automáticamente: el camping te contacta para coordinar la seña y confirmarla.",
    thanksTitle: "¡Recibimos tu solicitud!",
    thanksBody:
      "Te vamos a confirmar la disponibilidad real y cómo seguir con la seña por WhatsApp a la brevedad. Todavía no es una reserva confirmada.",
    locale: "es-AR",
    totalStay: "total estadía",
    trackLink: "Ver el estado de mi reserva →",
  },
  en: {
    heading: "Check availability",
    subheading:
      "Pick your dates and see which tent sites, cabins or dorms are free.",
    checkIn: "Check-in",
    checkOut: "Check-out",
    guests: "Guests",
    searching: "Searching…",
    search: "See availability",
    upTo: "up to",
    people: "people",
    free: "Free",
    occupied: "Occupied",
    booking: "Booking",
    from: "from",
    to: "to",
    yourName: "Your name",
    contact: "WhatsApp or email",
    comments: "Comments (optional)",
    sending: "Sending…",
    send: "Send booking request",
    disclaimer:
      "This does not confirm the booking automatically: the campground will contact you to arrange the deposit and confirm it.",
    thanksTitle: "We got your request!",
    thanksBody:
      "We'll confirm real availability and how to proceed with the deposit over WhatsApp shortly. This is not a confirmed booking yet.",
    locale: "en-US",
    totalStay: "total stay",
    trackLink: "Check my reservation status →",
  },
};

const initialRequestState: BookingRequestState = {};

export function BookingWidget({ lang = "es" }: { lang?: Lang }) {
  const t = T[lang];
  const typeLabel = TYPE_LABEL[lang];
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("2");
  const [results, setResults] = useState<LodgingAvailability[] | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [selected, setSelected] = useState<LodgingAvailability | null>(null);
  const [pending, startTransition] = useTransition();

  const [requestState, requestAction, requestPending] = useActionState(
    requestReservation,
    initialRequestState
  );
  const dateFieldsRef = useRef<HTMLDivElement>(null);

  function handlePickDate(dateISO: string) {
    setCheckIn(dateISO);
    const nextDay = new Date(dateISO + "T12:00:00");
    nextDay.setDate(nextDay.getDate() + 1);
    setCheckOut(nextDay.toISOString().slice(0, 10));
    dateFieldsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function handleSearch() {
    setSearchError(null);
    setSelected(null);
    startTransition(async () => {
      const res = await checkAvailability(checkIn, checkOut);
      if (res.error) {
        setSearchError(res.error);
        setResults(null);
        return;
      }
      setResults(res.results ?? []);
    });
  }

  if (requestState.ok) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <p className="text-2xl">✅</p>
        <h3 className="mt-2 font-serif text-xl font-semibold text-emerald-900">
          {t.thanksTitle}
        </h3>
        <p className="mt-2 text-sm text-emerald-800">{t.thanksBody}</p>
        <Link
          href="/mi-reserva"
          className="mt-3 inline-block text-sm font-semibold text-emerald-900 underline"
        >
          {t.trackLink}
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6">
      <h3 className="font-semibold text-stone-800">{t.heading}</h3>
      <p className="mt-1 text-sm text-stone-500">{t.subheading}</p>

      <AvailabilityPreview lang={lang} onPickDate={handlePickDate} />

      <div ref={dateFieldsRef} className="mt-4 grid gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
          {t.checkIn}
          <input
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
          {t.checkOut}
          <input
            type="date"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
          {t.guests}
          <input
            type="number"
            min={1}
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
          />
        </label>
      </div>

      <button
        onClick={handleSearch}
        disabled={pending || !checkIn || !checkOut}
        className="mt-4 w-full rounded-lg bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 sm:w-auto sm:px-6"
      >
        {pending ? t.searching : t.search}
      </button>

      {searchError && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {searchError}
        </p>
      )}

      {results && (
        <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((r) => (
            <button
              key={r.id}
              disabled={!r.available}
              onClick={() => setSelected(r)}
              className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-left text-sm transition ${
                !r.available
                  ? "cursor-not-allowed border-stone-200 bg-stone-50 text-stone-350 opacity-60"
                  : selected?.id === r.id
                  ? "border-emerald-700 bg-emerald-50"
                  : "border-stone-200 hover:border-emerald-600"
              }`}
            >
              <span>
                <span className="block font-medium text-stone-800">
                  {r.name}
                </span>
                <span className="text-xs text-stone-400">
                  {typeLabel[r.type] ?? r.type} · {t.upTo} {r.capacity} {t.people}
                </span>
                {r.totalCents > 0 && (
                  <span className="block text-xs font-semibold text-emerald-700">
                    {formatMoney(r.totalCents)} {t.totalStay}
                  </span>
                )}
              </span>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                  r.available
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-stone-200 text-stone-500"
                }`}
              >
                {r.available ? t.free : t.occupied}
              </span>
            </button>
          ))}
        </div>
      )}

      {results && results.length > 0 && results.every((r) => !r.available) && (
        <AvailabilityAlertForm
          lang={lang}
          checkIn={checkIn}
          checkOut={checkOut}
          guests={guests}
        />
      )}

      {selected && (
        <form
          action={requestAction}
          className="mt-6 flex flex-col gap-3 border-t border-stone-200 pt-5"
        >
          <input type="hidden" name="lodgingId" value={selected.id} />
          <input type="hidden" name="checkIn" value={checkIn} />
          <input type="hidden" name="checkOut" value={checkOut} />
          <input type="hidden" name="guests" value={guests} />
          <p className="text-sm text-stone-600">
            {t.booking} <strong>{selected.name}</strong> {t.from}{" "}
            {new Date(checkIn + "T12:00:00").toLocaleDateString(t.locale)} {t.to}{" "}
            {new Date(checkOut + "T12:00:00").toLocaleDateString(t.locale)}.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
              {t.yourName}
              <input
                name="guestName"
                required
                className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
              {t.contact}
              <input
                name="contact"
                required
                className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
            {t.comments}
            <textarea
              name="notes"
              rows={2}
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
            />
          </label>
          {requestState.error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {requestState.error}
            </p>
          )}
          <button
            type="submit"
            disabled={requestPending}
            className="rounded-lg bg-orange-700 py-2.5 text-sm font-semibold text-white hover:bg-orange-800 disabled:opacity-60"
          >
            {requestPending ? t.sending : t.send}
          </button>
          <p className="text-xs text-stone-400">{t.disclaimer}</p>
        </form>
      )}
    </div>
  );
}
