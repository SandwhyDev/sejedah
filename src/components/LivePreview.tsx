import { useEffect, useMemo, useRef, useState } from "react";
import { COPY, Lang, REMINDERS, ThemeId, THEMES } from "../data";
import {
  formatCountdownLive,
  formatMmSs,
  getLiveScheduleSnapshot,
} from "../prayerEngine";
import { PrayerIcon, SejedahMark, ThemeSwatch } from "./Icons";

type PreviewTab = "home" | "calendar" | "lock";

const LOCK_PREVIEW_TOTAL_SECS = 420; // 7 minutes

const MIHRAB_PATH =
  "M 34 316 L 34 176 C 34 102 74 58 140 24 C 206 58 246 102 246 176 L 246 316 Z";

export default function LivePreview({ lang }: { lang: Lang }) {
  const copy = COPY[lang];
  const [tab, setTab] = useState<PreviewTab>("home");
  const [themeId, setThemeId] = useState<ThemeId>("ocean");
  const [now, setNow] = useState<Date>(() => new Date());
  const [lockRemaining, setLockRemaining] = useState<number>(LOCK_PREVIEW_TOTAL_SECS);
  const [completed, setCompleted] = useState<string[]>(() =>
    getLiveScheduleSnapshot(new Date()).passedPrayerIds.slice(0, 4)
  );
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [remindMins, setRemindMins] = useState(10);
  const [remindArmed, setRemindArmed] = useState<number | null>(null);
  const [holdProgress, setHoldProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const [dzikir, setDzikir] = useState(0);
  const timerRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const snapshot = useMemo(() => getLiveScheduleSnapshot(now), [now]);
  const theme = THEMES.find((t) => t.id === themeId) ?? THEMES[0];
  const reminder = REMINDERS[quoteIdx % REMINDERS.length];
  const allFiveDone = completed.length >= 5;
  const nextLabel = lang === "id" ? snapshot.nextPrayer.labelId : snapshot.nextPrayer.labelEn;
  const hijriMonthLabel =
    lang === "id" ? snapshot.todayHijri.monthNameId : snapshot.todayHijri.monthNameEn;

  useEffect(() => {
    const tick = window.setInterval(() => {
      setNow(new Date());
      setLockRemaining((prev) => (prev <= 1 ? LOCK_PREVIEW_TOTAL_SECS : prev - 1));
    }, 1000);
    return () => {
      window.clearInterval(tick);
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  const togglePrayer = (id: string) => {
    setCompleted((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const endHold = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setHolding(false);
    setHoldProgress(0);
  };

  const beginHold = () => {
    setHolding(true);
    setRemindArmed(null);
    startRef.current = performance.now();
    timerRef.current = window.setInterval(() => {
      const p = Math.min(1, (performance.now() - startRef.current) / 1800);
      setHoldProgress(p);
      if (p >= 1) {
        endHold();
        setRemindArmed(remindMins);
      }
    }, 25);
  };

  const cssVars = {
    "--pv-base-top": theme.baseTop,
    "--pv-base-bottom": theme.baseBottom,
    "--pv-hero-top": theme.heroTop,
    "--pv-hero-bottom": theme.heroBottom,
    "--pv-accent": theme.accent,
    "--pv-soft": theme.soft,
    "--pv-orb1": theme.orb1,
    "--pv-orb2": theme.orb2,
    "--pv-orb3": theme.orb3,
  } as React.CSSProperties;

  return (
    <div className="preview-section">
      {/* Mode switcher */}
      <div className="preview-tabs" role="tablist" aria-label="Sejedah preview modes">
        {(
          [
            ["home", copy.tabHome],
            ["calendar", copy.tabCalendar],
            ["lock", copy.tabLock],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            className={`preview-tab${tab === id ? " active" : ""}`}
            onClick={() => {
              endHold();
              setRemindArmed(null);
              setTab(id);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Desktop App Window Frame */}
      <div className="pv-window" style={cssVars}>
        <div className="pv-aurora" aria-hidden="true">
          <span className="pv-orb pv-orb-1" />
          <span className="pv-orb pv-orb-2" />
          <span className="pv-orb pv-orb-3" />
        </div>

        {/* Title bar */}
        <div className="pv-titlebar">
          <div className="pv-title-left">
            <SejedahMark size={16} />
            <span>Sejedah</span>
          </div>
          <div className="pv-win-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </div>

        {/* Window body */}
        <div className="pv-body">
          {tab === "home" && (
            <div className="pv-home">
              <div className="pv-header-row">
                <div className="pv-brand-lockup">
                  <SejedahMark size={30} />
                  <div>
                    <div className="pv-brand-word">Sejedah</div>
                    <div className="pv-brand-sub">
                      Jakarta · {lang === "id" ? snapshot.dateShortId : snapshot.dateShortEn} ·{" "}
                      <strong style={{ color: "var(--pv-accent)" }}>
                        {snapshot.todayHijri.day} {hijriMonthLabel} {snapshot.todayHijri.year}{" "}
                        {lang === "id" ? "H" : "AH"}
                      </strong>
                    </div>
                  </div>
                </div>
                <button type="button" className="pv-mini-btn" onClick={() => setTab("calendar")}>
                  {copy.tabCalendar}
                </button>
              </div>

              <div className="pv-hero-card">
                <div>
                  <div className="pv-hero-kicker">
                    {lang === "id" ? "Berikutnya" : "Next"} · {nextLabel}
                    {snapshot.nextPrayer.isTomorrow
                      ? lang === "id"
                        ? " (Besok)"
                        : " (Tomorrow)"
                      : ""}
                  </div>
                  <div className="pv-hero-time-row">
                    <span className="pv-hero-time">{snapshot.nextPrayer.time}</span>
                    <span className="pv-hero-eta">
                      {formatCountdownLive(snapshot.nextPrayer.secondsUntil, lang)}
                    </span>
                  </div>
                </div>
                <div className="pv-hero-right">
                  <span className="pv-bidh-chip">
                    {snapshot.todayHijri.isAyyamulBidh
                      ? lang === "id"
                        ? "Puasa Ayyamul Bidh"
                        : "Ayyamul Bidh Today"
                      : snapshot.todayHijri.isAyyamulBidhEve
                      ? lang === "id"
                        ? "Besok Ayyamul Bidh"
                        : "Fast Tomorrow"
                      : `Ayyamul Bidh · ${
                          lang === "id" ? snapshot.nextBidhShortId : snapshot.nextBidhShortEn
                        }`}
                  </span>
                  <span className="pv-hero-count">
                    {completed.length} / 5 {lang === "id" ? "sholat selesai" : "completed"}
                  </span>
                </div>
              </div>

              <div className="pv-grid-head">
                <span>{lang === "id" ? "Tracker Sholat" : "Prayer Tracker"}</span>
                <span className="pv-grid-count">{completed.length}/5</span>
              </div>

              <div className="pv-prayer-grid">
                {snapshot.prayers.map((p) => {
                  const isDone = completed.includes(p.id);
                  const isNext = p.id === snapshot.nextPrayer.id;
                  if (!p.isPrayer) {
                    return (
                      <div key={p.id} className="pv-prayer-card muted">
                        <PrayerIcon id={p.id} size={15} />
                        <span className="pv-prayer-name">{lang === "id" ? p.labelId : p.labelEn}</span>
                        <span className="pv-prayer-time">{p.time}</span>
                        <span className="pv-sunrise-note">{lang === "id" ? "Terbit" : "Rise"}</span>
                      </div>
                    );
                  }
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className={`pv-prayer-card${isNext ? " is-next" : ""}${isDone ? " is-done" : ""}`}
                      onClick={() => togglePrayer(p.id)}
                    >
                      <PrayerIcon id={p.id} size={15} />
                      <span className="pv-prayer-name">{lang === "id" ? p.labelId : p.labelEn}</span>
                      <span className="pv-prayer-time">{p.time}</span>
                      <span className={`pv-check${isDone ? " checked" : ""}`}>
                        {isDone ? "✓" : ""}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pv-quote-card">
                <div className="pv-quote-top">
                  <span>{lang === "id" ? reminder.sourceId : reminder.sourceEn}</span>
                  <button
                    type="button"
                    className="pv-refresh"
                    aria-label="Next quote"
                    onClick={() => setQuoteIdx((i) => i + 1)}
                  >
                    ↻
                  </button>
                </div>
                <p className="pv-quote-ar" dir="rtl" lang="ar">
                  {reminder.ar}
                </p>
                <p className="pv-quote-tr">{lang === "id" ? reminder.id : reminder.en}</p>
              </div>
            </div>
          )}

          {tab === "calendar" && (
            <div className="pv-calendar-view">
              <div className="pv-cal-left">
                <div className="pv-cal-section-title">
                  {lang === "id"
                    ? `Checklist hari ini (${snapshot.dayMonthId})`
                    : `Today’s checklist (${snapshot.dayMonthEn})`}
                </div>
                {snapshot.prayers
                  .filter((p) => p.isPrayer)
                  .map((p) => {
                    const isDone = completed.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`pv-list-row${isDone ? " done" : ""}`}
                        onClick={() => togglePrayer(p.id)}
                      >
                        <span className={`pv-check${isDone ? " checked" : ""}`}>
                          {isDone ? "✓" : ""}
                        </span>
                        <span className="pv-list-name">
                          {lang === "id" ? p.labelId : p.labelEn}
                        </span>
                        <span className="pv-list-time">{p.time}</span>
                      </button>
                    );
                  })}
                <p
                  className="pv-cal-tip"
                  style={allFiveDone ? { color: "#86efac", fontWeight: 500 } : undefined}
                >
                  {allFiveDone
                    ? lang === "id"
                      ? `Alhamdulillah, 5/5 sholat selesai — kotak tanggal ${snapshot.todayDay} berubah hijau.`
                      : `All 5 prayers completed — date ${snapshot.todayDay} is highlighted green.`
                    : lang === "id"
                    ? `Centang semua 5 sholat untuk melihat kotak tanggal ${snapshot.todayDay} berubah hijau.`
                    : `Check all 5 prayers to watch date ${snapshot.todayDay} light up emerald green.`}
                </p>
              </div>

              <div className="pv-cal-right">
                <div className="pv-cal-head">
                  <strong>{lang === "id" ? snapshot.monthYearId : snapshot.monthYearEn}</strong>
                  <span style={{ color: "var(--pv-accent)" }}>
                    {lang === "id" ? snapshot.hijriSpanId : snapshot.hijriSpanEn}
                  </span>
                </div>
                <div className="pv-weekdays">
                  {(lang === "id"
                    ? ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"]
                    : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
                  ).map((d) => (
                    <span key={d}>{d}</span>
                  ))}
                </div>
                <div className="pv-cal-grid">
                  {snapshot.weekDays.map((c) => {
                    const isFull = c.isToday ? allFiveDone : c.isPastSampleFull;
                    return (
                      <div
                        key={c.key}
                        className={`pv-day${isFull ? " full" : ""}${
                          c.isBidh && !isFull ? " bidh" : ""
                        }${c.isToday ? " today" : ""}`}
                      >
                        <span className="pv-day-num">{c.day}</span>
                        <span className="pv-day-h">{c.hijriDay}</span>
                        {isFull && <span className="pv-day-dot" />}
                      </div>
                    );
                  })}
                </div>
                <div className="pv-cal-legend">
                  <span className="pv-legend-item">
                    <i className="pv-swatch-green" /> {lang === "id" ? "5/5 Sholat" : "5/5 Prayers"}
                  </span>
                  <span className="pv-legend-item">
                    <i className="pv-swatch-gold" /> Ayyamul Bidh (13–15)
                  </span>
                </div>
              </div>
            </div>
          )}

          {tab === "lock" && (
            <div className="pv-lock">
              <div className="pv-lock-stage">
                <div className="pv-mihrab">
                  <svg viewBox="0 0 280 340" fill="none" aria-hidden="true">
                    <path d={MIHRAB_PATH} fill="rgba(255,255,255,0.035)" />
                    <path d={MIHRAB_PATH} stroke="rgba(255,255,255,0.16)" strokeWidth="2.5" strokeLinejoin="round" />
                    <path
                      d={MIHRAB_PATH}
                      pathLength={100}
                      stroke="var(--pv-accent)"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="100"
                      strokeDashoffset={100 * (1 - lockRemaining / LOCK_PREVIEW_TOTAL_SECS)}
                    />
                    <line x1="140" y1="27" x2="140" y2="86" stroke="var(--pv-accent)" strokeWidth="1.5" strokeOpacity="0.65" />
                    <path d="M140 76 L144 88 L156 92 L144 96 L140 108 L136 96 L124 92 L136 88 Z" fill="var(--pv-accent)" />
                    <line x1="20" y1="316" x2="260" y2="316" stroke="var(--pv-accent)" strokeWidth="2" strokeOpacity="0.45" />
                  </svg>
                  <div className="pv-mihrab-time">
                    <span>{formatMmSs(lockRemaining)}</span>
                    <small>{lang === "id" ? "tersisa" : "remaining"}</small>
                  </div>
                </div>

                <div className="pv-lock-copy">
                  <div className="pv-lock-ar" dir="rtl" lang="ar">
                    حَيَّ عَلَى الصَّلَاةِ
                  </div>
                  <div className="pv-lock-title">
                    {lang === "id"
                      ? `Waktunya ${snapshot.nextPrayer.labelId}`
                      : `It’s time for ${snapshot.nextPrayer.labelEn}`}
                  </div>
                  <p className="pv-lock-msg">
                    {lang === "id"
                      ? "Saat sholatmu terjaga, hidupmu pun ditata."
                      : "Guard your prayer, and your life falls into place."}
                  </p>
                  <p className="pv-lock-sub">
                    {lang === "id"
                      ? "Tarik napas sejenak — pekerjaanmu tetap aman di tempatnya."
                      : "Take a breath — your work stays safely where you left it."}
                  </p>
                  <button
                    type="button"
                    className="pv-dzikir-chip"
                    onClick={() => setDzikir((n) => n + 1)}
                  >
                    <span dir="rtl" lang="ar">سُبْحَانَ اللهِ</span>
                    <span>Subhanallah</span>
                    {dzikir > 0 && <strong>{dzikir}</strong>}
                  </button>
                </div>
              </div>

              <div className="pv-lock-footer">
                <div className="pv-remind-group">
                  {[10, 20, 30].map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`pv-remind-opt${remindMins === m ? " active" : ""}`}
                      onClick={() => {
                        setRemindMins(m);
                        setRemindArmed(null);
                      }}
                    >
                      {m} {lang === "id" ? "mnt" : "m"}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="pv-hold-btn"
                  onMouseDown={beginHold}
                  onMouseUp={endHold}
                  onMouseLeave={endHold}
                  onTouchStart={beginHold}
                  onTouchEnd={endHold}
                >
                  {holding && <span className="pv-hold-fill" style={{ width: `${holdProgress * 100}%` }} />}
                  <span style={{ position: "relative" }}>
                    {remindArmed
                      ? lang === "id"
                        ? `Terjadwal ulang · ${remindArmed} mnt`
                        : `Re-lock scheduled · ${remindArmed}m`
                      : holding
                      ? lang === "id"
                        ? "Terus tahan..."
                        : "Keep holding..."
                      : lang === "id"
                      ? `Tahan untuk ingatkan ${remindMins} mnt`
                      : `Hold to remind in ${remindMins}m`}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Theme swatch selector */}
      <div className="preview-controls">
        <div className="swatch-row" aria-label={lang === "id" ? "Pilih tema warna" : "Choose theme color"}>
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`swatch-btn${themeId === t.id ? " active" : ""}`}
              title={lang === "id" ? t.labelId : t.labelEn}
              aria-label={lang === "id" ? t.labelId : t.labelEn}
              aria-pressed={themeId === t.id}
              onClick={() => setThemeId(t.id)}
            >
              <ThemeSwatch swatch={t.swatch} accent={t.accent} size={20} />
            </button>
          ))}
        </div>
        <p className="preview-hint">{copy.previewHint}</p>
      </div>
    </div>
  );
}
