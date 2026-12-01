import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/money";
import { updateReservationStatus } from "./actions";
import { OccupancyCalendar } from "./occupancy-calendar";
import { AlertsSection } from "./alerts-section";
import type { $Enums } from "@prisma/client";

const STATUS_LABEL: Record<$Enums.ReservationStatus, { label: string; className: string }> = {
  PENDIENTE: { label: "Pendiente", className: "bg-sky-50 text-sky-700" },
  SENIADA: { label: "Señada", className: "bg-amber-50 text-amber-700" },
  CONFIRMADA: { label: "Confirmada", className: "bg-emerald-50 text-emerald-700" },
  CANCELADA: { label: "Cancelada", className: "bg-red-50 text-red-700" },
};

const MONTHS_AHEAD = 12;

const collator = new Intl.Collator("es-AR", { numeric: true });

export default async function ReservasPage() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const horizon = new Date(today.getFullYear(), today.getMonth() + MONTHS_AHEAD, 1);

  const [reservations, lodgings] = await Promise.all([
    prisma.reservation.findMany({
      where: { status: { not: "CANCELADA" }, checkOut: { gte: today } },
      orderBy: { checkIn: "asc" },
      include: { lodging: true },
      take: 50,
    }),
    prisma.lodging.findMany({
      where: { active: true },
      include: {
        reservations: {
          where: {
            status: { not: "CANCELADA" },
            checkIn: { lt: horizon },
            checkOut: { gt: today },
          },
        },
      },
    }),
  ]);

  lodgings.sort(
    (a, b) => a.type.localeCompare(b.type) || collator.compare(a.name, b.name)
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-stone-900">
            Reservas
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Próximas reservas y ocupación de parcelas, cabañas y dormis.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/reservas/planilla"
            className="rounded-lg border border-stone-300 px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100"
          >
            Planilla del día
          </Link>
          <Link
            href="/admin/reservas/nueva"
            className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            + Nueva reserva
          </Link>
        </div>
      </div>

      <AlertsSection />

      <form
        className="flex flex-wrap items-end gap-2 rounded-xl border border-stone-200 bg-white p-3"
        action="/admin/reservas/export"
      >
        <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
          Desde
          <input
            type="date"
            name="from"
            className="rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-stone-600">
          Hasta
          <input
            type="date"
            name="to"
            className="rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm font-normal text-stone-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
          />
        </label>
        <button
          type="submit"
          className="rounded-lg bg-stone-900 px-3 py-2 text-xs font-semibold text-white hover:bg-stone-800"
        >
          Descargar CSV
        </button>
      </form>

      <OccupancyCalendar
        todayISO={today.toISOString()}
        lodgings={lodgings.map((l) => ({
          id: l.id,
          name: l.name,
          reservations: l.reservations.map((r) => ({
            checkIn: r.checkIn.toISOString(),
            checkOut: r.checkOut.toISOString(),
            status: r.status,
            guestName: r.guestName,
          })),
        }))}
      />

      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="bg-stone-50 text-left text-xs uppercase tracking-wide text-stone-500">
              <th className="px-4 py-3">Huésped</th>
              <th className="px-4 py-3">Alojamiento</th>
              <th className="px-4 py-3">Check-in</th>
              <th className="px-4 py-3">Check-out</th>
              <th className="px-4 py-3">Seña</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {reservations.map((r) => {
              const status = STATUS_LABEL[r.status];
              return (
                <tr key={r.id}>
                  <td className="px-4 py-3">
                    <p className="flex items-center gap-1.5 font-medium text-stone-800">
                      {r.guestName}
                      {r.source === "WEB" && (
                        <span className="rounded-full bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sky-600">
                          Web
                        </span>
                      )}
                    </p>
                    {r.contact && (
                      <p className="text-xs text-stone-400">{r.contact}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-stone-600">{r.lodging.name}</td>
                  <td className="px-4 py-3 tabular-nums text-stone-600">
                    {r.checkIn.toLocaleDateString("es-AR")}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-stone-600">
                    {r.checkOut.toLocaleDateString("es-AR")}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-stone-600">
                    {r.depositCents > 0 ? formatMoney(r.depositCents) : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${status.className}`}
                    >
                      {status.label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/reservas/${r.id}/editar`}
                        className="rounded-md border border-stone-300 px-2.5 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-100"
                      >
                        Editar
                      </Link>
                      {r.status === "PENDIENTE" && (
                        <StatusButton id={r.id} status="SENIADA" label="Marcar seña" />
                      )}
                      {r.status !== "CONFIRMADA" && (
                        <StatusButton id={r.id} status="CONFIRMADA" label="Confirmar" />
                      )}
                      <StatusButton id={r.id} status="CANCELADA" label="Cancelar" danger />
                    </div>
                  </td>
                </tr>
              );
            })}
            {reservations.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-stone-400">
                  No hay reservas próximas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusButton({
  id,
  status,
  label,
  danger,
}: {
  id: string;
  status: $Enums.ReservationStatus;
  label: string;
  danger?: boolean;
}) {
  const action = updateReservationStatus.bind(null, id, status);
  return (
    <form action={action}>
      <button
        type="submit"
        className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
          danger
            ? "border-red-200 text-red-600 hover:bg-red-50"
            : "border-stone-300 text-stone-600 hover:bg-stone-100"
        }`}
      >
        {label}
      </button>
    </form>
  );
}
