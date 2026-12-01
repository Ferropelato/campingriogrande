import { getForecast, weatherIcon } from "@/lib/weather";
import { getLang } from "@/lib/i18n";
import { LiveClock } from "./live-clock";

const T = {
  es: { now: "Villa Yacanto ahora", today: "Hoy", locale: "es-AR" },
  en: { now: "Villa Yacanto now", today: "Today", locale: "en-US" },
};

export async function WeatherStrip() {
  const [forecast, lang] = await Promise.all([getForecast(), getLang()]);
  const t = T[lang];

  return (
    <section className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-6 px-5 py-5">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            {t.now}
          </span>
          <LiveClock lang={lang} />
        </div>

        {forecast && (
          <div className="flex flex-1 min-w-0 gap-2 overflow-x-auto">
            {forecast.days.map((d, i) => (
              <div
                key={d.date}
                className="flex min-w-[4.5rem] flex-col items-center gap-0.5 rounded-xl border border-stone-200 px-2.5 py-2 text-center"
              >
                <span className="text-[11px] font-semibold uppercase text-stone-400">
                  {i === 0
                    ? t.today
                    : new Date(d.date + "T12:00:00").toLocaleDateString(
                        t.locale,
                        { weekday: "short" }
                      )}
                </span>
                <span className="text-xl leading-none">
                  {weatherIcon(d.code)}
                </span>
                <span className="text-xs tabular-nums text-stone-600">
                  <span className="font-semibold text-stone-800">
                    {d.maxC}°
                  </span>{" "}
                  {d.minC}°
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
