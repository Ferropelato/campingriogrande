"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export type ContentFormState = { error?: string; ok?: boolean };

function linesToArray(raw: string): string[] {
  return raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

export async function updateSiteInfo(
  _prev: ContentFormState,
  formData: FormData
): Promise<ContentFormState> {
  const session = await getSession();
  if (!session || session.role !== "DUENO") {
    return { error: "Solo el dueño puede editar esto." };
  }

  const facilities = linesToArray(String(formData.get("facilities") ?? ""));
  const allowed = linesToArray(String(formData.get("allowed") ?? ""));
  const prohibited = linesToArray(String(formData.get("prohibited") ?? ""));
  const bring = linesToArray(String(formData.get("bring") ?? ""));

  const existing = await prisma.siteInfo.findFirst();
  if (existing) {
    await prisma.siteInfo.update({
      where: { id: existing.id },
      data: { facilities, allowed, prohibited, bring },
    });
  } else {
    await prisma.siteInfo.create({ data: { facilities, allowed, prohibited, bring } });
  }

  revalidatePath("/admin/contenido");
  revalidatePath("/");
  return { ok: true };
}
