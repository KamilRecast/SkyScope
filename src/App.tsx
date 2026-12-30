import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { fetchForecast } from "./api";
import { AlertDialog } from "./components/AlertDialog";
import { Days } from "./components/Days";
import { Details } from "./components/Details";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { SkyScene } from "./components/SkyScene";
import { TileMap } from "./components/TileMap";
import { Timeline } from "./components/Timeline";
import { sceneFor } from "./lib/conditions";
import { toForecast } from "./lib/forecast";
import { skyAt } from "./lib/sky";
import { loadLast, loadSaved, samePlace, storeLast, storeSaved } from "./lib/storage";
import type { Forecast, Place } from "./types";

type Coords = Pick<Place, "lat" | "lon">;
const LONDON: Coords = { lat: 51.509865, lon: -0.118092 };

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
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [selected, setSelected] = useState(0);
  const [saved, setSaved] = useState(loadSaved);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [showAlerts, setShowAlerts] = useState(false);
  const request = useRef<AbortController | null>(null);
  const wanted = useRef<Coords>(LONDON);

  const load = useCallback(async (coords: Coords) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    wanted.current = coords;
    setLoading(true);
    setNotice("");
    try {
      const next = toForecast(await fetchForecast(coords, controller.signal));
      setForecast(next);
      setSelected(0);
      storeLast(next.place);
    } catch (error) {
      if (!controller.signal.aborted) setNotice((error as Error).message);
    } finally {
      if (request.current === controller) setLoading(false);
    }
  }, []);

  const locate = useCallback(async () => {
    try {
      await load(await askForPosition());
    } catch {
      setNotice("Your browser didn't share a location. Allow it in the site settings, or search for a town.");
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

  const updateSaved = (places: Place[]) => {
    setSaved(places);
    storeSaved(places);
  };
  const removeSaved = (place: Place) => updateSaved(saved.filter((other) => !samePlace(other, place)));

  const moment = forecast?.moments[selected];
  const scene = sceneFor(moment?.condition.code ?? 1000);
  const sky = moment && skyAt(moment, scene);
  const isSaved = forecast !== null && saved.some((place) => samePlace(place, forecast.place));

  return (
    <div className="app" style={sky?.vars as CSSProperties} aria-busy={loading}>
      <div className="stage">
        {sky && moment && <SkyScene sky={sky} scene={scene} windKph={moment.windKph} />}
        <Header saved={saved} onPick={load} onRemove={removeSaved} onLocate={locate} />
        <main>
          {notice && (
            <p className="notice" role="alert">
              {notice}
              <button type="button" onClick={() => void load(wanted.current)}>Try again</button>
            </p>
          )}
          {forecast && moment ? (
            <>
              <Hero
                forecast={forecast}
                moment={moment}
                isNow={selected === 0}
                saved={isSaved}
                onToggleSaved={() => (isSaved ? removeSaved(forecast.place) : updateSaved([...saved, forecast.place]))}
                onShowAlerts={() => setShowAlerts(true)}
                onBackToNow={() => setSelected(0)}
              />
              <Timeline moments={forecast.moments} selected={selected} onSelect={setSelected} />
            </>
          ) : (
            loading && <p className="loading" role="status">Looking up at the sky…</p>
          )}
        </main>
      </div>
      {forecast && moment && (
        <div className="ground">
          <Days days={forecast.days} />
          <Details moment={moment} day={forecast.days[moment.dayLabel === "Today" ? 0 : 1]} />
          <TileMap key={`${forecast.place.lat},${forecast.place.lon}`} place={forecast.place} />
          <footer className="credit">
            Weather data from <a href="https://www.weatherapi.com/">WeatherAPI.com</a>
          </footer>
        </div>
      )}
      {showAlerts && forecast && <AlertDialog alerts={forecast.alerts} onClose={() => setShowAlerts(false)} />}
    </div>
  );
}
