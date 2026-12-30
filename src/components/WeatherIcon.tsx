import type { Kind } from "../lib/conditions";

interface Props {
  kind: Kind;
  night?: boolean;
  size?: number;
}

const CLOUD = "M9.5 24.5h13a5 5 0 0 0 .8-9.94A7 7 0 0 0 10 12.6a6 6 0 0 0-.5 11.9Z";
const CLOUD_HIGH = "M9.5 20.5h13a5 5 0 0 0 .8-9.94A7 7 0 0 0 10 8.6a6 6 0 0 0-.5 11.9Z";

export function WeatherIcon({ kind, night = false, size = 32 }: Props) {
  const wet = kind === "rain" || kind === "sleet" || kind === "snow" || kind === "thunder";
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 32 32" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" aria-hidden="true">
      {kind === "clear" && !night && (
        <g className="icon-sun">
          <circle cx="16" cy="16" r="5.5" fill="currentColor" stroke="none" />
          <path d="M16 4.5v2.5M16 25v2.5M4.5 16H7M25 16h2.5M7.9 7.9l1.7 1.7M22.4 22.4l1.7 1.7M7.9 24.1l1.7-1.7M22.4 9.6l1.7-1.7" stroke="currentColor" />
        </g>
      )}
      {kind === "clear" && night && (
        <path className="icon-moon" d="M25 19.2A10 10 0 0 1 12.8 7a10 10 0 1 0 12.2 12.2Z" fill="currentColor" />
      )}
      {kind === "partly" &&
        (night ? (
          <path className="icon-moon" d="M27.5 11.4A6.3 6.3 0 0 1 19.8 3.7a6.3 6.3 0 1 0 7.7 7.7Z" fill="currentColor" />
        ) : (
          <circle className="icon-sun" cx="21.5" cy="10" r="5" fill="currentColor" />
        ))}
      {(kind === "partly" || kind === "cloudy") && <path className="icon-cloud" d={CLOUD} />}
      {wet && <path className="icon-cloud" d={CLOUD_HIGH} />}
      {kind === "fog" && <path d="M6 11h14M10 16h16M6 21h12M22 21h4" stroke="currentColor" />}
      {(kind === "rain" || kind === "sleet") && (
        <path className="icon-rain" d={kind === "rain" ? "M11.5 24l-1 3M16.5 24l-1 3M21.5 24l-1 3" : "M11.5 24l-1 3M21.5 24l-1 3"} />
      )}
      {(kind === "snow" || kind === "sleet") && (
        <g fill="currentColor">
          {kind === "snow" && <circle cx="11" cy="25" r="1.3" />}
          <circle cx="16" cy="26.5" r="1.3" />
          {kind === "snow" && <circle cx="21" cy="25" r="1.3" />}
        </g>
      )}
      {kind === "thunder" && <path className="icon-sun" d="M17 21.5l-3 4h4l-2.5 4" stroke="currentColor" />}
    </svg>
  );
}
