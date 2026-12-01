import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/money";
import { getSession } from "@/lib/auth";

const LOW_STOCK_THRESHOLD = 10;

export default async function AdminDashboard() {
  const session = await getSession();
  const isOwner = session?.role === "DUENO";

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(startOfDay);
  endOfDay.setDate(endOfDay.getDate() + 1);

  const [
    todaySales,
    lowStock,
    activeProducts,
    upcomingReservations,
    arrivingToday,
    departingToday,
  ] = await Promise.all([
    prisma.sale.findMany({ where: { createdAt: { gte: startOfDay } } }),
    prisma.product.findMany({
      where: { active: true, stock: { lte: LOW_STOCK_THRESHOLD } },
      orderBy: { stock: "asc" },
      take: 5,
    }),
    prisma.product.count({ where: { active: true } }),
    prisma.reservation.findMany({
      where: { status: { not: "CANCELADA" }, checkOut: { gte: startOfDay } },
      orderBy: { checkIn: "asc" },
      include: { lodging: { select: { name: true } } },
      take: 5,
    }),
    prisma.reservation.findMany({
      where: {
        status: { not: "CANCELADA" },
        checkIn: { gte: startOfDay, lt: endOfDay },
      },
      orderBy: { lodging: { name: "asc" } },
      include: { lodging: { select: { name: true } } },
    }),
    prisma.reservation.findMany({
      where: {
        status: { not: "CANCELADA" },
        checkOut: { gte: startOfDay, lt: endOfDay },
      },
      orderBy: { lodging: { name: "asc" } },
      include: { lodging: { select: { name: true } } },
    }),
  ]);

  const totalToday = todaySales.reduce((sum, s) => sum + s.totalCents, 0);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-stone-900">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Resumen del día en Camping Río Grande.
        </p>
      </div>

      {(arrivingToday.length > 0 || departingToday.length > 0) && (
        <div className="grid gap-5 lg:grid-cols-2">
          <ArrivalsCard
            title="Llegan hoy"
            emptyText="Nadie llega hoy."
            items={arrivingToday}
            accentClass="border-emerald-200 bg-emerald-50"
            badgeClass="bg-emerald-100 text-emerald-700"
            badgeLabel="Check-in"
          />
          <ArrivalsCard
            title="Se van hoy"
            emptyText="Nadie se va hoy."
            items={departingToday}
            accentClass="border-amber-200 bg-amber-50"
            badgeClass="bg-amber-100 text-amber-700"
            badgeLabel="Check-out"
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Kpi label="Caja de hoy" value={formatMoney(totalToday)} />
        <Kpi label="Ventas de hoy" value={String(todaySales.length)} />
        <Kpi label="Productos activos" value={String(activeProducts)} />
        <Kpi label="Con stock bajo" value={String(lowStock.length)} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-stone-800">
              Productos con stock bajo
            </h2>
            <Link
              href="/admin/proveeduria/productos"
              className="text-sm font-semibold text-emerald-700 hover:underline"
            >
              Ver todo
            </Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="text-sm text-stone-500">
              Todo el stock está en buen nivel.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-stone-100">
              {lowStock.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between py-2 text-sm"
                >
                  <span className="text-stone-700">{p.name}</span>
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-700">
                    {p.stock} {p.unit}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-stone-800">Próximas reservas</h2>
            <Link
              href="/admin/reservas"
              className="text-sm font-semibold text-emerald-700 hover:underline"
            >
              Ver todo
            </Link>
          </div>
          {upcomingReservations.length === 0 ? (
            <p className="text-sm text-stone-500">No hay reservas cargadas.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-stone-100">
              {upcomingReservations.map((r) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between py-2 text-sm"
                >
                  <span className="text-stone-700">
                    {r.guestName} · {r.lodging.name}
                  </span>
                  <span className="text-xs text-stone-400">
                    {r.checkIn.toLocaleDateString("es-AR")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        <Link
          href="/admin/proveeduria/pos"
          className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Ir al punto de venta
        </Link>
        <Link
          href="/admin/proveeduria/ventas"
          className="rounded-lg border border-stone-300 px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100"
        >
          Ver ventas
        </Link>
        <Link
          href="/admin/proveeduria/productos"
          className="rounded-lg border border-stone-300 px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100"
        >
          {isOwner ? "Gestionar productos" : "Productos y stock"}
        </Link>
      </div>
    </div>
  );
}

function ArrivalsCard({
  title,
  emptyText,
  items,
  accentClass,
  badgeClass,
  badgeLabel,
}: {
  title: string;
  emptyText: string;
  items: { id: string; guestName: string; contact: string | null; lodging: { name: string } }[];
  accentClass: string;
  badgeClass: string;
  badgeLabel: string;
}) {
  return (
    <div className={`rounded-2xl border p-5 ${accentClass}`}>
      <h2 className="mb-3 font-semibold text-stone-800">{title}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-stone-500">{emptyText}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-black/5">
          {items.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span className="text-stone-700">
                <span className="font-medium text-stone-900">{r.guestName}</span> ·{" "}
                {r.lodging.name}
                {r.contact && (
                  <span className="block text-xs text-stone-500">{r.contact}</span>
                )}
              </span>
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}>
                {badgeLabel}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4">
      <p className="font-serif text-2xl font-semibold tabular-nums text-stone-900">
        {value}
      </p>
      <p className="mt-0.5 text-xs text-stone-500">{label}</p>
    </div>
  );
}
