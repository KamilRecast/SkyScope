import { sceneFor } from "../lib/conditions";
import { conditionText, weekday } from "../lib/i18n";
import { useSettings } from "../settings";
import type { ApiDay } from "../types";
import { WeatherIcon } from "./WeatherIcon";

interface Props {
  days: ApiDay[];
  onOpen: (dayIndex: number) => void;
}

export function Days({ days, onOpen }: Props) {
  const { lang, t, degrees } = useSettings();
  const low = Math.min(...days.map(({ day }) => day.mintemp_c));
  const range = Math.max(...days.map(({ day }) => day.maxtemp_c)) - low || 1;

  return (
    <section className="days">
      <h2>{t.days(days.length)}</h2>
      <ul>
        {days.map(({ date, day }, i) => (
          <li key={date}>
            <button type="button" onClick={() => onOpen(i)}>
              <WeatherIcon kind={sceneFor(day.condition.code).kind} size={36} />
              <span className="day-name">
                <b>{i === 0 ? t.today : weekday(lang, date)}</b>
                <span>{conditionText(lang, day.condition)}, {t.chanceShort(Math.max(day.daily_chance_of_rain, day.daily_chance_of_snow))}</span>
              </span>
              <span className="day-range">
                <span>{degrees(day.mintemp_c)}</span>
                <i>
                  <i
                    style={{
                      left: `${((day.mintemp_c - low) / range) * 100}%`,
                      right: `${100 - ((day.maxtemp_c - low) / range) * 100}%`,
                    }}
                  />
                </i>
                <b>{degrees(day.maxtemp_c)}</b>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
