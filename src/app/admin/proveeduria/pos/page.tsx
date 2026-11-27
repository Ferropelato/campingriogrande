import { prisma } from "@/lib/prisma";
import { PosClient } from "./pos-client";

export default async function PosPage() {
  const products = await prisma.product.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-stone-900">
          Punto de venta — Proveeduría
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Escaneá un producto con la pistola lectora: el campo de abajo ya
          está esperando el código.
        </p>
      </div>

      <PosClient
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          barcode: p.barcode,
          unit: p.unit,
          priceCents: p.priceCents,
          stock: p.stock,
        }))}
      />
    </div>
  );
}
