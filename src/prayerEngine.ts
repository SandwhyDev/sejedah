import type { Lang } from "./data";

export type PrayerKey = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";

export interface LivePrayerItem {
  id: PrayerKey;
  labelId: string;
  labelEn: string;
  time: string;
  epochSec: number;
  isPrayer: boolean;
}

export interface NextPrayerState {
  id: PrayerKey;
  labelId: string;
  labelEn: string;
  time: string;
  epochSec: number;
  secondsUntil: number;
  isTomorrow: boolean;
}

export interface HijriDateInfo {
  year: number;
  month: number;
  day: number;
  monthNameId: string;
  monthNameEn: string;
  isAyyamulBidh: boolean;
  isAyyamulBidhEve: boolean;
}

export interface WeekCalDay {
  key: string;
  day: number;
  hijriDay: number;
  isToday: boolean;
  isBidh: boolean;
  isPastSampleFull: boolean;
}

export interface LiveScheduleSnapshot {
  prayers: LivePrayerItem[];
  nextPrayer: NextPrayerState;
  todayDay: number;
  dateShortId: string;
  dateShortEn: string;
  dayMonthId: string;
  dayMonthEn: string;
  monthYearId: string;
  monthYearEn: string;
  todayHijri: HijriDateInfo;
  hijriSpanId: string;
  hijriSpanEn: string;
  weekDays: WeekCalDay[];
  nextBidhShortId: string;
  nextBidhShortEn: string;
  passedPrayerIds: PrayerKey[];
}

// Default Jakarta (Kemenag RI, Syafi'i, WIB UTC+7)
const JAKARTA_LAT = -6.2088;
const JAKARTA_LON = 106.8456;
const WIB_OFFSET_SEC = 7 * 3600;
const KEMENAG_FAJR_ANGLE = 20.0;
const KEMENAG_ISHA_ANGLE = 18.0;
const KEMENAG_IHTIYAT_MIN = 2; // +2 min on Fajr, Dhuhr, Asr, Maghrib, Isha

const HIJRI_MONTHS_ID = [
  "Muharram",
  "Safar",
  "Rabiul Awal",
  "Rabiul Akhir",
  "Jumadil Awal",
  "Jumadil Akhir",
  "Rajab",
  "Syaban",
  "Ramadhan",
  "Syawal",
  "Dzulqadah",
  "Dzulhijjah",
];

const HIJRI_MONTHS_EN = [
  "Muharram",
  "Safar",
  "Rabi’ al-Awwal",
  "Rabi’ al-Thani",
  "Jumada al-Ula",
  "Jumada al-Thani",
  "Rajab",
  "Sha’ban",
  "Ramadan",
  "Shawwal",
  "Dhu al-Qa’dah",
  "Dhu al-Hijjah",
];

const WEEKDAYS_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const WEEKDAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const MONTHS_SHORT_ID = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];
const MONTHS_SHORT_EN = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const MONTHS_LONG_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const MONTHS_LONG_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const PRAYER_META: Record<PrayerKey, { labelId: string; labelEn: string; isPrayer: boolean }> = {
  fajr: { labelId: "Subuh", labelEn: "Fajr", isPrayer: true },
  sunrise: { labelId: "Syuruq", labelEn: "Sunrise", isPrayer: false },
  dhuhr: { labelId: "Dzuhur", labelEn: "Dhuhr", isPrayer: true },
  asr: { labelId: "Ashar", labelEn: "Asr", isPrayer: true },
  maghrib: { labelId: "Maghrib", labelEn: "Maghrib", isPrayer: true },
  isha: { labelId: "Isya", labelEn: "Isha", isPrayer: true },
};

const PRAYER_ORDER: PrayerKey[] = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];

// ── Math helpers matching Kotlin/Rust floor semantics ───────────────────────

const mod = (a: number, b: number): number => ((a % b) + b) % b;
const degToRad = (d: number): number => (d * Math.PI) / 180;
const radToDeg = (r: number): number => (r * 180) / Math.PI;
const unwindAngle = (angle: number): number => mod(angle, 360);
const normalizeHours = (h: number): number => mod(h, 24);

function quadrantShiftAngle(angle: number): number {
  if (angle >= -180 && angle <= 180) return angle;
  return angle - 360 * Math.round(angle / 360);
}

function interpolate(y2: number, y1: number, y3: number, n: number): number {
  const a = y2 - y1;
  const b = y3 - y2;
  const c = b - a;
  return y2 + (n / 2) * (a + b + n * c);
}

function interpolateAngles(y2: number, y1: number, y3: number, n: number): number {
  const a = unwindAngle(y2 - y1);
  const b = unwindAngle(y3 - y2);
  const c = b - a;
  return y2 + (n / 2) * (a + b + n * c);
}

function julianDay(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
}

interface SolarCoords {
  declination: number;
  rightAscension: number;
  apparentSiderealTime: number;
}

function solarCoordinates(jd: number): SolarCoords {
  const t = (jd - 2451545.0) / 36525.0;
  const l0 = unwindAngle(280.4664567 + 36000.76983 * t + 0.0003032 * t * t);
  const m = unwindAngle(357.52911 + 35999.05029 * t - 0.0001537 * t * t);
  const omega = unwindAngle(125.04 - 1934.136 * t);

  const c =
    (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(degToRad(m)) +
    (0.019993 - 0.000101 * t) * Math.sin(degToRad(2 * m)) +
    0.000289 * Math.sin(degToRad(3 * m));

  const sunTrueLon = l0 + c;
  const lambda = unwindAngle(sunTrueLon - 0.00569 - 0.00478 * Math.sin(degToRad(omega)));
  const eps0 =
    23 + 26 / 60 + (21.448 - 46.815 * t - 0.00059 * t * t + 0.001813 * t * t * t) / 3600;
  const eps = eps0 + 0.00256 * Math.cos(degToRad(omega));

  const declination = radToDeg(Math.asin(Math.sin(degToRad(eps)) * Math.sin(degToRad(lambda))));
  const rightAscension = unwindAngle(
    radToDeg(Math.atan2(Math.cos(degToRad(eps)) * Math.sin(degToRad(lambda)), Math.cos(degToRad(lambda))))
  );

  const theta0 = unwindAngle(
    280.46061837 +
      360.98564736629 * (jd - 2451545.0) +
      0.000387933 * t * t -
      (t * t * t) / 38710000.0
  );

  const lunarLon = 218.3165 + 481267.8813 * t;
  const deltaPsi =
    (-17.2 / 3600) * Math.sin(degToRad(omega)) -
    (1.32 / 3600) * Math.sin(degToRad(2 * l0)) -
    (0.23 / 3600) * Math.sin(degToRad(2 * lunarLon)) +
    (0.21 / 3600) * Math.sin(degToRad(2 * omega));

  const apparentSiderealTime = unwindAngle(theta0 + deltaPsi * Math.cos(degToRad(eps0)));
  return { declination, rightAscension, apparentSiderealTime };
}

interface SolarTimeResult {
  transit: number;
  sunrise: number;
  sunset: number;
  hourAngle: (angle: number, afterTransit: boolean) => number;
  afternoonShafi: () => number;
}

function createSolarTime(year: number, month: number, day: number, lat: number, lon: number): SolarTimeResult {
  const jd = julianDay(year, month, day);
  const prev = solarCoordinates(jd - 1);
  const curr = solarCoordinates(jd);
  const next = solarCoordinates(jd + 1);
  const lw = -lon;

  let transitM = unwindAngle(curr.rightAscension + lw - curr.apparentSiderealTime) / 360;
  for (let i = 0; i < 2; i++) {
    const theta = unwindAngle(curr.apparentSiderealTime + 360.985647 * transitM);
    const alpha = interpolateAngles(curr.rightAscension, prev.rightAscension, next.rightAscension, transitM);
    const h = quadrantShiftAngle(theta - lw - alpha);
    transitM += -h / 360;
  }
  const transit = normalizeHours(transitM * 24);

  const correctedHourAngle = (m0: number, angle: number): number => {
    let m = m0;
    if (m > 1) m -= 1;
    if (m < 0) m += 1;

    const theta = unwindAngle(curr.apparentSiderealTime + 360.985647 * m);
    const alpha = interpolateAngles(curr.rightAscension, prev.rightAscension, next.rightAscension, m);
    const delta = interpolate(curr.declination, prev.declination, next.declination, m);
    const h = degToRad(quadrantShiftAngle(theta - lw - alpha));
    const phi = degToRad(lat);
    const d = degToRad(delta);

    const altitude = radToDeg(Math.asin(Math.sin(phi) * Math.sin(d) + Math.cos(phi) * Math.cos(d) * Math.cos(h)));
    const denom = 360 * Math.cos(d) * Math.cos(phi) * Math.sin(h);
    const dm = Math.abs(denom) < 1e-12 ? 0 : (altitude - angle) / denom;
    return (m + dm) * 24;
  };

  const hourAngle = (angle: number, afterTransit: boolean): number => {
    const phi = degToRad(lat);
    const d = degToRad(curr.declination);
    const a = degToRad(angle);
    const cosH0 = (Math.sin(a) - Math.sin(phi) * Math.sin(d)) / (Math.cos(phi) * Math.cos(d));
    if (cosH0 < -1 || cosH0 > 1) return Number.NaN;
    const h0 = radToDeg(Math.acos(cosH0));
    const mTransit = transit / 24;
    const m0 = afterTransit ? mTransit + h0 / 360 : mTransit - h0 / 360;
    return normalizeHours(correctedHourAngle(m0, angle));
  };

  const afternoonShafi = (): number => {
    const tangent = Math.abs(lat - curr.declination);
    const inverse = 1 + Math.tan(degToRad(tangent));
    const angle = radToDeg(Math.atan(1 / inverse));
    return hourAngle(angle, true);
  };

  const solarAltitude = -50 / 60;
  return {
    transit,
    sunrise: hourAngle(solarAltitude, false),
    sunset: hourAngle(solarAltitude, true),
    hourAngle,
    afternoonShafi,
  };
}

function utcHoursToEpochSec(year: number, month: number, day: number, utcHours: number): number {
  const baseSec = Math.floor(Date.UTC(year, month - 1, day, 0, 0, 0) / 1000);
  return baseSec + Math.round(utcHours * 3600);
}

function roundToNearestMinute(epochSec: number): number {
  const rem = mod(epochSec, 60);
  return rem >= 30 ? epochSec + (60 - rem) : epochSec - rem;
}

function formatWibDot(epochSec: number): string {
  const d = new Date((epochSec + WIB_OFFSET_SEC) * 1000);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}.${mm}`;
}

function addDaysYmd(y: number, m: number, d: number, delta: number): { y: number; m: number; d: number; weekday: number } {
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return {
    y: dt.getUTCFullYear(),
    m: dt.getUTCMonth() + 1,
    d: dt.getUTCDate(),
    weekday: dt.getUTCDay(), // 0 = Sun .. 6 = Sat
  };
}

function getWibToday(now: Date): { y: number; m: number; d: number; weekday: number } {
  const wibMs = now.getTime() + WIB_OFFSET_SEC * 1000;
  const dt = new Date(wibMs);
  return {
    y: dt.getUTCFullYear(),
    m: dt.getUTCMonth() + 1,
    d: dt.getUTCDate(),
    weekday: dt.getUTCDay(),
  };
}

function calculateJakartaDay(year: number, month: number, day: number): LivePrayerItem[] {
  const st = createSolarTime(year, month, day, JAKARTA_LAT, JAKARTA_LON);
  let dhuhrRaw = utcHoursToEpochSec(year, month, day, st.transit);

  const localNoonUtcHours = 12 - WIB_OFFSET_SEC / 3600;
  if (st.transit - localNoonUtcHours > 12) dhuhrRaw -= 86400;
  else if (localNoonUtcHours - st.transit > 12) dhuhrRaw += 86400;

  const baseTransitOffset = (h: number, beforeTransit: boolean): number => {
    let dt = utcHoursToEpochSec(year, month, day, h);
    if (beforeTransit && dt > dhuhrRaw) dt -= 86400;
    else if (!beforeTransit && dt < dhuhrRaw) dt += 86400;
    return dt;
  };

  const sunriseAligned = baseTransitOffset(st.sunrise, true);
  const maghribAligned = baseTransitOffset(st.sunset, false);
  const asrAligned = baseTransitOffset(st.afternoonShafi(), false);

  const nextYmd = addDaysYmd(year, month, day, 1);
  const nextSt = createSolarTime(nextYmd.y, nextYmd.m, nextYmd.d, JAKARTA_LAT, JAKARTA_LON);
  let tomorrowSunrise = utcHoursToEpochSec(nextYmd.y, nextYmd.m, nextYmd.d, nextSt.sunrise);
  while (tomorrowSunrise <= maghribAligned) tomorrowSunrise += 86400;
  const nightSecs = Math.max(0, tomorrowSunrise - maghribAligned);

  const fajrH = st.hourAngle(-KEMENAG_FAJR_ANGLE, false);
  const fajrAligned = Number.isNaN(fajrH)
    ? sunriseAligned - Math.floor(nightSecs / 2)
    : Math.max(baseTransitOffset(fajrH, true), sunriseAligned - Math.floor(nightSecs / 2));

  const ishaH = st.hourAngle(-KEMENAG_ISHA_ANGLE, true);
  const ishaAligned = Number.isNaN(ishaH)
    ? maghribAligned + Math.floor(nightSecs / 2)
    : Math.min(baseTransitOffset(ishaH, false), maghribAligned + Math.floor(nightSecs / 2));

  const apply = (epoch: number, adjMin: number) => roundToNearestMinute(epoch + adjMin * 60);

  const map: Record<PrayerKey, number> = {
    fajr: apply(fajrAligned, KEMENAG_IHTIYAT_MIN),
    sunrise: apply(sunriseAligned, 0),
    dhuhr: apply(dhuhrRaw, KEMENAG_IHTIYAT_MIN),
    asr: apply(asrAligned, KEMENAG_IHTIYAT_MIN),
    maghrib: apply(maghribAligned, KEMENAG_IHTIYAT_MIN),
    isha: apply(ishaAligned, KEMENAG_IHTIYAT_MIN),
  };

  return PRAYER_ORDER.map((id) => ({
    id,
    labelId: PRAYER_META[id].labelId,
    labelEn: PRAYER_META[id].labelEn,
    time: formatWibDot(map[id]),
    epochSec: map[id],
    isPrayer: PRAYER_META[id].isPrayer,
  }));
}

// ── Calibrated Hijri calendar matching HijriCalendar.kt ─────────────────────

function gregorianToJdn(year: number, month: number, day: number): number {
  const a = Math.trunc((14 - month) / 12);
  const y2 = year + 4800 - a;
  const m2 = month + 12 * a - 3;
  return (
    day +
    Math.trunc((153 * m2 + 2) / 5) +
    365 * y2 +
    Math.trunc(y2 / 4) -
    Math.trunc(y2 / 100) +
    Math.trunc(y2 / 400) -
    32045
  );
}

function jdnToHijriYmd(jdn: number): { year: number; month: number; day: number } {
  let l = jdn - 1948440 + 10632 + 1;
  const n = Math.trunc((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.trunc((10985 - l) / 5316) * Math.trunc((50 * l) / 17719) +
    Math.trunc(l / 5670) * Math.trunc((43 * l) / 15238);
  l =
    l -
    Math.trunc((30 - j) / 15) * Math.trunc((17719 * j) / 50) -
    Math.trunc(j / 16) * Math.trunc((15238 * j) / 43) +
    29;
  const m = Math.trunc((24 * l) / 709);
  const d = l - Math.trunc((709 * m) / 24);
  const y = 30 * n + j - 30;
  return {
    year: y,
    month: Math.min(12, Math.max(1, m)),
    day: Math.min(30, Math.max(1, d)),
  };
}

function isAyyamulBidh(hijriMonth: number, hijriDay: number): boolean {
  if (hijriDay < 13 || hijriDay > 15) return false;
  return !(hijriMonth === 12 && hijriDay === 13);
}

function isFirstAyyamulBidh(hijriMonth: number, hijriDay: number): boolean {
  return hijriMonth === 12 ? hijriDay === 14 : hijriDay === 13;
}

function gregorianToHijri(year: number, month: number, day: number): HijriDateInfo {
  const jdn = gregorianToJdn(year, month, day);
  const cur = jdnToHijriYmd(jdn);
  const next = jdnToHijriYmd(jdn + 1);
  const idx = Math.min(11, Math.max(0, cur.month - 1));
  return {
    year: cur.year,
    month: cur.month,
    day: cur.day,
    monthNameId: HIJRI_MONTHS_ID[idx],
    monthNameEn: HIJRI_MONTHS_EN[idx],
    isAyyamulBidh: isAyyamulBidh(cur.month, cur.day),
    isAyyamulBidhEve: isFirstAyyamulBidh(next.month, next.day),
  };
}

function findNextAyyamulBidhShort(year: number, month: number, day: number): { id: string; en: string } {
  let start: HijriDateInfo | null = null;
  let end: HijriDateInfo | null = null;
  for (let i = 0; i <= 35; i++) {
    const dt = addDaysYmd(year, month, day, i);
    const h = gregorianToHijri(dt.y, dt.m, dt.d);
    if (h.isAyyamulBidh) {
      if (!start) {
        start = h;
        end = h;
      } else if (h.month === start.month) {
        end = h;
      } else {
        break;
      }
    } else if (start) {
      break;
    }
  }
  if (start && end) {
    return {
      id: `${start.day}–${end.day} ${start.monthNameId}`,
      en: `${start.day}–${end.day} ${start.monthNameEn}`,
    };
  }
  return { id: "13–15 Hijriah", en: "13–15 Hijri" };
}

// ── Public live snapshot & formatters ───────────────────────────────────────

export function getLiveScheduleSnapshot(now: Date = new Date()): LiveScheduleSnapshot {
  const nowSec = Math.floor(now.getTime() / 1000);
  const today = getWibToday(now);
  const prayers = calculateJakartaDay(today.y, today.m, today.d);

  const passedPrayerIds = prayers
    .filter((p) => p.isPrayer && p.epochSec <= nowSec)
    .map((p) => p.id);

  const upcomingToday = prayers.find((p) => p.isPrayer && p.epochSec > nowSec);
  let nextPrayer: NextPrayerState;

  if (upcomingToday) {
    nextPrayer = {
      id: upcomingToday.id,
      labelId: upcomingToday.labelId,
      labelEn: upcomingToday.labelEn,
      time: upcomingToday.time,
      epochSec: upcomingToday.epochSec,
      secondsUntil: Math.max(0, upcomingToday.epochSec - nowSec),
      isTomorrow: false,
    };
  } else {
    const tomorrow = addDaysYmd(today.y, today.m, today.d, 1);
    const tomorrowPrayers = calculateJakartaDay(tomorrow.y, tomorrow.m, tomorrow.d);
    const fajr = tomorrowPrayers[0];
    nextPrayer = {
      id: fajr.id,
      labelId: fajr.labelId,
      labelEn: fajr.labelEn,
      time: fajr.time,
      epochSec: fajr.epochSec,
      secondsUntil: Math.max(0, fajr.epochSec - nowSec),
      isTomorrow: true,
    };
  }

  const todayHijri = gregorianToHijri(today.y, today.m, today.d);
  const nextBidh = findNextAyyamulBidhShort(today.y, today.m, today.d);

  // Build Sun..Sat week containing today
  const weekDays: WeekCalDay[] = [];
  let firstH: HijriDateInfo | null = null;
  let lastH: HijriDateInfo | null = null;
  for (let i = 0; i < 7; i++) {
    const offset = i - today.weekday;
    const d = addDaysYmd(today.y, today.m, today.d, offset);
    const h = gregorianToHijri(d.y, d.m, d.d);
    if (!firstH) firstH = h;
    lastH = h;
    weekDays.push({
      key: `${d.y}-${d.m}-${d.d}`,
      day: d.d,
      hijriDay: h.day,
      isToday: offset === 0,
      isBidh: h.isAyyamulBidh,
      isPastSampleFull: offset === -2 || offset === -1,
    });
  }

  const hijriSpanId =
    firstH && lastH
      ? firstH.month === lastH.month
        ? `${firstH.monthNameId} ${firstH.year} H`
        : `${firstH.monthNameId} – ${lastH.monthNameId} ${lastH.year} H`
      : `${todayHijri.monthNameId} ${todayHijri.year} H`;

  const hijriSpanEn =
    firstH && lastH
      ? firstH.month === lastH.month
        ? `${firstH.monthNameEn} ${firstH.year} AH`
        : `${firstH.monthNameEn} – ${lastH.monthNameEn} ${lastH.year} AH`
      : `${todayHijri.monthNameEn} ${todayHijri.year} AH`;

  return {
    prayers,
    nextPrayer,
    todayDay: today.d,
    dateShortId: `${WEEKDAYS_ID[today.weekday]}, ${today.d} ${MONTHS_SHORT_ID[today.m - 1]}`,
    dateShortEn: `${WEEKDAYS_EN[today.weekday]}, ${MONTHS_SHORT_EN[today.m - 1]} ${today.d}`,
    dayMonthId: `${today.d} ${MONTHS_SHORT_ID[today.m - 1]}`,
    dayMonthEn: `${MONTHS_SHORT_EN[today.m - 1]} ${today.d}`,
    monthYearId: `${MONTHS_LONG_ID[today.m - 1]} ${today.y}`,
    monthYearEn: `${MONTHS_LONG_EN[today.m - 1]} ${today.y}`,
    todayHijri,
    hijriSpanId,
    hijriSpanEn,
    weekDays,
    nextBidhShortId: nextBidh.id,
    nextBidhShortEn: nextBidh.en,
    passedPrayerIds,
  };
}

export function formatCountdownLive(seconds: number, lang: Lang): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");

  if (h > 0) {
    return lang === "id"
      ? `dalam ${h} j ${m} mnt ${pad(sec)} dtk`
      : `in ${h}h ${m}m ${pad(sec)}s`;
  }
  if (m > 0) {
    return lang === "id"
      ? `dalam ${m} mnt ${pad(sec)} dtk`
      : `in ${m}m ${pad(sec)}s`;
  }
  return lang === "id" ? `dalam ${sec} dtk` : `in ${sec}s`;
}

export function formatMmSs(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}
