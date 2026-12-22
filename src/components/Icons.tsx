export function SejedahMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="sejMarkBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#264C76" />
          <stop offset="100%" stopColor="#0C1B2E" />
        </linearGradient>
        <linearGradient id="sejMarkGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F6DF9F" />
          <stop offset="100%" stopColor="#CC9A48" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="12" fill="url(#sejMarkBg)" />
      <path
        d="M14 35.5 L14 24.5 C14 17.6 17.4 13.8 24 10.5 C30.6 13.8 34 17.6 34 24.5 L34 35.5"
        stroke="url(#sejMarkGold)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="24" y1="11.2" x2="24" y2="20" stroke="#F0D796" strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M24 18.2 L25.8 22.2 L29.8 24 L25.8 25.8 L24 29.8 L22.2 25.8 L18.2 24 L22.2 22.2 Z"
        fill="url(#sejMarkGold)"
      />
      <line x1="10.5" y1="35.5" x2="37.5" y2="35.5" stroke="url(#sejMarkGold)" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function PlatformIcon({ id, size = 20 }: { id: "windows" | "macos" | "android" | "ios"; size?: number }) {
  if (id === "windows") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M2 3.5h9v8H2v-8Zm10.5 0H22v8h-9.5v-8ZM2 13h9v7.5H2V13Zm10.5 0H22v7.5h-9.5V13Z" />
      </svg>
    );
  }
  if (id === "macos" || id === "ios") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M16.5 12.6c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.6-1.3-.1-2.5.8-3.1.8s-1.6-.7-2.7-.7c-1.4 0-2.6.8-3.3 2-1.4 2.5-.4 6.2 1 8.2.7 1 1.5 2.1 2.5 2 1 0 1.4-.6 2.6-.6s1.5.6 2.6.6c1.1 0 1.8-1 2.4-1.9.8-1.1 1.1-2.2 1.1-2.3 0 0-1.9-.7-1.9-3.3ZM14.5 6.4c.6-.7.9-1.7.8-2.7-.8 0-1.8.6-2.4 1.2-.5.6-1 1.6-.8 2.6.9.1 1.8-.4 2.4-1.1Z" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.6 8.2 18 5.8a.5.5 0 1 0-.86-.5l-1.46 2.52a8.4 8.4 0 0 0-7.36 0L6.86 5.3A.5.5 0 0 0 6 5.8l1.4 2.4A7 7 0 0 0 4 14h16a7 7 0 0 0-3.4-5.8ZM9 12a.9.9 0 1 1 0-1.8A.9.9 0 0 1 9 12Zm6 0a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8ZM4 15.5h16v2.2a2.3 2.3 0 0 1-2.3 2.3H6.3A2.3 2.3 0 0 1 4 17.7v-2.2Z" />
    </svg>
  );
}

export function PrayerIcon({ id, size = 16 }: { id: string; size?: number }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (id) {
    case "fajr":
      return (
        <svg {...props}>
          <path d="M12 10V3m0 0-2.5 2.5M12 3l2.5 2.5M5 17a7 7 0 0 1 14 0M3 17h18M7 20h10" />
        </svg>
      );
    case "sunrise":
      return (
        <svg {...props}>
          <path d="M12 3v3M5.6 8.6l2 2M18.4 8.6l-2 2M5 17a7 7 0 0 1 14 0M3 17h18" />
        </svg>
      );
    case "dhuhr":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.8 1.8M17.2 17.2 19 19M19 5l-1.8 1.8M6.8 17.2 5 19" />
        </svg>
      );
    case "asr":
      return (
        <svg {...props}>
          <circle cx="15.5" cy="9" r="3.5" />
          <path d="M15.5 2.5V4M20.5 9H22M6 18.5h9a3 3 0 0 0 .2-6 3.5 3.5 0 0 0-6.7.8A2.8 2.8 0 0 0 6 18.5Z" />
        </svg>
      );
    case "maghrib":
      return (
        <svg {...props}>
          <path d="M12 3v7m0 0L9.5 7.5M12 10l2.5-2.5M5 17a7 7 0 0 1 14 0M3 17h18M7 20h10" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <path d="M19.5 14.5A7.5 7.5 0 0 1 10.5 4a7.5 7.5 0 1 0 9 10.5Z" />
        </svg>
      );
  }
}

export function ThemeSwatch({ swatch, accent, size = 18 }: { swatch: string; accent: string; size?: number }) {
  const uid = `sw-${swatch.replace("#", "")}-${accent.replace("#", "")}`;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <clipPath id={uid}>
          <circle cx="12" cy="12" r="10.5" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid})`}>
        <rect x="0" y="0" width="24" height="24" fill={swatch} />
        <polygon points="24,2 24,24 2,24" fill={accent} />
      </g>
      <circle cx="12" cy="12" r="10.2" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
    </svg>
  );
}
