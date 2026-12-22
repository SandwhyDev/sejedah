import { PrayerId } from "./types";

export function PrayerIcon({ id, size = 18 }: { id: PrayerId; size?: number }) {
  const stroke = "currentColor";
  const sw = 1.65;
  switch (id) {
    case "fajr":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 10V3m0 0-2.5 2.5M12 3l2.5 2.5" />
          <path d="M5 17a7 7 0 0 1 14 0" />
          <path d="M3 17h18" />
          <path d="M7 20h10" />
        </svg>
      );
    case "sunrise":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v3" />
          <path d="M5.6 8.6l2 2" />
          <path d="M18.4 8.6l-2 2" />
          <path d="M5 17a7 7 0 0 1 14 0" />
          <path d="M3 17h18" />
        </svg>
      );
    case "dhuhr":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      );
    case "asr":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v2M5.2 5.2l1.4 1.4M18.8 5.2l-1.4 1.4M20 12h-2" />
          <path d="M16 12a4 4 0 0 0-7.4-2.1" />
          <path d="M7 18h9a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 6.1 11.4 3.5 3.5 0 0 0 7 18Z" />
        </svg>
      );
    case "maghrib":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v7m0 0-2.5-2.5M12 10l2.5-2.5" />
          <path d="M5 17a7 7 0 0 1 14 0" />
          <path d="M3 17h18" />
          <path d="M7 20h10" />
        </svg>
      );
    case "isha":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
        </svg>
      );
  }
}

/** Original Hayya mark: minimalist Mihrab arch & hanging Qandil dawn light */
export function HayyaMark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <rect x="2" y="2" width="44" height="44" rx="12" fill="url(#hyGrad)" />
      <path
        d="M14 35.5V24.5C14 17.6 17.4 13.8 24 10.5C30.6 13.8 34 17.6 34 24.5V35.5"
        stroke="url(#hyGold)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="24" y1="11.2" x2="24" y2="20" stroke="#F0D796" strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M24 18.2L25.8 22.2L29.8 24L25.8 25.8L24 29.8L22.2 25.8L18.2 24L22.2 22.2L24 18.2Z"
        fill="url(#hyGold)"
      />
      <line x1="10.5" y1="35.5" x2="37.5" y2="35.5" stroke="url(#hyGold)" strokeWidth="2.4" strokeLinecap="round" />
      <defs>
        <linearGradient id="hyGrad" x1="24" y1="2" x2="24" y2="46" gradientUnits="userSpaceOnUse">
          <stop stopColor="#264C76" />
          <stop offset="1" stopColor="#0C1B2E" />
        </linearGradient>
        <linearGradient id="hyGold" x1="24" y1="10" x2="24" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F6DF9F" />
          <stop offset="1" stopColor="#CC9A48" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Smooth anti-aliased circular theme swatch (avoids fractional DPI clipping) */
export function ThemeSwatch({
  id,
  swatch,
  accent,
  size = 22,
}: {
  id: string;
  swatch: string;
  accent: string;
  size?: number;
}) {
  const clipId = `swatch-${id}-${size}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      shapeRendering="geometricPrecision"
      style={{ display: "block", flexShrink: 0 }}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="12" cy="12" r="10.5" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <circle cx="12" cy="12" r="10.8" fill={swatch} />
        <polygon points="24,3 24,24 3,24" fill={accent} />
      </g>
      <circle cx="12" cy="12" r="10.25" fill="none" stroke="rgba(255, 255, 255, 0.22)" strokeWidth="0.75" />
      <circle cx="12" cy="12" r="10.5" fill="none" stroke="rgba(0, 0, 0, 0.14)" strokeWidth="0.5" />
    </svg>
  );
}
