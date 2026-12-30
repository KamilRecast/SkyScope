import type { ApiDay, ApiForecast, Forecast, Moment } from "../types";

/** 7.4 -> "7°", with a real minus sign below zero. */
export const degrees = (celsius: number) => `${Math.round(celsius)}°`.replace("-", "\u2212");

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** "2026-12-30 9:05" -> 545. Parsed by hand: Safari rejects this format in new Date(). */
export function minutesOf(localtime: string): number {
  const [hours, minutes] = localtime.split(" ")[1].split(":").map(Number);
  return hours * 60 + minutes;
}

/** "07:48 AM" -> 468. Returns null for "No sunrise" near the poles. */
export function clockToMinutes(clock: string): number | null {
  const match = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(clock.trim());
  if (!match) return null;
  return (Number(match[1]) % 12) * 60 + Number(match[2]) + (match[3] === "PM" ? 720 : 0);
}

export function formatMinutes(total: number): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(Math.floor(total / 60) % 24)}:${pad(total % 60)}`;
}

export const formatClock = (clock: string): string => {
  const minutes = clockToMinutes(clock);
  return minutes === null ? "None" : formatMinutes(minutes);
};

export function weekday(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
}

function sunTimes(day: ApiDay) {
  return {
    sunrise: clockToMinutes(day.astro.sunrise) ?? 360,
    sunset: clockToMinutes(day.astro.sunset) ?? 1080,
  };
}

export function toForecast({ location, current, forecast, alerts }: ApiForecast): Forecast {
  const days = forecast.forecastday;
  const now = minutesOf(location.localtime);
  const currentHour = Math.floor(now / 60);
  const slots = days.flatMap((day, dayIndex) => day.hour.map((hour) => ({ day, dayIndex, hour })));

  const moments = slots.slice(currentHour, currentHour + 24).map(({ day, dayIndex, hour }, index): Moment => {
    const source = index === 0 ? current : hour;
    const minutes = index === 0 ? now : minutesOf(hour.time);
    return {
      label: index === 0 ? "Now" : formatMinutes(minutes),
      dayLabel: dayIndex === 0 ? "Today" : "Tomorrow",
      minutes,
      temp: source.temp_c,
      feelsLike: source.feelslike_c,
      precipitation: Math.max(hour.chance_of_rain, hour.chance_of_snow),
      windKph: source.wind_kph,
      windDegree: source.wind_degree,
      windDir: source.wind_dir,
      humidity: source.humidity,
      pressure: source.pressure_mb,
      visibility: source.vis_km,
      uv: source.uv,
      condition: source.condition,
      ...sunTimes(day),
    };
  });

  const { name, region, country, lat, lon } = location;
  return { place: { name, region, country, lat, lon }, moments, days, alerts: alerts?.alert ?? [] };
}
