"use client";

import { useActionState, useRef, useEffect } from "react";
import { createSeasonalRate, type SeasonalRateFormState } from "./actions";

const initialState: SeasonalRateFormState = {};

export function NewSeasonalRateForm() {
  const [state, formAction, pending] = useActionState(createSeasonalRate, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const wasPending = useRef(false);

  useEffect(() => {
    if (wasPending.current && !pending && !state.error) {
      formRef.current?.reset();
    }
    wasPending.current = pending;
  }, [pending, state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-5 sm:grid-cols-6"
    >
      <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600 sm:col-span-2">
        Nombre de la temporada
        <input
          name="label"
          required
          placeholder="Ej: Temporada alta"
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
        Tipo
        <select
          name="lodgingType"
          required
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
        >
          <option value="PARCELA">Parcela</option>
          <option value="CABANA">Cabaña</option>
          <option value="DORMI">Dormi</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
        Desde
        <input
          type="date"
          name="startDate"
          required
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
        Hasta
        <input
          type="date"
          name="endDate"
          required
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
        Precio / noche ($)
        <input
          name="price"
          required
          inputMode="decimal"
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
        />
      </label>

      <div className="flex items-end sm:col-span-6">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {pending ? "Agregando…" : "Agregar temporada"}
        </button>
      </div>

      {state.error && (
        <p className="sm:col-span-6 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}
