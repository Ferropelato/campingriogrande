import { prisma } from "@/lib/prisma";
import type { $Enums } from "@prisma/client";

export async function totalForStay(
  lodging: { type: $Enums.LodgingType; basePriceCents: number },
  checkIn: Date,
  checkOut: Date
): Promise<number> {
  const seasons = await prisma.seasonalRate.findMany({
    where: {
      lodgingType: lodging.type,
      startDate: { lt: checkOut },
      endDate: { gt: checkIn },
    },
    orderBy: { createdAt: "desc" },
  });

  let total = 0;
  const day = new Date(checkIn);
  while (day < checkOut) {
    const season = seasons.find((s) => s.startDate <= day && s.endDate > day);
    total += season ? season.priceCents : lodging.basePriceCents;
    day.setDate(day.getDate() + 1);
  }
  return total;
}
