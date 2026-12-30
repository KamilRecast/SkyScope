import { formatClock } from "../lib/forecast";
import { useSettings } from "../settings";
import type { ApiDay, Moment } from "../types";

const uvLevel = (uv: number) => (uv < 3 ? 0 : uv < 6 ? 1 : uv < 8 ? 2 : 3);

export function Details({ moment, day }: { moment: Moment; day: ApiDay }) {
  const { t } = useSettings();
  const { astro } = day;
  return (
    <section className="details">
      <div className="wind">
        <h2>{t.wind}</h2>
        <svg viewBox="0 0 120 120" role="img" aria-label={`${t.wind}: ${Math.round(moment.windKph)} ${t.windFrom(moment.windDir)}`}>
          <circle cx="60" cy="60" r="50" className="dial" />
          {["N", "E", "S", "W"].map((side, i) => (
            <text key={side} x={60 + [0, 38, 0, -38][i]} y={64 + [-38, 0, 38, 0][i]}>{side}</text>
          ))}
          <g className="needle" style={{ transform: `rotate(${moment.windDegree + 180}deg)` }}>
            <path d="M60 28 L68 48 H62 V88 H58 V48 H52Z" />
          </g>
        </svg>
        <p>
          <b>{Math.round(moment.windKph)}</b> {t.windFrom(moment.windDir)}
        </p>
      </div>
      <dl>
        <div><dt>{t.humidity}</dt><dd>{moment.humidity}%</dd></div>
        <div><dt>{t.pressure}</dt><dd>{Math.round(moment.pressure)} hPa</dd></div>
        <div><dt>{t.visibility}</dt><dd>{moment.visibility} km</dd></div>
        <div><dt>{t.uv}</dt><dd>{Math.round(moment.uv)}, {t.uvLevels[uvLevel(moment.uv)]}</dd></div>
      </dl>
      <dl>
        <div><dt>{t.sunrise}</dt><dd>{formatClock(astro.sunrise, t.none)}</dd></div>
        <div><dt>{t.sunset}</dt><dd>{formatClock(astro.sunset, t.none)}</dd></div>
        <div><dt>{t.moonrise}</dt><dd>{formatClock(astro.moonrise, t.none)}</dd></div>
        <div><dt>{t.moonset}</dt><dd>{formatClock(astro.moonset, t.none)}</dd></div>
      </dl>
    </section>
  );
}
