import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { csvResponse } from "@/lib/csv";
import { formatMoney } from "@/lib/money";

const PAYMENT_LABEL: Record<string, string> = {
  EFECTIVO: "Efectivo",
  TARJETA_QR: "Tarjeta / QR",
  A_CUENTA: "A la parcela/cabaña",
};

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return new Response("No autorizado", { status: 401 });

  const isOwner = session.role === "DUENO";
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const cajero = searchParams.get("cajero");

  const createdAt: { gte?: Date; lte?: Date } = {};
  if (from) createdAt.gte = new Date(`${from}T00:00:00`);
  if (to) createdAt.lte = new Date(`${to}T23:59:59`);

  const effectiveUserId = isOwner ? cajero || undefined : session.sub;

  const sales = await prisma.sale.findMany({
    where: {
      ...(from || to ? { createdAt } : {}),
      ...(effectiveUserId ? { soldById: effectiveUserId } : {}),
    },
    orderBy: { createdAt: "asc" },
    include: {
      soldBy: { select: { name: true } },
      items: { include: { product: { select: { name: true } } } },
    },
  });

  const rows: string[][] = [
    ["Fecha", "Hora", "Vendedor", "Productos", "Medio de pago", "Total"],
  ];
  for (const s of sales) {
    rows.push([
      s.createdAt.toLocaleDateString("es-AR"),
      s.createdAt.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }),
      s.soldBy.name,
      s.items.map((i) => `${i.quantity}x ${i.product.name}`).join(" | "),
      PAYMENT_LABEL[s.paymentMethod] ?? s.paymentMethod,
      formatMoney(s.totalCents),
    ]);
  }

  return csvResponse("ventas.csv", rows);
}
