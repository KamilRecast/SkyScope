import { sceneFor } from "../lib/conditions";
import { degrees, weekday } from "../lib/forecast";
import type { ApiDay } from "../types";
import { WeatherIcon } from "./WeatherIcon";

export function Days({ days }: { days: ApiDay[] }) {
  const low = Math.min(...days.map(({ day }) => day.mintemp_c));
  const range = Math.max(...days.map(({ day }) => day.maxtemp_c)) - low || 1;

  return (
    <section className="days">
      <h2>Next {days.length} days</h2>
      <ul>
        {days.map(({ date, day }, i) => {
          const chance = Math.max(day.daily_chance_of_rain, day.daily_chance_of_snow);
          return (
            <li key={date}>
              <WeatherIcon kind={sceneFor(day.condition.code).kind} size={36} />
              <div className="day-name">
                <b>{i === 0 ? "Today" : weekday(date)}</b>
                <span>
                  {day.condition.text}
                  {chance > 0 && `, ${chance}% chance`}
                </span>
              </div>
              <div className="day-range">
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
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
