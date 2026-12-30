/** The sky through a round lens: the sun, and a cloud drifting out of the frame. Same drawing as public/favicon.svg. */
export function Logo() {
  return (
    <a className="logo" href="/" aria-label="SkyScope">
      <svg width="42" height="42" viewBox="0 0 48 48" aria-hidden="true">
        <defs>
          <linearGradient id="lens" x2="0" y2="1">
            <stop stopColor="#1763ad" />
            <stop offset="1" stopColor="#9be0fd" />
          </linearGradient>
          <clipPath id="glass">
            <circle cx="22" cy="22" r="15" />
          </clipPath>
        </defs>
        <circle cx="22" cy="22" r="19.5" fill="none" stroke="#fff" strokeWidth="3" />
        <g clipPath="url(#glass)">
          <path d="M6 6h32v32H6Z" fill="url(#lens)" />
          <circle cx="21" cy="21" r="7.5" fill="#ff8b68" />
        </g>
        <path d="M22.5 43.5h15.7a6.6 6.6 0 0 0 1.2-13.1A9.6 9.6 0 0 0 21 28.3a7.7 7.7 0 0 0 1.5 15.2Z" fill="#fff" stroke="#123a6b" strokeWidth="3" paintOrder="stroke" />
      </svg>
      <span>SkyScope</span>
    </a>
  );
}
