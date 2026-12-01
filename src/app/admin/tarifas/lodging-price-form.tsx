"use client";

import { useActionState } from "react";
import { updateLodgingPrice, type TarifaFormState } from "./actions";

const initialState: TarifaFormState = {};

export function LodgingPriceForm({
  id,
  defaultPrice,
}: {
  id: string;
  defaultPrice: string;
}) {
  const [state, formAction, pending] = useActionState(updateLodgingPrice, initialState);

  return (
    <form action={formAction} className="flex items-center gap-1.5">
      <input type="hidden" name="id" value={id} />
      <input
        type="text"
        name="price"
        inputMode="decimal"
        defaultValue={defaultPrice}
        className="w-24 rounded-lg border border-stone-300 px-2 py-1 text-sm text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-md border border-stone-300 px-2 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-100 disabled:opacity-60"
      >
        {pending ? "…" : "Guardar"}
      </button>
      {state.error && <span className="text-xs text-red-600">{state.error}</span>}
    </form>
  );
}
