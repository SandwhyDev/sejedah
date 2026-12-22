use crate::adhan::{CalculationMethod, Madhab, PrayerId, PrayerNudges};
use directories::ProjectDirs;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Strictness {
    Gentle,
    Firm,
    Strict,
}

impl Default for Strictness {
    fn default() -> Self {
        Self::Firm
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum AdzanMode {
    FirstVerse,
    Full,
    Silent,
}

impl Default for AdzanMode {
    fn default() -> Self {
        Self::FirstVerse
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SinglePrayerPref {
    pub enabled: bool,
    pub lock_minutes: Option<u32>,
}

impl Default for SinglePrayerPref {
    fn default() -> Self {
        Self {
            enabled: true,
            lock_minutes: None,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PrayerPrefs {
    pub fajr: SinglePrayerPref,
    pub dhuhr: SinglePrayerPref,
    pub asr: SinglePrayerPref,
    pub maghrib: SinglePrayerPref,
    pub isha: SinglePrayerPref,
}

impl Default for PrayerPrefs {
    fn default() -> Self {
        Self {
            fajr: SinglePrayerPref::default(),
            dhuhr: SinglePrayerPref::default(),
            asr: SinglePrayerPref::default(),
            maghrib: SinglePrayerPref::default(),
            isha: SinglePrayerPref::default(),
        }
    }
}

impl PrayerPrefs {
    pub fn get(&self, id: PrayerId) -> &SinglePrayerPref {
        match id {
            PrayerId::Fajr | PrayerId::Sunrise => &self.fajr,
            PrayerId::Dhuhr => &self.dhuhr,
            PrayerId::Asr => &self.asr,
            PrayerId::Maghrib => &self.maghrib,
            PrayerId::Isha => &self.isha,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(default)]
pub struct AppSettings {
    pub onboarding_completed: bool,
    pub language: String,   // "id" | "en"
    pub appearance: String, // "system" | "light" | "dark"
    pub theme: String,      // "emerald" | "crimson" | "ocean" | "amethyst" | "amber" | "teal" | "rose" | "slate"
    pub city_name: String,
    pub latitude: f64,
    pub longitude: f64,
    pub method: CalculationMethod,
    pub madhab: Madhab,
    pub hijri_offset: i32,
    pub ayyamul_bidh_notif: bool,
    pub last_ayyamul_bidh_notif_key: String,
    pub nudges: PrayerNudges,
    pub strictness: Strictness,
    pub emergency_hold_seconds: Option<u32>,
    pub default_lock_minutes: u32,
    pub prayers: PrayerPrefs,
    pub skip_friday_dhuhr: bool,
    pub travel_mode: bool,
    pub pause_media_on_adzan: bool,
    pub defer_during_calls: bool,
    pub show_countdown: bool,
    pub show_calls_note: bool,
    pub show_welcome_card: bool,
    pub lock_message_preset: String,
    pub lock_message_line1: String,
    pub lock_message_line2: String,
    pub lock_reminder_mode: String, // "verses" | "dzikir" | "both" | "off"
    pub adzan_mode: AdzanMode,
    pub adzan_volume: f32,
    pub custom_adzan_path: Option<String>,
    pub snooze_minutes: u32,
    pub launch_at_login: bool,
}

impl Default for AppSettings {
    fn default() -> Self {
        Self {
            onboarding_completed: false,
            language: "id".to_string(),
            appearance: "system".to_string(),
            theme: "ocean".to_string(),
            city_name: "Jakarta".to_string(),
            latitude: -6.2088,
            longitude: 106.8456,
            method: CalculationMethod::KemenagRI,
            madhab: Madhab::Shafi,
            hijri_offset: 0,
            ayyamul_bidh_notif: true,
            last_ayyamul_bidh_notif_key: String::new(),
            nudges: PrayerNudges::default(),
            strictness: Strictness::Firm,
            emergency_hold_seconds: None,
            default_lock_minutes: 7,
            prayers: PrayerPrefs::default(),
            skip_friday_dhuhr: true,
            travel_mode: false,
            pause_media_on_adzan: true,
            defer_during_calls: true,
            show_countdown: true,
            show_calls_note: true,
            show_welcome_card: true,
            lock_message_preset: "terjaga".to_string(),
            lock_message_line1: "Saat sholatmu terjaga, hidupmu pun ditata".to_string(),
            lock_message_line2: "Tarik napas sejenak — pekerjaanmu tetap aman di tempatnya".to_string(),
            lock_reminder_mode: "verses".to_string(),
            adzan_mode: AdzanMode::FirstVerse,
            adzan_volume: 0.85,
            custom_adzan_path: None,
            snooze_minutes: 10,
            launch_at_login: true,
        }
    }
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct HistoryRecord {
    pub prayer: String,
    pub time_str: String,
    pub duration_secs: u64,
    pub status: String, // "completed" | "lock_finished" | "emergency_exit" | "travel"
    pub timestamp_unix: i64,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct PrayerHistory {
    /// Keyed by YYYY-MM-DD local date
    pub days: HashMap<String, Vec<HistoryRecord>>,
}

fn data_dir() -> PathBuf {
    if let Some(proj) = ProjectDirs::from("com", "sejedah", "Sejedah") {
        let dir = proj.config_dir().to_path_buf();
        let _ = fs::create_dir_all(&dir);
        return dir;
    }
    PathBuf::from(".")
}

fn legacy_data_dirs() -> Vec<PathBuf> {
    let mut dirs = Vec::new();
    if let Some(p) = ProjectDirs::from("com", "hayya", "Hayya") {
        dirs.push(p.config_dir().to_path_buf());
    }
    if let Some(p) = ProjectDirs::from("com", "praynow", "PrayNow") {
        dirs.push(p.config_dir().to_path_buf());
    }
    dirs
}

fn settings_path() -> PathBuf {
    data_dir().join("settings.json")
}

fn history_path() -> PathBuf {
    data_dir().join("history.json")
}

pub fn load_settings() -> AppSettings {
    let p = settings_path();
    if let Ok(raw) = fs::read_to_string(&p) {
        if let Ok(s) = serde_json::from_str::<AppSettings>(&raw) {
            return s;
        }
    }
    // One-time friendly migration from legacy Hayya / PrayNow settings
    for old_dir in legacy_data_dirs() {
        let old_p = old_dir.join("settings.json");
        if let Ok(raw) = fs::read_to_string(&old_p) {
            if let Ok(s) = serde_json::from_str::<AppSettings>(&raw) {
                save_settings(&s);
                return s;
            }
        }
    }
    AppSettings::default()
}

pub fn save_settings(settings: &AppSettings) {
    let p = settings_path();
    if let Ok(json) = serde_json::to_string_pretty(settings) {
        let _ = fs::write(p, json);
    }
}

pub fn load_history() -> PrayerHistory {
    let p = history_path();
    if let Ok(raw) = fs::read_to_string(&p) {
        if let Ok(h) = serde_json::from_str::<PrayerHistory>(&raw) {
            return h;
        }
    }
    for old_dir in legacy_data_dirs() {
        let old_p = old_dir.join("history.json");
        if let Ok(raw) = fs::read_to_string(&old_p) {
            if let Ok(h) = serde_json::from_str::<PrayerHistory>(&raw) {
                save_history(&h);
                return h;
            }
        }
    }
    PrayerHistory::default()
}

pub fn save_history(history: &PrayerHistory) {
    let p = history_path();
    if let Ok(json) = serde_json::to_string_pretty(history) {
        let _ = fs::write(p, json);
    }
}
