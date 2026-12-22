import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { usePrayNowState } from "../usePrayNow";
import { DZIKIR_ITEMS, formatMmSs, PRAYER_REMINDERS, prayerName, resolveLockMessage, t } from "../i18n";
import { HayyaMark, PrayerIcon } from "../icons";
import AmbientBg from "../components/AmbientBg";

// Pointed Islamic Mihrab arch path (closed along bottom threshold)
const MIHRAB_ARCH_PATH =
  "M 34 316 L 34 176 C 34 102 74 58 140 24 C 206 58 246 102 246 176 L 246 316 Z";

function formatClockDot(d: Date) {
  return `${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}`;
}

export default function LockScreen() {
  const [state] = usePrayNowState();
  const [holdProgress, setHoldProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const [dzikirCounts, setDzikirCounts] = useState<Record<string, number>>({});
  const [clockStr, setClockStr] = useState(() => formatClockDot(new Date()));
  const [showRemindMenu, setShowRemindMenu] = useState(false);
  const [selectedRemindMins, setSelectedRemindMins] = useState(10);
  const [customRemindInput, setCustomRemindInput] = useState("10");
  const [remindHolding, setRemindHolding] = useState(false);
  const [remindHoldProgress, setRemindHoldProgress] = useState(0);
  const timerRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);
  const remindTimerRef = useRef<number | null>(null);
  const remindStartRef = useRef<number>(0);

  const isPrimary = !window.location.hash.includes("primary=0");

  useEffect(() => {
    const id = window.setInterval(() => setClockStr(formatClockDot(new Date())), 10000);
    return () => {
      window.clearInterval(id);
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      if (remindTimerRef.current !== null) window.clearInterval(remindTimerRef.current);
    };
  }, []);

  const lang = state?.settings.language ?? "id";
  const copy = t(lang);
  const prayerId = state?.active_prayer ?? state?.next_prayer?.id ?? "fajr";
  const prayerTime = state?.active_prayer_time_str || state?.next_prayer?.time_str || "";
  const remaining = state?.lock_remaining ?? 0;
  const total = Math.max(1, state?.lock_total ?? 1);
  const elapsed = state?.lock_elapsed ?? 0;
  const strictness = state?.settings.strictness ?? "firm";
  const holdSeconds =
    state?.settings.emergency_hold_seconds != null
      ? Math.max(1, Math.min(60, state.settings.emergency_hold_seconds))
      : strictness === "gentle"
      ? 0
      : strictness === "firm"
      ? 5
      : 10;
  const holdSecsLeft = Math.max(1, Math.ceil(holdSeconds * (1 - holdProgress)));
  const isAlmost = state?.is_preview_run ? remaining <= 10 : remaining <= 60;
  const msg = resolveLockMessage(state?.settings);
  const strictWaitLeft = Math.max(0, 30 - elapsed);
  const strictLocked = strictness === "strict" && strictWaitLeft > 0 && !state?.is_preview_run;

  const reminderMode = state?.settings.lock_reminder_mode ?? "verses";
  const showVerse = reminderMode === "verses" || reminderMode === "both";
  const showDzikir = reminderMode === "dzikir" || reminderMode === "both";
  const reminderIdx = (state?.reminder_seed ?? 0) % PRAYER_REMINDERS.length;
  const reminder = PRAYER_REMINDERS[reminderIdx];

  const defaultSnooze = Math.max(1, Math.min(60, state?.settings.snooze_minutes ?? 10));
  const remindHoldSecsLeft = Math.max(1, Math.ceil(holdSeconds * (1 - remindHoldProgress)));

  const endRemindHold = () => {
    if (remindTimerRef.current !== null) {
      window.clearInterval(remindTimerRef.current);
      remindTimerRef.current = null;
    }
    setRemindHolding(false);
    setRemindHoldProgress(0);
  };

  const submitRemind = (mins: number) => {
    if (strictLocked) return;
    endRemindHold();
    const clamped = Math.max(1, Math.min(60, Math.round(mins) || defaultSnooze));
    setShowRemindMenu(false);
    invoke("remind_later", { minutes: clamped });
  };

  const beginRemindHold = () => {
    if (strictLocked) return;
    if (holdSeconds === 0) {
      submitRemind(selectedRemindMins);
      return;
    }
    setRemindHolding(true);
    remindStartRef.current = performance.now();
    remindTimerRef.current = window.setInterval(() => {
      const p = Math.min(1, (performance.now() - remindStartRef.current) / (holdSeconds * 1000));
      setRemindHoldProgress(p);
      if (p >= 1) {
        if (remindTimerRef.current !== null) window.clearInterval(remindTimerRef.current);
        remindTimerRef.current = null;
        setRemindHolding(false);
        setRemindHoldProgress(0);
        submitRemind(selectedRemindMins);
      }
    }, 30);
  };

  const ratio = Math.max(0, Math.min(1, remaining / total));
  const prayers = (state?.schedule.entries ?? []).filter((e) => e.is_prayer);

  const beginHold = () => {
    if (strictLocked) return;
    if (holdSeconds === 0) {
      invoke("emergency_unlock");
      return;
    }
    setHolding(true);
    startRef.current = performance.now();
    timerRef.current = window.setInterval(() => {
      const p = Math.min(1, (performance.now() - startRef.current) / (holdSeconds * 1000));
      setHoldProgress(p);
      if (p >= 1) {
        if (timerRef.current !== null) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setHolding(false);
        setHoldProgress(0);
        invoke("emergency_unlock");
      }
    }, 30);
  };

  const endHold = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setHolding(false);
    setHoldProgress(0);
  };

  const portalSvg = (
    <svg className="lock-portal-svg" viewBox="0 0 280 340" fill="none">
      {/* Subtle frosted interior arch fill */}
      <path d={MIHRAB_ARCH_PATH} fill="rgba(255, 255, 255, 0.032)" />
      {/* Base arch track */}
      <path
        d={MIHRAB_ARCH_PATH}
        stroke="rgba(255, 255, 255, 0.13)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Animated gold countdown perimeter along the Mihrab arch */}
      <path
        d={MIHRAB_ARCH_PATH}
        pathLength={100}
        stroke="var(--accent-ring)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="100"
        strokeDashoffset={100 * (1 - ratio)}
        style={{ transition: "stroke-dashoffset 0.9s linear" }}
      />
      {/* Delicate hanging lantern cord + 4-point Qandil dawn star */}
      <line
        x1="140"
        y1="27"
        x2="140"
        y2="86"
        stroke="var(--accent-ring)"
        strokeWidth="1.4"
        strokeOpacity="0.65"
      />
      <path
        d="M140 76 L144.2 88.8 L157 93 L144.2 97.2 L140 110 L135.8 97.2 L123 93 L135.8 88.8 Z"
        fill="var(--accent-ring)"
      />
      {/* Subtle threshold base line */}
      <line
        x1="16"
        y1="316"
        x2="264"
        y2="316"
        stroke="var(--accent-ring)"
        strokeWidth="2"
        strokeOpacity="0.45"
        strokeLinecap="round"
      />
    </svg>
  );

  return (
    <div className="lock-screen">
      {/* Moving 3-orb aurora sanctuary backdrop */}
      <AmbientBg />
      <svg
        className="lock-mihrab-bg"
        viewBox="0 0 1600 960"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
      >
        <path
          d="M 880 980 L 880 430 C 880 220 1000 105 1190 20 C 1380 105 1500 220 1500 430 L 1500 980"
          stroke="rgba(255,255,255,0.048)"
          strokeWidth="1.5"
        />
        <path
          d="M 940 980 L 940 450 C 940 270 1038 170 1190 98 C 1342 170 1440 270 1440 450 L 1440 980"
          stroke="rgba(255,255,255,0.03)"
          strokeWidth="1"
        />
        <line x1="0" y1="880" x2="1600" y2="880" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
      </svg>

      {/* Top Ambient Bar */}
      <header className="lock-topbar">
        <div className="lock-topbar-left">
          <HayyaMark size={24} />
          <span className="lock-brand-name">Sejedah</span>
          {state?.settings.city_name && (
            <>
              <span className="lock-dot" />
              <span>{state.settings.city_name}</span>
            </>
          )}
          <span className="lock-dot" />
          <span className="tabular">{clockStr}</span>
          {isPrimary && state?.is_preview_run && (
            <span className="lock-preview-tag">{copy.previewBadge}</span>
          )}
        </div>

        <div className="lock-topbar-right">
          {isPrimary && state?.adzan_playing && (
            <button className="lock-mute-btn" onClick={() => invoke("stop_adzan")}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M11 5 6 9H2v6h4l5 4V5Z" />
                <path d="m22 9-6 6M16 9l6 6" />
              </svg>
              {copy.muteAdzan}
            </button>
          )}
        </div>
      </header>

      {/* Center Sanctuary Stage */}
      {isPrimary ? (
        <main className="lock-stage">
          {/* Left: Editorial Reflection */}
          <section className="lock-editorial">
            <div className="lock-prayer-eyebrow">
              <PrayerIcon id={prayerId} size={14} />
              <span>
                {prayerName(prayerId, lang)}
                {prayerTime ? ` · ${prayerTime}` : ""}
              </span>
            </div>

            <div className="lock-arabic" lang="ar" dir="rtl">
              {isAlmost ? "اللهُ أَكْبَرُ" : "حَيَّ عَلَى الصَّلَاةِ"}
            </div>
            <h1 className="lock-title">{copy.itsTimeFor(prayerName(prayerId, lang))}</h1>

            {msg.line1.trim() && <p className="lock-subtitle-primary">{msg.line1}</p>}
            {msg.line2.trim() && <p className="lock-subtitle-secondary">{msg.line2}</p>}

            {showVerse && (
              <>
                <div className="lock-accent-rule" />
                <blockquote className="lock-quote">
                  <div className="lock-verse-arabic" lang="ar">
                    {reminder.arabic}
                  </div>
                  <div className="lock-verse-translation">
                    {lang === "id" ? reminder.id : reminder.en}
                  </div>
                  <div className="lock-quote-meta">
                    <span>{lang === "id" ? reminder.sourceId : reminder.sourceEn}</span>
                  </div>
                </blockquote>
              </>
            )}
          </section>

          {/* Right: Signature Pointed Mihrab Arch Countdown Portal */}
          <aside className="lock-portal-col">
            <div className="lock-mihrab-portal">
              {portalSvg}
              <div className="lock-portal-inner">
                <div className="lock-time tabular">{formatMmSs(remaining)}</div>
                <div className="lock-portal-label">{isAlmost ? copy.almostDone : copy.remaining}</div>
              </div>
            </div>

            {showDzikir && (
              <div className="lock-dzikir-strip">
                {DZIKIR_ITEMS.map((d) => {
                  const count = dzikirCounts[d.id] ?? 0;
                  return (
                    <button
                      key={d.id}
                      className="lock-dzikir-chip"
                      onClick={() =>
                        setDzikirCounts((prev) => ({ ...prev, [d.id]: (prev[d.id] ?? 0) + 1 }))
                      }
                    >
                      <span className="lock-dzikir-ar" lang="ar" dir="rtl">
                        {d.ar}
                      </span>
                      <span>{d.latin}</span>
                      {count > 0 && <span className="lock-dzikir-count tabular">{count}</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </aside>
        </main>
      ) : (
        <main className="lock-stage-secondary">
          <div className="lock-mihrab-portal">
            {portalSvg}
            <div className="lock-portal-inner">
              <div className="lock-time tabular">{formatMmSs(remaining)}</div>
              <div className="lock-portal-label">{isAlmost ? copy.almostDone : copy.remaining}</div>
            </div>
          </div>
          <h1 className="lock-title" style={{ fontSize: "clamp(36px, 4vw, 52px)" }}>
            {copy.itsTimeFor(prayerName(prayerId, lang))}
          </h1>
        </main>
      )}

      {/* Bottom Footer: Daily 5-Prayer Rhythm Strip + Strictness Button */}
      <footer className="lock-footer">
        <div className="lock-schedule-strip">
          {prayers.map((entry) => {
            const isCurrent = entry.id === prayerId;
            return (
              <div
                key={entry.id}
                className={`lock-sched-item${isCurrent ? " active" : entry.completed ? " done" : ""}`}
              >
                {isCurrent ? (
                  <span className="lock-sched-dot" />
                ) : entry.completed ? (
                  <span style={{ color: "var(--accent-ring)", fontSize: 11 }}>✓</span>
                ) : null}
                <span>{prayerName(entry.id, lang)}</span>
                <span className="tabular">{entry.time_str}</span>
              </div>
            );
          })}
        </div>

        {isPrimary && (
          <div className="lock-footer-actions">
            <div className="lock-remind-wrap">
              {showRemindMenu && !strictLocked && (
                <div className="lock-remind-popover">
                  <div className="lock-remind-popover-title">{copy.remindLaterTitle}</div>
                  <div className="lock-remind-presets">
                    {[10, 20, 30].map((m) => (
                      <button
                        key={m}
                        type="button"
                        className={`lock-remind-chip${selectedRemindMins === m ? " active" : ""}`}
                        onClick={() => {
                          endRemindHold();
                          setSelectedRemindMins(m);
                          setCustomRemindInput(String(m));
                        }}
                      >
                        {m} {lang === "id" ? "mnt" : "m"}
                      </button>
                    ))}
                  </div>
                  <div className="lock-remind-custom">
                    <span style={{ fontSize: 11.5, color: "rgba(255,255,255,0.62)" }}>
                      {copy.remindCustom}:
                    </span>
                    <input
                      type="number"
                      className="lock-remind-input tabular"
                      min={1}
                      max={60}
                      value={customRemindInput}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setCustomRemindInput(raw);
                        const parsed = Number(raw);
                        if (!Number.isNaN(parsed) && parsed > 0) {
                          setSelectedRemindMins(Math.max(1, Math.min(60, Math.round(parsed))));
                        }
                      }}
                      placeholder={lang === "id" ? "1–60" : "1–60"}
                    />
                    <span style={{ fontSize: 11.5, color: "rgba(255,255,255,0.6)" }}>
                      {lang === "id" ? "mnt" : "min"}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="lock-remind-hold-btn"
                    onMouseDown={beginRemindHold}
                    onMouseUp={endRemindHold}
                    onMouseLeave={endRemindHold}
                    onTouchStart={beginRemindHold}
                    onTouchEnd={endRemindHold}
                  >
                    {remindHolding && (
                      <div className="lock-hold-fill" style={{ width: `${remindHoldProgress * 100}%` }} />
                    )}
                    <span style={{ position: "relative" }}>
                      {remindHolding
                        ? copy.keepHolding(remindHoldSecsLeft)
                        : copy.holdToRemind(holdSeconds, selectedRemindMins)}
                    </span>
                  </button>
                </div>
              )}
              <button
                type="button"
                className="lock-remind-btn"
                disabled={strictLocked}
                onClick={() => {
                  endRemindHold();
                  if (!showRemindMenu) {
                    setSelectedRemindMins(defaultSnooze);
                    setCustomRemindInput(String(defaultSnooze));
                  }
                  setShowRemindMenu((v) => !v);
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                {copy.remindLater}
              </button>
            </div>

            <button
              className="lock-hold-btn"
              disabled={strictLocked}
              onMouseDown={beginHold}
              onMouseUp={endHold}
              onMouseLeave={endHold}
              onTouchStart={beginHold}
              onTouchEnd={endHold}
            >
              {holding && <div className="lock-hold-fill" style={{ width: `${holdProgress * 100}%` }} />}
              <span style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 7 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8" />
                  <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-5.9-2.3L3.3 16.9a2 2 0 0 1 2.8-2.8L8 16" />
                </svg>
                {strictLocked
                  ? copy.strictWait(strictWaitLeft)
                  : holdSeconds === 0
                  ? copy.notNow
                  : holding
                  ? copy.keepHolding(holdSecsLeft)
                  : copy.holdEmergency(holdSeconds)}
              </span>
            </button>
          </div>
        )}
      </footer>
    </div>
  );
}
