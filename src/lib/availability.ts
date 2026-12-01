import { prisma } from "@/lib/prisma";
import type { $Enums } from "@prisma/client";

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

export async function hasAvailability(
  lodgingType: $Enums.LodgingType | null,
  checkIn: Date,
  checkOut: Date
) {
  const freeLodging = await prisma.lodging.findFirst({
    where: {
      active: true,
      ...(lodgingType ? { type: lodgingType } : {}),
      reservations: {
        none: {
          status: { not: "CANCELADA" },
          checkIn: { lt: checkOut },
          checkOut: { gt: checkIn },
        },
      },
    },
    select: { id: true },
  });
  return Boolean(freeLodging);
}
