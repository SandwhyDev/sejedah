import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { usePrayNowState } from "../usePrayNow";
import { formatDateLong, formatDurationShort, PRAYER_REMINDERS, prayerName, t } from "../i18n";
import { CalendarDay, CalendarMonth, PrayerId } from "../types";
import { HayyaMark, PrayerIcon } from "../icons";
import WindowTitleBar from "../components/WindowTitleBar";
import AmbientBg from "../components/AmbientBg";

const WEEKDAYS_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const WEEKDAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const MONTHS_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const OBLIGATORY: PrayerId[] = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

export default function HomeView() {
  const [state] = usePrayNowState();
  const now = new Date();
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth() + 1); // 1..12
  const [calendar, setCalendar] = useState<CalendarMonth | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(() => now.getDate() % PRAYER_REMINDERS.length);
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  });

  useEffect(() => {
    invoke<CalendarMonth>("get_calendar_month", { year: calYear, month: calMonth })
      .then(setCalendar)
      .catch(console.error);
  }, [
    calYear,
    calMonth,
    state?.settings.hijri_offset,
    state?.today_completed_count,
    state?.total_completed_count,
  ]);

  if (!state) {
    return (
      <div className="app-shell" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
        <AmbientBg />
        <WindowTitleBar title="Sejedah" />
        <div style={{ flex: 1, display: "grid", placeItems: "center", color: "var(--text2)" }}>Loading…</div>
      </div>
    );
  }

  const lang = state.settings.language;
  const copy = t(lang);
  const next = state.next_prayer;
  const hToday = state.today_hijri;
  const hijriTodayStr = `${hToday.day} ${lang === "id" ? hToday.month_name_id : hToday.month_name_en} ${hToday.year} ${lang === "id" ? "H" : "AH"}`;
  const todayStr = state.schedule.date_str;

  const selectedDay: CalendarDay | undefined = calendar?.days.find((d) => d.date_str === selectedDateStr);
  const isSelectedToday = selectedDateStr === todayStr;

  const selectedCompletedSet = new Set<string>(
    isSelectedToday
      ? state.schedule.entries.filter((e) => e.is_prayer && e.completed).map((e) => e.id)
      : selectedDay?.completed_prayers ?? []
  );

  const goPrevMonth = () => {
    if (calMonth === 1) {
      setCalYear((y) => y - 1);
      setCalMonth(12);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (calMonth === 12) {
      setCalYear((y) => y + 1);
      setCalMonth(1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const tNow = new Date();
    setCalYear(tNow.getFullYear());
    setCalMonth(tNow.getMonth() + 1);
    setSelectedDateStr(todayStr);
  };

  const togglePrayer = async (pid: PrayerId) => {
    await invoke("toggle_prayer_completed", {
      dateStr: selectedDateStr,
      prayerId: pid,
    });
    // Refresh calendar month immediately
    const updated = await invoke<CalendarMonth>("get_calendar_month", {
      year: calYear,
      month: calMonth,
    });
    setCalendar(updated);
  };

  const weekdays = lang === "id" ? WEEKDAYS_ID : WEEKDAYS_EN;
  const monthLabel = `${lang === "id" ? MONTHS_ID[calMonth - 1] : MONTHS_EN[calMonth - 1]} ${calYear}`;
  const sunriseEntry = state.schedule.entries.find((e) => e.id === "sunrise");

  const toggleCalendar = () => {
    setShowCalendar((prev) => {
      const nextVal = !prev;
      if (!nextVal) {
        setSelectedDateStr(todayStr);
      }
      return nextVal;
    });
  };

  const calendarToggleBtn = (
    <button
      type="button"
      className="btn btn-secondary"
      aria-pressed={showCalendar}
      onClick={toggleCalendar}
      title={copy.calendarTitle}
      style={{
        height: 30,
        padding: "0 11px",
        borderRadius: 8,
        fontSize: 12,
        fontWeight: 600,
        background: showCalendar ? "var(--brand-soft)" : "var(--surface)",
        borderColor: showCalendar ? "var(--brand)" : "var(--border)",
        color: showCalendar ? "var(--brand)" : "var(--text)",
        gap: 6,
      }}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="3" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
      {lang === "id" ? "Kalender" : "Calendar"}
    </button>
  );

  const reminder = PRAYER_REMINDERS[quoteIdx % PRAYER_REMINDERS.length];
  const isVerse = quoteIdx % 2 === 0;

  return (
    <div className="app-shell" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <AmbientBg />
      <WindowTitleBar title="Sejedah" />
      {/* Header */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "6px 24px 12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
          <HayyaMark size={34} />
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontFamily: "var(--serif)", fontSize: 26, lineHeight: 1, letterSpacing: "-0.01em" }}>
                Sejedah
              </span>
              {state.paused_today && (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    padding: "2px 9px",
                    borderRadius: 999,
                    background: "#EFE8D6",
                    color: "#8E6A20",
                  }}
                >
                  {copy.pausedToday}
                </span>
              )}
            </div>
            <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 2 }}>
              {state.settings.city_name} · {formatDateLong(lang)} ·{" "}
              <strong style={{ color: "var(--brand)", fontWeight: 600 }}>{hijriTodayStr}</strong>
            </div>
          </div>
        </div>

        {/* Settings gear icon button */}
        <button
          type="button"
          className="btn btn-secondary"
          style={{ width: 36, height: 36, padding: 0, borderRadius: 10 }}
          onClick={() => {
            window.location.hash = "#/settings";
          }}
          title={copy.settings}
          aria-label={copy.settings}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1Z" />
          </svg>
        </button>
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, padding: "0 24px 20px", display: "flex", flexDirection: "column", gap: 14, minHeight: 0 }}>
        {/* Compact Hero Next Prayer Card */}
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 16,
            padding: "18px 24px",
            background: "var(--hero-surface)",
            border: "1px solid rgba(255, 255, 255, 0.16)",
            color: "#f4f2ec",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            boxShadow: "0 14px 32px -18px rgba(0, 0, 0, 0.45)",
          }}
        >
          <svg
            width="130"
            height="140"
            viewBox="0 0 160 180"
            fill="none"
            style={{ position: "absolute", right: 16, bottom: -32, pointerEvents: "none", opacity: 0.12 }}
          >
            <path d="M22 180 L22 96 C22 52 46 28 80 12 C114 28 138 52 138 96 L138 180" stroke="var(--accent-ring)" strokeWidth="2" />
            <line x1="80" y1="14" x2="80" y2="54" stroke="var(--accent-ring)" strokeWidth="1.2" />
            <path d="M80 48 L83 56 L91 59 L83 62 L80 70 L77 62 L69 59 L77 56 Z" fill="var(--accent-ring)" />
          </svg>

          <div>
            <div
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "var(--accent-ring)",
              }}
            >
              {state.phase === "deferred_for_call" && state.deferred_app_name
                ? copy.deferredCall(state.deferred_app_name)
                : next
                ? `${copy.nextLabel} · ${prayerName(next.id, lang)}${next.is_tomorrow ? ` (${copy.tomorrow})` : ""}`
                : copy.nextLabel}
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 4 }}>
              <span className="tabular" style={{ fontFamily: "var(--serif)", fontSize: 50, lineHeight: 0.96, letterSpacing: "-0.02em" }}>
                {next ? next.time_str : "--.--"}
              </span>
              {next && (
                <span style={{ fontSize: 13.5, color: "#dce5ee", fontWeight: 500 }}>
                  {formatDurationShort(next.seconds_until, lang)}
                </span>
              )}
            </div>
          </div>

          <div style={{ textAlign: "right", position: "relative" }}>
            {(hToday.is_ayyamul_bidh || hToday.is_ayyamul_bidh_eve) && (
              <button
                type="button"
                onClick={() => setShowCalendar(true)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 11px",
                  borderRadius: 999,
                  background: "var(--accent-ring-soft)",
                  border: "1px solid var(--accent-ring)",
                  color: "var(--accent-ring)",
                  fontSize: 11.5,
                  fontWeight: 600,
                  marginBottom: 6,
                  cursor: "pointer",
                }}
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                  <circle cx="12" cy="12" r="9" />
                </svg>
                {hToday.is_ayyamul_bidh ? copy.ayyamulBidhDayTitle : copy.ayyamulBidhEveTitle}
              </button>
            )}
            <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.72)" }}>
              {lang === "id"
                ? `${state.today_completed_count} / 5 sholat selesai hari ini`
                : `${state.today_completed_count} / 5 prayers completed today`}
            </div>
          </div>
        </div>

        {/* Active re-lock reminder banner */}
        {state.pending_reminder && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              padding: "9px 14px",
              borderRadius: 12,
              background: "var(--accent-ring-soft)",
              border: "1px solid var(--accent-ring)",
              fontSize: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--ayyamul-text)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              <span style={{ color: "var(--text)", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {copy.remindArmed(
                  prayerName(state.pending_reminder.prayer_id, lang),
                  formatDurationShort(state.pending_reminder.seconds_until, lang)
                )}
              </span>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ height: 26, padding: "0 11px", fontSize: 11.5, borderRadius: 8, flexShrink: 0 }}
              onClick={() => invoke("cancel_reminder")}
            >
              {copy.cancelReminder}
            </button>
          </div>
        )}

        {/* Main Body: Horizontal 6-card schedule (default) OR 2-col checklist + Dual Calendar */}
        {!showCalendar ? (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14, minHeight: 0 }}>
          <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 30 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span className="group-eyebrow" style={{ margin: 0 }}>
                  {copy.trackerTitle}
                </span>
                <span className="tabular" style={{ fontSize: 11.5, fontWeight: 600, color: "var(--brand)" }}>
                  {`${copy.todayBtn} · ${selectedCompletedSet.size}/5`}
                </span>
              </div>
              {calendarToggleBtn}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 10 }}>
              {state.schedule.entries.map((e) => {
                if (!e.is_prayer) {
                  return (
                    <div
                      key={e.id}
                      style={{
                        background: "var(--surface-muted)",
                        border: "1px solid var(--border)",
                        borderRadius: 14,
                        padding: "13px 8px 12px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 9,
                        opacity: 0.7,
                        textAlign: "center",
                      }}
                    >
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
                        <span style={{ color: "var(--text3)", display: "flex" }}>
                          <PrayerIcon id="sunrise" size={18} />
                        </span>
                        <span style={{ fontSize: 12.5, fontWeight: 500, color: "var(--text2)" }}>
                          {prayerName("sunrise", lang)}
                        </span>
                      </div>

                      <span className="tabular" style={{ fontSize: 18, fontWeight: 600, color: "var(--text2)" }}>
                        {e.time_str}
                      </span>

                      <span
                        style={{
                          height: 20,
                          display: "inline-flex",
                          alignItems: "center",
                          fontSize: 10.5,
                          color: "var(--text3)",
                        }}
                      >
                        {lang === "id" ? "Terbit" : "Sunrise"}
                      </span>
                    </div>
                  );
                }

                const pid = e.id as PrayerId;
                const checked = selectedCompletedSet.has(pid);
                const isNext = next && !next.is_tomorrow && next.id === pid;

                return (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => togglePrayer(pid)}
                    style={{
                      background: isNext ? "var(--brand-soft)" : "var(--surface)",
                      border: `1.5px solid ${isNext ? "var(--brand)" : "var(--border)"}`,
                      borderRadius: 14,
                      padding: "13px 8px 12px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 9,
                      cursor: "pointer",
                      textAlign: "center",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
                      <span style={{ color: isNext || checked ? "var(--brand)" : "var(--text3)", display: "flex" }}>
                        <PrayerIcon id={e.id} size={18} />
                      </span>
                      <span style={{ fontSize: 12.5, fontWeight: isNext || checked ? 600 : 500, color: isNext ? "var(--brand)" : "var(--text2)" }}>
                        {prayerName(e.id, lang)}
                      </span>
                    </div>

                    <span
                      className="tabular"
                      style={{
                        fontSize: 18,
                        fontWeight: 700,
                        color: isNext ? "var(--brand)" : "var(--text)",
                        opacity: checked ? 0.72 : 1,
                      }}
                    >
                      {e.time_str}
                    </span>

                    <div style={{ height: 20, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
                      <span
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 6,
                          border: `1.8px solid ${checked ? "var(--brand)" : "var(--border-strong)"}`,
                          background: checked ? "var(--brand)" : "transparent",
                          color: "var(--check-fg, #fff)",
                          display: "grid",
                          placeItems: "center",
                          transition: "all 0.15s ease",
                        }}
                      >
                        {checked && (
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 13l4.5 4.5L19 7.5" />
                          </svg>
                        )}
                      </span>
                      {e.skipped_friday && (
                        <span style={{ fontSize: 9.5, color: "var(--text3)", lineHeight: 1.1 }}>
                          {copy.fridaySkipped}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 12,
                padding: "10px 14px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                fontSize: 12,
                color: "var(--text2)",
              }}
            >
              <span>{copy.trackerHint}</span>
              <button
                type="button"
                onClick={() => setShowCalendar(true)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                  border: "none",
                  background: "transparent",
                  color: "var(--text2)",
                  fontSize: 12,
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 3,
                    background: "rgba(232, 201, 135, 0.32)",
                    border: "1px solid rgba(184, 137, 47, 0.65)",
                    flexShrink: 0,
                  }}
                />
                <span>
                  <strong style={{ color: "var(--text)", fontWeight: 600 }}>{copy.ayyamulBidh}:</strong>{" "}
                  {calendar
                    ? lang === "id"
                      ? calendar.next_ayyamul_bidh_label_id
                      : calendar.next_ayyamul_bidh_label_en
                    : "13–15"}
                </span>
                <span style={{ fontSize: 14, color: "var(--text3)", lineHeight: 1 }}>›</span>
              </button>
            </div>
          </section>

          {/* Daily Ayat / Hadits Reflection Card */}
          <section
            style={{
              flex: 1,
              minHeight: 0,
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: 14,
              padding: "16px 20px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 10,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                <span
                  style={{
                    fontSize: 10.5,
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "var(--brand)",
                    flexShrink: 0,
                  }}
                >
                  {isVerse
                    ? lang === "id"
                      ? "AYAT HARI INI"
                      : "DAILY VERSE"
                    : lang === "id"
                    ? "HADITS HARI INI"
                    : "DAILY HADITH"}
                </span>
                <span style={{ color: "var(--text3)", fontSize: 11 }}>•</span>
                <span style={{ fontSize: 11.5, color: "var(--text2)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {lang === "id" ? reminder.sourceId : reminder.sourceEn}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setQuoteIdx((i) => (i + 1) % PRAYER_REMINDERS.length)}
                title={copy.tapForNext}
                aria-label={copy.tapForNext}
                style={{ width: 28, height: 28, padding: 0, borderRadius: 8, flexShrink: 0 }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 12a9 9 0 0 1 15.5-6.3L21 8" />
                  <path d="M21 3v5h-5" />
                  <path d="M21 12a9 9 0 0 1-15.5 6.3L3 16" />
                  <path d="M8 16H3v5" />
                </svg>
              </button>
            </div>

            <div style={{ borderLeft: "2.5px solid var(--accent-ring)", paddingLeft: 14 }}>
              <div
                style={{
                  fontFamily: "var(--arabic)",
                  fontSize: 20,
                  lineHeight: 1.55,
                  color: "var(--text)",
                  direction: "rtl",
                  textAlign: "right",
                }}
              >
                {reminder.arabic}
              </div>
              <div
                style={{
                  fontSize: 13,
                  lineHeight: 1.48,
                  color: "var(--text2)",
                  marginTop: 5,
                }}
              >
                {lang === "id" ? reminder.id : reminder.en}
              </div>
            </div>
          </section>
          </div>
        ) : (
        <div style={{ display: "grid", gridTemplateColumns: "0.95fr 1.25fr", gap: 14, flex: 1, minHeight: 0 }}>
          {/* Left: Interactive Prayer Tracker Checklist */}
          <section style={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8, minHeight: 30 }}>
              <span className="group-eyebrow" style={{ margin: 0 }}>
                {copy.trackerTitle}
              </span>
              <span className="tabular" style={{ fontSize: 11.5, fontWeight: 600, color: "var(--brand)" }}>
                {isSelectedToday
                  ? `${copy.todayBtn} · ${selectedCompletedSet.size}/5`
                  : `${selectedDateStr.split("-").reverse().slice(0, 2).join("/")} · ${selectedCompletedSet.size}/5`}
              </span>
            </div>

            <div className="card-group" style={{ flex: 1, display: "flex", flexDirection: "column" }}>
              {OBLIGATORY.map((pid) => {
                const entry = state.schedule.entries.find((e) => e.id === pid);
                const checked = selectedCompletedSet.has(pid);
                const isNext = isSelectedToday && next && !next.is_tomorrow && next.id === pid;

                return (
                  <button
                    key={pid}
                    onClick={() => togglePrayer(pid)}
                    className="card-row"
                    style={{
                      flex: 1,
                      width: "100%",
                      border: "none",
                      borderBottom: pid === "isha" ? "none" : "1px solid var(--border)",
                      background: isNext
                        ? "var(--brand-soft)"
                        : "transparent",
                      cursor: "pointer",
                      padding: "0 14px",
                      textAlign: "left",
                      transition: "background 0.14s ease",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      {/* Crisp Checkbox */}
                      <span
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 6,
                          border: `1.8px solid ${checked ? "var(--brand)" : "var(--border-strong)"}`,
                          background: checked ? "var(--brand)" : "transparent",
                          color: "var(--check-fg, #fff)",
                          display: "grid",
                          placeItems: "center",
                          flexShrink: 0,
                          transition: "all 0.15s ease",
                        }}
                      >
                        {checked && (
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 13l4.5 4.5L19 7.5" />
                          </svg>
                        )}
                      </span>
                      <span style={{ color: checked || isNext ? "var(--brand)" : "var(--text3)", display: "flex" }}>
                        <PrayerIcon id={pid} size={16} />
                      </span>
                      <span
                        style={{
                          fontSize: 13.5,
                          fontWeight: isNext || checked ? 600 : 500,
                          color: isNext ? "var(--brand)" : checked ? "var(--text)" : "var(--text)",
                          textDecoration: checked ? "line-through" : "none",
                          opacity: checked ? 0.72 : 1,
                        }}
                      >
                        {prayerName(pid, lang)}
                      </span>
                    </div>

                    <span
                      className="tabular"
                      style={{
                        fontSize: 13,
                        fontWeight: isNext ? 700 : 500,
                        color: isNext ? "var(--brand)" : "var(--text2)",
                      }}
                    >
                      {isSelectedToday ? entry?.time_str : ""}
                    </span>
                  </button>
                );
              })}

              {sunriseEntry && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "8px 14px",
                    borderTop: "1px solid var(--border)",
                    background: "var(--surface-muted)",
                    fontSize: 11.5,
                    color: "var(--text3)",
                  }}
                >
                  <span>{copy.trackerHint}</span>
                  <span className="tabular">
                    {prayerName("sunrise", lang)} {sunriseEntry.time_str}
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Right: Dual Gregorian + Hijri Calendar & Ayyamul Bidh */}
          <section style={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8, minHeight: 30 }}>
              <span className="group-eyebrow" style={{ margin: 0 }}>
                {copy.calendarTitle}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 11.5, color: "var(--brand)", fontWeight: 600 }}>
                  {calendar ? (lang === "id" ? calendar.hijri_span_id : calendar.hijri_span_en) : ""}
                </span>
                {calendarToggleBtn}
              </div>
            </div>

            <div className="card-group" style={{ flex: 1, display: "flex", flexDirection: "column", padding: "11px 12px" }}>
              {/* Month nav */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>{monthLabel}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <button
                    className="btn btn-secondary"
                    style={{ height: 26, width: 26, padding: 0, borderRadius: 7, fontSize: 14 }}
                    onClick={goPrevMonth}
                    aria-label="Previous month"
                  >
                    ‹
                  </button>
                  <button
                    className="btn btn-secondary"
                    style={{ height: 26, padding: "0 9px", borderRadius: 7, fontSize: 11.5 }}
                    onClick={goToday}
                  >
                    {copy.todayBtn}
                  </button>
                  <button
                    className="btn btn-secondary"
                    style={{ height: 26, width: 26, padding: 0, borderRadius: 7, fontSize: 14 }}
                    onClick={goNextMonth}
                    aria-label="Next month"
                  >
                    ›
                  </button>
                </div>
              </div>

              {/* Weekday header */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 3, marginBottom: 3 }}>
                {weekdays.map((wd) => (
                  <div
                    key={wd}
                    style={{
                      textAlign: "center",
                      fontSize: 10,
                      fontWeight: 600,
                      color: "var(--text3)",
                      letterSpacing: "0.04em",
                    }}
                  >
                    {wd}
                  </div>
                ))}
              </div>

              {/* Days Grid */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 3, flex: 1 }}>
                {calendar &&
                  Array.from({ length: calendar.first_weekday }).map((_, idx) => (
                    <div key={`pad-${idx}`} />
                  ))}
                {calendar?.days.map((d) => {
                  const selected = d.date_str === selectedDateStr;
                  const bidh = d.is_ayyamul_bidh;
                  const fullDone = d.completed_count >= 5;
                  return (
                    <button
                      key={d.date_str}
                      onClick={() => setSelectedDateStr(d.date_str)}
                      title={
                        bidh
                          ? `${d.hijri_day} ${lang === "id" ? d.hijri_month_name_id : d.hijri_month_name_en} — ${copy.ayyamulBidh}`
                          : `${d.hijri_day} ${lang === "id" ? d.hijri_month_name_id : d.hijri_month_name_en}`
                      }
                      style={{
                        border: fullDone && selected
                          ? "1.5px solid var(--cal-full-dot)"
                          : fullDone
                          ? "1px solid var(--cal-full-border)"
                          : selected
                          ? "1.5px solid var(--brand)"
                          : bidh
                          ? "1px solid rgba(184, 137, 47, 0.55)"
                          : "1px solid transparent",
                        background: fullDone && selected
                          ? "var(--cal-full-bg-selected)"
                          : fullDone
                          ? "var(--cal-full-bg)"
                          : selected
                          ? "var(--brand-soft)"
                          : bidh
                          ? "rgba(232, 201, 135, 0.19)"
                          : d.is_today
                          ? "var(--surface-muted)"
                          : "transparent",
                        borderRadius: 8,
                        padding: "3px 2px",
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 1,
                        position: "relative",
                      }}
                    >
                      <span
                        className="tabular"
                        style={{
                          fontSize: 12,
                          fontWeight: d.is_today || selected || fullDone ? 700 : 500,
                          color: fullDone ? "var(--cal-full-text)" : selected ? "var(--brand)" : "var(--text)",
                          lineHeight: 1.1,
                        }}
                      >
                        {d.day}
                      </span>
                      <span
                        className="tabular"
                        style={{
                          fontSize: 9.5,
                          color: bidh ? "var(--ayyamul-text)" : "var(--text3)",
                          fontWeight: bidh ? 700 : 400,
                          lineHeight: 1,
                        }}
                      >
                        {d.hijri_day}
                      </span>
                      {d.completed_count > 0 && (
                        <span
                          style={{
                            position: "absolute",
                            top: 2,
                            right: 3,
                            width: 4.5,
                            height: 4.5,
                            borderRadius: "50%",
                            background: fullDone ? "var(--cal-full-dot)" : "var(--gold)",
                          }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Ayyamul Bidh & 5/5 Legend */}
              <div
                style={{
                  marginTop: 8,
                  paddingTop: 7,
                  borderTop: "1px solid var(--border)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  fontSize: 11,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--text2)", flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 3,
                        background: "var(--cal-full-bg)",
                        border: "1px solid var(--cal-full-border)",
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ color: "var(--cal-full-text)", fontWeight: 600 }}>
                      {lang === "id" ? "5/5 Sholat" : "5/5 Prayers"}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 3,
                        background: "rgba(232, 201, 135, 0.32)",
                        border: "1px solid rgba(184, 137, 47, 0.65)",
                        flexShrink: 0,
                      }}
                    />
                    <span>
                      <strong style={{ color: "var(--text)", fontWeight: 600 }}>{copy.ayyamulBidh}:</strong>{" "}
                      {calendar
                        ? lang === "id"
                          ? calendar.next_ayyamul_bidh_label_id
                          : calendar.next_ayyamul_bidh_label_en
                        : "13–15"}
                    </span>
                  </div>
                </div>
                <span style={{ color: "var(--text3)", flexShrink: 0 }}>
                  {state.settings.ayyamul_bidh_notif ? "🔔" : ""}
                </span>
              </div>
            </div>
          </section>
        </div>
        )}
      </main>
    </div>
  );
}
