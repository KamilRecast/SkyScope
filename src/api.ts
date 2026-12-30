import type { ApiForecast, Place } from "./types";

// This key ships to the browser either way, so it is not a secret. Set
// VITE_WEATHERAPI_KEY to use your own without touching the code.
const KEY = import.meta.env.VITE_WEATHERAPI_KEY || "f69871db34ac42019b8170127231205";
const BASE = "https://api.weatherapi.com/v1";

async function get<T>(path: string, params: Record<string, string>, signal?: AbortSignal): Promise<T> {
  const query = new URLSearchParams({ key: KEY, ...params });
  let response: Response;
  try {
    response = await fetch(`${BASE}/${path}.json?${query}`, { signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error("Can't reach the weather service. Check your connection and try again.");
  }
  if (response.status === 401 || response.status === 403) {
    throw new Error("The weather service refused the API key. It may have expired or run out of calls.");
  }
  if (response.status === 400) throw new Error("There is no forecast for that place. Try a nearby town.");
  if (!response.ok) throw new Error("The weather service isn't responding. Try again in a minute.");
  return (await response.json()) as T;
}

export const fetchForecast = (at: Pick<Place, "lat" | "lon">, signal?: AbortSignal) =>
  get<ApiForecast>("forecast", { q: `${at.lat},${at.lon}`, days: "3", alerts: "yes" }, signal);

export const searchPlaces = (query: string, signal?: AbortSignal) =>
  get<Place[]>("search", { q: query }, signal);
