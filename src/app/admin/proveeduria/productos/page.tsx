import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/money";
import { getSession } from "@/lib/auth";
import { NewProductForm } from "./new-product-form";
import { AddStockForm } from "./add-stock-form";

function stockChip(stock: number) {
  if (stock <= 0) {
    return { label: "Agotado", className: "bg-red-50 text-red-700" };
  }
  if (stock <= 10) {
    return { label: "Bajo", className: "bg-amber-50 text-amber-700" };
  }
  return { label: "Disponible", className: "bg-emerald-50 text-emerald-700" };
}

export default async function ProductosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const session = await getSession();
  const isOwner = session?.role === "DUENO";
  const { q } = await searchParams;
  const search = q?.trim() ?? "";

  const products = await prisma.product.findMany({
    where: search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { barcode: { contains: search, mode: "insensitive" } },
          ],
        }
      : undefined,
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
          {!isOwner && (
            <>
              {" "}
              Podés agregar productos nuevos y sumar stock cuando llega
              mercadería; para cambiar precios o corregir stock hablá con el
              dueño.
            </>
          )}
        </p>
      </div>

      <NewProductForm />

      <form className="flex gap-2" action="/admin/proveeduria/productos">
        <input
          type="search"
          name="q"
          defaultValue={search}
          placeholder="Buscar por nombre o código de barras…"
          className="w-full max-w-sm rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
        />
        {search && (
          <Link
            href="/admin/proveeduria/productos"
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-600 hover:bg-stone-100"
          >
            Limpiar
          </Link>
        )}
      </form>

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
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      {p.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element -- user-uploaded data URL, next/image can't optimize these
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="h-9 w-9 shrink-0 rounded-md object-cover"
                        />
                      ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-stone-100 text-sm">
                          📦
                        </div>
                      )}
                      <span className="font-medium text-stone-800">{p.name}</span>
                    </div>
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
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-3">
                      <AddStockForm productId={p.id} />
                      {isOwner && (
                        <Link
                          href={`/admin/proveeduria/productos/${p.id}/edit`}
                          className="text-sm font-semibold text-emerald-700 hover:underline"
                        >
                          Editar
                        </Link>
                      )}
                    </div>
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
                  {search
                    ? `Sin resultados para "${search}".`
                    : "Todavía no cargaste productos."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
