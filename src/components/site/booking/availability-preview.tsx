"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { getAvailabilityOverview, type DayAvailability } from "./actions";
import type { Lang } from "@/lib/i18n";

const TYPE_LABEL: Record<Lang, Record<string, string>> = {
  es: { PARCELA: "Parcelas", CABANA: "Cabañas", DORMI: "Dormis" },
  en: { PARCELA: "Tent sites", CABANA: "Cabins", DORMI: "Dorms" },
};

const TYPE_ORDER = ["PARCELA", "CABANA", "DORMI"];

const T = {
  es: {
    heading: "Disponibilidad de los próximos días",
    full: "Completo",
    of: "de",
    free: "libres",
    good: "Buena disponibilidad",
    few: "Pocos lugares",
    weekdays: ["D", "L", "M", "M", "J", "V", "S"],
  },
  en: {
    heading: "Availability for the coming days",
    full: "Full",
    of: "of",
    free: "free",
    good: "Good availability",
    few: "Few spots left",
    weekdays: ["S", "M", "T", "W", "T", "F", "S"],
  },
};

function dayKey(d: Date) {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export function AvailabilityPreview({
  lang = "es",
  onPickDate,
}: {
  lang?: Lang;
  onPickDate: (dateISO: string) => void;
}) {
  const t = T[lang];
  const typeLabel = TYPE_LABEL[lang];
  const [days, setDays] = useState<DayAvailability[] | null>(null);
  const [, startTransition] = useTransition();
  const [activeType, setActiveType] = useState<string>("PARCELA");

  useEffect(() => {
    startTransition(async () => {
      const data = await getAvailabilityOverview();
      setDays(data);
      const types = Object.keys(data[0]?.byType ?? {});
      if (types.length > 0 && !types.includes("PARCELA")) {
        setActiveType(types[0]);
      }
    });
  }, []);

  const types = useMemo(() => {
    if (!days) return [];
    const found = new Set<string>();
    for (const d of days) {
      for (const key of Object.keys(d.byType)) found.add(key);
    }
    return TYPE_ORDER.filter((ty) => found.has(ty)).concat(
      [...found].filter((ty) => !TYPE_ORDER.includes(ty))
    );
  }, [days]);

  if (!days) {
    return (
      <div className="mb-5 h-24 animate-pulse rounded-xl bg-stone-100" />
    );
  }

  const today = new Date(days[0].date);

  return (
    <div className="mb-5 rounded-xl border border-stone-200 bg-stone-50 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-stone-700">{t.heading}</h4>
        <div className="flex gap-1.5">
          {types.map((ty) => (
            <button
              key={ty}
              type="button"
              onClick={() => setActiveType(ty)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                activeType === ty
                  ? "bg-stone-900 text-white"
                  : "border border-stone-300 text-stone-600 hover:bg-stone-100"
              }`}
            >
              {typeLabel[ty] ?? ty}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto pb-1">
        {days.map((d) => {
          const date = new Date(d.date);
          const info = d.byType[activeType];
          const free = info?.free ?? 0;
          const total = info?.total ?? 0;
          const ratio = total > 0 ? free / total : 0;
          const isToday = dayKey(date) === dayKey(today);
          const full = free <= 0;
          const colorClass = full
            ? "bg-red-100 text-red-700"
            : ratio < 0.3
            ? "bg-amber-100 text-amber-700"
            : "bg-emerald-100 text-emerald-700";
          return (
            <button
              key={d.date}
              type="button"
              disabled={full}
              onClick={() => onPickDate(d.date.slice(0, 10))}
              title={
                full
                  ? t.full
                  : `${free} ${t.of} ${total} ${typeLabel[activeType] ?? activeType} ${t.free}`
              }
              className={`flex w-11 shrink-0 flex-col items-center rounded-lg px-1 py-1.5 text-xs transition ${colorClass} ${
                full ? "cursor-not-allowed opacity-60" : "hover:ring-2 hover:ring-emerald-600"
              } ${isToday ? "ring-2 ring-stone-400" : ""}`}
            >
              <span className="leading-none text-[10px] opacity-70">
                {t.weekdays[date.getDay()]}
              </span>
              <span className="font-semibold leading-tight">{date.getDate()}</span>
              <span className="leading-none text-[10px]">{full ? "—" : free}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex flex-wrap gap-3 text-xs text-stone-500">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-emerald-100" /> {t.good}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-amber-100" /> {t.few}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-red-100" /> {t.full}
        </span>
      </div>
    </div>
  );
}
