"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import type { $Enums } from "@prisma/client";

async function requireOwner() {
  const session = await getSession();
  if (!session || session.role !== "DUENO") {
    throw new Error("Solo el dueño puede hacer esto.");
  }
  return session;
}

export type UserFormState = { error?: string };

export async function createUser(
  _prev: UserFormState,
  formData: FormData
): Promise<UserFormState> {
  await requireOwner();

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "PROVEEDURIA") as $Enums.Role;

  if (!name) return { error: "El nombre es obligatorio." };
  if (!email) return { error: "El email es obligatorio." };
  if (password.length < 6) {
    return { error: "La contraseña debe tener al menos 6 caracteres." };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    await prisma.user.create({
      data: { name, email, passwordHash, role },
    });
  } catch {
    return { error: "Ya existe un usuario con ese email." };
  }

  revalidatePath("/admin/usuarios");
  return {};
}

export async function setUserActive(userId: string, active: boolean) {
  const session = await requireOwner();
  if (userId === session.sub && !active) {
    throw new Error("No podés desactivarte a vos mismo.");
  }
  await prisma.user.update({ where: { id: userId }, data: { active } });
  revalidatePath("/admin/usuarios");
}

export async function resetUserPassword(
  _prev: UserFormState,
  formData: FormData
): Promise<UserFormState> {
  await requireOwner();

  const userId = String(formData.get("userId") ?? "");
  const password = String(formData.get("password") ?? "");

  if (password.length < 6) {
    return { error: "La contraseña debe tener al menos 6 caracteres." };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });

  revalidatePath("/admin/usuarios");
  return {};
}
