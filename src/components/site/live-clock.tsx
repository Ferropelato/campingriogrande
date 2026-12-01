"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";

export function LiveClock({ lang = "es" }: { lang?: Lang }) {
  // Starts null so server and client render the same markup on hydration;
  // the real clock only ever renders after mount.
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: sets the clock's first tick right after mount, not during SSR
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) {
    return <span className="tabular-nums">&nbsp;</span>;
  }

  const locale = lang === "en" ? "en-US" : "es-AR";
  const date = now.toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "America/Argentina/Cordoba",
  });
  const time = now.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "America/Argentina/Cordoba",
  });

  return (
    <p className="text-sm text-stone-500">
      <span className="capitalize">{date}</span> ·{" "}
      <span className="font-semibold tabular-nums text-stone-700">{time}</span>
      {lang === "es" && " hs"}
    </p>
  );
}
