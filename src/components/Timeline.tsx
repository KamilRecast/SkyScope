import { useMemo } from "react";
import { sceneFor } from "../lib/conditions";
import { degrees } from "../lib/forecast";
import type { Moment } from "../types";
import { WeatherIcon } from "./WeatherIcon";

interface Props {
  moments: Moment[];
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

export function Timeline({ moments, selected, onSelect }: Props) {
  const { points, line } = useMemo(() => curve(moments.map((moment) => moment.temp)), [moments]);
  const point = points[selected];
  const moment = moments[selected];

  return (
    <section className="timeline" aria-label="Next 24 hours">
      <div className="timeline-track">
        <svg viewBox={`0 0 100 ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
          {moments.map((hour, i) => (
            <rect
              key={hour.label}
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
          aria-label="Hour of the forecast"
          aria-valuetext={`${moment.label}, ${Math.round(moment.temp)} degrees, ${moment.condition.text}`}
        />
      </div>
      <ol className="hours">
        {moments.map((hour, i) => (
          <li key={hour.label} className={i === selected ? "is-selected" : undefined}>
            <button type="button" tabIndex={-1} onClick={() => onSelect(i)}>
              <WeatherIcon
                kind={sceneFor(hour.condition.code).kind}
                night={hour.minutes < hour.sunrise || hour.minutes > hour.sunset}
                size={24}
              />
              <b>{degrees(hour.temp)}</b>
              <span>{hour.label}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="timeline-key">
        <span className="key-temp">Temperature</span>
        <span className="key-rain">Chance of rain or snow{moment.precipitation > 0 && `: ${moment.precipitation}%`}</span>
      </p>
    </section>
  );
}
