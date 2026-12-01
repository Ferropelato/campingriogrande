import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/money";
import { getSession } from "@/lib/auth";

const PAYMENT_LABEL: Record<string, string> = {
  EFECTIVO: "Efectivo",
  TARJETA_QR: "Tarjeta / QR",
  A_CUENTA: "A la parcela/cabaña",
};

export default async function VentasPage({
  searchParams,
}: {
  searchParams: Promise<{ cajero?: string }>;
}) {
  const session = await getSession();
  const isOwner = session?.role === "DUENO";
  const { cajero } = await searchParams;
  const effectiveUserId = isOwner ? cajero || undefined : session?.sub;

  const [sales, users, shifts] = await Promise.all([
    prisma.sale.findMany({
      where: effectiveUserId ? { soldById: effectiveUserId } : undefined,
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        soldBy: { select: { name: true } },
        items: { include: { product: { select: { name: true, unit: true } } } },
      },
    }),
    isOwner
      ? prisma.user.findMany({
          select: { id: true, name: true },
          orderBy: { name: "asc" },
        })
      : Promise.resolve([]),
    prisma.cashShift.findMany({
      where: effectiveUserId ? { userId: effectiveUserId } : undefined,
      orderBy: { openedAt: "desc" },
      take: 15,
      include: {
        user: { select: { name: true } },
        sales: { select: { totalCents: true, paymentMethod: true } },
      },
    }),
  ]);

  const todayTotal = sales
    .filter((s) => isToday(s.createdAt))
    .reduce((sum, s) => sum + s.totalCents, 0);

  const title = !isOwner
    ? "Mi caja"
    : effectiveUserId
    ? `Caja de ${users.find((u) => u.id === effectiveUserId)?.name ?? ""}`
    : "Historial de ventas";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-stone-900">
            {title}
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Últimas {sales.length} ventas · Caja de hoy:{" "}
            <span className="font-semibold text-stone-700">
              {formatMoney(todayTotal)}
            </span>
          </p>
        </div>

        {isOwner && (
          <form className="flex gap-2" action="/admin/proveeduria/ventas">
            <select
              name="cajero"
              defaultValue={cajero ?? ""}
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
            >
              <option value="">Todos los vendedores</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-600 hover:bg-stone-100"
            >
              Ver
            </button>
          </form>
        )}
      </div>

      <form
        className="flex flex-wrap items-end gap-2 rounded-xl border border-stone-200 bg-white p-3"
        action="/admin/proveeduria/ventas/export"
      >
        {effectiveUserId && <input type="hidden" name="cajero" value={effectiveUserId} />}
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

      {sales.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-10 text-center text-sm text-stone-400">
          Todavía no se registró ninguna venta.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {sales.map((sale) => (
            <details
              key={sale.id}
              className="group rounded-xl border border-stone-200 bg-white open:shadow-sm"
            >
              <summary className="flex cursor-pointer list-none items-center gap-4 px-4 py-3 text-sm">
                <span className="w-36 shrink-0 text-stone-500">
                  {formatDateTime(sale.createdAt)}
                </span>
                <span className="flex-1 truncate text-stone-700">
                  {sale.items.length} producto
                  {sale.items.length === 1 ? "" : "s"} · {sale.soldBy.name}
                </span>
                <span className="shrink-0 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-600">
                  {PAYMENT_LABEL[sale.paymentMethod] ?? sale.paymentMethod}
                </span>
                <span className="w-24 shrink-0 text-right font-semibold tabular-nums text-stone-900">
                  {formatMoney(sale.totalCents)}
                </span>
              </summary>
              <div className="border-t border-stone-100 px-4 py-3">
                <ul className="flex flex-col divide-y divide-stone-50 text-sm">
                  {sale.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between py-1.5"
                    >
                      <span className="text-stone-600">
                        {item.quantity}x {item.product.name}
                      </span>
                      <span className="tabular-nums text-stone-500">
                        {formatMoney(item.unitPriceCents * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          ))}
        </div>
      )}

      <div>
        <h2 className="mb-3 text-sm font-semibold text-stone-700">
          Historial de apertura/cierre de caja
        </h2>
        {shifts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-6 text-center text-sm text-stone-400">
            Todavía no hay cajas registradas.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="bg-stone-50 text-left text-xs uppercase tracking-wide text-stone-500">
                  <th className="px-4 py-3">Cajero</th>
                  <th className="px-4 py-3">Apertura</th>
                  <th className="px-4 py-3">Cierre</th>
                  <th className="px-4 py-3">Inicial</th>
                  <th className="px-4 py-3">Contado</th>
                  <th className="px-4 py-3">Diferencia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {shifts.map((s) => {
                  const cashSalesCents = s.sales
                    .filter((sale) => sale.paymentMethod === "EFECTIVO")
                    .reduce((sum, sale) => sum + sale.totalCents, 0);
                  const expectedCents = s.openingCents + cashSalesCents;
                  const diff =
                    s.countedCents !== null ? s.countedCents - expectedCents : null;
                  return (
                    <tr key={s.id}>
                      <td className="px-4 py-3 text-stone-700">{s.user.name}</td>
                      <td className="px-4 py-3 tabular-nums text-stone-600">
                        {formatDateTime(s.openedAt)}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-stone-600">
                        {s.closedAt ? (
                          formatDateTime(s.closedAt)
                        ) : (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                            Abierta
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-stone-600">
                        {formatMoney(s.openingCents)}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-stone-600">
                        {s.countedCents !== null ? formatMoney(s.countedCents) : "—"}
                      </td>
                      <td
                        className={`px-4 py-3 tabular-nums font-semibold ${
                          diff === null
                            ? "text-stone-400"
                            : diff === 0
                            ? "text-emerald-700"
                            : "text-red-600"
                        }`}
                      >
                        {diff !== null ? formatMoney(diff) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function isToday(date: Date) {
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

function formatDateTime(date: Date) {
  return (
    date.toLocaleDateString("es-AR") +
    " " +
    date.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })
  );
}
