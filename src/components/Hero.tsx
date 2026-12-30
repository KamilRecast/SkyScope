import { degrees, formatMinutes } from "../lib/forecast";
import type { Forecast, Moment } from "../types";

interface Props {
  forecast: Forecast;
  moment: Moment;
  isNow: boolean;
  saved: boolean;
  onToggleSaved: () => void;
  onShowAlerts: () => void;
  onBackToNow: () => void;
}

export function Hero({ forecast, moment, isNow, saved, onToggleSaved, onShowAlerts, onBackToNow }: Props) {
  const { place, days, alerts } = forecast;
  const today = days[moment.dayLabel === "Today" ? 0 : 1].day;
  const where = [place.region, place.country].filter((part) => part && part !== place.name).join(", ");

  return (
    <section className="hero">
      <div className="hero-place">
        <h1>{place.name}</h1>
        <button type="button" className="save" aria-pressed={saved} onClick={onToggleSaved}>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5 3h10v14l-5-3.6L5 17Z" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
          {saved ? "Saved" : "Save"}
        </button>
      </div>
      <p className="hero-where">{where}</p>
      <p className="hero-temp">{degrees(moment.temp)}</p>
      <p className="hero-condition">{moment.condition.text}</p>
      <p className="hero-range">
        Feels like {degrees(moment.feelsLike)}. High {degrees(today.maxtemp_c)}, low {degrees(today.mintemp_c)}.
      </p>
      <div className="hero-status">
        {isNow ? (
          <span>Now, {formatMinutes(moment.minutes)} local time</span>
        ) : (
          <button type="button" className="chip" onClick={onBackToNow}>
            {moment.dayLabel}, {moment.label}. Back to now
          </button>
        )}
        {alerts.length > 0 && (
          <button type="button" className="chip chip-alert" onClick={onShowAlerts}>
            {alerts.length === 1 ? alerts[0].event || "Weather alert" : `${alerts.length} weather alerts`}
          </button>
        )}
      </div>
    </section>
  );
}
