import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/money";
import { deleteExpense } from "./actions";
import { NewExpenseForm } from "./new-expense-form";

function dayRange(dateStr?: string) {
  const date = dateStr ? new Date(`${dateStr}T00:00:00`) : new Date();
  if (Number.isNaN(date.getTime())) date.setTime(Date.now());
  date.setHours(0, 0, 0, 0);
  const next = new Date(date);
  next.setDate(next.getDate() + 1);
  return { start: date, end: next };
}

function toInputValue(d: Date) {
  return d.toISOString().slice(0, 10);
}

async function dayTotals(start: Date, end: Date) {
  const [sales, deposits, expenses] = await Promise.all([
    prisma.sale.aggregate({
      where: { createdAt: { gte: start, lt: end } },
      _sum: { totalCents: true },
      _count: true,
    }),
    prisma.reservation.aggregate({
      where: {
        createdAt: { gte: start, lt: end },
        depositCents: { gt: 0 },
      },
      _sum: { depositCents: true },
    }),
    prisma.expense.aggregate({
      where: { createdAt: { gte: start, lt: end } },
      _sum: { amountCents: true },
    }),
  ]);

  const salesCents = sales._sum.totalCents ?? 0;
  const depositCents = deposits._sum.depositCents ?? 0;
  const expenseCents = expenses._sum.amountCents ?? 0;

  return {
    salesCents,
    salesCount: sales._count,
    depositCents,
    expenseCents,
    netCents: salesCents + depositCents - expenseCents,
  };
}

export default async function FinanzasPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const { date } = await searchParams;
  const { start, end } = dayRange(date);

  const [totals, expenses, last7] = await Promise.all([
    dayTotals(start, end),
    prisma.expense.findMany({
      where: { createdAt: { gte: start, lt: end } },
      orderBy: { createdAt: "desc" },
    }),
    Promise.all(
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start);
        d.setDate(d.getDate() - (6 - i));
        const dEnd = new Date(d);
        dEnd.setDate(dEnd.getDate() + 1);
        return dayTotals(d, dEnd).then((t) => ({ date: d, ...t }));
      })
    ),
  ]);

  const maxNet = Math.max(1, ...last7.map((d) => Math.abs(d.netCents)));
  const isToday = toInputValue(start) === toInputValue(new Date());

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-stone-900">
            Finanzas
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Caja de {isToday ? "hoy" : start.toLocaleDateString("es-AR")}.
          </p>
        </div>
        <form className="flex items-center gap-2" action="/admin/finanzas">
          <input
            type="date"
            name="date"
            defaultValue={toInputValue(start)}
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
          />
          <button
            type="submit"
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-600 hover:bg-stone-100"
          >
            Ver
          </button>
        </form>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Kpi label="Ventas proveeduría" cents={totals.salesCents} />
        <Kpi label="Señas de reservas" cents={totals.depositCents} />
        <Kpi label="Gastos" cents={totals.expenseCents} negative />
        <Kpi label="Saldo del día" cents={totals.netCents} highlight />
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-stone-700">
          Saldo neto — últimos 7 días
        </h2>
        <div className="flex h-32 items-end gap-3">
          {last7.map((d, i) => {
            const heightPct = Math.max(
              4,
              Math.round((Math.abs(d.netCents) / maxNet) * 100)
            );
            return (
              <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <div
                  className={`w-full rounded-t-md ${
                    d.netCents < 0 ? "bg-red-400" : "bg-emerald-700"
                  }`}
                  style={{ height: `${heightPct}%` }}
                  title={formatMoney(d.netCents)}
                />
                <span className="text-[11px] text-stone-400">
                  {d.date.toLocaleDateString("es-AR", { weekday: "short" })}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <NewExpenseForm />

        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="mb-3 text-sm font-semibold text-stone-700">
            Gastos del día
          </h2>
          {expenses.length === 0 ? (
            <p className="text-sm text-stone-400">
              No se cargaron gastos para este día.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-stone-100">
              {expenses.map((e) => (
                <li key={e.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <p className="text-stone-700">{e.description}</p>
                    {e.category && (
                      <p className="text-xs text-stone-400">{e.category}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold tabular-nums text-stone-700">
                      {formatMoney(e.amountCents)}
                    </span>
                    <form action={deleteExpense.bind(null, e.id)}>
                      <button
                        type="submit"
                        className="text-xs font-semibold text-red-500 hover:underline"
                      >
                        Eliminar
                      </button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <p className="text-xs text-stone-400">
        La facturación electrónica (ARCA) todavía no está conectada — queda
        para cuando el camping tenga el CUIT, certificado digital y punto de
        venta habilitados.{" "}
        <Link href="/admin/proveeduria/ventas" className="underline">
          Ver historial de ventas
        </Link>
        .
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
        highlight
          ? "border-emerald-200 bg-emerald-50"
          : "border-stone-200 bg-white"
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
