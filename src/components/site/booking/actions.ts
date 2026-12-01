"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { parseDate, findOverlap } from "@/lib/availability";
import { totalForStay } from "@/lib/pricing";

export type LodgingAvailability = {
  id: string;
  name: string;
  type: string;
  capacity: number;
  available: boolean;
  totalCents: number;
};

export async function checkAvailability(
  checkInRaw: string,
  checkOutRaw: string
): Promise<{ error?: string; results?: LodgingAvailability[] }> {
  const checkIn = parseDate(checkInRaw);
  const checkOut = parseDate(checkOutRaw);

  if (!checkIn || !checkOut) return { error: "Elegí las dos fechas." };
  if (checkOut <= checkIn) {
    return { error: "El check-out debe ser posterior al check-in." };
  }

  const lodgings = await prisma.lodging.findMany({
    where: { active: true },
    include: {
      reservations: {
        where: {
          status: { not: "CANCELADA" },
          checkIn: { lt: checkOut },
          checkOut: { gt: checkIn },
        },
        select: { id: true },
      },
    },
  });

  const collator = new Intl.Collator("es-AR", { numeric: true });
  const results = await Promise.all(
    lodgings.map(async (l) => ({
      id: l.id,
      name: l.name,
      type: l.type,
      capacity: l.capacity,
      available: l.reservations.length === 0,
      totalCents: await totalForStay(l, checkIn, checkOut),
    }))
  );
  results.sort(
    (a, b) => a.type.localeCompare(b.type) || collator.compare(a.name, b.name)
  );

  return { results };
}

export type DayAvailability = {
  date: string;
  byType: Record<string, { free: number; total: number }>;
};

const OVERVIEW_DAYS = 45;

export async function getAvailabilityOverview(): Promise<DayAvailability[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const horizon = new Date(today);
  horizon.setDate(horizon.getDate() + OVERVIEW_DAYS);

  const lodgings = await prisma.lodging.findMany({
    where: { active: true },
    select: {
      id: true,
      type: true,
      reservations: {
        where: {
          status: { not: "CANCELADA" },
          checkIn: { lt: horizon },
          checkOut: { gt: today },
        },
        select: { checkIn: true, checkOut: true },
      },
    },
  });

  const totalsByType: Record<string, number> = {};
  for (const l of lodgings) {
    totalsByType[l.type] = (totalsByType[l.type] ?? 0) + 1;
  }

  const days: DayAvailability[] = [];
  for (let i = 0; i < OVERVIEW_DAYS; i++) {
    const day = new Date(today);
    day.setDate(day.getDate() + i);
    const byType: Record<string, { free: number; total: number }> = {};
    for (const type of Object.keys(totalsByType)) {
      byType[type] = { free: 0, total: totalsByType[type] };
    }
    for (const l of lodgings) {
      const occupied = l.reservations.some(
        (r) => r.checkIn <= day && r.checkOut > day
      );
      if (!occupied) byType[l.type].free += 1;
    }
    days.push({ date: day.toISOString(), byType });
  }

  return days;
}

export type BookingRequestState = { error?: string; ok?: boolean };

export async function requestReservation(
  _prev: BookingRequestState,
  formData: FormData
): Promise<BookingRequestState> {
  const guestName = String(formData.get("guestName") ?? "").trim();
  const contact = String(formData.get("contact") ?? "").trim();
  const lodgingId = String(formData.get("lodgingId") ?? "");
  const guests = Number(formData.get("guests") ?? 1);
  const checkIn = parseDate(String(formData.get("checkIn") ?? ""));
  const checkOut = parseDate(String(formData.get("checkOut") ?? ""));
  const notes = String(formData.get("notes") ?? "").trim();

  if (!guestName) return { error: "Contanos tu nombre." };
  if (!contact) return { error: "Dejanos un WhatsApp o email de contacto." };
  if (!lodgingId) return { error: "Elegí un alojamiento." };
  if (!checkIn || !checkOut) return { error: "Las fechas no son válidas." };
  if (checkOut <= checkIn) {
    return { error: "El check-out debe ser posterior al check-in." };
  }
  if (!Number.isFinite(guests) || guests < 1) {
    return { error: "La cantidad de huéspedes no es válida." };
  }

  const overlap = await findOverlap(lodgingId, checkIn, checkOut);
  if (overlap) {
    return {
      error:
        "Justo se acaba de ocupar ese alojamiento para esas fechas. Elegí otro o cambiá las fechas.",
    };
  }

  await prisma.reservation.create({
    data: {
      guestName,
      contact,
      lodgingId,
      guests: Math.round(guests),
      checkIn,
      checkOut,
      notes: notes || null,
      source: "WEB",
      status: "PENDIENTE",
    },
  });

  revalidatePath("/admin/reservas");
  revalidatePath("/admin");
  return { ok: true };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type AlertFormState = { error?: string; ok?: boolean };

export async function createAvailabilityAlert(
  _prev: AlertFormState,
  formData: FormData
): Promise<AlertFormState> {
  const email = String(formData.get("email") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const lodgingTypeRaw = String(formData.get("lodgingType") ?? "");
  const guests = Number(formData.get("guests") ?? 1);
  const checkIn = parseDate(String(formData.get("checkIn") ?? ""));
  const checkOut = parseDate(String(formData.get("checkOut") ?? ""));

  if (!EMAIL_RE.test(email)) return { error: "Dejanos un email válido." };
  if (!checkIn || !checkOut) return { error: "Las fechas no son válidas." };
  if (checkOut <= checkIn) {
    return { error: "El check-out debe ser posterior al check-in." };
  }
  if (!Number.isFinite(guests) || guests < 1) {
    return { error: "La cantidad de huéspedes no es válida." };
  }

  const lodgingType =
    lodgingTypeRaw === "PARCELA" || lodgingTypeRaw === "CABANA" || lodgingTypeRaw === "DORMI"
      ? lodgingTypeRaw
      : null;

  await prisma.availabilityAlert.create({
    data: {
      email,
      name: name || null,
      lodgingType,
      checkIn,
      checkOut,
      guests: Math.round(guests),
    },
  });

  revalidatePath("/admin/reservas");
  return { ok: true };
}
