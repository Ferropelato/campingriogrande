"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createReservation, type ReservationFormState } from "../actions";

const initialState: ReservationFormState = {};

type Lodging = { id: string; name: string; capacity: number };

export function NewReservationForm({ lodgings }: { lodgings: Lodging[] }) {
  const [state, formAction, pending] = useActionState(
    createReservation,
    initialState
  );

  return (
    <form
      action={formAction}
      className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nombre del huésped" name="guestName" required />
        <Field label="Contacto (WhatsApp, email)" name="contact" />
      </div>

      <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
        Alojamiento
        <select
          name="lodgingId"
          required
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
        >
          <option value="">Elegí un alojamiento…</option>
          {lodgings.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name} (hasta {l.capacity} personas)
            </option>
          ))}
        </select>
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Check-in" name="checkIn" type="date" required />
        <Field label="Check-out" name="checkOut" type="date" required />
        <Field label="Huéspedes" name="guests" type="number" defaultValue="2" />
      </div>

      <Field label="Seña recibida ($, opcional)" name="deposit" />

      <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
        Notas (opcional)
        <textarea
          name="notes"
          rows={3}
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
        />
      </label>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {pending ? "Guardando…" : "Crear reserva"}
        </button>
        <Link
          href="/admin/reservas"
          className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  defaultValue,
  required,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
  required?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
      {label}
      <input
        type={type}
        name={name}
        defaultValue={defaultValue}
        required={required}
        className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
      />
    </label>
  );
}
