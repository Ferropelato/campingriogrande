import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/money";
import { NewProductForm } from "./new-product-form";

function stockChip(stock: number) {
  if (stock <= 0) {
    return { label: "Agotado", className: "bg-red-50 text-red-700" };
  }
  if (stock <= 10) {
    return { label: "Bajo", className: "bg-amber-50 text-amber-700" };
  }
  return { label: "Disponible", className: "bg-emerald-50 text-emerald-700" };
}

export default async function ProductosPage() {
  const products = await prisma.product.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <div className="flex flex-col gap-7">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-stone-900">
          Productos y stock
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Cargá acá el catálogo de la proveeduría. El código de barras es el
          que lee la pistola en el punto de venta.
        </p>
      </div>

      <NewProductForm />

      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="bg-stone-50 text-left text-xs uppercase tracking-wide text-stone-500">
              <th className="px-4 py-3">Producto</th>
              <th className="px-4 py-3">Código de barras</th>
              <th className="px-4 py-3">Precio</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {products.map((p) => {
              const chip = stockChip(p.stock);
              return (
                <tr key={p.id} className={p.active ? "" : "opacity-50"}>
                  <td className="px-4 py-3 font-medium text-stone-800">
                    {p.name}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-stone-500">
                    {p.barcode ?? "—"}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {formatMoney(p.priceCents)}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {p.stock} {p.unit}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${chip.className}`}
                    >
                      {p.active ? chip.label : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/proveeduria/productos/${p.id}/edit`}
                      className="text-sm font-semibold text-emerald-700 hover:underline"
                    >
                      Editar
                    </Link>
                  </td>
                </tr>
              );
            })}
            {products.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-sm text-stone-400"
                >
                  Todavía no cargaste productos.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
