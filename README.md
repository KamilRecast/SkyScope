# SkyScope

A weather forecast where the page is the sky. Drag along the next 24 hours and the light, clouds, rain and sun move with you.

React and TypeScript, built with Vite. Forecasts come from [WeatherAPI.com](https://www.weatherapi.com/), map tiles from OpenStreetMap.

The interface comes in Polish and English (`src/lib/i18n.ts`) and in °C or °F.

## Run it

```sh
npm install
npm run dev
```

`npm run build` writes the site to `dist`, and `npm run typecheck` checks the types.

To use your own WeatherAPI key, copy `.env.example` to `.env` and fill in `VITE_WEATHERAPI_KEY`. The key ends up in the browser, so restrict it in the WeatherAPI dashboard.

## Where things are

- `src/lib/sky.ts` turns the time of day and cloud cover into colours
- `src/lib/conditions.ts` groups WeatherAPI condition codes into scenes
- `src/lib/forecast.ts` reshapes the API response into 24 moments
- `src/components` has the interface

Unica One and Fira Sans are used under the SIL Open Font License.
