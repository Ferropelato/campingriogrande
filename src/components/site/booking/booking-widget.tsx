"use client";

import { useActionState, useState, useTransition } from "react";
import {
  checkAvailability,
  requestReservation,
  type LodgingAvailability,
  type BookingRequestState,
} from "./actions";

const TYPE_LABEL: Record<string, string> = {
  PARCELA: "Parcela",
  CABANA: "Cabaña",
  DORMI: "Dormi",
};

const initialRequestState: BookingRequestState = {};

export function BookingWidget() {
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
          ¡Recibimos tu solicitud!
        </h3>
        <p className="mt-2 text-sm text-emerald-800">
          Te vamos a confirmar la disponibilidad real y cómo seguir con la
          seña por WhatsApp a la brevedad. Todavía no es una reserva
          confirmada.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6">
      <h3 className="font-semibold text-stone-800">Consultá disponibilidad</h3>
      <p className="mt-1 text-sm text-stone-500">
        Elegí tus fechas y vas a ver qué parcelas, cabañas o dormis están
        libres.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
          Check-in
          <input
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
          Check-out
          <input
            type="date"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
          Huéspedes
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
        {pending ? "Buscando…" : "Ver disponibilidad"}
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
                  {TYPE_LABEL[r.type] ?? r.type} · hasta {r.capacity} personas
                </span>
              </span>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                  r.available
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-stone-200 text-stone-500"
                }`}
              >
                {r.available ? "Libre" : "Ocupado"}
              </span>
            </button>
          ))}
        </div>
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
            Reservando <strong>{selected.name}</strong> del{" "}
            {new Date(checkIn + "T12:00:00").toLocaleDateString("es-AR")} al{" "}
            {new Date(checkOut + "T12:00:00").toLocaleDateString("es-AR")}.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
              Tu nombre
              <input
                name="guestName"
                required
                className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
              WhatsApp o email
              <input
                name="contact"
                required
                className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
            Comentarios (opcional)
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
            {requestPending ? "Enviando…" : "Enviar solicitud de reserva"}
          </button>
          <p className="text-xs text-stone-400">
            Esto no confirma la reserva automáticamente: el camping te
            contacta para coordinar la seña y confirmarla.
          </p>
        </form>
      )}
    </div>
  );
}
