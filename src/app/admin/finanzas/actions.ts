"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export type ExpenseFormState = { error?: string };

function parseMoneyToCents(raw: string): number | null {
  const normalized = raw.trim().replace(/\./g, "").replace(",", ".");
  const value = Number(normalized);
  if (!Number.isFinite(value) || value <= 0) return null;
  return Math.round(value * 100);
}

export async function createExpense(
  _prev: ExpenseFormState,
  formData: FormData
): Promise<ExpenseFormState> {
  const session = await getSession();
  if (!session) return { error: "Tu sesión expiró. Volvé a ingresar." };

  const description = String(formData.get("description") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const amountCents = parseMoneyToCents(String(formData.get("amount") ?? ""));

  if (!description) return { error: "Describí el gasto." };
  if (amountCents === null) {
    return { error: "El monto no es válido." };
  }

  await prisma.expense.create({
    data: {
      description,
      category: category || null,
      amountCents,
      createdById: session.sub,
    },
  });

  revalidatePath("/admin/finanzas");
  revalidatePath("/admin");
  return {};
}

export async function deleteExpense(id: string) {
  await prisma.expense.delete({ where: { id } });
  revalidatePath("/admin/finanzas");
  revalidatePath("/admin");
}
