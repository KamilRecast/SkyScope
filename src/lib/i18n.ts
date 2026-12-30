export type Lang = "en" | "pl";
export type ErrorCode = "network" | "key" | "place" | "service" | "location";

const en = {
  search: "Search for a town",
  locate: "Use my location",
  language: "Language",
  searching: "Searching…",
  noMatch: (term: string) => `No places match "${term}". Check the spelling or try a bigger town nearby.`,
  noSaved: "Type a town to search. Places you save will show up here.",
  savedPlaces: "Saved places",
  results: "Search results",
  remove: "Remove",
  removePlace: (name: string) => `Remove ${name} from saved places`,
  save: "Save",
  saved: "Saved",
  loading: "Looking up at the sky…",
  retry: "Try again",
  feels: (feels: string, high: string, low: string) => `Feels like ${feels}. High ${high}, low ${low}.`,
  localNow: (time: string) => `Now, ${time} local time`,
  backToNow: "Back to now",
  units: "Temperature unit",
  now: "Now",
  today: "Today",
  tomorrow: "Tomorrow",
  next24: "Next 24 hours",
  tab24: "24 hours",
  hour: "Hour of the forecast",
  temperature: "Temperature",
  chance: "Chance of rain or snow",
  chanceShort: (percent: number) => `${percent}% chance of rain or snow`,
  dry: "No rain or snow expected in the next 24 hours.",
  maybe: (percent: number, from: string) => `A shower is possible, most likely around ${from} (${percent}%).`,
  wetNow: (snow: boolean, until: string) => `${snow ? "Snow" : "Rain"} likely now, easing around ${until}.`,
  wetAllDay: (snow: boolean) => `${snow ? "Snow" : "Rain"} likely for the next 24 hours.`,
  wetFrom: (snow: boolean, from: string, tomorrow: boolean) => `${snow ? "Snow" : "Rain"} likely around ${from}${tomorrow ? " tomorrow" : ""}.`,
  days: (count: number) => `Next ${count} days`,
  wind: "Wind",
  windFrom: (dir: string) => `km/h from ${dir}`,
  humidity: "Humidity",
  pressure: "Pressure",
  visibility: "Visibility",
  uv: "UV index",
  uvLevels: ["low", "moderate", "high", "very high"],
  sunrise: "Sunrise",
  sunset: "Sunset",
  moonrise: "Moonrise",
  moonset: "Moonset",
  none: "None",
  map: "Map",
  mapLabel: (name: string) => `Map around ${name}. Arrow keys move, plus and minus zoom.`,
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  mapCredit: "© OpenStreetMap contributors",
  credit: "Weather data from",
  alert: "Weather alert",
  alerts: (count: number) => `${count} weather alerts`,
  severity: "Severity",
  urgency: "Urgency",
  areas: "Areas",
  previous: "Previous",
  next: "Next",
  of: (index: number, count: number) => `${index} of ${count}`,
  close: "Close",
  errors: {
    network: "Can't reach the weather service. Check your connection and try again.",
    key: "The weather service refused the API key. It may have expired or run out of calls.",
    place: "There is no forecast for that place. Try a nearby town.",
    service: "The weather service isn't responding. Try again in a minute.",
    location: "Your browser didn't share a location. Allow it in the site settings, or search for a town.",
  } satisfies Record<ErrorCode, string>,
};

export type Strings = typeof en;

const pl: Strings = {
  search: "Szukaj miejscowości",
  locate: "Użyj mojej lokalizacji",
  language: "Język",
  searching: "Szukam…",
  noMatch: (term) => `Brak wyników dla „${term}”. Sprawdź pisownię albo wpisz większe miasto w pobliżu.`,
  noSaved: "Wpisz nazwę miejscowości. Tutaj pojawią się zapisane miejsca.",
  savedPlaces: "Zapisane miejsca",
  results: "Wyniki wyszukiwania",
  remove: "Usuń",
  removePlace: (name) => `Usuń z zapisanych: ${name}`,
  save: "Zapisz",
  saved: "Zapisano",
  loading: "Patrzymy w niebo…",
  retry: "Spróbuj ponownie",
  feels: (feels, high, low) => `Odczuwalna ${feels}. Najwyższa ${high}, najniższa ${low}.`,
  localNow: (time) => `Teraz, ${time} czasu lokalnego`,
  backToNow: "Wróć do teraz",
  units: "Jednostka temperatury",
  now: "Teraz",
  today: "Dzisiaj",
  tomorrow: "Jutro",
  next24: "Najbliższe 24 godziny",
  tab24: "24 godziny",
  hour: "Godzina prognozy",
  temperature: "Temperatura",
  chance: "Szansa na deszcz lub śnieg",
  chanceShort: (percent) => `szansa na opady ${percent}%`,
  dry: "Przez najbliższe 24 godziny bez opadów.",
  maybe: (percent, from) => `Możliwe przelotne opady, najprędzej około ${from} (${percent}%).`,
  wetNow: (snow, until) => `Teraz prawdopodobny ${snow ? "śnieg" : "deszcz"}, słabnie około ${until}.`,
  wetAllDay: (snow) => `${snow ? "Śnieg" : "Deszcz"} prawdopodobny przez najbliższe 24 godziny.`,
  wetFrom: (snow, from, tomorrow) => `${snow ? "Śnieg" : "Deszcz"} prawdopodobny ${tomorrow ? "jutro " : ""}około ${from}.`,
  days: (count) => `Najbliższe ${count} dni`,
  wind: "Wiatr",
  windFrom: (dir) => `km/h, kierunek ${dir}`,
  humidity: "Wilgotność",
  pressure: "Ciśnienie",
  visibility: "Widoczność",
  uv: "Indeks UV",
  uvLevels: ["niski", "umiarkowany", "wysoki", "bardzo wysoki"],
  sunrise: "Wschód słońca",
  sunset: "Zachód słońca",
  moonrise: "Wschód księżyca",
  moonset: "Zachód księżyca",
  none: "Brak",
  map: "Mapa",
  mapLabel: (name) => `Mapa okolicy: ${name}. Strzałki przesuwają, plus i minus zmieniają powiększenie.`,
  zoomIn: "Przybliż",
  zoomOut: "Oddal",
  mapCredit: "© autorzy OpenStreetMap",
  credit: "Dane pogodowe:",
  alert: "Ostrzeżenie pogodowe",
  alerts: (count) => `Ostrzeżenia pogodowe: ${count}`,
  severity: "Stopień",
  urgency: "Pilność",
  areas: "Obszar",
  previous: "Poprzednie",
  next: "Następne",
  of: (index, count) => `${index} z ${count}`,
  close: "Zamknij",
  errors: {
    network: "Nie mogę połączyć się z serwisem pogodowym. Sprawdź internet i spróbuj ponownie.",
    key: "Serwis pogodowy odrzucił klucz API. Mógł wygasnąć albo wyczerpać limit zapytań.",
    place: "Brak prognozy dla tego miejsca. Spróbuj pobliskiej miejscowości.",
    service: "Serwis pogodowy nie odpowiada. Spróbuj za minutę.",
    location: "Przeglądarka nie udostępniła lokalizacji. Zezwól na nią w ustawieniach strony albo wyszukaj miejscowość.",
  },
};

export const STRINGS: Record<Lang, Strings> = { en, pl };

/** Polish names for WeatherAPI condition codes. English comes from the API. */
const CONDITIONS_PL: Record<number, string> = {
  1003: "Częściowe zachmurzenie",
  1006: "Pochmurno",
  1009: "Całkowite zachmurzenie",
  1030: "Zamglenie",
  1063: "Miejscami deszcz",
  1066: "Miejscami śnieg",
  1069: "Miejscami deszcz ze śniegiem",
  1072: "Miejscami marznąca mżawka",
  1087: "Miejscami burze",
  1114: "Zawieja śnieżna",
  1117: "Zamieć śnieżna",
  1135: "Mgła",
  1147: "Marznąca mgła",
  1150: "Miejscami lekka mżawka",
  1153: "Lekka mżawka",
  1168: "Marznąca mżawka",
  1171: "Silna marznąca mżawka",
  1180: "Miejscami lekki deszcz",
  1183: "Lekki deszcz",
  1186: "Okresami umiarkowany deszcz",
  1189: "Umiarkowany deszcz",
  1192: "Okresami silny deszcz",
  1195: "Silny deszcz",
  1198: "Lekki marznący deszcz",
  1201: "Silny marznący deszcz",
  1204: "Lekki deszcz ze śniegiem",
  1207: "Silny deszcz ze śniegiem",
  1210: "Miejscami lekki śnieg",
  1213: "Lekki śnieg",
  1216: "Miejscami umiarkowany śnieg",
  1219: "Umiarkowany śnieg",
  1222: "Miejscami intensywny śnieg",
  1225: "Intensywny śnieg",
  1237: "Ziarna lodowe",
  1240: "Lekki przelotny deszcz",
  1243: "Silny przelotny deszcz",
  1246: "Ulewa",
  1249: "Lekki przelotny deszcz ze śniegiem",
  1252: "Silny przelotny deszcz ze śniegiem",
  1255: "Lekki przelotny śnieg",
  1258: "Intensywny przelotny śnieg",
  1261: "Lekkie opady ziaren lodowych",
  1264: "Silne opady ziaren lodowych",
  1273: "Burza z lekkim deszczem",
  1276: "Burza z silnym deszczem",
  1279: "Burza z lekkim śniegiem",
  1282: "Burza z intensywnym śniegiem",
};

export function conditionText(lang: Lang, condition: { code: number; text: string }, night = false): string {
  if (lang === "en") return condition.text.trim();
  if (condition.code === 1000) return night ? "Bezchmurnie" : "Słonecznie";
  return CONDITIONS_PL[condition.code] ?? condition.text.trim();
}

/** WeatherAPI only knows English or accent-free names, so the common Polish ones live here. */
const CITIES_PL: Record<string, string> = {
  Warsaw: "Warszawa", Krakow: "Kraków", Cracow: "Kraków", Lodz: "Łódź", Wroclaw: "Wrocław", Poznan: "Poznań",
  Gdansk: "Gdańsk", Bialystok: "Białystok", Czestochowa: "Częstochowa", Torun: "Toruń", Rzeszow: "Rzeszów",
  "Bielsko-Biala": "Bielsko-Biała", Olsztyn: "Olsztyn", "Zielona Gora": "Zielona Góra", Tarnow: "Tarnów",
  Plock: "Płock", Elblag: "Elbląg", Walbrzych: "Wałbrzych", Chorzow: "Chorzów", Zakopane: "Zakopane",
  London: "Londyn", Paris: "Paryż", Berlin: "Berlin", Rome: "Rzym", Vienna: "Wiedeń", Prague: "Praga",
  Lisbon: "Lizbona", Brussels: "Bruksela", Copenhagen: "Kopenhaga", Athens: "Ateny", Munich: "Monachium",
  Venice: "Wenecja", Milan: "Mediolan", Florence: "Florencja", Naples: "Neapol", Barcelona: "Barcelona",
  Geneva: "Genewa", Zurich: "Zurych", Cologne: "Kolonia", Dresden: "Drezno", Edinburgh: "Edynburg",
  Budapest: "Budapeszt", Bucharest: "Bukareszt", Vilnius: "Wilno", Lviv: "Lwów", Kyiv: "Kijów", Kiev: "Kijów",
  Istanbul: "Stambuł", Cairo: "Kair", Tokyo: "Tokio", Beijing: "Pekin", "New York": "Nowy Jork",
};

const plain = (text: string) =>
  text.replace(/ł/g, "l").replace(/Ł/g, "L").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** "warsz" -> "Warsaw", "Łódź" -> "Lodz": what to send to the search endpoint. */
export function searchTerm(term: string): string {
  const typed = plain(term.trim());
  const match = typed.length >= 3 && Object.entries(CITIES_PL).find(([, polish]) => plain(polish).startsWith(typed));
  return match ? match[0] : typed;
}

const COUNTRY_CODES = new Map<string, string>([["USA", "US"], ["United States of America", "US"], ["UK", "GB"], ["Turkey", "TR"], ["Czech Republic", "CZ"]]);
const LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

function countryIn(lang: Lang, country: string): string {
  if (lang === "en") return country;
  try {
    if (COUNTRY_CODES.size < 10) {
      const names = new Intl.DisplayNames("en", { type: "region", fallback: "none" });
      for (const a of LETTERS) for (const b of LETTERS) {
        const name = names.of(a + b);
        if (name && !COUNTRY_CODES.has(name)) COUNTRY_CODES.set(name, a + b);
      }
    }
    const code = COUNTRY_CODES.get(country);
    return (code && new Intl.DisplayNames(lang, { type: "region" }).of(code)) || country;
  } catch {
    return country;
  }
}

// These share a name with a famous city, but only that city has a Polish name.
const COUNTRY_OF: Record<string, string> = { London: "United Kingdom", Paris: "France", Rome: "Italy", Vienna: "Austria", Athens: "Greece", Venice: "Italy", Florence: "Italy", Naples: "Italy", Milan: "Italy", Lisbon: "Portugal", Geneva: "Switzerland", Dresden: "Germany", Warsaw: "Poland", Cairo: "Egypt", Edinburgh: "United Kingdom", Prague: "Czech Republic", Istanbul: "Turkey" };

export function cityIn(lang: Lang, { name, country }: { name: string; country: string }): string {
  if (lang === "en" || !CITIES_PL[name]) return name;
  const home = COUNTRY_OF[name];
  return !home || home === country ? CITIES_PL[name] : name;
}

export function describePlace(lang: Lang, place: { name: string; region: string; country: string }): string {
  return [place.region.trim(), countryIn(lang, place.country)].filter((part) => part && part !== place.name).join(", ");
}

export function weekday(lang: Lang, date: string): string {
  const name = new Intl.DateTimeFormat(lang, { weekday: "long", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
  return name[0].toUpperCase() + name.slice(1);
}
