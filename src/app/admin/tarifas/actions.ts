"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { parseDate } from "@/lib/availability";
import type { $Enums } from "@prisma/client";

export type TarifaFormState = { error?: string };

function parseMoneyToCents(raw: string): number | null {
  const normalized = raw.replace(/\./g, "").replace(",", ".").trim();
  const value = Number(normalized);
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100);
}

async function requireOwner() {
  const session = await getSession();
  if (!session || session.role !== "DUENO") {
    throw new Error("Solo el dueño puede hacer esto.");
  }
  return session;
}

export async function updateLodgingPrice(
  _prev: TarifaFormState,
  formData: FormData
): Promise<TarifaFormState> {
  await requireOwner();

  const id = String(formData.get("id") ?? "");
  const priceCents = parseMoneyToCents(String(formData.get("price") ?? ""));

  if (!id) return { error: "Alojamiento inválido." };
  if (priceCents === null) return { error: "El precio no es válido." };

  await prisma.lodging.update({ where: { id }, data: { basePriceCents: priceCents } });
  revalidatePath("/admin/tarifas");
  return {};
}

export type SeasonalRateFormState = { error?: string };

export async function createSeasonalRate(
  _prev: SeasonalRateFormState,
  formData: FormData
): Promise<SeasonalRateFormState> {
  await requireOwner();

  const lodgingType = String(formData.get("lodgingType") ?? "") as $Enums.LodgingType;
  const label = String(formData.get("label") ?? "").trim();
  const startDate = parseDate(String(formData.get("startDate") ?? ""));
  const endDate = parseDate(String(formData.get("endDate") ?? ""));
  const priceCents = parseMoneyToCents(String(formData.get("price") ?? ""));

  if (!["PARCELA", "CABANA", "DORMI"].includes(lodgingType)) {
    return { error: "Elegí un tipo de alojamiento." };
  }
  if (!label) return { error: "Ponele un nombre a la temporada." };
  if (!startDate || !endDate) return { error: "Las fechas no son válidas." };
  if (endDate <= startDate) {
    return { error: "La fecha de fin debe ser posterior a la de inicio." };
  }
  if (priceCents === null) return { error: "El precio no es válido." };

  await prisma.seasonalRate.create({
    data: { lodgingType, label, startDate, endDate, priceCents },
  });
  revalidatePath("/admin/tarifas");
  return {};
}

export async function deleteSeasonalRate(id: string) {
  await requireOwner();
  await prisma.seasonalRate.delete({ where: { id } });
  revalidatePath("/admin/tarifas");
}
