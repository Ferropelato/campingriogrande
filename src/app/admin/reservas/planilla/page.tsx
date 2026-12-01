import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PrintButton } from "@/components/admin/print-button";

function toDateInput(d: Date) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDay(raw?: string) {
  if (raw) {
    const d = new Date(`${raw}T00:00:00`);
    if (!Number.isNaN(d.getTime())) return d;
  }
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
}

export default async function PlanillaPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const { date: dateRaw } = await searchParams;
  const day = parseDay(dateRaw);
  const nextDay = new Date(day);
  nextDay.setDate(nextDay.getDate() + 1);

  const [arrivals, departures] = await Promise.all([
    prisma.reservation.findMany({
      where: { status: { not: "CANCELADA" }, checkIn: { gte: day, lt: nextDay } },
      orderBy: { lodging: { name: "asc" } },
      include: { lodging: { select: { name: true } } },
    }),
    prisma.reservation.findMany({
      where: { status: { not: "CANCELADA" }, checkOut: { gte: day, lt: nextDay } },
      orderBy: { lodging: { name: "asc" } },
      include: { lodging: { select: { name: true } } },
    }),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-stone-900">
            Planilla de check-in / check-out
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Para imprimir y dejar en portería.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <form className="flex items-center gap-2" action="/admin/reservas/planilla">
            <input
              type="date"
              name="date"
              defaultValue={toDateInput(day)}
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
            />
            <button
              type="submit"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-600 hover:bg-stone-100"
            >
              Ver
            </button>
          </form>
          <PrintButton />
        </div>
      </div>

      <div>
        <h2 className="font-serif text-xl font-semibold text-stone-900">
          {day.toLocaleDateString("es-AR", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </h2>
        <p className="text-sm text-stone-500">Camping Río Grande · Villa Yacanto, Calamuchita</p>
      </div>

      <section>
        <h3 className="mb-3 text-sm font-semibold text-emerald-700">
          Llegan hoy ({arrivals.length})
        </h3>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-stone-300 text-left text-xs uppercase tracking-wide text-stone-500">
              <th className="py-2 pr-3">Huésped</th>
              <th className="py-2 pr-3">Alojamiento</th>
              <th className="py-2 pr-3">Huéspedes</th>
              <th className="py-2 pr-3">Contacto</th>
              <th className="py-2">Firma / hora</th>
            </tr>
          </thead>
          <tbody>
            {arrivals.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-stone-400">
                  Nadie llega este día.
                </td>
              </tr>
            ) : (
              arrivals.map((r) => (
                <tr key={r.id} className="border-b border-stone-200">
                  <td className="py-3 pr-3 font-medium text-stone-800">{r.guestName}</td>
                  <td className="py-3 pr-3 text-stone-600">{r.lodging.name}</td>
                  <td className="py-3 pr-3 text-stone-600">{r.guests}</td>
                  <td className="py-3 pr-3 text-stone-600">{r.contact ?? "—"}</td>
                  <td className="py-3" />
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      <section>
        <h3 className="mb-3 text-sm font-semibold text-amber-700">
          Se van hoy ({departures.length})
        </h3>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-stone-300 text-left text-xs uppercase tracking-wide text-stone-500">
              <th className="py-2 pr-3">Huésped</th>
              <th className="py-2 pr-3">Alojamiento</th>
              <th className="py-2">Firma / hora</th>
            </tr>
          </thead>
          <tbody>
            {departures.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-6 text-center text-stone-400">
                  Nadie se va este día.
                </td>
              </tr>
            ) : (
              departures.map((r) => (
                <tr key={r.id} className="border-b border-stone-200">
                  <td className="py-3 pr-3 font-medium text-stone-800">{r.guestName}</td>
                  <td className="py-3 pr-3 text-stone-600">{r.lodging.name}</td>
                  <td className="py-3" />
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      <p className="text-xs text-stone-400 print:hidden">
        <Link href="/admin/reservas" className="underline">
          Volver a Reservas
        </Link>
      </p>
    </div>
  );
}
