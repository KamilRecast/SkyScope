import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ApiError, fetchForecast } from "./api";
import { AlertDialog } from "./components/AlertDialog";
import { Days } from "./components/Days";
import { Details } from "./components/Details";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { SkyScene } from "./components/SkyScene";
import { TileMap } from "./components/TileMap";
import { Timeline } from "./components/Timeline";
import { sceneFor } from "./lib/conditions";
import { cityIn, type ErrorCode } from "./lib/i18n";
import { toForecast } from "./lib/forecast";
import { skyAt } from "./lib/sky";
import { loadLast, loadSaved, samePlace, storeLast, storeSaved } from "./lib/storage";
import { useSettings } from "./settings";
import type { Forecast, Place } from "./types";

type Coords = Pick<Place, "lat" | "lon">;
const LONDON: Coords = { lat: 51.509865, lon: -0.118092 };

const NOON = 12;
const STALE_AFTER = 10 * 60_000;

const askForPosition = () =>
  new Promise<Coords>((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("unsupported"));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lon: coords.longitude }),
      reject,
      { timeout: 8000, maximumAge: 600_000 },
    );
  });

export function App() {
  const { lang, t, degrees } = useSettings();
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [openDay, setOpenDay] = useState<number | null>(null);
  const [selected, setSelected] = useState(0);
  const [saved, setSaved] = useState(loadSaved);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<ErrorCode | null>(null);
  const [showAlerts, setShowAlerts] = useState(false);
  const request = useRef<AbortController | null>(null);
  const loadedAt = useRef(0);
  const wanted = useRef<Coords>(LONDON);

  const load = useCallback(async (coords: Coords, refresh = false) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    wanted.current = coords;
    setLoading(true);
    setNotice(null);
    try {
      const next = toForecast(await fetchForecast(coords, controller.signal));
      setForecast(next);
      loadedAt.current = Date.now();
      if (!refresh) {
        setOpenDay(null);
        setSelected(0);
      }
      storeLast(next.place);
    } catch (error) {
      if (!controller.signal.aborted) setNotice(error instanceof ApiError ? error.code : "service");
    } finally {
      if (request.current === controller) setLoading(false);
    }
  }, []);

  const locate = useCallback(async () => {
    try {
      await load(await askForPosition());
    } catch {
      setNotice("location");
    }
  }, [load]);

  useEffect(() => {
    const last = loadLast();
    void load(last ?? LONDON);
    if (last) return;
    // The permission prompt can stay open for ever, so show London meanwhile and
    // switch only if the visitor hasn't picked a place in the meantime.
    askForPosition().then(
      (coords) => wanted.current === LONDON && void load(coords),
      () => undefined,
    );
  }, [load]);

  // Coming back to the tab after a while shows fresh weather, not this morning's.
  useEffect(() => {
    const refresh = () => {
      if (!document.hidden && loadedAt.current > 0 && Date.now() - loadedAt.current > STALE_AFTER) void load(wanted.current, true);
    };
    document.addEventListener("visibilitychange", refresh);
    const timer = window.setInterval(refresh, 60_000);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.clearInterval(timer);
    };
  }, [load]);

  useEffect(() => {
    if (forecast) document.title = `${degrees(forecast.moments[0].temp)} ${cityIn(lang, forecast.place)} | SkyScope`;
  }, [forecast, lang, degrees]);

  const openTimeline = (dayIndex: number | null) => {
    setOpenDay(dayIndex);
    setSelected(dayIndex === null ? 0 : NOON);
  };

  const updateSaved = (places: Place[]) => {
    setSaved(places);
    storeSaved(places);
  };
  const removeSaved = (place: Place) => updateSaved(saved.filter((other) => !samePlace(other, place)));

  const timeline = forecast && (openDay === null ? forecast.moments : forecast.dayMoments[openDay]);
  const moment = timeline?.[selected];
  const scene = sceneFor(moment?.condition.code ?? 1000);
  const sky = moment && skyAt(moment, scene);
  const isSaved = forecast !== null && saved.some((place) => samePlace(place, forecast.place));

  return (
    <div className="app" style={sky?.vars as CSSProperties} aria-busy={loading}>
      {loading && forecast && <div className="progress" />}
      <div className="stage">
        {sky && moment && <SkyScene sky={sky} scene={scene} windKph={moment.windKph} />}
        <Header saved={saved} onPick={load} onRemove={removeSaved} onLocate={locate} />
        <main>
          {notice && (
            <p className="notice" role="alert">
              {t.errors[notice]}
              <button type="button" onClick={() => void load(wanted.current)}>{t.retry}</button>
            </p>
          )}
          {forecast && timeline && moment ? (
            <>
              <Hero
                forecast={forecast}
                moment={moment}
                saved={isSaved}
                onToggleSaved={() => (isSaved ? removeSaved(forecast.place) : updateSaved([...saved, forecast.place]))}
                onShowAlerts={() => setShowAlerts(true)}
                onBackToNow={() => openTimeline(null)}
              />
              <Timeline
                moments={timeline}
                days={forecast.days}
                openDay={openDay}
                onOpenDay={openTimeline}
                selected={selected}
                onSelect={setSelected}
              />
            </>
          ) : (
            loading && <p className="loading" role="status">{t.loading}</p>
          )}
        </main>
      </div>
      {forecast && moment && (
        <div className="ground">
          <Days
            days={forecast.days}
            onOpen={(dayIndex) => {
              openTimeline(dayIndex === 0 ? null : dayIndex);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
          <Details moment={moment} day={forecast.days[moment.dayIndex]} />
          <TileMap key={`${forecast.place.lat},${forecast.place.lon}`} place={forecast.place} />
          <footer className="credit">
            {t.credit} <a href="https://www.weatherapi.com/">WeatherAPI.com</a>
          </footer>
        </div>
      )}
      {showAlerts && forecast && <AlertDialog alerts={forecast.alerts} onClose={() => setShowAlerts(false)} />}
    </div>
  );
}
