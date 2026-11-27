import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EditProductForm } from "./edit-product-form";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });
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
        }}
      />
    </div>
  );
}
