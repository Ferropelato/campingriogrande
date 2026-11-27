"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export type ProductFormState = { error?: string };

function parsePriceToCents(raw: string): number | null {
  const normalized = raw.replace(/\./g, "").replace(",", ".").trim();
  const value = Number(normalized);
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100);
}

export async function createProduct(
  _prev: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  const session = await getSession();
  if (!session) return { error: "Tu sesión expiró. Volvé a ingresar." };

  const name = String(formData.get("name") ?? "").trim();
  const barcode = String(formData.get("barcode") ?? "").trim();
  const unit = String(formData.get("unit") ?? "unidad").trim() || "unidad";
  const priceCents = parsePriceToCents(String(formData.get("price") ?? ""));
  const stock = Number(formData.get("stock") ?? 0);

  if (!name) return { error: "El nombre es obligatorio." };
  if (priceCents === null) return { error: "El precio no es válido." };
  if (!Number.isFinite(stock) || stock < 0) {
    return { error: "El stock no es válido." };
  }

  try {
    await prisma.product.create({
      data: {
        name,
        barcode: barcode || null,
        unit,
        priceCents,
        stock: Math.round(stock),
      },
    });
  } catch {
    return { error: "Ya existe un producto con ese código de barras." };
  }

  revalidatePath("/admin/proveeduria/productos");
  return {};
}

export async function updateProduct(
  _prev: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  const session = await getSession();
  if (!session || session.role !== "DUENO") {
    return { error: "Solo el dueño puede editar un producto." };
  }

  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const barcode = String(formData.get("barcode") ?? "").trim();
  const unit = String(formData.get("unit") ?? "unidad").trim() || "unidad";
  const priceCents = parsePriceToCents(String(formData.get("price") ?? ""));
  const stock = Number(formData.get("stock") ?? 0);
  const active = formData.get("active") === "on";

  if (!id) return { error: "Producto inválido." };
  if (!name) return { error: "El nombre es obligatorio." };
  if (priceCents === null) return { error: "El precio no es válido." };
  if (!Number.isFinite(stock) || stock < 0) {
    return { error: "El stock no es válido." };
  }

  try {
    await prisma.product.update({
      where: { id },
      data: {
        name,
        barcode: barcode || null,
        unit,
        priceCents,
        stock: Math.round(stock),
        active,
      },
    });
  } catch {
    return { error: "Ya existe un producto con ese código de barras." };
  }

  revalidatePath("/admin/proveeduria/productos");
  redirect("/admin/proveeduria/productos");
}

export type AddStockState = { error?: string };

export async function addStock(
  _prev: AddStockState,
  formData: FormData
): Promise<AddStockState> {
  const session = await getSession();
  if (!session) return { error: "Tu sesión expiró. Volvé a ingresar." };

  const productId = String(formData.get("productId") ?? "");
  const amount = Number(formData.get("amount") ?? 0);

  if (!productId) return { error: "Producto inválido." };
  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: "Ingresá una cantidad mayor a cero." };
  }

  await prisma.product.update({
    where: { id: productId },
    data: { stock: { increment: Math.round(amount) } },
  });

  revalidatePath("/admin/proveeduria/productos");
  revalidatePath("/admin");
  return {};
}
