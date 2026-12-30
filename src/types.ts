export interface Condition {
  text: string;
  code: number;
}

export interface Place {
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
}

export interface ApiHour {
  time: string;
  temp_c: number;
  feelslike_c: number;
  chance_of_rain: number;
  chance_of_snow: number;
  wind_kph: number;
  wind_degree: number;
  wind_dir: string;
  humidity: number;
  pressure_mb: number;
  vis_km: number;
  uv: number;
  condition: Condition;
}

export interface ApiDay {
  date: string;
  day: {
    maxtemp_c: number;
    mintemp_c: number;
    daily_chance_of_rain: number;
    daily_chance_of_snow: number;
    condition: Condition;
  };
  astro: {
    sunrise: string;
    sunset: string;
    moonrise: string;
    moonset: string;
    moon_phase: string;
  };
  hour: ApiHour[];
}

export interface ApiAlert {
  headline: string;
  severity: string;
  urgency: string;
  areas: string;
  event: string;
  note: string;
  desc: string;
  instruction: string;
}

export interface ApiForecast {
  location: Place & { localtime: string };
  current: Omit<ApiHour, "time" | "chance_of_rain" | "chance_of_snow">;
  forecast: { forecastday: ApiDay[] };
  alerts?: { alert?: ApiAlert[] };
}

/** One stop on the timeline. */
export interface Moment {
  isNow: boolean;
  /** Index into Forecast.days. */
  dayIndex: number;
  /** Local time, "16:00". */
  time: string;
  /** Minutes since local midnight, used to place the sun and pick sky colours. */
  minutes: number;
  temp: number;
  feelsLike: number;
  precipitation: number;
  windKph: number;
  windDegree: number;
  windDir: string;
  humidity: number;
  pressure: number;
  visibility: number;
  uv: number;
  condition: Condition;
  sunrise: number;
  sunset: number;
}

export interface Forecast {
  place: Place;
  /** The next 24 hours, starting now. */
  moments: Moment[];
  /** Each forecast day from midnight to 23:00. */
  dayMoments: Moment[][];
  days: ApiDay[];
  alerts: ApiAlert[];
}
