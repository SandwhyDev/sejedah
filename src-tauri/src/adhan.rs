use chrono::{DateTime, Datelike, Duration, Local, NaiveDate, TimeZone, Utc};
use serde::{Deserialize, Serialize};
use std::f64::consts::PI;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum CalculationMethod {
    KemenagRI,
    Jakim,
    Muis,
    MuslimWorldLeague,
    UmmAlQura,
    Isna,
    Egyptian,
    Karachi,
    Dubai,
    Qatar,
}

impl Default for CalculationMethod {
    fn default() -> Self {
        Self::KemenagRI
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum Madhab {
    Shafi,
    Hanafi,
}

impl Default for Madhab {
    fn default() -> Self {
        Self::Shafi
    }
}

#[derive(Debug, Clone, Copy, Default, Serialize, Deserialize)]
pub struct PrayerNudges {
    pub fajr: i32,
    pub dhuhr: i32,
    pub asr: i32,
    pub maghrib: i32,
    pub isha: i32,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum PrayerId {
    Fajr,
    Sunrise,
    Dhuhr,
    Asr,
    Maghrib,
    Isha,
}

impl PrayerId {
    pub fn as_str(&self) -> &'static str {
        match self {
            PrayerId::Fajr => "fajr",
            PrayerId::Sunrise => "sunrise",
            PrayerId::Dhuhr => "dhuhr",
            PrayerId::Asr => "asr",
            PrayerId::Maghrib => "maghrib",
            PrayerId::Isha => "isha",
        }
    }

    pub fn is_obligatory(&self) -> bool {
        !matches!(self, PrayerId::Sunrise)
    }
}

struct MethodParams {
    fajr_angle: f64,
    isha_angle: f64,
    isha_interval_mins: Option<i64>,
    adj_fajr: i64,
    adj_sunrise: i64,
    adj_dhuhr: i64,
    adj_asr: i64,
    adj_maghrib: i64,
    adj_isha: i64,
}

impl CalculationMethod {
    fn params(self) -> MethodParams {
        match self {
            Self::KemenagRI => MethodParams {
                fajr_angle: 20.0,
                isha_angle: 18.0,
                isha_interval_mins: None,
                // Kemenag RI uses +2 min ihtiyati for obligatory prayers
                adj_fajr: 2,
                adj_sunrise: 0,
                adj_dhuhr: 2,
                adj_asr: 2,
                adj_maghrib: 2,
                adj_isha: 2,
            },
            Self::Jakim => MethodParams {
                fajr_angle: 20.0,
                isha_angle: 18.0,
                isha_interval_mins: None,
                adj_fajr: 0,
                adj_sunrise: 0,
                adj_dhuhr: 1,
                adj_asr: 0,
                adj_maghrib: 0,
                adj_isha: 0,
            },
            Self::Muis => MethodParams {
                fajr_angle: 20.0,
                isha_angle: 18.0,
                isha_interval_mins: None,
                adj_fajr: 0,
                adj_sunrise: 0,
                adj_dhuhr: 1,
                adj_asr: 0,
                adj_maghrib: 0,
                adj_isha: 0,
            },
            Self::MuslimWorldLeague => MethodParams {
                fajr_angle: 18.0,
                isha_angle: 17.0,
                isha_interval_mins: None,
                adj_fajr: 0,
                adj_sunrise: 0,
                adj_dhuhr: 1,
                adj_asr: 0,
                adj_maghrib: 0,
                adj_isha: 0,
            },
            Self::UmmAlQura => MethodParams {
                fajr_angle: 18.5,
                isha_angle: 0.0,
                isha_interval_mins: Some(90),
                adj_fajr: 0,
                adj_sunrise: 0,
                adj_dhuhr: 0,
                adj_asr: 0,
                adj_maghrib: 0,
                adj_isha: 0,
            },
            Self::Isna => MethodParams {
                fajr_angle: 15.0,
                isha_angle: 15.0,
                isha_interval_mins: None,
                adj_fajr: 0,
                adj_sunrise: 0,
                adj_dhuhr: 1,
                adj_asr: 0,
                adj_maghrib: 0,
                adj_isha: 0,
            },
            Self::Egyptian => MethodParams {
                fajr_angle: 19.5,
                isha_angle: 17.5,
                isha_interval_mins: None,
                adj_fajr: 0,
                adj_sunrise: 0,
                adj_dhuhr: 1,
                adj_asr: 0,
                adj_maghrib: 0,
                adj_isha: 0,
            },
            Self::Karachi => MethodParams {
                fajr_angle: 18.0,
                isha_angle: 18.0,
                isha_interval_mins: None,
                adj_fajr: 0,
                adj_sunrise: 0,
                adj_dhuhr: 1,
                adj_asr: 0,
                adj_maghrib: 0,
                adj_isha: 0,
            },
            Self::Dubai => MethodParams {
                fajr_angle: 18.2,
                isha_angle: 18.2,
                isha_interval_mins: None,
                adj_fajr: 0,
                adj_sunrise: -3,
                adj_dhuhr: 3,
                adj_asr: 3,
                adj_maghrib: 3,
                adj_isha: 0,
            },
            Self::Qatar => MethodParams {
                fajr_angle: 18.0,
                isha_angle: 0.0,
                isha_interval_mins: Some(90),
                adj_fajr: 0,
                adj_sunrise: 0,
                adj_dhuhr: 0,
                adj_asr: 0,
                adj_maghrib: 0,
                adj_isha: 0,
            },
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PrayerTimesRaw {
    pub fajr: DateTime<Utc>,
    pub sunrise: DateTime<Utc>,
    pub dhuhr: DateTime<Utc>,
    pub asr: DateTime<Utc>,
    pub maghrib: DateTime<Utc>,
    pub isha: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PrayerEntryDto {
    pub id: PrayerId,
    pub time_unix: i64,
    pub time_str: String,
    pub is_prayer: bool,
    pub enabled: bool,
    pub lock_minutes: u32,
    pub skipped_friday: bool,
    pub completed: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DailyScheduleDto {
    pub date_str: String,
    pub entries: Vec<PrayerEntryDto>,
}

fn deg_to_rad(d: f64) -> f64 {
    d * PI / 180.0
}

fn rad_to_deg(r: f64) -> f64 {
    r * 180.0 / PI
}

fn unwind_angle(angle: f64) -> f64 {
    let mut a = angle % 360.0;
    if a < 0.0 {
        a += 360.0;
    }
    a
}

fn normalize_hours(h: f64) -> f64 {
    let mut x = h % 24.0;
    if x < 0.0 {
        x += 24.0;
    }
    x
}

fn quadrant_shift_angle(angle: f64) -> f64 {
    if (-180.0..=180.0).contains(&angle) {
        return angle;
    }
    angle - 360.0 * (angle / 360.0).round()
}

fn interpolate(y2: f64, y1: f64, y3: f64, n: f64) -> f64 {
    let a = y2 - y1;
    let b = y3 - y2;
    let c = b - a;
    y2 + (n / 2.0) * (a + b + n * c)
}

fn interpolate_angles(y2: f64, y1: f64, y3: f64, n: f64) -> f64 {
    let a = unwind_angle(y2 - y1);
    let b = unwind_angle(y3 - y2);
    let c = b - a;
    y2 + (n / 2.0) * (a + b + n * c)
}

/// Julian Day at 0h UT for Gregorian date
fn julian_day(year: i32, month: u32, day: u32) -> f64 {
    let mut y = year as f64;
    let mut m = month as f64;
    if m <= 2.0 {
        y -= 1.0;
        m += 12.0;
    }
    let a = (y / 100.0).floor();
    let b = 2.0 - a + (a / 4.0).floor();
    (365.25 * (y + 4716.0)).floor() + (30.6001 * (m + 1.0)).floor() + day as f64 + b - 1524.5
}

struct SolarCoords {
    declination: f64,            // degrees
    right_ascension: f64,        // degrees [0..360)
    apparent_sidereal_time: f64, // degrees [0..360)
}

/// Solar coordinates matching BatoulApps Adhan (Meeus Astronomical Algorithms)
fn solar_coordinates(jd: f64) -> SolarCoords {
    let t = (jd - 2451545.0) / 36525.0;

    let l0 = unwind_angle(280.4664567 + 36000.76983 * t + 0.0003032 * t * t);
    let m = unwind_angle(357.52911 + 35999.05029 * t - 0.0001537 * t * t);
    let omega = unwind_angle(125.04 - 1934.136 * t);

    let c = (1.914602 - 0.004817 * t - 0.000014 * t * t) * deg_to_rad(m).sin()
        + (0.019993 - 0.000101 * t) * deg_to_rad(2.0 * m).sin()
        + 0.000289 * deg_to_rad(3.0 * m).sin();

    let sun_true_lon = l0 + c;
    let lambda = unwind_angle(sun_true_lon - 0.00569 - 0.00478 * deg_to_rad(omega).sin());

    let eps0 = 23.0 + 26.0 / 60.0 + (21.448 - 46.815 * t - 0.00059 * t * t + 0.001813 * t * t * t) / 3600.0;
    let eps = eps0 + 0.00256 * deg_to_rad(omega).cos();

    let declination = rad_to_deg((deg_to_rad(eps).sin() * deg_to_rad(lambda).sin()).asin());
    let right_ascension = unwind_angle(rad_to_deg(
        (deg_to_rad(eps).cos() * deg_to_rad(lambda).sin()).atan2(deg_to_rad(lambda).cos()),
    ));

    let theta0 = unwind_angle(
        280.46061837
            + 360.98564736629 * (jd - 2451545.0)
            + 0.000387933 * t * t
            - (t * t * t) / 38710000.0,
    );

    let lunar_lon = 218.3165 + 481267.8813 * t;
    let delta_psi = (-17.20 / 3600.0) * deg_to_rad(omega).sin()
        - (1.32 / 3600.0) * deg_to_rad(2.0 * l0).sin()
        - (0.23 / 3600.0) * deg_to_rad(2.0 * lunar_lon).sin()
        + (0.21 / 3600.0) * deg_to_rad(2.0 * omega).sin();

    let apparent_sidereal_time = unwind_angle(theta0 + delta_psi * deg_to_rad(eps0).cos());

    SolarCoords {
        declination,
        right_ascension,
        apparent_sidereal_time,
    }
}

struct SolarTime {
    transit: f64, // UTC hours
    sunrise: f64,
    sunset: f64,
    lat: f64,
    lon: f64,
    prev: SolarCoords,
    curr: SolarCoords,
    next: SolarCoords,
}

impl SolarTime {
    fn new(date: NaiveDate, lat: f64, lon: f64) -> Self {
        let jd = julian_day(date.year(), date.month(), date.day());
        let prev = solar_coordinates(jd - 1.0);
        let curr = solar_coordinates(jd);
        let next = solar_coordinates(jd + 1.0);

        // Approximate transit (UTC fraction of day)
        // Note: West longitudes are negative in standard geo coords; Meeus uses Lw = -lon
        let lw = -lon;
        let m0 = unwind_angle(curr.right_ascension + lw - curr.apparent_sidereal_time) / 360.0;
        let mut transit_m = m0;
        for _ in 0..2 {
            let theta = unwind_angle(curr.apparent_sidereal_time + 360.985647 * transit_m);
            let alpha = interpolate_angles(curr.right_ascension, prev.right_ascension, next.right_ascension, transit_m);
            let h = quadrant_shift_angle(theta - lw - alpha);
            transit_m += -h / 360.0;
        }
        let transit = normalize_hours(transit_m * 24.0);

        let solar_altitude = -50.0 / 60.0;
        let mut st = Self {
            transit,
            sunrise: transit,
            sunset: transit,
            lat,
            lon,
            prev,
            curr,
            next,
        };
        st.sunrise = st.hour_angle(solar_altitude, false);
        st.sunset = st.hour_angle(solar_altitude, true);
        st
    }

    fn corrected_hour_angle(&self, m0: f64, angle: f64, after_transit: bool) -> f64 {
        let lw = -self.lon;
        let m = if after_transit {
            let mut x = m0;
            if x > 1.0 {
                x -= 1.0;
            }
            if x < 0.0 {
                x += 1.0;
            }
            x
        } else {
            let mut x = m0;
            if x < 0.0 {
                x += 1.0;
            }
            if x > 1.0 {
                x -= 1.0;
            }
            x
        };

        let theta = unwind_angle(self.curr.apparent_sidereal_time + 360.985647 * m);
        let alpha = interpolate_angles(
            self.curr.right_ascension,
            self.prev.right_ascension,
            self.next.right_ascension,
            m,
        );
        let delta = interpolate(
            self.curr.declination,
            self.prev.declination,
            self.next.declination,
            m,
        );
        let h_deg = quadrant_shift_angle(theta - lw - alpha);
        let h = deg_to_rad(h_deg);
        let phi = deg_to_rad(self.lat);
        let d = deg_to_rad(delta);

        let altitude = rad_to_deg((phi.sin() * d.sin() + phi.cos() * d.cos() * h.cos()).asin());
        let denom = 360.0 * d.cos() * phi.cos() * h.sin();
        let dm = if denom.abs() < 1e-12 {
            0.0
        } else {
            (altitude - angle) / denom
        };
        (m + dm) * 24.0
    }

    fn hour_angle(&self, angle: f64, after_transit: bool) -> f64 {
        let phi = deg_to_rad(self.lat);
        let d = deg_to_rad(self.curr.declination);
        let a = deg_to_rad(angle);

        let cos_h0 = (a.sin() - phi.sin() * d.sin()) / (phi.cos() * d.cos());
        if cos_h0 < -1.0 || cos_h0 > 1.0 {
            return f64::NAN;
        }
        let h0 = rad_to_deg(cos_h0.acos());
        let m_transit = self.transit / 24.0;
        let m0 = if after_transit {
            m_transit + h0 / 360.0
        } else {
            m_transit - h0 / 360.0
        };
        normalize_hours(self.corrected_hour_angle(m0, angle, after_transit))
    }

    fn afternoon(&self, madhab: Madhab) -> f64 {
        let shadow_length = match madhab {
            Madhab::Shafi => 1.0,
            Madhab::Hanafi => 2.0,
        };
        let tangent = (self.lat - self.curr.declination).abs();
        let inverse = shadow_length + deg_to_rad(tangent).tan();
        let angle = rad_to_deg((1.0 / inverse).atan());
        self.hour_angle(angle, true)
    }
}

fn utc_hours_to_datetime(date: NaiveDate, utc_hours: f64) -> DateTime<Utc> {
    let total_secs = (utc_hours * 3600.0).round() as i64;
    let base = Utc.from_utc_datetime(&date.and_hms_opt(0, 0, 0).unwrap());
    base + Duration::seconds(total_secs)
}

fn round_to_nearest_minute(dt: DateTime<Utc>) -> DateTime<Utc> {
    let secs = dt.timestamp();
    let rem = secs.rem_euclid(60);
    let rounded = if rem >= 30 {
        secs + (60 - rem)
    } else {
        secs - rem
    };
    Utc.timestamp_opt(rounded, 0).unwrap()
}

pub fn calculate_raw_times(
    date: NaiveDate,
    lat: f64,
    lon: f64,
    method: CalculationMethod,
    madhab: Madhab,
    nudges: PrayerNudges,
) -> PrayerTimesRaw {
    let params = method.params();
    let st = SolarTime::new(date, lat, lon);

    // Dhuhr is solar transit; handle crossing UTC midnight cleanly (e.g., Indonesia UTC+7..9 where Fajr is ~21h UTC prev day)
    let mut dhuhr_raw = utc_hours_to_datetime(date, st.transit);

    // Estimate local timezone offset in hours for choosing the right solar day
    let approx_tz_secs = Local::now().offset().local_minus_utc() as f64;
    let approx_tz_hours = approx_tz_secs / 3600.0;
    let local_noon_utc_hours = 12.0 - approx_tz_hours;
    if st.transit - local_noon_utc_hours > 12.0 {
        dhuhr_raw -= Duration::hours(24);
    } else if local_noon_utc_hours - st.transit > 12.0 {
        dhuhr_raw += Duration::hours(24);
    }

    // Align all times relative to solar noon (transit) so UTC date wrap never breaks ordering
    let base_transit_offset = |h: f64, before_transit: bool| -> DateTime<Utc> {
        let mut dt = utc_hours_to_datetime(date, h);
        if before_transit && dt > dhuhr_raw {
            dt -= Duration::hours(24);
        } else if !before_transit && dt < dhuhr_raw {
            dt += Duration::hours(24);
        }
        dt
    };

    let sunrise_aligned = base_transit_offset(st.sunrise, true);
    let maghrib_aligned = base_transit_offset(st.sunset, false);
    let asr_aligned = base_transit_offset(st.afternoon(madhab), false);

    // Next day's sunrise for night duration fallback
    let next_st = SolarTime::new(date + Duration::days(1), lat, lon);
    let mut tomorrow_sunrise = utc_hours_to_datetime(date + Duration::days(1), next_st.sunrise);
    while tomorrow_sunrise <= maghrib_aligned {
        tomorrow_sunrise += Duration::hours(24);
    }
    let night_secs = (tomorrow_sunrise - maghrib_aligned).num_seconds().max(0);

    // Fajr with middle-of-the-night high-latitude safety bound
    let fajr_h = st.hour_angle(-params.fajr_angle, false);
    let fajr_aligned = if fajr_h.is_nan() {
        sunrise_aligned - Duration::seconds(night_secs / 2)
    } else {
        let candidate = base_transit_offset(fajr_h, true);
        let safe_earliest = sunrise_aligned - Duration::seconds(night_secs / 2);
        if candidate < safe_earliest {
            safe_earliest
        } else {
            candidate
        }
    };

    // Isha with interval or middle-of-the-night fallback
    let isha_aligned = if let Some(interval_mins) = params.isha_interval_mins {
        maghrib_aligned + Duration::minutes(interval_mins)
    } else {
        let isha_h = st.hour_angle(-params.isha_angle, true);
        if isha_h.is_nan() {
            maghrib_aligned + Duration::seconds(night_secs / 2)
        } else {
            let candidate = base_transit_offset(isha_h, false);
            let safe_latest = maghrib_aligned + Duration::seconds(night_secs / 2);
            if candidate > safe_latest {
                safe_latest
            } else {
                candidate
            }
        }
    };

    let apply = |dt: DateTime<Utc>, method_adj: i64, user_nudge: i32| -> DateTime<Utc> {
        round_to_nearest_minute(dt + Duration::minutes(method_adj + user_nudge as i64))
    };

    PrayerTimesRaw {
        fajr: apply(fajr_aligned, params.adj_fajr, nudges.fajr),
        sunrise: apply(sunrise_aligned, params.adj_sunrise, 0),
        dhuhr: apply(dhuhr_raw, params.adj_dhuhr, nudges.dhuhr),
        asr: apply(asr_aligned, params.adj_asr, nudges.asr),
        maghrib: apply(maghrib_aligned, params.adj_maghrib, nudges.maghrib),
        isha: apply(isha_aligned, params.adj_isha, nudges.isha),
    }
}

pub fn format_time_dot(dt_utc: DateTime<Utc>) -> String {
    let local = dt_utc.with_timezone(&Local);
    local.format("%H.%M").to_string()
}

#[cfg(test)]
pub fn format_time_with_offset(dt_utc: DateTime<Utc>, offset_secs: i32) -> String {
    let offset = chrono::FixedOffset::east_opt(offset_secs).unwrap_or_else(|| chrono::FixedOffset::east_opt(0).unwrap());
    dt_utc.with_timezone(&offset).format("%H.%M").to_string()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn jakarta_date() -> NaiveDate {
        NaiveDate::from_ymd_opt(2026, 12, 21).unwrap()
    }

    #[test]
    fn test_jakarta_kemenag_ri_realistic_order() {
        let times = calculate_raw_times(
            jakarta_date(),
            -6.2088,
            106.8456,
            CalculationMethod::KemenagRI,
            Madhab::Shafi,
            PrayerNudges::default(),
        );

        assert!(times.fajr < times.sunrise, "Fajr must precede sunrise");
        assert!(times.sunrise < times.dhuhr, "Sunrise must precede Dhuhr");
        assert!(times.dhuhr < times.asr, "Dhuhr must precede Asr");
        assert!(times.asr < times.maghrib, "Asr must precede Maghrib");
        assert!(times.maghrib < times.isha, "Maghrib must precede Isha");

        let wib = 7 * 3600;
        let f_str = format_time_with_offset(times.fajr, wib);
        let d_str = format_time_with_offset(times.dhuhr, wib);
        let a_str = format_time_with_offset(times.asr, wib);
        let m_str = format_time_with_offset(times.maghrib, wib);
        let i_str = format_time_with_offset(times.isha, wib);

        println!("Jakarta Dec 21 Kemenag RI: Fajr={f_str} Dhuhr={d_str} Asr={a_str} Maghrib={m_str} Isha={i_str}");

        // Expected Jakarta Dec 21 WIB bounds
        assert!(f_str >= "04.00".to_string() && f_str <= "04.30".to_string(), "Fajr out of range: {f_str}");
        assert!(d_str >= "11.40".to_string() && d_str <= "12.05".to_string(), "Dhuhr out of range: {d_str}");
        assert!(a_str >= "15.00".to_string() && a_str <= "15.30".to_string(), "Asr out of range: {a_str}");
        assert!(m_str >= "17.50".to_string() && m_str <= "18.20".to_string(), "Maghrib out of range: {m_str}");
        assert!(i_str >= "19.05".to_string() && i_str <= "19.35".to_string(), "Isha out of range: {i_str}");
    }

    #[test]
    fn test_all_10_methods_ordered() {
        let methods = [
            CalculationMethod::KemenagRI,
            CalculationMethod::Jakim,
            CalculationMethod::Muis,
            CalculationMethod::MuslimWorldLeague,
            CalculationMethod::UmmAlQura,
            CalculationMethod::Isna,
            CalculationMethod::Egyptian,
            CalculationMethod::Karachi,
            CalculationMethod::Dubai,
            CalculationMethod::Qatar,
        ];
        for m in methods {
            let t = calculate_raw_times(
                jakarta_date(),
                -6.2088,
                106.8456,
                m,
                Madhab::Shafi,
                PrayerNudges::default(),
            );
            assert!(t.fajr < t.sunrise, "{m:?}");
            assert!(t.sunrise < t.dhuhr, "{m:?}");
            assert!(t.dhuhr < t.asr, "{m:?}");
            assert!(t.asr < t.maghrib, "{m:?}");
            assert!(t.maghrib < t.isha, "{m:?}");
        }
    }

    #[test]
    fn test_hanafi_asr_later_than_shafi() {
        let shafi = calculate_raw_times(
            jakarta_date(),
            -6.2088,
            106.8456,
            CalculationMethod::KemenagRI,
            Madhab::Shafi,
            PrayerNudges::default(),
        );
        let hanafi = calculate_raw_times(
            jakarta_date(),
            -6.2088,
            106.8456,
            CalculationMethod::KemenagRI,
            Madhab::Hanafi,
            PrayerNudges::default(),
        );
        assert!(hanafi.asr > shafi.asr);
    }

    #[test]
    fn test_nudges_apply_exact_minutes() {
        let base = calculate_raw_times(
            jakarta_date(),
            -6.2088,
            106.8456,
            CalculationMethod::KemenagRI,
            Madhab::Shafi,
            PrayerNudges::default(),
        );
        let nudged = calculate_raw_times(
            jakarta_date(),
            -6.2088,
            106.8456,
            CalculationMethod::KemenagRI,
            Madhab::Shafi,
            PrayerNudges {
                fajr: -3,
                dhuhr: 5,
                asr: 0,
                maghrib: 2,
                isha: -1,
            },
        );
        assert_eq!((nudged.fajr - base.fajr).num_minutes(), -3);
        assert_eq!((nudged.dhuhr - base.dhuhr).num_minutes(), 5);
        assert_eq!((nudged.asr - base.asr).num_minutes(), 0);
        assert_eq!((nudged.maghrib - base.maghrib).num_minutes(), 2);
        assert_eq!((nudged.isha - base.isha).num_minutes(), -1);
    }
}
