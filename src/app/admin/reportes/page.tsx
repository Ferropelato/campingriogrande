import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/money";
import { PrintButton } from "@/components/admin/print-button";

const PAYMENT_LABEL: Record<string, string> = {
  EFECTIVO: "Efectivo",
  TARJETA_QR: "Tarjeta / QR",
  A_CUENTA: "A la parcela/cabaña",
};

function parseMonth(raw?: string) {
  if (raw && /^\d{4}-\d{2}$/.test(raw)) {
    const [year, month] = raw.split("-").map(Number);
    return { year, month: month - 1 };
  }
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
}

function monthParam(year: number, month: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}`;
}

function monthLabel(year: number, month: number) {
  const label = new Date(year, month, 1).toLocaleDateString("es-AR", {
    month: "long",
    year: "numeric",
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function overlapNights(
  checkIn: Date,
  checkOut: Date,
  rangeStart: Date,
  rangeEnd: Date
) {
  const start = checkIn > rangeStart ? checkIn : rangeStart;
  const end = checkOut < rangeEnd ? checkOut : rangeEnd;
  const ms = end.getTime() - start.getTime();
  return ms > 0 ? Math.round(ms / (1000 * 60 * 60 * 24)) : 0;
}

export default async function ReportesPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const { month: monthRaw } = await searchParams;
  const { year, month } = parseMonth(monthRaw);
  const rangeStart = new Date(year, month, 1);
  const rangeEnd = new Date(year, month + 1, 1);
  const daysInMonth = Math.round(
    (rangeEnd.getTime() - rangeStart.getTime()) / (1000 * 60 * 60 * 24)
  );

  const prevMonth = new Date(year, month - 1, 1);
  const nextMonth = new Date(year, month + 1, 1);

  const [sales, expenses, deposits, reservations, activeLodgings] =
    await Promise.all([
      prisma.sale.findMany({
        where: { createdAt: { gte: rangeStart, lt: rangeEnd } },
        select: { totalCents: true, paymentMethod: true },
      }),
      prisma.expense.findMany({
        where: { createdAt: { gte: rangeStart, lt: rangeEnd } },
        select: { amountCents: true, category: true },
      }),
      prisma.reservation.aggregate({
        where: {
          createdAt: { gte: rangeStart, lt: rangeEnd },
          depositCents: { gt: 0 },
        },
        _sum: { depositCents: true },
      }),
      prisma.reservation.findMany({
        where: {
          status: { in: ["CONFIRMADA", "SENIADA"] },
          checkIn: { lt: rangeEnd },
          checkOut: { gt: rangeStart },
        },
        select: { checkIn: true, checkOut: true },
      }),
      prisma.lodging.count({ where: { active: true } }),
    ]);

  const salesByMethod: Record<string, number> = {};
  let salesTotal = 0;
  for (const s of sales) {
    salesByMethod[s.paymentMethod] = (salesByMethod[s.paymentMethod] ?? 0) + s.totalCents;
    salesTotal += s.totalCents;
  }

  const expensesByCategory: Record<string, number> = {};
  let expensesTotal = 0;
  for (const e of expenses) {
    const key = e.category?.trim() || "Sin categoría";
    expensesByCategory[key] = (expensesByCategory[key] ?? 0) + e.amountCents;
    expensesTotal += e.amountCents;
  }

  const depositsTotal = deposits._sum.depositCents ?? 0;

  const nightsSold = reservations.reduce(
    (sum, r) => sum + overlapNights(r.checkIn, r.checkOut, rangeStart, rangeEnd),
    0
  );
  const nightsAvailable = activeLodgings * daysInMonth;
  const occupancyRate = nightsAvailable > 0 ? (nightsSold / nightsAvailable) * 100 : 0;

  const netCents = salesTotal + depositsTotal - expensesTotal;

  return (
    <div className="flex flex-col gap-8 print:text-black">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-stone-900">
            Reporte mensual
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Resumen listo para compartir con el contador.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/admin/reportes?month=${monthParam(prevMonth.getFullYear(), prevMonth.getMonth())}`}
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-600 hover:bg-stone-100"
          >
            ← Mes anterior
          </Link>
          <Link
            href={`/admin/reportes?month=${monthParam(nextMonth.getFullYear(), nextMonth.getMonth())}`}
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-600 hover:bg-stone-100"
          >
            Mes siguiente →
          </Link>
          <PrintButton />
        </div>
      </div>

      <div>
        <h2 className="font-serif text-xl font-semibold text-stone-900">
          {monthLabel(year, month)}
        </h2>
        <p className="text-sm text-stone-500">Camping Río Grande · Villa Yacanto, Calamuchita</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Kpi label="Ventas proveeduría" cents={salesTotal} />
        <Kpi label="Señas de reservas" cents={depositsTotal} />
        <Kpi label="Gastos" cents={expensesTotal} negative />
        <Kpi label="Resultado neto" cents={netCents} highlight />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <h3 className="mb-3 text-sm font-semibold text-stone-700">
            Ventas por medio de pago
          </h3>
          {sales.length === 0 ? (
            <p className="text-sm text-stone-400">Sin ventas en este mes.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-stone-100">
              {Object.entries(salesByMethod).map(([method, cents]) => (
                <li key={method} className="flex items-center justify-between py-2 text-sm">
                  <span className="text-stone-600">{PAYMENT_LABEL[method] ?? method}</span>
                  <span className="font-semibold tabular-nums text-stone-900">
                    {formatMoney(cents)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <h3 className="mb-3 text-sm font-semibold text-stone-700">
            Gastos por categoría
          </h3>
          {expenses.length === 0 ? (
            <p className="text-sm text-stone-400">Sin gastos cargados este mes.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-stone-100">
              {Object.entries(expensesByCategory).map(([category, cents]) => (
                <li key={category} className="flex items-center justify-between py-2 text-sm">
                  <span className="text-stone-600">{category}</span>
                  <span className="font-semibold tabular-nums text-stone-900">
                    {formatMoney(cents)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <h3 className="mb-3 text-sm font-semibold text-stone-700">Ocupación del mes</h3>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="font-serif text-2xl font-semibold text-stone-900">{nightsSold}</p>
            <p className="text-xs text-stone-500">Noches vendidas</p>
          </div>
          <div>
            <p className="font-serif text-2xl font-semibold text-stone-900">{nightsAvailable}</p>
            <p className="text-xs text-stone-500">Noches disponibles</p>
          </div>
          <div>
            <p className="font-serif text-2xl font-semibold text-emerald-700">
              {occupancyRate.toFixed(0)}%
            </p>
            <p className="text-xs text-stone-500">Ocupación</p>
          </div>
        </div>
      </div>

      <p className="text-xs text-stone-400 print:hidden">
        Este resumen se genera al momento con los datos cargados hasta hoy. Para
        el detalle completo de movimientos, usá{" "}
        <Link href="/admin/proveeduria/ventas" className="underline">
          Ventas
        </Link>{" "}
        o{" "}
        <Link href="/admin/reservas" className="underline">
          Reservas
        </Link>{" "}
        con exportar a CSV.
      </p>
    </div>
  );
}

function Kpi({
  label,
  cents,
  negative,
  highlight,
}: {
  label: string;
  cents: number;
  negative?: boolean;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        highlight ? "border-emerald-200 bg-emerald-50" : "border-stone-200 bg-white"
      }`}
    >
      <p
        className={`font-serif text-2xl font-semibold tabular-nums ${
          negative && cents > 0 ? "text-red-600" : "text-stone-900"
        }`}
      >
        {negative && cents > 0 ? "− " : ""}
        {formatMoney(cents)}
      </p>
      <p className="mt-0.5 text-xs text-stone-500">{label}</p>
    </div>
  );
}
