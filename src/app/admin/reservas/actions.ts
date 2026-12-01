"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { parseDate, findOverlap } from "@/lib/availability";
import type { $Enums } from "@prisma/client";

export type ReservationFormState = { error?: string };

function parseMoneyToCents(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return 0;
  const normalized = trimmed.replace(/\./g, "").replace(",", ".");
  const value = Number(normalized);
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100);
}

export async function createReservation(
  _prev: ReservationFormState,
  formData: FormData
): Promise<ReservationFormState> {
  const session = await getSession();
  if (!session) return { error: "Tu sesión expiró. Volvé a ingresar." };

  const guestName = String(formData.get("guestName") ?? "").trim();
  const contact = String(formData.get("contact") ?? "").trim();
  const lodgingId = String(formData.get("lodgingId") ?? "");
  const guests = Number(formData.get("guests") ?? 1);
  const checkIn = parseDate(String(formData.get("checkIn") ?? ""));
  const checkOut = parseDate(String(formData.get("checkOut") ?? ""));
  const depositCents = parseMoneyToCents(String(formData.get("deposit") ?? ""));
  const notes = String(formData.get("notes") ?? "").trim();

  if (!guestName) return { error: "El nombre del huésped es obligatorio." };
  if (!lodgingId) return { error: "Elegí un alojamiento." };
  if (!checkIn || !checkOut) return { error: "Las fechas no son válidas." };
  if (checkOut <= checkIn) {
    return { error: "El check-out debe ser posterior al check-in." };
  }
  if (depositCents === null) return { error: "La seña no es válida." };
  if (!Number.isFinite(guests) || guests < 1) {
    return { error: "La cantidad de huéspedes no es válida." };
  }

  const overlap = await findOverlap(lodgingId, checkIn, checkOut);
  if (overlap) {
    return {
      error: `Ese alojamiento ya tiene una reserva que se superpone (${overlap.guestName}, del ${overlap.checkIn.toLocaleDateString(
        "es-AR"
      )} al ${overlap.checkOut.toLocaleDateString("es-AR")}).`,
    };
  }

  await prisma.reservation.create({
    data: {
      guestName,
      contact: contact || null,
      lodgingId,
      guests: Math.round(guests),
      checkIn,
      checkOut,
      depositCents,
      notes: notes || null,
      createdById: session.sub,
    },
  });

  revalidatePath("/admin/reservas");
  revalidatePath("/admin");
  redirect("/admin/reservas");
}

export async function updateReservation(
  _prev: ReservationFormState,
  formData: FormData
): Promise<ReservationFormState> {
  const session = await getSession();
  if (!session) return { error: "Tu sesión expiró. Volvé a ingresar." };

  const id = String(formData.get("id") ?? "");
  const guestName = String(formData.get("guestName") ?? "").trim();
  const contact = String(formData.get("contact") ?? "").trim();
  const lodgingId = String(formData.get("lodgingId") ?? "");
  const guests = Number(formData.get("guests") ?? 1);
  const checkIn = parseDate(String(formData.get("checkIn") ?? ""));
  const checkOut = parseDate(String(formData.get("checkOut") ?? ""));
  const depositCents = parseMoneyToCents(String(formData.get("deposit") ?? ""));
  const notes = String(formData.get("notes") ?? "").trim();

  if (!id) return { error: "Reserva inválida." };
  if (!guestName) return { error: "El nombre del huésped es obligatorio." };
  if (!lodgingId) return { error: "Elegí un alojamiento." };
  if (!checkIn || !checkOut) return { error: "Las fechas no son válidas." };
  if (checkOut <= checkIn) {
    return { error: "El check-out debe ser posterior al check-in." };
  }
  if (depositCents === null) return { error: "La seña no es válida." };
  if (!Number.isFinite(guests) || guests < 1) {
    return { error: "La cantidad de huéspedes no es válida." };
  }

  const overlap = await findOverlap(lodgingId, checkIn, checkOut, id);
  if (overlap) {
    return {
      error: `Ese alojamiento ya tiene una reserva que se superpone (${overlap.guestName}, del ${overlap.checkIn.toLocaleDateString(
        "es-AR"
      )} al ${overlap.checkOut.toLocaleDateString("es-AR")}).`,
    };
  }

  await prisma.reservation.update({
    where: { id },
    data: {
      guestName,
      contact: contact || null,
      lodgingId,
      guests: Math.round(guests),
      checkIn,
      checkOut,
      depositCents,
      notes: notes || null,
    },
  });

  revalidatePath("/admin/reservas");
  revalidatePath("/admin");
  redirect("/admin/reservas");
}

export async function updateReservationStatus(
  id: string,
  status: $Enums.ReservationStatus
) {
  await prisma.reservation.update({ where: { id }, data: { status } });
  revalidatePath("/admin/reservas");
  revalidatePath("/admin");
}

export async function markAlertNotified(id: string) {
  const session = await getSession();
  if (!session) return;
  await prisma.availabilityAlert.update({
    where: { id },
    data: { notifiedAt: new Date() },
  });
  revalidatePath("/admin/reservas");
}

export async function dismissAlert(id: string) {
  const session = await getSession();
  if (!session) return;
  await prisma.availabilityAlert.delete({ where: { id } });
  revalidatePath("/admin/reservas");
}
