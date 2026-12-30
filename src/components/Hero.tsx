import { outlook } from "../lib/forecast";
import { cityIn, conditionText, describePlace, weekday } from "../lib/i18n";
import { useSettings, type Unit } from "../settings";
import type { Forecast, Moment } from "../types";

interface Props {
  forecast: Forecast;
  moment: Moment;
  saved: boolean;
  onToggleSaved: () => void;
  onShowAlerts: () => void;
  onBackToNow: () => void;
}

const UNITS: Unit[] = ["C", "F"];

export function Hero({ forecast, moment, saved, onToggleSaved, onShowAlerts, onBackToNow }: Props) {
  const { lang, t, unit, setUnit, degrees } = useSettings();
  const { place, days, moments, alerts } = forecast;
  const { day, date } = days[moment.dayIndex];
  const night = moment.minutes < moment.sunrise || moment.minutes > moment.sunset;
  const dayName = [t.today, t.tomorrow][moment.dayIndex] ?? weekday(lang, date);

  return (
    <section className="hero">
      <div className="hero-place">
        <h1>{cityIn(lang, place)}</h1>
        <button type="button" className="save" aria-pressed={saved} onClick={onToggleSaved}>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5 3h10v14l-5-3.6L5 17Z" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
          {saved ? t.saved : t.save}
        </button>
      </div>
      <p>{describePlace(lang, place)}</p>
      <div className="hero-reading">
        <p className="hero-temp">{degrees(moment.temp)}</p>
        <div className="units" role="group" aria-label={t.units}>
          {UNITS.map((option) => (
            <button key={option} type="button" aria-pressed={unit === option} aria-label={`°${option}`} onClick={() => setUnit(option)}>
              {option}
            </button>
          ))}
        </div>
      </div>
      <p className="hero-condition">{conditionText(lang, moment.condition, night)}</p>
      <p>{t.feels(degrees(moment.feelsLike), degrees(day.maxtemp_c), degrees(day.mintemp_c))}</p>
      <p>{moment.isNow ? outlook(moments, t) : `${dayName}, ${moment.time}: ${t.chanceShort(moment.precipitation)}.`}</p>
      <div className="hero-status">
        {moment.isNow ? (
          <span>{t.localNow(moment.time)}</span>
        ) : (
          <button type="button" className="chip" onClick={onBackToNow}>{t.backToNow}</button>
        )}
        {alerts.length > 0 && (
          <button type="button" className="chip chip-alert" onClick={onShowAlerts}>
            {alerts.length === 1 ? alerts[0].event || t.alert : t.alerts(alerts.length)}
          </button>
        )}
      </div>
    </section>
  );
}
