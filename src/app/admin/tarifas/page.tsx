import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/money";
import { LodgingPriceForm } from "./lodging-price-form";
import { NewSeasonalRateForm } from "./new-seasonal-rate-form";
import { deleteSeasonalRate } from "./actions";

const TYPE_LABEL: Record<string, string> = {
  PARCELA: "Parcela",
  CABANA: "Cabaña",
  DORMI: "Dormi",
};

const collator = new Intl.Collator("es-AR", { numeric: true });

export default async function TarifasPage() {
  const [lodgings, seasonalRates] = await Promise.all([
    prisma.lodging.findMany({ where: { active: true } }),
    prisma.seasonalRate.findMany({ orderBy: { startDate: "asc" } }),
  ]);

  lodgings.sort(
    (a, b) => a.type.localeCompare(b.type) || collator.compare(a.name, b.name)
  );

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-stone-900">
          Tarifas
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Precio por noche de cada alojamiento, con posibilidad de cargar
          temporadas con otro precio (ej. temporada alta, fin de semana
          largo).
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
        <table className="w-full min-w-[480px] text-sm">
          <thead>
            <tr className="bg-stone-50 text-left text-xs uppercase tracking-wide text-stone-500">
              <th className="px-4 py-3">Alojamiento</th>
              <th className="px-4 py-3">Tipo</th>
              <th className="px-4 py-3">Precio base / noche</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {lodgings.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-3 font-medium text-stone-800">{l.name}</td>
                <td className="px-4 py-3 text-stone-600">{TYPE_LABEL[l.type]}</td>
                <td className="px-4 py-3">
                  <LodgingPriceForm
                    id={l.id}
                    defaultPrice={(l.basePriceCents / 100).toString()}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-stone-700">
          Temporadas con precio distinto
        </h2>
        <NewSeasonalRateForm />
      </div>

      {seasonalRates.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="bg-stone-50 text-left text-xs uppercase tracking-wide text-stone-500">
                <th className="px-4 py-3">Temporada</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Desde</th>
                <th className="px-4 py-3">Hasta</th>
                <th className="px-4 py-3">Precio / noche</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {seasonalRates.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-medium text-stone-800">{s.label}</td>
                  <td className="px-4 py-3 text-stone-600">{TYPE_LABEL[s.lodgingType]}</td>
                  <td className="px-4 py-3 tabular-nums text-stone-600">
                    {s.startDate.toLocaleDateString("es-AR")}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-stone-600">
                    {s.endDate.toLocaleDateString("es-AR")}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-stone-600">
                    {formatMoney(s.priceCents)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <form action={deleteSeasonalRate.bind(null, s.id)}>
                      <button
                        type="submit"
                        className="text-xs font-semibold text-red-500 hover:underline"
                      >
                        Eliminar
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-stone-400">
        El precio de temporada aplica a todo ese tipo de alojamiento (todas
        las parcelas, por ejemplo), no a una unidad en particular.
      </p>
    </div>
  );
}
