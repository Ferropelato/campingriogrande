import { prisma } from "@/lib/prisma";
import { NewReservationForm } from "../new-reservation-form";

const collator = new Intl.Collator("es-AR", { numeric: true });

export default async function NuevaReservaPage() {
  const lodgings = await prisma.lodging.findMany({
    where: { active: true },
  });
  lodgings.sort(
    (a, b) => a.type.localeCompare(b.type) || collator.compare(a.name, b.name)
  );

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-stone-900">
          Nueva reserva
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
      />
    </div>
  );
}
