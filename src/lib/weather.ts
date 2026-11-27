const LAT = -32.106;
const LON = -64.753;
const TIMEZONE = "America/Argentina/Cordoba";

export type DayForecast = {
  date: string;
  maxC: number;
  minC: number;
  code: number;
};

export type Forecast = {
  days: DayForecast[];
};

export async function getForecast(): Promise<Forecast | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=${encodeURIComponent(
      TIMEZONE
    )}&forecast_days=7`;
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    const data = await res.json();
    const days: DayForecast[] = data.daily.time.map(
      (date: string, i: number) => ({
        date,
        maxC: Math.round(data.daily.temperature_2m_max[i]),
        minC: Math.round(data.daily.temperature_2m_min[i]),
        code: data.daily.weather_code[i],
      })
    );
    return { days };
  } catch {
    return null;
  }
}

const WEATHER_ICONS: Record<number, string> = {
  0: "☀️",
  1: "🌤",
  2: "⛅",
  3: "☁️",
  45: "🌫",
  48: "🌫",
  51: "🌦",
  53: "🌦",
  55: "🌧",
  56: "🌧",
  57: "🌧",
  61: "🌧",
  63: "🌧",
  65: "🌧",
  66: "🌧",
  67: "🌧",
  71: "🌨",
  73: "🌨",
  75: "❄️",
  77: "❄️",
  80: "🌦",
  81: "🌧",
  82: "⛈",
  85: "🌨",
  86: "❄️",
  95: "⛈",
  96: "⛈",
  99: "⛈",
};

export function weatherIcon(code: number): string {
  return WEATHER_ICONS[code] ?? "🌡";
}
