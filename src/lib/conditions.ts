export type Kind = "clear" | "partly" | "cloudy" | "fog" | "rain" | "sleet" | "snow" | "thunder";

export interface Scene {
  kind: Kind;
  /** 0 = open sky, 1 = solid cloud. */
  cover: number;
  /** 0 to 1: how hard it rains or snows. */
  intensity: number;
}

const HEAVY = new Set([1117, 1192, 1195, 1201, 1207, 1222, 1225, 1237, 1243, 1246, 1252, 1258, 1264, 1276, 1282]);
const LIGHT = new Set([1063, 1066, 1069, 1072, 1150, 1153, 1168, 1180, 1183, 1198, 1204, 1210, 1213, 1240, 1249, 1255, 1261, 1273, 1279]);
const SNOW = new Set([1066, 1114, 1117, 1210, 1213, 1216, 1219, 1222, 1225, 1255, 1258]);
const SLEET = new Set([1069, 1072, 1168, 1171, 1198, 1201, 1204, 1207, 1237, 1249, 1252, 1261, 1264]);
const THUNDER = new Set([1087, 1273, 1276, 1279, 1282]);

/** Groups WeatherAPI condition codes into what the sky should look like. */
export function sceneFor(code: number): Scene {
  if (code === 1000) return { kind: "clear", cover: 0, intensity: 0 };
  if (code === 1003) return { kind: "partly", cover: 0.3, intensity: 0 };
  if (code === 1006) return { kind: "cloudy", cover: 0.7, intensity: 0 };
  if (code === 1009) return { kind: "cloudy", cover: 1, intensity: 0 };
  if (code === 1030 || code === 1135 || code === 1147) return { kind: "fog", cover: 0.9, intensity: 0 };
  const intensity = HEAVY.has(code) ? 1 : LIGHT.has(code) ? 0.35 : 0.65;
  if (THUNDER.has(code)) return { kind: "thunder", cover: 1, intensity };
  if (SNOW.has(code)) return { kind: "snow", cover: 0.85, intensity };
  if (SLEET.has(code)) return { kind: "sleet", cover: 0.95, intensity };
  return { kind: "rain", cover: 0.9, intensity };
}
