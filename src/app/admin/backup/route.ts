import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "DUENO") {
    return new Response("No autorizado", { status: 401 });
  }

  const [
    users,
    lodgings,
    seasonalRates,
    products,
    productAudits,
    sales,
    saleItems,
    reservations,
    availabilityAlerts,
    expenses,
    cashShifts,
  ] = await Promise.all([
    prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, active: true, createdAt: true },
    }),
    prisma.lodging.findMany(),
    prisma.seasonalRate.findMany(),
    prisma.product.findMany(),
    prisma.productAudit.findMany(),
    prisma.sale.findMany(),
    prisma.saleItem.findMany(),
    prisma.reservation.findMany(),
    prisma.availabilityAlert.findMany(),
    prisma.expense.findMany(),
    prisma.cashShift.findMany(),
  ]);

  const backup = {
    generatedAt: new Date().toISOString(),
    camping: "Camping Río Grande",
    users,
    lodgings,
    seasonalRates,
    products,
    productAudits,
    sales,
    saleItems,
    reservations,
    availabilityAlerts,
    expenses,
    cashShifts,
  };

  const filename = `backup-camping-rio-grande-${new Date().toISOString().slice(0, 10)}.json`;

  return new Response(JSON.stringify(backup, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
