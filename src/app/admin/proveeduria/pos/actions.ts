"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getOpenShift } from "@/lib/caja";
import type { $Enums } from "@prisma/client";

export type ChargeItem = { productId: string; quantity: number };

export type SaleReceipt = {
  id: string;
  createdAt: string;
  totalCents: number;
  paymentMethod: $Enums.PaymentMethod;
  cashierName: string;
  items: { name: string; quantity: number; unitPriceCents: number }[];
};

export type ChargeResult =
  | { ok: true; sale: SaleReceipt }
  | { ok: false; error: string };

export async function charge(
  items: ChargeItem[],
  paymentMethod: $Enums.PaymentMethod
): Promise<ChargeResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, error: "Tu sesión expiró. Volvé a ingresar." };
  }
  if (items.length === 0) {
    return { ok: false, error: "No hay productos para cobrar." };
  }

  const shift = await getOpenShift(session.sub);
  if (!shift) {
    return { ok: false, error: "Abrí la caja antes de cobrar." };
  }

  try {
    const sale = await prisma.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: { id: { in: items.map((i) => i.productId) } },
      });

      const byId = new Map(products.map((p) => [p.id, p]));
      let totalCents = 0;
      const lines: {
        productId: string;
        name: string;
        quantity: number;
        unitPriceCents: number;
      }[] = [];

      for (const item of items) {
        const product = byId.get(item.productId);
        if (!product || !product.active) {
          throw new Error(`Producto no disponible.`);
        }
        if (product.stock < item.quantity) {
          throw new Error(`Sin stock suficiente de "${product.name}".`);
        }
        totalCents += product.priceCents * item.quantity;
        lines.push({
          productId: product.id,
          name: product.name,
          quantity: item.quantity,
          unitPriceCents: product.priceCents,
        });
      }

      const created = await tx.sale.create({
        data: {
          totalCents,
          paymentMethod,
          soldById: session.sub,
          cashShiftId: shift.id,
          items: {
            create: lines.map((l) => ({
              productId: l.productId,
              quantity: l.quantity,
              unitPriceCents: l.unitPriceCents,
            })),
          },
        },
      });

      for (const line of lines) {
        await tx.product.update({
          where: { id: line.productId },
          data: { stock: { decrement: line.quantity } },
        });
      }

      return { created, lines, totalCents };
    });

    revalidatePath("/admin/proveeduria/pos");
    revalidatePath("/admin/proveeduria/productos");
    revalidatePath("/admin");

    return {
      ok: true,
      sale: {
        id: sale.created.id,
        createdAt: sale.created.createdAt.toISOString(),
        totalCents: sale.totalCents,
        paymentMethod,
        cashierName: session.name,
        items: sale.lines.map((l) => ({
          name: l.name,
          quantity: l.quantity,
          unitPriceCents: l.unitPriceCents,
        })),
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "No se pudo cobrar la venta.";
    return { ok: false, error: message };
  }
}
