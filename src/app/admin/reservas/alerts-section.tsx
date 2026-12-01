import { prisma } from "@/lib/prisma";
import { hasAvailability } from "@/lib/availability";
import { markAlertNotified, dismissAlert } from "./actions";

const TYPE_LABEL: Record<string, string> = {
  PARCELA: "Parcela",
  CABANA: "Cabaña",
  DORMI: "Dormi",
};

export async function AlertsSection() {
  const alerts = await prisma.availabilityAlert.findMany({
    where: { notifiedAt: null },
    orderBy: { createdAt: "asc" },
  });

  if (alerts.length === 0) return null;

  const withAvailability = await Promise.all(
    alerts.map(async (a) => ({
      ...a,
      available: await hasAvailability(a.lodgingType, a.checkIn, a.checkOut),
    }))
  );

  withAvailability.sort((a, b) => Number(b.available) - Number(a.available));

  return (
    <div className="rounded-2xl border border-sky-200 bg-sky-50 p-5">
      <h2 className="mb-1 text-sm font-semibold text-sky-900">
        Avisos de disponibilidad pendientes
      </h2>
      <p className="mb-3 text-xs text-sky-700">
        Gente que dejó su email porque no encontró lugar. Si alguien cancela y
        coincide con sus fechas, avisale.
      </p>
      <ul className="flex flex-col divide-y divide-sky-100 rounded-xl bg-white">
        {withAvailability.map((a) => {
          const typeLabel = a.lodgingType ? TYPE_LABEL[a.lodgingType] : "Cualquier tipo";
          const subject = encodeURIComponent("Camping Río Grande — se liberó un lugar");
          const body = encodeURIComponent(
            `Hola${a.name ? " " + a.name : ""}! Te escribimos porque se liberó disponibilidad para las fechas que consultaste (${a.checkIn.toLocaleDateString("es-AR")} al ${a.checkOut.toLocaleDateString("es-AR")}). Si todavía te interesa, respondé este email o escribinos por WhatsApp para coordinar.`
          );
          return (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
              <div>
                <p className="font-medium text-stone-800">
                  {a.name || a.email}{" "}
                  {a.available && (
                    <span className="ml-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                      Disponible ahora
                    </span>
                  )}
                </p>
                <p className="text-xs text-stone-500">
                  {a.email} · {typeLabel} · {a.checkIn.toLocaleDateString("es-AR")} al{" "}
                  {a.checkOut.toLocaleDateString("es-AR")} · {a.guests} huésped
                  {a.guests === 1 ? "" : "es"}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {a.available && (
                  <a
                    href={`mailto:${a.email}?subject=${subject}&body=${body}`}
                    className="rounded-md border border-emerald-600 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                  >
                    Avisar por email
                  </a>
                )}
                <form action={markAlertNotified.bind(null, a.id)}>
                  <button
                    type="submit"
                    className="rounded-md border border-stone-300 px-2.5 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-100"
                  >
                    Ya avisé
                  </button>
                </form>
                <form action={dismissAlert.bind(null, a.id)}>
                  <button
                    type="submit"
                    className="rounded-md border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    Descartar
                  </button>
                </form>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
