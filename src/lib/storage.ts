import type { Place } from "../types";

// "Locations" is the key the first SkyScope used, so old bookmarks carry over.
const SAVED = "Locations";
const LAST = "skyscope:last";

const toPlace = ({ name, region, country, lat, lon }: Place): Place => ({ name, region, country, lat, lon });

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or full storage: the app still works, it just won't remember.
  }
}

export const samePlace = (a: Place, b: Place) =>
  Math.abs(a.lat - b.lat) < 0.02 && Math.abs(a.lon - b.lon) < 0.02;

export function loadSaved(): Place[] {
  const stored = read<unknown>(SAVED, []);
  if (!Array.isArray(stored)) return [];
  return (stored as Place[]).filter((place) => typeof place?.lat === "number" && typeof place?.lon === "number").map(toPlace);
}
export const storeSaved = (places: Place[]) => write(SAVED, places);
export function loadSetting<T extends string>(name: string, allowed: readonly T[], fallback: T): T {
  const value = read<T>(`skyscope:${name}`, fallback);
  return allowed.includes(value) ? value : fallback;
}
export const storeSetting = (name: string, value: string) => write(`skyscope:${name}`, value);

export const loadLast = () => read<Place | null>(LAST, null);
export const storeLast = (place: Place) => write(LAST, toPlace(place));
