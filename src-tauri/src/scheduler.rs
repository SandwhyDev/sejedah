use crate::adhan::{
    calculate_raw_times, format_time_dot, CalculationMethod, DailyScheduleDto, Madhab,
    PrayerEntryDto, PrayerId, PrayerNudges,
};
use crate::audio::AudioPlayer;
use crate::hijri::{build_calendar_month, gregorian_to_hijri, CalendarMonthDto, HijriDate};
use crate::settings::{
    load_history, load_settings, save_history, save_settings, AdzanMode, AppSettings,
    HistoryRecord, PrayerHistory, Strictness,
};
use crate::windows_mgr;
use crate::windows_os;
use chrono::{Datelike, Duration, Local, NaiveDate, Timelike, Utc, Weekday};
use serde::{Deserialize, Serialize};
use std::collections::{HashMap, HashSet};
use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration as StdDuration;
use tauri::{path::BaseDirectory, AppHandle, Emitter, Manager, State};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum AppPhase {
    Idle,
    DeferredForCall,
    HeadsUp,
    Locked,
    Welcome,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NextPrayerInfo {
    pub id: PrayerId,
    pub time_str: String,
    pub time_unix: i64,
    pub seconds_until: i64,
    pub is_tomorrow: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PendingReminderDto {
    pub prayer_id: PrayerId,
    pub time_str: String,
    pub trigger_unix: i64,
    pub seconds_until: i64,
    pub minutes: u32,
    pub is_preview: bool,
}

#[derive(Debug, Clone)]
pub struct PendingReminder {
    pub prayer_id: PrayerId,
    pub time_str: String,
    pub trigger_unix: i64,
    pub minutes: u32,
    pub lock_total: u32,
    pub is_preview: bool,
}

fn clamp_remind_minutes(minutes: u32) -> u32 {
    minutes.clamp(1, 60)
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StateSnapshot {
    pub settings: AppSettings,
    pub phase: AppPhase,
    pub schedule: DailyScheduleDto,
    pub next_prayer: Option<NextPrayerInfo>,
    pub active_prayer: Option<PrayerId>,
    pub active_prayer_time_str: String,
    pub headsup_remaining: u32,
    pub lock_remaining: u32,
    pub lock_total: u32,
    pub lock_elapsed: u32,
    pub adzan_playing: bool,
    pub deferred_app_name: Option<String>,
    pub paused_today: bool,
    pub is_preview_run: bool,
    pub welcome_completed_prayer: Option<PrayerId>,
    pub history_recent: Vec<HistoryRecord>,
    pub today_completed_count: usize,
    pub total_completed_count: usize,
    pub current_streak_days: u32,
    pub best_streak_days: u32,
    pub reminder_seed: u32,
    pub today_hijri: HijriDate,
    pub fasting_notif_kind: String, // "eve" | "day" | ""
    pub pending_reminder: Option<PendingReminderDto>,
}

pub struct InnerState {
    pub settings: AppSettings,
    pub history: PrayerHistory,
    pub phase: AppPhase,
    pub schedule_date: NaiveDate,
    pub schedule: DailyScheduleDto,
    pub active_prayer: Option<PrayerId>,
    pub active_prayer_time_str: String,
    pub headsup_remaining: u32,
    pub lock_remaining: u32,
    pub lock_total: u32,
    pub lock_elapsed: u32,
    pub welcome_remaining: u32,
    pub welcome_completed_prayer: Option<PrayerId>,
    pub adzan_playing: bool,
    pub deferred_app_name: Option<String>,
    pub paused_today: bool,
    pub paused_date: NaiveDate,
    pub is_preview_run: bool,
    /// Map of "YYYY-MM-DD:prayer" -> snooze until unix timestamp
    pub snoozed_until: HashMap<String, i64>,
    /// Set of "YYYY-MM-DD:prayer" already triggered/completed today
    pub handled_keys: HashSet<String>,
    pub reminder_seed: u32,
    pub fasting_pill_remaining: u32,
    pub fasting_notif_kind: String,
    pub pending_reminder: Option<PendingReminder>,
}

pub struct SharedAppState {
    pub inner: Arc<Mutex<InnerState>>,
    pub audio: AudioPlayer,
}

fn build_daily_schedule(
    date: NaiveDate,
    settings: &AppSettings,
    history: &PrayerHistory,
) -> DailyScheduleDto {
    let raw = calculate_raw_times(
        date,
        settings.latitude,
        settings.longitude,
        settings.method,
        settings.madhab,
        settings.nudges,
    );
    let date_str = date.format("%Y-%m-%d").to_string();
    let is_friday = date.weekday() == Weekday::Fri;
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

    let rows = [
        (PrayerId::Fajr, raw.fajr),
        (PrayerId::Sunrise, raw.sunrise),
        (PrayerId::Dhuhr, raw.dhuhr),
        (PrayerId::Asr, raw.asr),
        (PrayerId::Maghrib, raw.maghrib),
        (PrayerId::Isha, raw.isha),
    ];

    let entries = rows
        .into_iter()
        .map(|(id, dt)| {
            let is_prayer = id.is_obligatory();
            let pref = settings.prayers.get(id);
            let skipped_friday = id == PrayerId::Dhuhr && is_friday && settings.skip_friday_dhuhr;
            let lock_minutes = pref.lock_minutes.unwrap_or(settings.default_lock_minutes);
            PrayerEntryDto {
                id,
                time_unix: dt.timestamp(),
                time_str: format_time_dot(dt),
                is_prayer,
                enabled: is_prayer && pref.enabled && !skipped_friday,
                lock_minutes,
                skipped_friday,
                completed: completed_set.contains(id.as_str()),
            }
        })
        .collect();

    DailyScheduleDto { date_str, entries }
}

fn compute_next_prayer(state: &InnerState, now_unix: i64) -> Option<NextPrayerInfo> {
    for e in &state.schedule.entries {
        if !e.is_prayer {
            continue;
        }
        let key = format!("{}:{}", state.schedule.date_str, e.id.as_str());
        let target_unix = state
            .snoozed_until
            .get(&key)
            .copied()
            .unwrap_or(e.time_unix);
        if target_unix > now_unix && !state.handled_keys.contains(&key) {
            return Some(NextPrayerInfo {
                id: e.id,
                time_str: e.time_str.clone(),
                time_unix: target_unix,
                seconds_until: (target_unix - now_unix).max(0),
                is_tomorrow: false,
            });
        }
    }

    // Fallback to tomorrow's Fajr
    let tomorrow = state.schedule_date + Duration::days(1);
    let raw = calculate_raw_times(
        tomorrow,
        state.settings.latitude,
        state.settings.longitude,
        state.settings.method,
        state.settings.madhab,
        state.settings.nudges,
    );
    let fajr_unix = raw.fajr.timestamp();
    Some(NextPrayerInfo {
        id: PrayerId::Fajr,
        time_str: format_time_dot(raw.fajr),
        time_unix: fajr_unix,
        seconds_until: (fajr_unix - now_unix).max(0),
        is_tomorrow: true,
    })
}

fn compute_streaks(history: &PrayerHistory, today: NaiveDate) -> (u32, u32) {
    let mut completed_dates: HashSet<NaiveDate> = HashSet::new();
    for (date_str, list) in &history.days {
        let has_done = list
            .iter()
            .any(|r| r.status == "completed");
        if has_done {
            if let Ok(d) = NaiveDate::parse_from_str(date_str, "%Y-%m-%d") {
                completed_dates.insert(d);
            }
        }
    }
    if completed_dates.is_empty() {
        return (0, 0);
    }

    // Current streak: count backwards from today (or yesterday if today not yet done)
    let mut current = 0u32;
    let mut cursor = if completed_dates.contains(&today) {
        today
    } else {
        today - Duration::days(1)
    };
    while completed_dates.contains(&cursor) {
        current += 1;
        cursor -= Duration::days(1);
    }

    // Best streak across sorted dates
    let mut dates: Vec<NaiveDate> = completed_dates.into_iter().collect();
    dates.sort();
    let mut best = 1u32;
    let mut run = 1u32;
    for w in dates.windows(2) {
        if (w[1] - w[0]).num_days() == 1 {
            run += 1;
            if run > best {
                best = run;
            }
        } else {
            run = 1;
        }
    }
    (current, best)
}

pub fn build_snapshot(state: &InnerState) -> StateSnapshot {
    let now_unix = Utc::now().timestamp();
    let next_prayer = compute_next_prayer(state, now_unix);
    let today = Local::now().date_naive();
    let today_str = today.format("%Y-%m-%d").to_string();
    let (current_streak_days, best_streak_days) = compute_streaks(&state.history, today);

    let mut recent: Vec<HistoryRecord> = state
        .history
        .days
        .values()
        .flat_map(|v| v.iter().cloned())
        .collect();
    recent.sort_by(|a, b| b.timestamp_unix.cmp(&a.timestamp_unix));
    let total_completed_count = recent
        .iter()
        .filter(|r| r.status == "completed")
        .count();
    recent.truncate(30);

    let today_completed_count = state
        .history
        .days
        .get(&today_str)
        .map(|v| {
            v.iter()
                .filter(|r| r.status == "completed")
                .count()
        })
        .unwrap_or(0);

    let pending_reminder = state.pending_reminder.as_ref().map(|r| PendingReminderDto {
        prayer_id: r.prayer_id,
        time_str: r.time_str.clone(),
        trigger_unix: r.trigger_unix,
        seconds_until: (r.trigger_unix - now_unix).max(0),
        minutes: r.minutes,
        is_preview: r.is_preview,
    });

    StateSnapshot {
        settings: state.settings.clone(),
        phase: state.phase.clone(),
        schedule: state.schedule.clone(),
        next_prayer,
        active_prayer: state.active_prayer,
        active_prayer_time_str: state.active_prayer_time_str.clone(),
        headsup_remaining: state.headsup_remaining,
        lock_remaining: state.lock_remaining,
        lock_total: state.lock_total,
        lock_elapsed: state.lock_elapsed,
        adzan_playing: state.adzan_playing,
        deferred_app_name: state.deferred_app_name.clone(),
        paused_today: state.paused_today,
        is_preview_run: state.is_preview_run,
        welcome_completed_prayer: state.welcome_completed_prayer,
        history_recent: recent,
        today_completed_count,
        total_completed_count,
        current_streak_days,
        best_streak_days,
        reminder_seed: state.reminder_seed,
        today_hijri: gregorian_to_hijri(today, state.settings.hijri_offset),
        fasting_notif_kind: state.fasting_notif_kind.clone(),
        pending_reminder,
    }
}

pub fn resolve_adzan_path_for_settings(app: &AppHandle, settings: &AppSettings) -> Option<PathBuf> {
    if let Some(custom) = settings.custom_adzan_path.as_deref() {
        let p = PathBuf::from(custom);
        if p.exists() && p.is_file() {
            return Some(p);
        }
    }
    resolve_adzan_path(app)
}

pub fn resolve_adzan_path(app: &AppHandle) -> Option<PathBuf> {
    if let Ok(p) = app
        .path()
        .resolve("resources/beautiful_adhan.ogg", BaseDirectory::Resource)
    {
        if p.exists() {
            return Some(p);
        }
    }
    let dev_paths = [
        PathBuf::from("resources/beautiful_adhan.ogg"),
        PathBuf::from("src-tauri/resources/beautiful_adhan.ogg"),
    ];
    for p in dev_paths {
        if p.exists() {
            return Some(p);
        }
    }
    None
}

impl SharedAppState {
    pub fn new() -> Self {
        let mut settings = load_settings();
        // Sync launch_at_login with OS registry after onboarding
        if settings.onboarding_completed {
            settings.launch_at_login = windows_os::is_launch_at_login();
        }
        let history = load_history();
        let today = Local::now().date_naive();
        let schedule = build_daily_schedule(today, &settings, &history);

        // Mark prayers already passed by more than 2 minutes as handled on startup
        let now_unix = Utc::now().timestamp();
        let mut handled_keys = HashSet::new();
        for e in &schedule.entries {
            if e.is_prayer && now_unix - e.time_unix > 120 {
                handled_keys.insert(format!("{}:{}", schedule.date_str, e.id.as_str()));
            }
        }

        let inner = InnerState {
            settings,
            history,
            phase: AppPhase::Idle,
            schedule_date: today,
            schedule,
            active_prayer: None,
            active_prayer_time_str: String::new(),
            headsup_remaining: 0,
            lock_remaining: 0,
            lock_total: 0,
            lock_elapsed: 0,
            welcome_remaining: 0,
            welcome_completed_prayer: None,
            adzan_playing: false,
            deferred_app_name: None,
            paused_today: false,
            paused_date: today,
            is_preview_run: false,
            snoozed_until: HashMap::new(),
            handled_keys,
            reminder_seed: (Utc::now().timestamp().rem_euclid(1000)) as u32,
            fasting_pill_remaining: 0,
            fasting_notif_kind: String::new(),
            pending_reminder: None,
        };

        Self {
            inner: Arc::new(Mutex::new(inner)),
            audio: AudioPlayer::new(),
        }
    }

    pub fn emit_state(&self, app: &AppHandle) {
        let snap = {
            let guard = self.inner.lock().unwrap();
            build_snapshot(&guard)
        };
        let _ = app.emit("hayya-state", &snap);
        update_tray_tooltip(app, &snap);
    }

    pub fn is_locked(&self) -> bool {
        let guard = self.inner.lock().unwrap();
        matches!(guard.phase, AppPhase::Locked)
    }

    pub fn start_ticker(&self, app: AppHandle) {
        let inner = self.inner.clone();
        let audio = self.audio.clone();

        let mut tick_count: u64 = 0;

        thread::spawn(move || loop {
            thread::sleep(StdDuration::from_secs(1));
            tick_count = tick_count.wrapping_add(1);

            let mut show_countdown = false;
            let mut hide_countdown = false;
            let mut show_lock = false;
            let mut hide_lock = false;
            let mut show_welcome = false;
            let mut hide_welcome = false;
            let mut show_fasting = false;
            let mut hide_fasting = false;
            let mut play_adzan: Option<(AdzanMode, f32)> = None;
            let mut pause_media = false;
            let mut stop_audio = false;
            let mut phase_or_action_changed = false;

            let any_visible = app
                .webview_windows()
                .values()
                .any(|w| w.is_visible().unwrap_or(false) && !w.is_minimized().unwrap_or(false));

            let snap: Option<StateSnapshot> = {
                let mut st = inner.lock().unwrap();
                let today = Local::now().date_naive();
                let now_unix = Utc::now().timestamp();

                // Roll over day at midnight
                if today != st.schedule_date {
                    st.schedule_date = today;
                    st.schedule = build_daily_schedule(today, &st.settings, &st.history);
                    st.handled_keys.clear();
                    st.snoozed_until.clear();
                    if st.pending_reminder.as_ref().is_some_and(|r| !r.is_preview) {
                        st.pending_reminder = None;
                    }
                    phase_or_action_changed = true;
                }
                if st.paused_today && today != st.paused_date {
                    st.paused_today = false;
                    st.paused_date = today;
                    phase_or_action_changed = true;
                }

                // Auto-hide fasting notification pill after countdown completes
                if st.fasting_pill_remaining > 0 {
                    phase_or_action_changed = true;
                    if st.fasting_pill_remaining > 1 {
                        st.fasting_pill_remaining -= 1;
                    } else {
                        st.fasting_pill_remaining = 0;
                        hide_fasting = true;
                    }
                }

                let was_idle = matches!(st.phase, AppPhase::Idle);

                match st.phase {
                    AppPhase::Idle => {
                        // 1. Check scheduled "Ingatkan kembali" re-lock reminder first
                        let reminder_due = st
                            .pending_reminder
                            .as_ref()
                            .is_some_and(|r| now_unix >= r.trigger_unix);
                        if reminder_due {
                            if let Some(rem) = st.pending_reminder.take() {
                                if !rem.is_preview && st.paused_today {
                                    // Respect today's pause for real prayer reminders
                                    phase_or_action_changed = true;
                                } else {
                                    st.active_prayer = Some(rem.prayer_id);
                                    st.active_prayer_time_str = rem.time_str;
                                    st.lock_total = rem.lock_total.max(25);
                                    st.lock_elapsed = 0;
                                    st.is_preview_run = rem.is_preview;
                                    phase_or_action_changed = true;

                                    let deferred_app = if !rem.is_preview && st.settings.defer_during_calls {
                                        windows_os::detect_active_call()
                                    } else {
                                        None
                                    };
                                    if let Some(app_name) = deferred_app {
                                        st.deferred_app_name = Some(app_name);
                                        st.phase = AppPhase::DeferredForCall;
                                    } else if st.settings.show_countdown {
                                        st.phase = AppPhase::HeadsUp;
                                        st.headsup_remaining = 10;
                                        show_countdown = true;
                                    } else {
                                        let (pm, pa, sl, sw) = begin_adzan_and_lock(&mut st, today);
                                        pause_media = pm;
                                        play_adzan = pa;
                                        show_lock = sl;
                                        show_welcome = sw;
                                    }
                                }
                            }
                        }

                        if matches!(st.phase, AppPhase::Idle)
                            && st.settings.ayyamul_bidh_notif
                            && st.settings.onboarding_completed
                            && st.fasting_pill_remaining == 0
                        {
                            let h_today = gregorian_to_hijri(today, st.settings.hijri_offset);
                            let hour = Local::now().hour();
                            let date_str = today.format("%Y-%m-%d").to_string();
                            let eve_key = format!("{date_str}:eve");
                            let day_key = format!("{date_str}:day");

                            if h_today.is_ayyamul_bidh_eve
                                && hour >= 18
                                && st.settings.last_ayyamul_bidh_notif_key != eve_key
                            {
                                st.settings.last_ayyamul_bidh_notif_key = eve_key;
                                save_settings(&st.settings);
                                st.fasting_notif_kind = "eve".to_string();
                                st.fasting_pill_remaining = 10;
                                show_fasting = true;
                            } else if h_today.is_ayyamul_bidh
                                && hour >= 4
                                && st.settings.last_ayyamul_bidh_notif_key != day_key
                            {
                                st.settings.last_ayyamul_bidh_notif_key = day_key;
                                save_settings(&st.settings);
                                st.fasting_notif_kind = "day".to_string();
                                st.fasting_pill_remaining = 10;
                                show_fasting = true;
                            }
                        }
                        if matches!(st.phase, AppPhase::Idle)
                            && !st.paused_today
                            && st.settings.onboarding_completed
                        {
                            let mut trigger: Option<(PrayerId, String, u32, String)> = None;
                            for e in &st.schedule.entries {
                                if !e.is_prayer || !e.enabled {
                                    continue;
                                }
                                let key = format!("{}:{}", st.schedule.date_str, e.id.as_str());
                                if st.handled_keys.contains(&key) {
                                    continue;
                                }
                                let target = st
                                    .snoozed_until
                                    .get(&key)
                                    .copied()
                                    .unwrap_or(e.time_unix);
                                // Trigger within window [target, target + 120s]
                                if now_unix >= target && now_unix <= target + 120 {
                                    trigger = Some((e.id, e.time_str.clone(), e.lock_minutes, key));
                                    break;
                                }
                            }
                            if let Some((pid, tstr, lock_mins, _key)) = trigger {
                                st.active_prayer = Some(pid);
                                st.active_prayer_time_str = tstr;
                                st.lock_total = (lock_mins.max(1)) * 60;
                                st.is_preview_run = false;

                                let deferred_app = if st.settings.defer_during_calls {
                                    windows_os::detect_active_call()
                                } else {
                                    None
                                };
                                if let Some(app_name) = deferred_app {
                                    st.deferred_app_name = Some(app_name);
                                    st.phase = AppPhase::DeferredForCall;
                                } else if st.settings.show_countdown {
                                    st.phase = AppPhase::HeadsUp;
                                    st.headsup_remaining = 10;
                                    show_countdown = true;
                                } else {
                                    let (pm, pa, sl, sw) = begin_adzan_and_lock(&mut st, today);
                                    pause_media = pm;
                                    play_adzan = pa;
                                    show_lock = sl;
                                    show_welcome = sw;
                                }
                            }
                        }
                    }
                    AppPhase::DeferredForCall => {
                        if st.paused_today {
                            st.phase = AppPhase::Idle;
                            st.deferred_app_name = None;
                            st.active_prayer = None;
                        } else if let Some(app_name) = windows_os::detect_active_call() {
                            st.deferred_app_name = Some(app_name);
                        } else {
                            st.deferred_app_name = None;
                            if st.settings.show_countdown {
                                st.phase = AppPhase::HeadsUp;
                                st.headsup_remaining = 10;
                                show_countdown = true;
                            } else {
                                let (pm, pa, sl, sw) = begin_adzan_and_lock(&mut st, today);
                                pause_media = pm;
                                play_adzan = pa;
                                show_lock = sl;
                                show_welcome = sw;
                            }
                        }
                    }
                    AppPhase::HeadsUp => {
                        if st.headsup_remaining > 1 {
                            st.headsup_remaining -= 1;
                        } else {
                            st.headsup_remaining = 0;
                            hide_countdown = true;

                            let (pm, pa, sl, sw) = begin_adzan_and_lock(&mut st, today);
                            pause_media = pm;
                            play_adzan = pa;
                            show_lock = sl;
                            show_welcome = sw;
                        }
                    }
                    AppPhase::Locked => {
                        st.lock_elapsed += 1;
                        if st.lock_remaining > 1 {
                            st.lock_remaining -= 1;
                        } else {
                            st.lock_remaining = 0;
                            hide_lock = true;
                            stop_audio = true;
                            st.adzan_playing = false;

                            if let Some(pid) = st.active_prayer {
                                if !st.is_preview_run {
                                    let dur = st.lock_total as u64;
                                    record_history(&mut st, pid, dur, "lock_finished");
                                    st.schedule =
                                        build_daily_schedule(today, &st.settings, &st.history);
                                }
                                st.welcome_completed_prayer = Some(pid);
                            }

                            if st.settings.show_welcome_card {
                                st.phase = AppPhase::Welcome;
                                st.welcome_remaining = 5;
                                show_welcome = true;
                            } else {
                                st.phase = AppPhase::Idle;
                                st.active_prayer = None;
                                st.is_preview_run = false;
                            }
                        }
                    }
                    AppPhase::Welcome => {
                        if st.welcome_remaining > 1 {
                            st.welcome_remaining -= 1;
                        } else {
                            st.welcome_remaining = 0;
                            hide_welcome = true;
                            st.phase = AppPhase::Idle;
                            st.active_prayer = None;
                            st.is_preview_run = false;
                        }
                    }
                }

                let now_idle = matches!(st.phase, AppPhase::Idle);
                if !was_idle || !now_idle || show_fasting || hide_fasting || show_countdown || show_lock || show_welcome {
                    phase_or_action_changed = true;
                }

                if phase_or_action_changed {
                    Some(build_snapshot(&st))
                } else {
                    let next_prayer_secs = compute_next_prayer(&st, now_unix)
                        .map(|n| n.seconds_until)
                        .unwrap_or(i64::MAX);
                    let rem_secs = st
                        .pending_reminder
                        .as_ref()
                        .map(|r| (r.trigger_unix - now_unix).max(0))
                        .unwrap_or(i64::MAX);
                    let secs_until_next = next_prayer_secs.min(rem_secs);
                    let need_ui = any_visible && (tick_count % 15 == 0 || secs_until_next <= 65);
                    let need_tip = tick_count % 30 == 0;
                    if need_ui || need_tip {
                        Some(build_snapshot(&st))
                    } else {
                        None
                    }
                }
            };

            if pause_media {
                windows_os::pause_system_media();
            }
            if stop_audio {
                audio.stop();
            }
            if let Some((mode, volume)) = play_adzan {
                let custom = {
                    let st = inner.lock().unwrap();
                    st.settings.clone()
                };
                if let Some(path) = resolve_adzan_path_for_settings(&app, &custom) {
                    audio.play(path, mode, volume);
                }
            }
            if hide_countdown {
                windows_mgr::hide_countdown_pill(&app);
            }
            if show_countdown {
                windows_mgr::show_countdown_pill(&app);
            }
            if show_lock {
                windows_mgr::show_lock_screens(&app);
            }
            if hide_lock {
                windows_mgr::hide_lock_screens(&app);
            }
            if show_welcome {
                windows_mgr::show_welcome_pill(&app);
            }
            if hide_welcome {
                windows_mgr::hide_welcome_pill(&app);
            }
            if show_fasting {
                windows_mgr::show_fasting_pill(&app);
            }
            if hide_fasting {
                windows_mgr::hide_fasting_pill(&app);
            }

            if let Some(snap) = snap {
                let next_secs = snap
                    .next_prayer
                    .as_ref()
                    .map(|n| n.seconds_until)
                    .unwrap_or(i64::MAX);
                let rem_secs = snap
                    .pending_reminder
                    .as_ref()
                    .map(|r| r.seconds_until)
                    .unwrap_or(i64::MAX);
                let secs_until_next = next_secs.min(rem_secs);
                if phase_or_action_changed || (any_visible && (tick_count % 15 == 0 || secs_until_next <= 65)) {
                    let _ = app.emit("hayya-state", &snap);
                }
                if phase_or_action_changed || tick_count % 30 == 0 {
                    update_tray_tooltip(&app, &snap);
                }
            }
        });
    }
}

fn begin_adzan_and_lock(
    st: &mut InnerState,
    today: NaiveDate,
) -> (bool, Option<(AdzanMode, f32)>, bool, bool) {
    let mut pause_media = false;
    let mut play_adzan: Option<(AdzanMode, f32)> = None;
    let mut show_lock = false;
    let mut show_welcome = false;

    if let Some(pid) = st.active_prayer {
        if !st.is_preview_run {
            let key = format!("{}:{}", st.schedule.date_str, pid.as_str());
            st.handled_keys.insert(key.clone());
            st.snoozed_until.remove(&key);
        }
    }

    if st.settings.pause_media_on_adzan {
        pause_media = true;
    }
    if !matches!(st.settings.adzan_mode, AdzanMode::Silent) {
        play_adzan = Some((st.settings.adzan_mode, st.settings.adzan_volume));
        st.adzan_playing = true;
    }

    if st.settings.travel_mode && !st.is_preview_run {
        if let Some(pid) = st.active_prayer {
            record_history(st, pid, 0, "travel");
            st.welcome_completed_prayer = Some(pid);
        }
        st.schedule = build_daily_schedule(today, &st.settings, &st.history);
        if st.settings.show_welcome_card {
            st.phase = AppPhase::Welcome;
            st.welcome_remaining = 5;
            show_welcome = true;
        } else {
            st.phase = AppPhase::Idle;
            st.active_prayer = None;
        }
    } else {
        st.phase = AppPhase::Locked;
        st.lock_remaining = st.lock_total.max(10);
        st.lock_elapsed = 0;
        st.reminder_seed = st.reminder_seed.wrapping_add(1);
        show_lock = true;
    }

    (pause_media, play_adzan, show_lock, show_welcome)
}

fn record_history(st: &mut InnerState, pid: PrayerId, duration_secs: u64, status: &str) {
    let today_str = Local::now().date_naive().format("%Y-%m-%d").to_string();
    let rec = HistoryRecord {
        prayer: pid.as_str().to_string(),
        time_str: st.active_prayer_time_str.clone(),
        duration_secs,
        status: status.to_string(),
        timestamp_unix: Utc::now().timestamp(),
    };
    st.history.days.entry(today_str).or_default().push(rec);
    save_history(&st.history);
}

fn prayer_short_label(id: PrayerId, lang: &str) -> &'static str {
    if lang == "id" {
        match id {
            PrayerId::Fajr => "Subuh",
            PrayerId::Sunrise => "Syuruq",
            PrayerId::Dhuhr => "Dzuhur",
            PrayerId::Asr => "Ashar",
            PrayerId::Maghrib => "Maghrib",
            PrayerId::Isha => "Isya",
        }
    } else {
        match id {
            PrayerId::Fajr => "Fajr",
            PrayerId::Sunrise => "Sunrise",
            PrayerId::Dhuhr => "Dhuhr",
            PrayerId::Asr => "Asr",
            PrayerId::Maghrib => "Maghrib",
            PrayerId::Isha => "Isha",
        }
    }
}

fn update_tray_tooltip(app: &AppHandle, snap: &StateSnapshot) {
    static LAST_TOOLTIP: Mutex<Option<String>> = Mutex::new(None);
    if let Some(tray) = app.tray_by_id("main-tray") {
        let tip = if let Some(rem) = &snap.pending_reminder {
            let name = prayer_short_label(rem.prayer_id, &snap.settings.language);
            let m = ((rem.seconds_until + 59) / 60).max(1);
            if snap.settings.language == "id" {
                format!("Sejedah · Ingatkan {name} ({m}m)")
            } else {
                format!("Sejedah · Remind {name} ({m}m)")
            }
        } else if snap.paused_today {
            if snap.settings.language == "id" {
                "Sejedah — Dijeda hari ini".to_string()
            } else {
                "Sejedah — Paused today".to_string()
            }
        } else if let Some(next) = &snap.next_prayer {
            let name = prayer_short_label(next.id, &snap.settings.language);
            let h = next.seconds_until / 3600;
            let m = (next.seconds_until % 3600) / 60;
            if h > 0 {
                format!("Sejedah · {name} {} ({h}j {m}m)", next.time_str)
            } else {
                format!("Sejedah · {name} {} ({m}m)", next.time_str)
            }
        } else {
            "Sejedah".to_string()
        };
        let mut last = LAST_TOOLTIP.lock().unwrap_or_else(|e| e.into_inner());
        if last.as_deref() != Some(tip.as_str()) {
            let _ = tray.set_tooltip(Some(&tip));
            *last = Some(tip);
        }
    }
}

// ─── Tauri IPC Commands ─────────────────────────────────────────────────────

#[tauri::command]
pub fn get_state(state: State<SharedAppState>) -> StateSnapshot {
    let guard = state.inner.lock().unwrap();
    build_snapshot(&guard)
}

#[tauri::command]
pub fn update_settings(
    app: AppHandle,
    state: State<SharedAppState>,
    settings: AppSettings,
) -> StateSnapshot {
    let prev_autostart;
    let snap = {
        let mut st = state.inner.lock().unwrap();
        prev_autostart = st.settings.launch_at_login;
        st.settings = settings;
        save_settings(&st.settings);
        let today = Local::now().date_naive();
        st.schedule_date = today;
        st.schedule = build_daily_schedule(today, &st.settings, &st.history);
        build_snapshot(&st)
    };
    if snap.settings.launch_at_login != prev_autostart {
        windows_os::set_launch_at_login(snap.settings.launch_at_login);
    }
    let _ = app.emit("hayya-state", &snap);
    update_tray_tooltip(&app, &snap);
    snap
}

#[tauri::command]
pub async fn complete_onboarding(
    app: AppHandle,
    state: State<'_, SharedAppState>,
    mut settings: AppSettings,
) -> Result<StateSnapshot, ()> {
    settings.onboarding_completed = true;
    windows_os::set_launch_at_login(settings.launch_at_login);
    let snap = {
        let mut st = state.inner.lock().unwrap();
        st.settings = settings;
        save_settings(&st.settings);
        let today = Local::now().date_naive();
        st.schedule_date = today;
        st.schedule = build_daily_schedule(today, &st.settings, &st.history);
        let now_unix = Utc::now().timestamp();
        let passed_keys: Vec<String> = st
            .schedule
            .entries
            .iter()
            .filter(|e| e.is_prayer && now_unix - e.time_unix > 120)
            .map(|e| format!("{}:{}", st.schedule.date_str, e.id.as_str()))
            .collect();
        st.handled_keys = passed_keys.into_iter().collect();
        build_snapshot(&st)
    };
    windows_mgr::close_onboarding(&app);
    windows_mgr::open_home(&app);
    let _ = app.emit("hayya-state", &snap);
    update_tray_tooltip(&app, &snap);
    Ok(snap)
}

#[tauri::command]
pub fn preview_schedule(
    lat: f64,
    lon: f64,
    method: CalculationMethod,
    madhab: Madhab,
    nudges: PrayerNudges,
) -> DailyScheduleDto {
    let today = Local::now().date_naive();
    let mut s = AppSettings::default();
    s.latitude = lat;
    s.longitude = lon;
    s.method = method;
    s.madhab = madhab;
    s.nudges = nudges;
    build_daily_schedule(today, &s, &PrayerHistory::default())
}

#[tauri::command]
pub fn snooze_countdown(app: AppHandle, state: State<SharedAppState>, minutes: Option<u32>) {
    {
        let mut st = state.inner.lock().unwrap();
        if let Some(pid) = st.active_prayer {
            let mins = clamp_remind_minutes(minutes.unwrap_or(st.settings.snooze_minutes));
            if !st.is_preview_run {
                let key = format!("{}:{}", st.schedule.date_str, pid.as_str());
                st.handled_keys.insert(key.clone());
                st.snoozed_until.remove(&key);
            }
            let trigger_unix = Utc::now().timestamp() + (mins as i64) * 60;
            st.pending_reminder = Some(PendingReminder {
                prayer_id: pid,
                time_str: st.active_prayer_time_str.clone(),
                trigger_unix,
                minutes: mins,
                lock_total: st.lock_total.max(25),
                is_preview: st.is_preview_run,
            });
        }
        st.phase = AppPhase::Idle;
        st.headsup_remaining = 0;
        st.active_prayer = None;
        st.is_preview_run = false;
    }
    windows_mgr::hide_countdown_pill(&app);
    state.emit_state(&app);
}

#[tauri::command]
pub fn remind_later(
    app: AppHandle,
    state: State<SharedAppState>,
    minutes: Option<u32>,
) -> bool {
    let allowed = {
        let mut st = state.inner.lock().unwrap();
        if !matches!(st.phase, AppPhase::Locked) {
            return false;
        }
        let ok = match st.settings.strictness {
            Strictness::Gentle | Strictness::Firm => true,
            Strictness::Strict => st.lock_elapsed >= 30 || st.is_preview_run,
        };
        if ok {
            let mins = clamp_remind_minutes(minutes.unwrap_or(st.settings.snooze_minutes));
            if let Some(pid) = st.active_prayer {
                if !st.is_preview_run {
                    let key = format!("{}:{}", st.schedule.date_str, pid.as_str());
                    st.handled_keys.insert(key.clone());
                    st.snoozed_until.remove(&key);
                }
                let trigger_unix = Utc::now().timestamp() + (mins as i64) * 60;
                st.pending_reminder = Some(PendingReminder {
                    prayer_id: pid,
                    time_str: st.active_prayer_time_str.clone(),
                    trigger_unix,
                    minutes: mins,
                    lock_total: st.lock_total.max(25),
                    is_preview: st.is_preview_run,
                });
            }
            st.phase = AppPhase::Idle;
            st.lock_remaining = 0;
            st.lock_elapsed = 0;
            st.active_prayer = None;
            st.adzan_playing = false;
            st.is_preview_run = false;
        }
        ok
    };
    if allowed {
        state.audio.stop();
        windows_mgr::hide_lock_screens(&app);
        state.emit_state(&app);
    }
    allowed
}

#[tauri::command]
pub fn cancel_reminder(app: AppHandle, state: State<SharedAppState>) {
    {
        let mut st = state.inner.lock().unwrap();
        st.pending_reminder = None;
    }
    state.emit_state(&app);
}

#[tauri::command]
pub fn emergency_unlock(app: AppHandle, state: State<SharedAppState>) -> bool {
    let allowed = {
        let mut st = state.inner.lock().unwrap();
        if !matches!(st.phase, AppPhase::Locked) {
            return true;
        }
        let ok = match st.settings.strictness {
            Strictness::Gentle | Strictness::Firm => true,
            Strictness::Strict => st.lock_elapsed >= 30 || st.is_preview_run,
        };
        if ok {
            if let Some(pid) = st.active_prayer {
                if !st.is_preview_run {
                    let elapsed = st.lock_elapsed as u64;
                    record_history(&mut st, pid, elapsed, "emergency_exit");
                }
            }
            st.phase = AppPhase::Idle;
            st.lock_remaining = 0;
            st.lock_elapsed = 0;
            st.active_prayer = None;
            st.adzan_playing = false;
            st.is_preview_run = false;
        }
        ok
    };
    if allowed {
        state.audio.stop();
        windows_mgr::hide_lock_screens(&app);
        state.emit_state(&app);
    }
    allowed
}

#[tauri::command]
pub fn stop_adzan(app: AppHandle, state: State<SharedAppState>) {
    state.audio.stop();
    {
        let mut st = state.inner.lock().unwrap();
        st.adzan_playing = false;
    }
    state.emit_state(&app);
}

#[tauri::command]
pub fn test_adzan(app: AppHandle, state: State<SharedAppState>, mode: AdzanMode, volume: f32) {
    let settings_copy = {
        let st = state.inner.lock().unwrap();
        st.settings.clone()
    };
    if let Some(path) = resolve_adzan_path_for_settings(&app, &settings_copy) {
        state.audio.play(path, mode, volume);
        let mut st = state.inner.lock().unwrap();
        st.adzan_playing = !matches!(mode, AdzanMode::Silent);
    }
    state.emit_state(&app);
}

#[tauri::command]
pub async fn pick_custom_adzan_file(
    app: AppHandle,
    state: State<'_, SharedAppState>,
) -> Result<Option<String>, ()> {
    let picked = tauri::async_runtime::spawn_blocking(|| {
        rfd::FileDialog::new()
            .set_title("Choose Adzan Audio")
            .add_filter("Audio (*.mp3, *.wav, *.ogg)", &["mp3", "wav", "ogg"])
            .pick_file()
            .map(|p| p.to_string_lossy().to_string())
    })
    .await
    .unwrap_or(None);

    if let Some(ref path_str) = picked {
        let snap = {
            let mut st = state.inner.lock().unwrap();
            st.settings.custom_adzan_path = Some(path_str.clone());
            save_settings(&st.settings);
            build_snapshot(&st)
        };
        let _ = app.emit("hayya-state", &snap);
    }
    Ok(picked)
}

#[tauri::command]
pub fn clear_custom_adzan(app: AppHandle, state: State<SharedAppState>) -> StateSnapshot {
    let snap = {
        let mut st = state.inner.lock().unwrap();
        st.settings.custom_adzan_path = None;
        save_settings(&st.settings);
        build_snapshot(&st)
    };
    let _ = app.emit("hayya-state", &snap);
    snap
}

#[tauri::command]
pub fn toggle_travel_mode(app: AppHandle, state: State<SharedAppState>) -> StateSnapshot {
    let snap = {
        let mut st = state.inner.lock().unwrap();
        st.settings.travel_mode = !st.settings.travel_mode;
        save_settings(&st.settings);
        build_snapshot(&st)
    };
    let _ = app.emit("hayya-state", &snap);
    snap
}

#[tauri::command]
pub fn toggle_pause_today(app: AppHandle, state: State<SharedAppState>) -> StateSnapshot {
    let snap = {
        let mut st = state.inner.lock().unwrap();
        st.paused_today = !st.paused_today;
        st.paused_date = Local::now().date_naive();
        build_snapshot(&st)
    };
    let _ = app.emit("hayya-state", &snap);
    update_tray_tooltip(&app, &snap);
    snap
}

#[tauri::command]
pub fn clear_history(app: AppHandle, state: State<SharedAppState>) -> StateSnapshot {
    let snap = {
        let mut st = state.inner.lock().unwrap();
        st.history = PrayerHistory::default();
        save_history(&st.history);
        let today = Local::now().date_naive();
        st.schedule = build_daily_schedule(today, &st.settings, &st.history);
        build_snapshot(&st)
    };
    let _ = app.emit("hayya-state", &snap);
    snap
}

fn preview_next_prayer(st: &InnerState) -> (PrayerId, String) {
    let now_unix = Utc::now().timestamp();
    if let Some(next) = compute_next_prayer(st, now_unix) {
        return (next.id, next.time_str);
    }
    (PrayerId::Fajr, "04.30".into())
}

pub fn start_full_flow_preview(app: &AppHandle, state: &SharedAppState) {
    let mut show_countdown = false;
    let mut pause_media = false;
    let mut play_adzan: Option<(AdzanMode, f32)> = None;
    let mut show_lock = false;

    {
        let mut st = state.inner.lock().unwrap();
        let (pid, tstr) = preview_next_prayer(&st);
        st.active_prayer = Some(pid);
        st.active_prayer_time_str = tstr;
        st.lock_total = 25;
        st.lock_elapsed = 0;
        st.is_preview_run = true;

        if st.settings.show_countdown {
            st.headsup_remaining = 10;
            st.phase = AppPhase::HeadsUp;
            show_countdown = true;
        } else {
            let today = Local::now().date_naive();
            let (pm, pa, sl, _) = begin_adzan_and_lock(&mut st, today);
            pause_media = pm;
            play_adzan = pa;
            show_lock = sl;
        }
    }

    windows_mgr::hide_tray_popup(app);
    if pause_media {
        windows_os::pause_system_media();
    }
    if let Some((mode, volume)) = play_adzan {
        let s_copy = {
            let st = state.inner.lock().unwrap();
            st.settings.clone()
        };
        if let Some(path) = resolve_adzan_path_for_settings(app, &s_copy) {
            state.audio.play(path, mode, volume);
        }
    }
    if show_countdown {
        windows_mgr::show_countdown_pill(app);
    }
    if show_lock {
        windows_mgr::show_lock_screens(app);
    }
    state.emit_state(app);
}

#[tauri::command]
pub async fn trigger_countdown_preview(
    app: AppHandle,
    state: State<'_, SharedAppState>,
) -> Result<(), ()> {
    {
        let mut st = state.inner.lock().unwrap();
        let (pid, tstr) = preview_next_prayer(&st);
        st.active_prayer = Some(pid);
        st.active_prayer_time_str = tstr;
        st.headsup_remaining = 10;
        st.lock_total = 25;
        st.lock_elapsed = 0;
        st.is_preview_run = true;
        st.phase = AppPhase::HeadsUp;
    }
    windows_mgr::hide_tray_popup(&app);
    windows_mgr::show_countdown_pill(&app);
    state.emit_state(&app);
    Ok(())
}

#[tauri::command]
pub async fn trigger_full_flow_preview(
    app: AppHandle,
    state: State<'_, SharedAppState>,
) -> Result<(), ()> {
    start_full_flow_preview(&app, &state);
    Ok(())
}

#[tauri::command]
pub async fn trigger_lock_preview(
    app: AppHandle,
    state: State<'_, SharedAppState>,
) -> Result<(), ()> {
    {
        let mut st = state.inner.lock().unwrap();
        let (pid, tstr) = preview_next_prayer(&st);
        st.active_prayer = Some(pid);
        st.active_prayer_time_str = tstr;
        st.lock_total = 40;
        st.lock_remaining = 40;
        st.lock_elapsed = 0;
        st.reminder_seed = st.reminder_seed.wrapping_add(1);
        st.is_preview_run = true;
        st.phase = AppPhase::Locked;
    }
    windows_mgr::show_lock_screens(&app);
    state.emit_state(&app);
    Ok(())
}

#[tauri::command]
pub async fn trigger_welcome_preview(
    app: AppHandle,
    state: State<'_, SharedAppState>,
) -> Result<(), ()> {
    {
        let mut st = state.inner.lock().unwrap();
        let (pid, _) = preview_next_prayer(&st);
        st.welcome_completed_prayer = Some(pid);
        st.welcome_remaining = 5;
        st.is_preview_run = true;
        st.phase = AppPhase::Welcome;
    }
    windows_mgr::hide_tray_popup(&app);
    windows_mgr::show_welcome_pill(&app);
    state.emit_state(&app);
    Ok(())
}

#[tauri::command]
pub fn toggle_prayer_completed(
    app: AppHandle,
    state: State<SharedAppState>,
    date_str: String,
    prayer_id: String,
) -> StateSnapshot {
    let snap = {
        let mut st = state.inner.lock().unwrap();
        let t_str = if date_str == st.schedule.date_str {
            st.schedule
                .entries
                .iter()
                .find(|e| e.id.as_str() == prayer_id)
                .map(|e| e.time_str.clone())
                .unwrap_or_default()
        } else {
            String::new()
        };
        let entry = st.history.days.entry(date_str.clone()).or_default();
        let exists = entry
            .iter()
            .any(|r| r.prayer == prayer_id && r.status == "completed");
        if exists {
            entry.retain(|r| !(r.prayer == prayer_id && r.status == "completed"));
            if entry.is_empty() {
                st.history.days.remove(&date_str);
            }
        } else {
            entry.push(HistoryRecord {
                prayer: prayer_id.clone(),
                time_str: t_str,
                duration_secs: 0,
                status: "completed".to_string(),
                timestamp_unix: Utc::now().timestamp(),
            });
            // Auto-cancel pending reminder if user manually checked this prayer today
            if date_str == st.schedule.date_str {
                if st
                    .pending_reminder
                    .as_ref()
                    .is_some_and(|r| r.prayer_id.as_str() == prayer_id)
                {
                    st.pending_reminder = None;
                }
            }
        }
        save_history(&st.history);
        let today = Local::now().date_naive();
        st.schedule_date = today;
        st.schedule = build_daily_schedule(today, &st.settings, &st.history);
        build_snapshot(&st)
    };
    let _ = app.emit("hayya-state", &snap);
    snap
}

#[tauri::command]
pub fn get_calendar_month(
    state: State<SharedAppState>,
    year: i32,
    month: u32,
) -> CalendarMonthDto {
    let st = state.inner.lock().unwrap();
    let today = Local::now().date_naive();
    build_calendar_month(year, month, today, st.settings.hijri_offset, &st.history)
}

#[tauri::command]
pub async fn trigger_fasting_notif_preview(
    app: AppHandle,
    state: State<'_, SharedAppState>,
) -> Result<(), ()> {
    {
        let mut st = state.inner.lock().unwrap();
        let today = Local::now().date_naive();
        let h_today = gregorian_to_hijri(today, st.settings.hijri_offset);
        st.fasting_notif_kind = if h_today.is_ayyamul_bidh {
            "day".to_string()
        } else {
            "eve".to_string()
        };
        st.fasting_pill_remaining = 10;
    }
    windows_mgr::show_fasting_pill(&app);
    state.emit_state(&app);
    Ok(())
}

#[tauri::command]
pub fn dismiss_fasting_pill(app: AppHandle, state: State<SharedAppState>) {
    {
        let mut st = state.inner.lock().unwrap();
        st.fasting_pill_remaining = 0;
    }
    windows_mgr::hide_fasting_pill(&app);
    state.emit_state(&app);
}

#[tauri::command]
pub fn dismiss_welcome_pill(app: AppHandle, state: State<SharedAppState>) {
    {
        let mut st = state.inner.lock().unwrap();
        if matches!(st.phase, AppPhase::Welcome) {
            st.phase = AppPhase::Idle;
            st.welcome_remaining = 0;
            st.active_prayer = None;
            st.is_preview_run = false;
        }
    }
    windows_mgr::hide_welcome_pill(&app);
    state.emit_state(&app);
}

#[tauri::command]
pub async fn open_home_window(app: AppHandle) -> Result<(), ()> {
    windows_mgr::open_home(&app);
    Ok(())
}

#[tauri::command]
pub async fn open_settings_window(app: AppHandle) -> Result<(), ()> {
    windows_mgr::open_settings(&app);
    Ok(())
}

#[tauri::command]
pub async fn open_onboarding_window(app: AppHandle) -> Result<(), ()> {
    windows_mgr::open_onboarding(&app);
    Ok(())
}

#[tauri::command]
pub async fn hide_tray_window(app: AppHandle) -> Result<(), ()> {
    windows_mgr::hide_tray_popup(&app);
    Ok(())
}

#[tauri::command]
pub fn check_active_call() -> Option<String> {
    windows_os::detect_active_call()
}

#[tauri::command]
pub fn test_pause_media() {
    windows_os::pause_system_media();
}

#[tauri::command]
pub fn quit_app(app: AppHandle) {
    app.exit(0);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_clamp_remind_minutes_bounds() {
        assert_eq!(clamp_remind_minutes(0), 1);
        assert_eq!(clamp_remind_minutes(10), 10);
        assert_eq!(clamp_remind_minutes(20), 20);
        assert_eq!(clamp_remind_minutes(30), 30);
        assert_eq!(clamp_remind_minutes(95), 60);
    }

    #[test]
    fn test_pending_reminder_trigger_offset() {
        let now = 1_700_000_000i64;
        for mins in [10u32, 20, 30] {
            let r = PendingReminder {
                prayer_id: PrayerId::Asr,
                time_str: "15.20".into(),
                trigger_unix: now + (mins as i64) * 60,
                minutes: mins,
                lock_total: 420,
                is_preview: false,
            };
            assert_eq!(r.trigger_unix - now, (mins as i64) * 60);
        }
    }
}
