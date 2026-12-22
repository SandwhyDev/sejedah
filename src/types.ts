export type AppearanceMode = "system" | "light" | "dark";
export type LockReminderMode = "verses" | "dzikir" | "both" | "off";

export type ThemeId =
  | "emerald"
  | "crimson"
  | "ocean"
  | "amethyst"
  | "amber"
  | "teal"
  | "rose"
  | "slate";

export type LockMessagePresetId =
  | "terjaga"
  | "perbaiki"
  | "sibuk"
  | "sujud"
  | "dunia"
  | "custom";

export type CalculationMethod =
  | "KemenagRI"
  | "Jakim"
  | "Muis"
  | "MuslimWorldLeague"
  | "UmmAlQura"
  | "Isna"
  | "Egyptian"
  | "Karachi"
  | "Dubai"
  | "Qatar";

export type Madhab = "Shafi" | "Hanafi";
export type Strictness = "gentle" | "firm" | "strict";
export type AdzanMode = "first_verse" | "full" | "silent";
export type PrayerId = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";
export type AppPhase = "idle" | "deferred_for_call" | "heads_up" | "locked" | "welcome";

export interface PrayerNudges {
  fajr: number;
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
}

export interface SinglePrayerPref {
  enabled: boolean;
  lock_minutes: number | null;
}

export interface PrayerPrefs {
  fajr: SinglePrayerPref;
  dhuhr: SinglePrayerPref;
  asr: SinglePrayerPref;
  maghrib: SinglePrayerPref;
  isha: SinglePrayerPref;
}

export interface HijriDate {
  year: number;
  month: number;
  day: number;
  month_name_id: string;
  month_name_en: string;
  is_ayyamul_bidh: boolean;
  is_ayyamul_bidh_eve: boolean;
}

export interface CalendarDay {
  date_str: string;
  day: number;
  weekday: number;
  hijri_day: number;
  hijri_month: number;
  hijri_year: number;
  hijri_month_name_id: string;
  hijri_month_name_en: string;
  is_today: boolean;
  is_ayyamul_bidh: boolean;
  completed_count: number;
  completed_prayers: string[];
}

export interface CalendarMonth {
  year: number;
  month: number;
  first_weekday: number;
  hijri_span_id: string;
  hijri_span_en: string;
  days: CalendarDay[];
  next_ayyamul_bidh_label_id: string;
  next_ayyamul_bidh_label_en: string;
}

export interface AppSettings {
  onboarding_completed: boolean;
  language: "id" | "en";
  appearance: AppearanceMode;
  theme: ThemeId;
  city_name: string;
  latitude: number;
  longitude: number;
  method: CalculationMethod;
  madhab: Madhab;
  hijri_offset: number;
  ayyamul_bidh_notif: boolean;
  last_ayyamul_bidh_notif_key: string;
  nudges: PrayerNudges;
  strictness: Strictness;
  emergency_hold_seconds: number | null;
  default_lock_minutes: number;
  prayers: PrayerPrefs;
  skip_friday_dhuhr: boolean;
  travel_mode: boolean;
  pause_media_on_adzan: boolean;
  defer_during_calls: boolean;
  show_countdown: boolean;
  show_calls_note: boolean;
  show_welcome_card: boolean;
  lock_message_preset: LockMessagePresetId;
  lock_message_line1: string;
  lock_message_line2: string;
  lock_reminder_mode: LockReminderMode;
  adzan_mode: AdzanMode;
  adzan_volume: number;
  custom_adzan_path: string | null;
  snooze_minutes: number;
  launch_at_login: boolean;
}

export interface PrayerEntry {
  id: PrayerId;
  time_unix: number;
  time_str: string;
  is_prayer: boolean;
  enabled: boolean;
  lock_minutes: number;
  skipped_friday: boolean;
  completed: boolean;
}

export interface DailySchedule {
  date_str: string;
  entries: PrayerEntry[];
}

export interface NextPrayerInfo {
  id: PrayerId;
  time_str: string;
  time_unix: number;
  seconds_until: number;
  is_tomorrow: boolean;
}

export interface HistoryRecord {
  prayer: string;
  time_str: string;
  duration_secs: number;
  status: "completed" | "lock_finished" | "emergency_exit" | "travel" | string;
  timestamp_unix: number;
}

export interface PendingReminder {
  prayer_id: PrayerId;
  time_str: string;
  trigger_unix: number;
  seconds_until: number;
  minutes: number;
  is_preview: boolean;
}

export interface StateSnapshot {
  settings: AppSettings;
  phase: AppPhase;
  schedule: DailySchedule;
  next_prayer: NextPrayerInfo | null;
  active_prayer: PrayerId | null;
  active_prayer_time_str: string;
  headsup_remaining: number;
  lock_remaining: number;
  lock_total: number;
  lock_elapsed: number;
  adzan_playing: boolean;
  deferred_app_name: string | null;
  paused_today: boolean;
  is_preview_run: boolean;
  welcome_completed_prayer: PrayerId | null;
  history_recent: HistoryRecord[];
  today_completed_count: number;
  total_completed_count: number;
  current_streak_days: number;
  best_streak_days: number;
  reminder_seed: number;
  today_hijri: HijriDate;
  fasting_notif_kind: "eve" | "day" | "";
  pending_reminder: PendingReminder | null;
}
