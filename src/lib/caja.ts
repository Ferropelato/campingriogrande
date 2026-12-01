import { prisma } from "@/lib/prisma";

export function getOpenShift(userId: string) {
  return prisma.cashShift.findFirst({
    where: { userId, closedAt: null },
  });
}

export function parseMoneyToCents(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return 0;
  const normalized = trimmed.replace(/\./g, "").replace(",", ".");
  const value = Number(normalized);
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100);
}
