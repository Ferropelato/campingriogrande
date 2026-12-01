import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { csvResponse } from "@/lib/csv";
import { formatMoney } from "@/lib/money";

const STATUS_LABEL: Record<string, string> = {
  PENDIENTE: "Pendiente",
  SENIADA: "Señada",
  CONFIRMADA: "Confirmada",
  CANCELADA: "Cancelada",
};

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return new Response("No autorizado", { status: 401 });

  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const checkIn: { gte?: Date; lte?: Date } = {};
  if (from) checkIn.gte = new Date(`${from}T00:00:00`);
  if (to) checkIn.lte = new Date(`${to}T23:59:59`);

  const reservations = await prisma.reservation.findMany({
    where: from || to ? { checkIn } : undefined,
    orderBy: { checkIn: "asc" },
    include: { lodging: { select: { name: true } } },
  });

  const rows: string[][] = [
    [
      "Huésped",
      "Contacto",
      "Alojamiento",
      "Check-in",
      "Check-out",
      "Huéspedes",
      "Seña",
      "Estado",
      "Origen",
    ],
  ];
  for (const r of reservations) {
    rows.push([
      r.guestName,
      r.contact ?? "",
      r.lodging.name,
      r.checkIn.toLocaleDateString("es-AR"),
      r.checkOut.toLocaleDateString("es-AR"),
      String(r.guests),
      r.depositCents > 0 ? formatMoney(r.depositCents) : "",
      STATUS_LABEL[r.status] ?? r.status,
      r.source === "WEB" ? "Web" : "Interno",
    ]);
  }

  return csvResponse("reservas.csv", rows);
}
