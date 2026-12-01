"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getOpenShift, parseMoneyToCents } from "@/lib/caja";

export type CajaFormState = { error?: string };

export async function openShift(
  _prev: CajaFormState,
  formData: FormData
): Promise<CajaFormState> {
  const session = await getSession();
  if (!session) return { error: "Tu sesión expiró. Volvé a ingresar." };

  const existing = await getOpenShift(session.sub);
  if (existing) return { error: "Ya tenés una caja abierta." };

  const openingCents = parseMoneyToCents(String(formData.get("opening") ?? ""));
  if (openingCents === null) return { error: "El monto inicial no es válido." };

  await prisma.cashShift.create({
    data: { userId: session.sub, openingCents },
  });

  revalidatePath("/admin/proveeduria/pos");
  revalidatePath("/admin/proveeduria/ventas");
  return {};
}

export async function closeShift(
  _prev: CajaFormState,
  formData: FormData
): Promise<CajaFormState> {
  const session = await getSession();
  if (!session) return { error: "Tu sesión expiró. Volvé a ingresar." };

  const shift = await getOpenShift(session.sub);
  if (!shift) return { error: "No tenés una caja abierta." };

  const countedCents = parseMoneyToCents(String(formData.get("counted") ?? ""));
  if (countedCents === null) return { error: "El monto contado no es válido." };

  const notes = String(formData.get("notes") ?? "").trim();

  await prisma.cashShift.update({
    where: { id: shift.id },
    data: { closedAt: new Date(), countedCents, notes: notes || null },
  });

  revalidatePath("/admin/proveeduria/pos");
  revalidatePath("/admin/proveeduria/ventas");
  return {};
}
