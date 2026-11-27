"use client";

import { useActionState, useEffect, useRef } from "react";
import { addStock, type AddStockState } from "./actions";

const initialState: AddStockState = {};

export function AddStockForm({ productId }: { productId: string }) {
  const [state, formAction, pending] = useActionState(addStock, initialState);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const wasPending = useRef(false);

  useEffect(() => {
    if (wasPending.current && !pending && !state.error) {
      formRef.current?.reset();
      if (detailsRef.current) detailsRef.current.open = false;
    }
    wasPending.current = pending;
  }, [pending, state]);

  return (
    <details ref={detailsRef} className="relative">
      <summary className="cursor-pointer list-none rounded-md border border-stone-300 px-2.5 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-100">
        + Stock
      </summary>
      <form
        ref={formRef}
        action={formAction}
        className="absolute right-0 z-10 mt-2 flex w-48 flex-col gap-2 rounded-xl border border-stone-200 bg-white p-3 shadow-lg"
      >
        <input type="hidden" name="productId" value={productId} />
        <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
          Cantidad que entró
          <input
            type="number"
            name="amount"
            min={1}
            required
            autoFocus
            className="rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
          />
        </label>
        {state.error && <p className="text-xs text-red-600">{state.error}</p>}
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
        >
          {pending ? "Sumando…" : "Sumar al stock"}
        </button>
      </form>
    </details>
  );
}
