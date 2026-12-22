use crate::settings::PrayerHistory;
use chrono::{Datelike, Duration, NaiveDate};
use serde::{Deserialize, Serialize};
use std::collections::HashSet;

const HIJRI_MONTHS_ID: [&str; 12] = [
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

const HIJRI_MONTHS_EN: [&str; 12] = [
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

const GREG_MONTHS_ID: [&str; 12] = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

const GREG_MONTHS_EN: [&str; 12] = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HijriDate {
    pub year: i32,
    pub month: u32,
    pub day: u32,
    pub month_name_id: String,
    pub month_name_en: String,
    pub is_ayyamul_bidh: bool,
    pub is_ayyamul_bidh_eve: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CalendarDayDto {
    pub date_str: String,
    pub day: u32,
    pub weekday: u32, // 0 = Sun .. 6 = Sat
    pub hijri_day: u32,
    pub hijri_month: u32,
    pub hijri_year: i32,
    pub hijri_month_name_id: String,
    pub hijri_month_name_en: String,
    pub is_today: bool,
    pub is_ayyamul_bidh: bool,
    pub completed_count: usize,
    pub completed_prayers: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CalendarMonthDto {
    pub year: i32,
    pub month: u32,
    pub first_weekday: u32, // 0 = Sun .. 6 = Sat
    pub hijri_span_id: String,
    pub hijri_span_en: String,
    pub days: Vec<CalendarDayDto>,
    pub next_ayyamul_bidh_label_id: String,
    pub next_ayyamul_bidh_label_en: String,
}

fn gregorian_to_jdn(year: i32, month: u32, day: u32) -> i64 {
    let y = year as i64;
    let m = month as i64;
    let d = day as i64;
    let a = (14 - m) / 12;
    let y2 = y + 4800 - a;
    let m2 = m + 12 * a - 3;
    d + (153 * m2 + 2) / 5 + 365 * y2 + y2 / 4 - y2 / 100 + y2 / 400 - 32045
}

/// Converts JDN to (hijri_year, hijri_month 1..=12, hijri_day 1..=30)
/// using the tabular Islamic (Kuwaiti) algorithm calibrated to Umm al-Qura / Kemenag.
fn jdn_to_hijri_ymd(jdn: i64) -> (i32, u32, u32) {
    // +1 day calibration matches Umm al-Qura / IslamicFinder (2026-12-21 = 12 Rajab 1448 H)
    let mut l = jdn - 1948440 + 10632 + 1;
    let n = (l - 1) / 10631;
    l = l - 10631 * n + 354;
    let j = ((10985 - l) / 5316) * ((50 * l) / 17719) + (l / 5670) * ((43 * l) / 15238);
    l = l - ((30 - j) / 15) * ((17719 * j) / 50) - (j / 16) * ((15238 * j) / 43) + 29;
    let m = (24 * l) / 709;
    let d = l - (709 * m) / 24;
    let y = 30 * n + j - 30;
    (y as i32, m.clamp(1, 12) as u32, d.clamp(1, 30) as u32)
}

/// Puasa Ayyamul Bidh is observed on Hijri days 13, 14, and 15 of each month,
/// EXCEPT 13 Dzulhijjah (Hari Tasyrik, prohibited to fast).
pub fn is_ayyamul_bidh(hijri_month: u32, hijri_day: u32) -> bool {
    if !matches!(hijri_day, 13..=15) {
        return false;
    }
    !(hijri_month == 12 && hijri_day == 13)
}

pub fn is_first_ayyamul_bidh(hijri_month: u32, hijri_day: u32) -> bool {
    if hijri_month == 12 {
        hijri_day == 14
    } else {
        hijri_day == 13
    }
}

pub fn gregorian_to_hijri(date: NaiveDate, offset_days: i32) -> HijriDate {
    let jdn = gregorian_to_jdn(date.year(), date.month(), date.day()) + offset_days as i64;
    let (year, month, day) = jdn_to_hijri_ymd(jdn);
    let (_, next_m, next_d) = jdn_to_hijri_ymd(jdn + 1);
    let idx = (month.saturating_sub(1) as usize).min(11);
    HijriDate {
        year,
        month,
        day,
        month_name_id: HIJRI_MONTHS_ID[idx].to_string(),
        month_name_en: HIJRI_MONTHS_EN[idx].to_string(),
        is_ayyamul_bidh: is_ayyamul_bidh(month, day),
        is_ayyamul_bidh_eve: is_first_ayyamul_bidh(next_m, next_d),
    }
}

fn days_in_month(year: i32, month: u32) -> u32 {
    let (ny, nm) = if month == 12 {
        (year + 1, 1)
    } else {
        (year, month + 1)
    };
    NaiveDate::from_ymd_opt(ny, nm, 1)
        .unwrap()
        .pred_opt()
        .unwrap()
        .day()
}

pub fn find_next_ayyamul_bidh_labels(from: NaiveDate, offset_days: i32) -> (String, String) {
    // Search up to 35 days ahead for the next Ayyamul Bidh window
    let mut start: Option<NaiveDate> = None;
    let mut end: Option<NaiveDate> = None;
    let mut month_id = String::new();
    let mut month_en = String::new();
    let mut h_start = 13u32;
    let mut h_end = 15u32;

    for i in 0..=35 {
        let d = from + Duration::days(i);
        let h = gregorian_to_hijri(d, offset_days);
        if h.is_ayyamul_bidh {
            if start.is_none() {
                start = Some(d);
                end = Some(d);
                month_id = h.month_name_id.clone();
                month_en = h.month_name_en.clone();
                h_start = h.day;
                h_end = h.day;
            } else if h.month_name_id == month_id {
                end = Some(d);
                h_end = h.day;
            } else {
                break;
            }
        } else if start.is_some() {
            break;
        }
    }

    if let (Some(s), Some(e)) = (start, end) {
        let sm_id = GREG_MONTHS_ID[(s.month() - 1) as usize];
        let em_id = GREG_MONTHS_ID[(e.month() - 1) as usize];
        let sm_en = GREG_MONTHS_EN[(s.month() - 1) as usize];
        let em_en = GREG_MONTHS_EN[(e.month() - 1) as usize];

        let greg_id = if s.month() == e.month() {
            format!("{}–{} {}", s.day(), e.day(), sm_id)
        } else {
            format!("{} {} – {} {}", s.day(), sm_id, e.day(), em_id)
        };
        let greg_en = if s.month() == e.month() {
            format!("{}–{} {}", s.day(), e.day(), sm_en)
        } else {
            format!("{} {} – {} {}", s.day(), sm_en, e.day(), em_en)
        };

        let id_label = format!("{h_start}–{h_end} {month_id} ({greg_id})");
        let en_label = format!("{h_start}–{h_end} {month_en} ({greg_en})");
        return (id_label, en_label);
    }

    ("13–15 Hijriah".to_string(), "13–15 Hijri".to_string())
}

pub fn build_calendar_month(
    year: i32,
    month: u32,
    today: NaiveDate,
    offset_days: i32,
    history: &PrayerHistory,
) -> CalendarMonthDto {
    let m = month.clamp(1, 12);
    let dim = days_in_month(year, m);
    let first = NaiveDate::from_ymd_opt(year, m, 1).unwrap();
    let first_weekday = first.weekday().num_days_from_sunday();

    let mut days = Vec::with_capacity(dim as usize);
    let mut first_h: Option<HijriDate> = None;
    let mut last_h: Option<HijriDate> = None;

    for day in 1..=dim {
        let d = NaiveDate::from_ymd_opt(year, m, day).unwrap();
        let h = gregorian_to_hijri(d, offset_days);
        if first_h.is_none() {
            first_h = Some(h.clone());
        }
        last_h = Some(h.clone());

        let date_str = d.format("%Y-%m-%d").to_string();
        let completed_set: HashSet<String> = history
            .days
            .get(&date_str)
            .map(|list| {
                list.iter()
                    .filter(|r| r.status == "completed")
                    .map(|r| r.prayer.clone())
                    .collect()
            })
            .unwrap_or_default();
        let mut completed_prayers: Vec<String> = completed_set.into_iter().collect();
        completed_prayers.sort();

        days.push(CalendarDayDto {
            date_str,
            day,
            weekday: d.weekday().num_days_from_sunday(),
            hijri_day: h.day,
            hijri_month: h.month,
            hijri_year: h.year,
            hijri_month_name_id: h.month_name_id,
            hijri_month_name_en: h.month_name_en,
            is_today: d == today,
            is_ayyamul_bidh: h.is_ayyamul_bidh,
            completed_count: completed_prayers.len(),
            completed_prayers,
        });
    }

    let (hijri_span_id, hijri_span_en) = match (first_h, last_h) {
        (Some(f), Some(l)) if f.month == l.month && f.year == l.year => (
            format!("{} {} H", f.month_name_id, f.year),
            format!("{} {} AH", f.month_name_en, f.year),
        ),
        (Some(f), Some(l)) if f.year == l.year => (
            format!("{} – {} {} H", f.month_name_id, l.month_name_id, l.year),
            format!("{} – {} {} AH", f.month_name_en, l.month_name_en, l.year),
        ),
        (Some(f), Some(l)) => (
            format!("{} {} – {} {} H", f.month_name_id, f.year, l.month_name_id, l.year),
            format!("{} {} – {} {} AH", f.month_name_en, f.year, l.month_name_en, l.year),
        ),
        _ => (String::new(), String::new()),
    };

    let (next_ayyamul_bidh_label_id, next_ayyamul_bidh_label_en) =
        find_next_ayyamul_bidh_labels(today, offset_days);

    CalendarMonthDto {
        year,
        month: m,
        first_weekday,
        hijri_span_id,
        hijri_span_en,
        days,
        next_ayyamul_bidh_label_id,
        next_ayyamul_bidh_label_en,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_dec_21_2026_is_12_rajab_1448() {
        let d = NaiveDate::from_ymd_opt(2026, 12, 21).unwrap();
        let h = gregorian_to_hijri(d, 0);
        println!("2026-12-21 -> {} {} {} H", h.day, h.month_name_id, h.year);
        assert_eq!(h.year, 1448);
        assert_eq!(h.month, 7); // Rajab
        assert_eq!(h.day, 12);
        assert!(!h.is_ayyamul_bidh);
        assert!(h.is_ayyamul_bidh_eve);
    }

    #[test]
    fn test_dec_22_to_24_2026_ayyamul_bidh() {
        for day in 22..=24 {
            let d = NaiveDate::from_ymd_opt(2026, 12, day).unwrap();
            let h = gregorian_to_hijri(d, 0);
            assert_eq!(h.month, 7);
            assert!(h.is_ayyamul_bidh, "2026-12-{day} should be Ayyamul Bidh");
        }
    }

    #[test]
    fn test_13_dzulhijjah_excluded() {
        assert!(!is_ayyamul_bidh(12, 13));
        assert!(is_ayyamul_bidh(12, 14));
        assert!(is_ayyamul_bidh(12, 15));
        assert!(is_first_ayyamul_bidh(12, 14));
        assert!(!is_first_ayyamul_bidh(12, 13));
    }
}
