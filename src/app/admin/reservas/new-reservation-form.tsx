"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  createReservation,
  updateReservation,
  type ReservationFormState,
} from "./actions";

const initialState: ReservationFormState = {};

type Lodging = { id: string; name: string; capacity: number };

type Initial = {
  id: string;
  guestName: string;
  contact: string;
  lodgingId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  deposit: string;
  notes: string;
};

export function NewReservationForm({
  lodgings,
  initial,
}: {
  lodgings: Lodging[];
  initial?: Initial;
}) {
  const action = initial ? updateReservation : createReservation;
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form
      action={formAction}
      className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-6"
    >
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Nombre del huésped"
          name="guestName"
          required
          defaultValue={initial?.guestName}
        />
        <Field
          label="Contacto (WhatsApp, email)"
          name="contact"
          defaultValue={initial?.contact}
        />
      </div>

      <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
        Alojamiento
        <select
          name="lodgingId"
          required
          defaultValue={initial?.lodgingId ?? ""}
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
        <Field
          label="Check-in"
          name="checkIn"
          type="date"
          required
          defaultValue={initial?.checkIn}
        />
        <Field
          label="Check-out"
          name="checkOut"
          type="date"
          required
          defaultValue={initial?.checkOut}
        />
        <Field
          label="Huéspedes"
          name="guests"
          type="number"
          defaultValue={initial ? String(initial.guests) : "2"}
        />
      </div>

      <Field
        label="Seña recibida ($, opcional)"
        name="deposit"
        defaultValue={initial?.deposit}
      />

      <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
        Notas (opcional)
        <textarea
          name="notes"
          rows={3}
          defaultValue={initial?.notes}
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
          {pending ? "Guardando…" : initial ? "Guardar cambios" : "Crear reserva"}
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
