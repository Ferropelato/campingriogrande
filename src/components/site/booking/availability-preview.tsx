"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { getAvailabilityOverview, type DayAvailability } from "./actions";
import type { Lang } from "@/lib/i18n";

const TYPE_LABEL: Record<Lang, Record<string, string>> = {
  es: { PARCELA: "Parcelas", CABANA: "Cabañas", DORMI: "Dormis" },
  en: { PARCELA: "Tent sites", CABANA: "Cabins", DORMI: "Dorms" },
};

const TYPE_ORDER = ["PARCELA", "CABANA", "DORMI"];
const WEEKEND_DAYS = [0, 6];

const T = {
  es: {
    heading: "Disponibilidad",
    full: "Completo",
    of: "de",
    free: "libres",
    good: "Buena disponibilidad",
    few: "Pocos lugares",
    weekdays: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
  },
  en: {
    heading: "Availability",
    full: "Full",
    of: "of",
    free: "free",
    good: "Good availability",
    few: "Few spots left",
    weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  },
};

function dayKey(d: Date) {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function monthKey(d: Date) {
  return `${d.getFullYear()}-${d.getMonth()}`;
}

function monthLabel(d: Date, lang: Lang) {
  const label = d.toLocaleDateString(lang === "es" ? "es-AR" : "en-US", {
    month: "long",
    year: "numeric",
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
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
  const [monthOffset, setMonthOffset] = useState(0);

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

  const months = useMemo(() => {
    if (!days) return [];
    const map = new Map<string, { label: Date; days: DayAvailability[] }>();
    for (const d of days) {
      const date = new Date(d.date);
      const key = monthKey(date);
      if (!map.has(key)) map.set(key, { label: date, days: [] });
      map.get(key)!.days.push(d);
    }
    return [...map.values()];
  }, [days]);

  if (!days) {
    return <div className="mb-5 h-72 animate-pulse rounded-xl bg-stone-100" />;
  }

  const today = new Date(days[0].date);
  const selectedMonth = months[Math.min(monthOffset, months.length - 1)];

  const firstDate = new Date(selectedMonth.days[0].date);
  const firstWeekday = firstDate.getDay();

  const cells: Array<DayAvailability | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...selectedMonth.days,
  ];
  while (cells.length % 7 !== 0) cells.push(null);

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

      {months.length > 1 && (
        <div className="mb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMonthOffset((o) => Math.max(0, o - 1))}
            disabled={monthOffset === 0}
            className="rounded-lg border border-stone-300 px-2.5 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ←
          </button>
          <span className="text-xs font-semibold text-stone-600">
            {monthLabel(firstDate, lang)}
          </span>
          <button
            type="button"
            onClick={() => setMonthOffset((o) => Math.min(months.length - 1, o + 1))}
            disabled={monthOffset === months.length - 1}
            className="rounded-lg border border-stone-300 px-2.5 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            →
          </button>
        </div>
      )}

      <div className="grid grid-cols-7 gap-1">
        {t.weekdays.map((label, i) => (
          <div
            key={label}
            className={`pb-1 text-center text-[10px] font-semibold ${
              WEEKEND_DAYS.includes(i) ? "text-emerald-700" : "text-stone-400"
            }`}
          >
            {label}
          </div>
        ))}
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const date = new Date(d.date);
          const weekday = date.getDay();
          const isWeekend = WEEKEND_DAYS.includes(weekday);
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
            : isWeekend
            ? "bg-emerald-200 text-emerald-800"
            : "bg-emerald-100 text-emerald-700";
          return (
            <button
              key={i}
              type="button"
              disabled={full}
              onClick={() => onPickDate(d.date.slice(0, 10))}
              title={
                full
                  ? t.full
                  : `${free} ${t.of} ${total} ${typeLabel[activeType] ?? activeType} ${t.free}`
              }
              className={`flex aspect-square flex-col items-center justify-center rounded-lg text-xs transition ${colorClass} ${
                full ? "cursor-not-allowed opacity-60" : "hover:ring-2 hover:ring-emerald-600"
              } ${isToday ? "ring-2 ring-stone-400" : ""}`}
            >
              <span className="font-semibold leading-tight">{date.getDate()}</span>
              <span className="leading-none text-[10px]">{full ? "—" : free}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-3 text-xs text-stone-500">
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
