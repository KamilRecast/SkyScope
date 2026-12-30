import { useMemo } from "react";
import { sceneFor } from "../lib/conditions";
import { conditionText, weekday } from "../lib/i18n";
import { useSettings } from "../settings";
import type { ApiDay, Moment } from "../types";
import { WeatherIcon } from "./WeatherIcon";

interface Props {
  moments: Moment[];
  days: ApiDay[];
  /** null for the next 24 hours, otherwise the day on show. */
  openDay: number | null;
  onOpenDay: (dayIndex: number | null) => void;
  selected: number;
  onSelect: (index: number) => void;
}

const HEIGHT = 72;

/** Smooth line through the hourly temperatures, in a 0-100 wide viewBox. */
function curve(temps: number[]) {
  const low = Math.min(...temps);
  const range = Math.max(Math.max(...temps) - low, 4);
  const points = temps.map((temp, i) => ({
    x: ((i + 0.5) / temps.length) * 100,
    y: HEIGHT - 12 - ((temp - low) / range) * (HEIGHT - 26),
  }));
  const line = points.slice(1).reduce((path, point, i) => {
    // Catmull-Rom: each segment leans towards its neighbours, so the line stays smooth.
    const start = points[i];
    const before = points[i - 1] ?? start;
    const after = points[i + 2] ?? point;
    const c1 = `${start.x + (point.x - before.x) / 6} ${start.y + (point.y - before.y) / 6}`;
    const c2 = `${point.x - (after.x - start.x) / 6} ${point.y - (after.y - start.y) / 6}`;
    return `${path} C${c1} ${c2} ${point.x} ${point.y}`;
  }, `M${points[0].x} ${points[0].y}`);
  return { points, line };
}

export function Timeline({ moments, days, openDay, onOpenDay, selected, onSelect }: Props) {
  const { lang, t, degrees } = useSettings();
  const { points, line } = useMemo(() => curve(moments.map((moment) => moment.temp)), [moments]);
  const point = points[selected];
  const moment = moments[selected];

  return (
    <section className="timeline" aria-label={t.next24}>
      <div className="timeline-days">
        <button type="button" aria-pressed={openDay === null} onClick={() => onOpenDay(null)}>{t.tab24}</button>
        {days.slice(1).map(({ date }, i) => (
          <button key={date} type="button" aria-pressed={openDay === i + 1} onClick={() => onOpenDay(i + 1)}>{weekday(lang, date)}</button>
        ))}
      </div>
      <div className="timeline-track">
        <svg viewBox={`0 0 100 ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
          {moments.map((hour, i) => (
            <rect
              key={hour.time}
              className="rain-bar"
              x={(i / moments.length) * 100 + 0.5}
              width={100 / moments.length - 1}
              y={HEIGHT - (hour.precipitation / 100) * 40}
              height={(hour.precipitation / 100) * 40}
            />
          ))}
          <path className="temp-line" d={line} />
        </svg>
        <span className="cursor" style={{ left: `${point.x}%` }}>
          <i style={{ top: point.y }} />
        </span>
        <input
          type="range"
          min={0}
          max={moments.length - 1}
          value={selected}
          onChange={(event) => onSelect(Number(event.target.value))}
          aria-label={t.hour}
          aria-valuetext={`${moment.isNow ? t.now : moment.time}, ${degrees(moment.temp)}, ${conditionText(lang, moment.condition)}`}
        />
      </div>
      <ol className="hours">
        {moments.map((hour, i) => (
          <li key={hour.time} className={i === selected ? "is-selected" : undefined}>
            <button type="button" tabIndex={-1} onClick={() => onSelect(i)}>
              <WeatherIcon
                kind={sceneFor(hour.condition.code).kind}
                night={hour.minutes < hour.sunrise || hour.minutes > hour.sunset}
                size={24}
              />
              <b>{degrees(hour.temp)}</b>
              <span>{hour.isNow ? t.now : hour.time}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="timeline-key">
        <span className="key-temp">{t.temperature}</span>
        <span className="key-rain">{t.chance}: {moment.precipitation}%</span>
      </p>
    </section>
  );
}
