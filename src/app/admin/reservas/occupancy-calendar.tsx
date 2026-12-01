"use client";

import { useMemo, useState } from "react";
import type { $Enums } from "@prisma/client";

type ReservationSpan = {
  checkIn: string;
  checkOut: string;
  status: $Enums.ReservationStatus;
  guestName: string;
};

type LodgingWithReservations = {
  id: string;
  name: string;
  reservations: ReservationSpan[];
};

const STATUS_STYLE: Record<$Enums.ReservationStatus, { className: string; label: string }> = {
  PENDIENTE: { className: "bg-sky-400", label: "Pendiente" },
  SENIADA: { className: "bg-amber-500", label: "Señada" },
  CONFIRMADA: { className: "bg-red-600", label: "Confirmada" },
  CANCELADA: { className: "bg-emerald-50", label: "Libre" },
};

const STATUS_PRIORITY: $Enums.ReservationStatus[] = ["CONFIRMADA", "SENIADA", "PENDIENTE"];

const WEEKDAY_LABEL = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

function monthLabel(year: number, month: number) {
  const d = new Date(year, month, 1);
  const label = d.toLocaleDateString("es-AR", { month: "short", year: "2-digit" });
  return label.charAt(0).toUpperCase() + label.slice(1).replace(".", "");
}

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

export function OccupancyCalendar({
  todayISO,
  lodgings,
}: {
  todayISO: string;
  lodgings: LodgingWithReservations[];
}) {
  const today = useMemo(() => new Date(todayISO), [todayISO]);
  const [offset, setOffset] = useState(0);

  const months = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const base = new Date(today.getFullYear(), today.getMonth() + i, 1);
        return { year: base.getFullYear(), month: base.getMonth() };
      }),
    [today]
  );

  const selected = months[offset];
  const numDays = daysInMonth(selected.year, selected.month);

  const parsedLodgings = useMemo(
    () =>
      lodgings.map((l) => ({
        ...l,
        reservations: l.reservations.map((r) => ({
          ...r,
          checkInDate: new Date(r.checkIn),
          checkOutDate: new Date(r.checkOut),
        })),
      })),
    [lodgings]
  );

  function statusFor(lodging: typeof parsedLodgings[number], day: Date) {
    const matches = lodging.reservations.filter(
      (r) => r.checkInDate <= day && r.checkOutDate > day
    );
    if (matches.length === 0) return null;
    for (const status of STATUS_PRIORITY) {
      const found = matches.find((m) => m.status === status);
      if (found) return found;
    }
    return matches[0];
  }

  const isToday = (y: number, m: number, d: number) =>
    y === today.getFullYear() && m === today.getMonth() && d === today.getDate();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {months.map((m, i) => (
          <button
            key={`${m.year}-${m.month}`}
            onClick={() => setOffset(i)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              i === offset
                ? "bg-stone-900 text-white"
                : "border border-stone-200 text-stone-600 hover:bg-stone-100"
            }`}
          >
            {monthLabel(m.year, m.month)}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-stone-700">
          Ocupación — {monthLabel(selected.year, selected.month)}
        </h2>
        <table className="min-w-[640px] border-separate border-spacing-1 text-xs">
          <thead>
            <tr>
              <th className="sticky left-0 bg-white px-2 text-left font-normal text-stone-400">
                &nbsp;
              </th>
              {Array.from({ length: numDays }, (_, i) => {
                const day = i + 1;
                const weekday = new Date(selected.year, selected.month, day).getDay();
                const todayCol = isToday(selected.year, selected.month, day);
                return (
                  <th
                    key={i}
                    className={`w-7 px-0 text-center font-normal ${
                      todayCol ? "text-emerald-700" : "text-stone-400"
                    }`}
                  >
                    <div className="leading-none">{WEEKDAY_LABEL[weekday]}</div>
                    <div
                      className={`leading-none ${todayCol ? "font-bold" : ""}`}
                    >
                      {day}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {parsedLodgings.map((l) => (
              <tr key={l.id}>
                <td className="sticky left-0 whitespace-nowrap bg-white px-2 text-stone-600">
                  {l.name}
                </td>
                {Array.from({ length: numDays }, (_, i) => {
                  const day = new Date(selected.year, selected.month, i + 1);
                  const match = statusFor(l, day);
                  const style = match ? STATUS_STYLE[match.status] : null;
                  return (
                    <td key={i} className="p-0">
                      <div
                        className={`h-5 w-7 rounded ${
                          style ? style.className : "bg-emerald-50"
                        }`}
                        title={
                          match
                            ? `${match.guestName} — ${STATUS_STYLE[match.status].label}`
                            : "Libre"
                        }
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
            {parsedLodgings.length === 0 && (
              <tr>
                <td className="px-2 py-4 text-stone-400">
                  No hay alojamientos activos.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-stone-500">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-emerald-50" /> Libre
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-sky-400" /> Pendiente
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-amber-500" /> Señada
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-red-600" /> Confirmada
          </span>
        </div>
      </div>
    </div>
  );
}
