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
  PENDIENTE: { className: "bg-sky-400 text-white", label: "Pendiente" },
  SENIADA: { className: "bg-amber-500 text-white", label: "Señada" },
  CONFIRMADA: { className: "bg-red-600 text-white", label: "Confirmada" },
  CANCELADA: { className: "bg-emerald-50", label: "Libre" },
};

const STATUS_PRIORITY: $Enums.ReservationStatus[] = ["CONFIRMADA", "SENIADA", "PENDIENTE"];

const WEEKDAY_LABEL = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const WEEKEND_DAYS = [0, 6];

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
  const [lodgingId, setLodgingId] = useState(lodgings[0]?.id ?? "");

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
  const firstWeekday = new Date(selected.year, selected.month, 1).getDay();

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

  const activeLodging =
    parsedLodgings.find((l) => l.id === lodgingId) ?? parsedLodgings[0];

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

  const cells: Array<{ day: number } | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: numDays }, (_, i) => ({ day: i + 1 })),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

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

      <div className="rounded-2xl border border-stone-200 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-stone-700">
            Ocupación — {monthLabel(selected.year, selected.month)}
          </h2>
          <div className="flex gap-1.5 overflow-x-auto">
            {parsedLodgings.map((l) => (
              <button
                key={l.id}
                onClick={() => setLodgingId(l.id)}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  l.id === activeLodging?.id
                    ? "bg-emerald-700 text-white"
                    : "border border-stone-200 text-stone-600 hover:bg-stone-100"
                }`}
              >
                {l.name}
              </button>
            ))}
          </div>
        </div>

        {activeLodging ? (
          <div className="grid grid-cols-7 gap-1.5">
            {WEEKDAY_LABEL.map((label, i) => (
              <div
                key={label}
                className={`pb-1 text-center text-xs font-semibold ${
                  WEEKEND_DAYS.includes(i) ? "text-emerald-700" : "text-stone-400"
                }`}
              >
                {label}
              </div>
            ))}
            {cells.map((cell, i) => {
              if (!cell) return <div key={i} />;
              const weekday = (firstWeekday + (cell.day - 1)) % 7;
              const isWeekend = WEEKEND_DAYS.includes(weekday);
              const dayDate = new Date(selected.year, selected.month, cell.day);
              const match = statusFor(activeLodging, dayDate);
              const style = match ? STATUS_STYLE[match.status] : null;
              const todayCell = isToday(selected.year, selected.month, cell.day);
              return (
                <div
                  key={i}
                  title={
                    match
                      ? `${match.guestName} — ${STATUS_STYLE[match.status].label}`
                      : "Libre"
                  }
                  className={`flex aspect-square flex-col items-center justify-center rounded-lg text-sm ${
                    style ? style.className : isWeekend ? "bg-emerald-100/60" : "bg-stone-50"
                  } ${todayCell ? "ring-2 ring-stone-900" : ""}`}
                >
                  <span className={`font-semibold ${!style && isWeekend ? "text-emerald-800" : ""}`}>
                    {cell.day}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="px-2 py-4 text-sm text-stone-400">No hay alojamientos activos.</p>
        )}

        <div className="mt-4 flex flex-wrap gap-4 text-xs text-stone-500">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-emerald-50" /> Libre
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-emerald-100/60" /> Fin de semana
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
