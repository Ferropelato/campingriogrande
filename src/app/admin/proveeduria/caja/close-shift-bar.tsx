"use client";

import { useActionState, useRef } from "react";
import { formatMoney } from "@/lib/money";
import { closeShift, type CajaFormState } from "./actions";

const initialState: CajaFormState = {};

function formatHour(date: Date) {
  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, "0");
  const suffix = hours >= 12 ? "p.m." : "a.m.";
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${suffix}`;
}

export function CloseShiftBar({
  openedAt,
  openingCents,
  cashSalesCents,
  cardSalesCents,
  accountSalesCents,
  salesCount,
  expectedCents,
}: {
  openedAt: string;
  openingCents: number;
  cashSalesCents: number;
  cardSalesCents: number;
  accountSalesCents: number;
  salesCount: number;
  expectedCents: number;
}) {
  const [state, formAction, pending] = useActionState(closeShift, initialState);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const opened = new Date(openedAt);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
      <div className="text-sm text-emerald-900">
        <span className="font-semibold">Caja abierta</span> desde{" "}
        {formatHour(opened)} · Inicial {formatMoney(openingCents)} · {salesCount} venta
        {salesCount === 1 ? "" : "s"}
        <br className="sm:hidden" />
        <span className="text-emerald-800">
          {" "}
          · Efectivo {formatMoney(cashSalesCents)}
          {cardSalesCents > 0 && <> · Tarjeta/QR {formatMoney(cardSalesCents)}</>}
          {accountSalesCents > 0 && (
            <> · A cuenta {formatMoney(accountSalesCents)}</>
          )}
        </span>
      </div>

      <details ref={detailsRef} className="relative">
        <summary className="cursor-pointer list-none rounded-lg border border-emerald-700 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100">
          Cerrar caja
        </summary>
        <form
          action={formAction}
          className="absolute right-0 z-10 mt-2 flex w-72 flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4 text-left shadow-lg"
        >
          <p className="text-xs text-stone-500">
            Efectivo esperado en caja:{" "}
            <span className="font-semibold text-stone-800">
              {formatMoney(expectedCents)}
            </span>{" "}
            (inicial + ventas en efectivo)
          </p>
          <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
            Efectivo contado
            <input
              type="text"
              name="counted"
              inputMode="decimal"
              required
              autoFocus
              autoComplete="off"
              defaultValue={(expectedCents / 100).toString()}
              className="rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
            Notas (opcional)
            <textarea
              name="notes"
              rows={2}
              className="rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
            />
          </label>
          {state.error && <p className="text-xs text-red-600">{state.error}</p>}
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
          >
            {pending ? "Cerrando…" : "Confirmar cierre"}
          </button>
        </form>
      </details>
    </div>
  );
}
