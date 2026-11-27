import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/money";

const PAYMENT_LABEL: Record<string, string> = {
  EFECTIVO: "Efectivo",
  TARJETA_QR: "Tarjeta / QR",
  A_CUENTA: "A la parcela/cabaña",
};

export default async function VentasPage() {
  const sales = await prisma.sale.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      soldBy: { select: { name: true } },
      items: { include: { product: { select: { name: true, unit: true } } } },
    },
  });

  const todayTotal = sales
    .filter((s) => isToday(s.createdAt))
    .reduce((sum, s) => sum + s.totalCents, 0);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-stone-900">
          Historial de ventas
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Últimas {sales.length} ventas de la proveeduría · Caja de hoy:{" "}
          <span className="font-semibold text-stone-700">
            {formatMoney(todayTotal)}
          </span>
        </p>
      </div>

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
