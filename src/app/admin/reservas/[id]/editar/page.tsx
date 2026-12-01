import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { NewReservationForm } from "../../new-reservation-form";

const collator = new Intl.Collator("es-AR", { numeric: true });

function toDateInput(d: Date) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default async function EditarReservaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [reservation, lodgings] = await Promise.all([
    prisma.reservation.findUnique({ where: { id } }),
    prisma.lodging.findMany({ where: { active: true } }),
  ]);
  if (!reservation) notFound();

  lodgings.sort(
    (a, b) => a.type.localeCompare(b.type) || collator.compare(a.name, b.name)
  );

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-stone-900">
          Editar reserva
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Si las fechas se superponen con otra reserva del mismo alojamiento,
          el sistema te va a avisar.
        </p>
      </div>
      <NewReservationForm
        lodgings={lodgings.map((l) => ({
          id: l.id,
          name: l.name,
          capacity: l.capacity,
        }))}
        initial={{
          id: reservation.id,
          guestName: reservation.guestName,
          contact: reservation.contact ?? "",
          lodgingId: reservation.lodgingId,
          checkIn: toDateInput(reservation.checkIn),
          checkOut: toDateInput(reservation.checkOut),
          guests: reservation.guests,
          deposit:
            reservation.depositCents > 0
              ? (reservation.depositCents / 100).toString()
              : "",
          notes: reservation.notes ?? "",
        }}
      />
    </div>
  );
}
