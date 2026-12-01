import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getOpenShift } from "@/lib/caja";
import { PosClient } from "./pos-client";
import { OpenShiftForm } from "../caja/open-shift-form";
import { CloseShiftBar } from "../caja/close-shift-bar";

export default async function PosPage() {
  const session = await getSession();
  if (!session) return null;

  const [products, shift] = await Promise.all([
    prisma.product.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    getOpenShift(session.sub),
  ]);

  let shiftInfo:
    | {
        openedAt: string;
        openingCents: number;
        cashSalesCents: number;
        cardSalesCents: number;
        accountSalesCents: number;
        salesCount: number;
        expectedCents: number;
      }
    | null = null;

  function sumByMethod(
    sales: { paymentMethod: string; totalCents: number }[],
    method: string
  ) {
    return sales
      .filter((s) => s.paymentMethod === method)
      .reduce((sum, s) => sum + s.totalCents, 0);
  }

  if (shift) {
    const sales = await prisma.sale.findMany({ where: { cashShiftId: shift.id } });
    const cashSalesCents = sumByMethod(sales, "EFECTIVO");
    shiftInfo = {
      openedAt: shift.openedAt.toISOString(),
      openingCents: shift.openingCents,
      cashSalesCents,
      cardSalesCents: sumByMethod(sales, "TARJETA_QR"),
      accountSalesCents: sumByMethod(sales, "A_CUENTA"),
      salesCount: sales.length,
      expectedCents: shift.openingCents + cashSalesCents,
    };
  }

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

      {shiftInfo ? <CloseShiftBar {...shiftInfo} /> : <OpenShiftForm />}

      {shiftInfo && (
        <PosClient
          products={products.map((p) => ({
            id: p.id,
            name: p.name,
            barcode: p.barcode,
            unit: p.unit,
            priceCents: p.priceCents,
            stock: p.stock,
            imageUrl: p.imageUrl,
          }))}
        />
      )}
    </div>
  );
}
