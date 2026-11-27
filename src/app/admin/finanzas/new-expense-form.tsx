"use client";

import { useActionState, useEffect, useRef } from "react";
import { createExpense, type ExpenseFormState } from "./actions";

const initialState: ExpenseFormState = {};

export function NewExpenseForm() {
  const [state, formAction, pending] = useActionState(
    createExpense,
    initialState
  );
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
      className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-5"
    >
      <h2 className="text-sm font-semibold text-stone-700">Cargar gasto</h2>
      <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
        Descripción
        <input
          name="description"
          required
          placeholder="Ej: compra de carbón y hielo"
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
          Monto ($)
          <input
            name="amount"
            required
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
          Categoría (opcional)
          <input
            name="category"
            placeholder="Insumos, mantenimiento…"
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
          />
        </label>
      </div>
      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800 disabled:opacity-60"
      >
        {pending ? "Guardando…" : "Agregar gasto"}
      </button>
    </form>
  );
}
