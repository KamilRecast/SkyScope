import type { ApiDay, ApiForecast, ApiHour, Forecast, Moment } from "../types";
import { sceneFor } from "./conditions";
import type { Strings } from "./i18n";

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

export const formatClock = (clock: string, none: string): string => {
  const minutes = clockToMinutes(clock);
  return minutes === null ? none : formatMinutes(minutes);
};

function sunTimes(day: ApiDay) {
  return {
    sunrise: clockToMinutes(day.astro.sunrise) ?? 360,
    sunset: clockToMinutes(day.astro.sunset) ?? 1080,
  };
}

export function toForecast({ location, current, forecast, alerts }: ApiForecast): Forecast {
  const days = forecast.forecastday;
  const now = minutesOf(location.localtime);

  const toMoment = (hour: ApiHour, dayIndex: number, isNow: boolean): Moment => {
    const source = isNow ? current : hour;
    const minutes = isNow ? now : minutesOf(hour.time);
    return {
      isNow,
      dayIndex,
      time: formatMinutes(minutes),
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
      ...sunTimes(days[dayIndex]),
    };
  };

  const start = Math.floor(now / 60);
  const moments = days
    .flatMap((day, dayIndex) => day.hour.map((hour) => ({ hour, dayIndex })))
    .slice(start, start + 24)
    .map(({ hour, dayIndex }, i) => toMoment(hour, dayIndex, i === 0));
  const dayMoments = days.map((day, dayIndex) => day.hour.map((hour) => toMoment(hour, dayIndex, false)));

  const { name, region, country, lat, lon } = location;
  return { place: { name, region, country, lat, lon }, moments, dayMoments, days, alerts: alerts?.alert ?? [] };
}

/** When the next rain or snow comes, in one sentence. */
export function outlook(moments: Moment[], t: Strings): string {
  const wet = (moment: Moment) => moment.precipitation >= 50;
  const first = moments.find(wet);
  if (!first) {
    const likeliest = moments.reduce((best, moment) => (moment.precipitation > best.precipitation ? moment : best));
    return likeliest.precipitation >= 15 ? t.maybe(likeliest.precipitation, likeliest.time) : t.dry;
  }
  const kind = sceneFor(first.condition.code).kind;
  const snow = kind === "snow";
  if (first !== moments[0]) return t.wetFrom(snow, first.time, first.dayIndex > 0);
  const end = moments.find((moment) => !wet(moment));
  return end ? t.wetNow(snow, end.time) : t.wetAllDay(snow);
}
