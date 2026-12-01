import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EditProductForm } from "./edit-product-form";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, audits] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.productAudit.findMany({
      where: { productId: id },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: { user: { select: { name: true } } },
    }),
  ]);
  if (!product) notFound();

  return (
    <div className="flex max-w-xl flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-stone-900">
          Editar producto
        </h1>
        <p className="mt-1 text-sm text-stone-500">{product.name}</p>
      </div>
      <EditProductForm
        product={{
          id: product.id,
          name: product.name,
          barcode: product.barcode ?? "",
          unit: product.unit,
          price: (product.priceCents / 100).toString(),
          stock: product.stock,
          active: product.active,
          imageUrl: product.imageUrl,
        }}
      />

      <div>
        <h2 className="mb-2 text-sm font-semibold text-stone-700">
          Historial de cambios
        </h2>
        {audits.length === 0 ? (
          <p className="text-sm text-stone-400">Sin cambios registrados todavía.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-stone-100 rounded-xl border border-stone-200 bg-white">
            {audits.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                <span className="text-stone-600">
                  <span className="font-medium text-stone-800">
                    {a.user?.name ?? "Sistema"}
                  </span>{" "}
                  {a.details}
                </span>
                <span className="shrink-0 text-xs text-stone-400">
                  {a.createdAt.toLocaleDateString("es-AR")}{" "}
                  {a.createdAt.toLocaleTimeString("es-AR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
