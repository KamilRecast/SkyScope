import { formatClock } from "../lib/forecast";
import type { ApiDay, Moment } from "../types";

function uvLabel(uv: number) {
  if (uv < 3) return "low";
  if (uv < 6) return "moderate";
  if (uv < 8) return "high";
  return "very high";
}

export function Details({ moment, day }: { moment: Moment; day: ApiDay }) {
  const { astro } = day;
  return (
    <section className="details">
      <div className="wind">
        <h2>Wind</h2>
        <svg viewBox="0 0 120 120" role="img" aria-label={`Wind from ${moment.windDir}, ${Math.round(moment.windKph)} kilometres per hour`}>
          <circle cx="60" cy="60" r="50" className="dial" />
          {["N", "E", "S", "W"].map((side, i) => (
            <text key={side} x={60 + [0, 38, 0, -38][i]} y={64 + [-38, 0, 38, 0][i]}>{side}</text>
          ))}
          <g className="needle" style={{ transform: `rotate(${moment.windDegree + 180}deg)` }}>
            <path d="M60 28 L68 48 H62 V88 H58 V48 H52Z" />
          </g>
        </svg>
        <p>
          <b>{Math.round(moment.windKph)}</b> km/h from {moment.windDir}
        </p>
      </div>
      <dl>
        <div><dt>Humidity</dt><dd>{moment.humidity}%</dd></div>
        <div><dt>Pressure</dt><dd>{Math.round(moment.pressure)} hPa</dd></div>
        <div><dt>Visibility</dt><dd>{moment.visibility} km</dd></div>
        <div><dt>UV index</dt><dd>{Math.round(moment.uv)}, {uvLabel(moment.uv)}</dd></div>
      </dl>
      <dl>
        <div><dt>Sunrise</dt><dd>{formatClock(astro.sunrise)}</dd></div>
        <div><dt>Sunset</dt><dd>{formatClock(astro.sunset)}</dd></div>
        <div><dt>Moonrise</dt><dd>{formatClock(astro.moonrise)}</dd></div>
        <div><dt>Moonset</dt><dd>{formatClock(astro.moonset)}</dd></div>
      </dl>
    </section>
  );
}
