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

const MAX_IMAGE_LENGTH = 600_000;

function parseImage(raw: FormDataEntryValue | null): string | null | undefined {
  const value = String(raw ?? "").trim();
  if (!value) return null;
  if (!value.startsWith("data:image/")) return undefined;
  if (value.length > MAX_IMAGE_LENGTH) return undefined;
  return value;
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
  const imageUrl = parseImage(formData.get("image"));

  if (!name) return { error: "El nombre es obligatorio." };
  if (priceCents === null) return { error: "El precio no es válido." };
  if (!Number.isFinite(stock) || stock < 0) {
    return { error: "El stock no es válido." };
  }
  if (imageUrl === undefined) {
    return { error: "La foto no es válida o es demasiado grande." };
  }

  let created;
  try {
    created = await prisma.product.create({
      data: {
        name,
        barcode: barcode || null,
        unit,
        priceCents,
        stock: Math.round(stock),
        imageUrl,
      },
    });
  } catch {
    return { error: "Ya existe un producto con ese código de barras." };
  }

  await prisma.productAudit.create({
    data: {
      productId: created.id,
      userId: session.sub,
      action: "CREAR",
      details: `Producto creado con stock inicial ${Math.round(stock)} y precio ${(
        priceCents / 100
      ).toFixed(2)}.`,
    },
  });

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
  const imageUrl = parseImage(formData.get("image"));

  if (!id) return { error: "Producto inválido." };
  if (!name) return { error: "El nombre es obligatorio." };
  if (priceCents === null) return { error: "El precio no es válido." };
  if (!Number.isFinite(stock) || stock < 0) {
    return { error: "El stock no es válido." };
  }
  if (imageUrl === undefined) {
    return { error: "La foto no es válida o es demasiado grande." };
  }

  const before = await prisma.product.findUnique({ where: { id } });
  if (!before) return { error: "Producto inválido." };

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
        imageUrl,
      },
    });
  } catch {
    return { error: "Ya existe un producto con ese código de barras." };
  }

  const changes: string[] = [];
  if (before.priceCents !== priceCents) {
    changes.push(
      `precio ${(before.priceCents / 100).toFixed(2)} → ${(priceCents / 100).toFixed(2)}`
    );
  }
  if (before.stock !== Math.round(stock)) {
    changes.push(`stock ${before.stock} → ${Math.round(stock)}`);
  }
  if (before.active !== active) {
    changes.push(active ? "reactivado" : "desactivado");
  }
  if (before.name !== name) changes.push(`nombre → "${name}"`);
  if (before.imageUrl !== imageUrl) changes.push(imageUrl ? "foto actualizada" : "foto eliminada");
  if (changes.length > 0) {
    await prisma.productAudit.create({
      data: {
        productId: id,
        userId: session.sub,
        action: "EDITAR",
        details: changes.join(", "),
      },
    });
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

  await prisma.productAudit.create({
    data: {
      productId,
      userId: session.sub,
      action: "SUMAR_STOCK",
      details: `+${Math.round(amount)} de stock.`,
    },
  });

  revalidatePath("/admin/proveeduria/productos");
  revalidatePath("/admin");
  return {};
}
