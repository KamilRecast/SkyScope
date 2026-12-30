import type { Moment } from "../types";
import type { Scene } from "./conditions";

type Rgb = [number, number, number];

const rgb = (hex: string): Rgb => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)) as Rgb;
const mix = (a: Rgb, b: Rgb, t: number): Rgb => a.map((value, i) => value + (b[i] - value) * t) as Rgb;
const css = (color: Rgb) => `rgb(${color.map(Math.round).join(" ")})`;
const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

/** Sky colours by sun height: -1 deep night, 0 sun on the horizon, 1 noon. */
const SKY: { height: number; colors: [Rgb, Rgb, Rgb] }[] = [
  { height: -1, colors: [rgb("#040a1c"), rgb("#0c1938"), rgb("#1d3260")] },
  { height: -0.35, colors: [rgb("#0f1b45"), rgb("#3a3872"), rgb("#b3607a")] },
  { height: 0, colors: [rgb("#23457f"), rgb("#7a6496"), rgb("#ff9468")] },
  { height: 0.3, colors: [rgb("#1b5c9f"), rgb("#4a8fc6"), rgb("#ffd3a6")] },
  { height: 0.7, colors: [rgb("#155a9f"), rgb("#3d8ccb"), rgb("#a4d9f4")] },
];
const GREY_DAY: [Rgb, Rgb, Rgb] = [rgb("#3f5265"), rgb("#5f7386"), rgb("#a3b2be")];
const GREY_NIGHT: [Rgb, Rgb, Rgb] = [rgb("#0b111d"), rgb("#182232"), rgb("#2c3b50")];
const GROUND_NIGHT = rgb("#070e1e");
const GROUND_DAY = rgb("#0c2742");

export interface Sky {
  vars: Record<string, string>;
  /** 0 to 1 across the visible arc, for whichever of sun or moon is up. */
  progress: number;
  isDay: boolean;
  starlight: number;
}

function sunHeight({ minutes, sunrise, sunset }: Moment): number {
  if (minutes >= sunrise && minutes <= sunset) {
    return Math.sin((Math.PI * (minutes - sunrise)) / (sunset - sunrise));
  }
  const gap = Math.min(Math.abs(minutes - sunrise), Math.abs(minutes - sunset));
  return -clamp(gap / 100);
}

export function skyAt(moment: Moment, scene: Scene): Sky {
  const height = sunHeight(moment);
  const upper = Math.max(1, SKY.findIndex((stop) => stop.height >= height));
  const to = height >= SKY[SKY.length - 1].height ? SKY[SKY.length - 1] : SKY[upper];
  const from = SKY[SKY.indexOf(to) - 1];
  const t = clamp((height - from.height) / (to.height - from.height));
  const daylight = clamp((height + 0.35) / 0.65);
  const grey = scene.cover * 0.88;

  const [top, mid, low] = [0, 1, 2].map((i) =>
    mix(mix(from.colors[i], to.colors[i], t), mix(GREY_NIGHT[i], GREY_DAY[i], daylight), grey),
  );
  const ground = mix(GROUND_NIGHT, GROUND_DAY, daylight);

  const isDay = moment.minutes >= moment.sunrise && moment.minutes <= moment.sunset;
  const nightLength = 1440 - moment.sunset + moment.sunrise;
  const progress = isDay
    ? (moment.minutes - moment.sunrise) / (moment.sunset - moment.sunrise)
    : ((moment.minutes - moment.sunset + 1440) % 1440) / nightLength;

  return {
    vars: {
      "--sky-top": css(top),
      "--sky-mid": css(mid),
      "--sky-low": css(low),
      "--ridge-far": css(mix(low, ground, 0.34)),
      "--ridge-mid": css(mix(low, ground, 0.62)),
      "--ridge-near": css(mix(low, ground, 0.86)),
      "--ground": css(ground),
    },
    progress,
    isDay,
    starlight: clamp(-height * 1.2) * (1 - scene.cover),
  };
}
