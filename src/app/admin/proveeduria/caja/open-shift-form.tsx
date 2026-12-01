"use client";

import { useActionState } from "react";
import { openShift, type CajaFormState } from "./actions";

const initialState: CajaFormState = {};

export function OpenShiftForm() {
  const [state, formAction, pending] = useActionState(openShift, initialState);

  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-6">
      <h2 className="font-semibold text-stone-800">Caja cerrada</h2>
      <p className="mt-1 text-sm text-stone-500">
        Abrí la caja para empezar a vender. Indicá cuánto efectivo hay al
        arrancar (puede ser $0).
      </p>
      <form action={formAction} className="mt-4 flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
          Monto inicial en efectivo
          <input
            type="text"
            name="opening"
            inputMode="decimal"
            placeholder="0"
            defaultValue="0"
            autoComplete="off"
            className="w-40 rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {pending ? "Abriendo…" : "Abrir caja"}
        </button>
      </form>
      {state.error && <p className="mt-2 text-sm text-red-600">{state.error}</p>}
    </div>
  );
}
