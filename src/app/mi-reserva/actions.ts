"use server";

import { prisma } from "@/lib/prisma";

export type ReservationLookupResult = {
  id: string;
  guestName: string;
  lodgingName: string;
  checkIn: string;
  checkOut: string;
  status: string;
  depositCents: number;
};

export type LookupState = {
  error?: string;
  results?: ReservationLookupResult[];
  searched?: boolean;
};

export async function lookupReservations(
  _prev: LookupState,
  formData: FormData
): Promise<LookupState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email || !email.includes("@")) {
    return { error: "Ingresá el email que usaste para reservar." };
  }

  const reservations = await prisma.reservation.findMany({
    where: { contact: { contains: email, mode: "insensitive" } },
    orderBy: { checkIn: "desc" },
    include: { lodging: { select: { name: true } } },
    take: 20,
  });

  return {
    searched: true,
    results: reservations.map((r) => ({
      id: r.id,
      guestName: r.guestName,
      lodgingName: r.lodging.name,
      checkIn: r.checkIn.toISOString(),
      checkOut: r.checkOut.toISOString(),
      status: r.status,
      depositCents: r.depositCents,
    })),
  };
}
