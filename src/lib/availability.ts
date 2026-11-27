import { prisma } from "@/lib/prisma";

export function parseDate(raw: string): Date | null {
  if (!raw) return null;
  const date = new Date(`${raw}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export async function findOverlap(
  lodgingId: string,
  checkIn: Date,
  checkOut: Date,
  excludeId?: string
) {
  return prisma.reservation.findFirst({
    where: {
      lodgingId,
      status: { not: "CANCELADA" },
      checkIn: { lt: checkOut },
      checkOut: { gt: checkIn },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
  });
}
