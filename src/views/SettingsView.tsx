import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { check, Update } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";
import { usePrayNowState } from "../usePrayNow";
import { CITIES } from "../cities";
import { formatDurationShort, LOCK_MESSAGE_PRESETS, METHODS, prayerName, t, THEMES } from "../i18n";
import { AdzanMode, AppearanceMode, AppSettings, CalculationMethod, LockReminderMode, Madhab, PrayerId, Strictness, ThemeId } from "../types";
import WindowTitleBar from "../components/WindowTitleBar";
import AmbientBg from "../components/AmbientBg";
import { ThemeSwatch } from "../icons";

type TabId = "general" | "times" | "locks" | "adzan" | "calls" | "test" | "history" | "about";

function NavIcon({ id }: { id: TabId }) {
  const sw = 1.65;
  switch (id) {
    case "general":
      return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" /></svg>;
    case "times":
      return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
    case "locks":
      return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>;
    case "adzan":
      return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round"><path d="M11 5 6 9H2v6h4l5 4V5Z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9.5 9.5 0 0 1 0 14" /></svg>;
    case "calls":
      return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.6a2 2 0 0 1-.5 2.1L8 9.7a16 16 0 0 0 6.3 6.3l1.3-1.3a2 2 0 0 1 2.1-.5c.8.3 1.7.6 2.6.7a2 2 0 0 1 1.7 2Z" /></svg>;
    case "test":
      return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"><polygon points="6 4 20 12 6 20 6 4" /></svg>;
    case "history":
      return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5M12 7v5l3 2" /></svg>;
    case "about":
      return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 16v-4M12 8h.01" /></svg>;
  }
}

export default function SettingsView() {
  const [state] = usePrayNowState();
  const [tab, setTab] = useState<TabId>("general");
  const [callStatus, setCallStatus] = useState<string | null>(null);
  const [mediaSent, setMediaSent] = useState(false);
  const [customLine1, setCustomLine1] = useState("");
  const [customLine2, setCustomLine2] = useState("");
  const [updateStatus, setUpdateStatus] = useState<"idle" | "checking" | "up_to_date" | "available" | "downloading" | "installing" | "error">("idle");
  const [availableUpdate, setAvailableUpdate] = useState<Update | null>(null);
  const [updateProgress, setUpdateProgress] = useState(0);

  useEffect(() => {
    if (state) {
      setCustomLine1(state.settings.lock_message_line1 ?? "");
      setCustomLine2(state.settings.lock_message_line2 ?? "");
    }
  }, [state?.settings.lock_message_preset, state?.settings.lock_message_line1, state?.settings.lock_message_line2]);

  if (!state) {
    return (
      <div className="app-shell" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
        <AmbientBg />
        <WindowTitleBar title="Sejedah Settings" />
        <div style={{ flex: 1, display: "grid", placeItems: "center", color: "var(--text2)" }}>Loading…</div>
      </div>
    );
  }

  const s = state.settings;
  const lang = s.language;
  const copy = t(lang);

  const patch = (next: Partial<AppSettings>) => {
    invoke("update_settings", { settings: { ...s, ...next } });
  };

  const navTop: Array<{ id: TabId; label: string }> = [
    { id: "general", label: copy.navGeneral },
    { id: "times", label: copy.navTimes },
    { id: "locks", label: copy.navLocks },
    { id: "adzan", label: copy.navAdzan },
    { id: "calls", label: copy.navCalls },
  ];
  const navBottom: Array<{ id: TabId; label: string }> = [
    { id: "test", label: copy.navTest },
    { id: "history", label: copy.navHistory },
    { id: "about", label: copy.navAbout },
  ];

  const prayerKeys: Array<"fajr" | "dhuhr" | "asr" | "maghrib" | "isha"> = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
  const methodMeta = METHODS.find((m) => m.id === s.method) ?? METHODS[0];
  const next = state.next_prayer;

  return (
    <div className="app-shell" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <AmbientBg />
      <WindowTitleBar title={lang === "id" ? "Pengaturan Sejedah" : "Sejedah Settings"} />
      <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
      {/* Left Sidebar matching settings.jpg */}
      <aside
        style={{
          width: 214,
          background: "var(--sidebar)",
          borderRight: "1px solid var(--border)",
          display: "flex",
          flexDirection: "column",
          padding: "14px 12px 14px",
        }}
      >
        <button
          type="button"
          onClick={() => {
            window.location.hash = "#/home";
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            width: "100%",
            height: 34,
            padding: "0 12px",
            marginBottom: 12,
            borderRadius: 9,
            border: "1px solid var(--border)",
            background: "var(--surface-muted)",
            color: "var(--text)",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>
          {lang === "id" ? "Beranda" : "Home"}
        </button>

        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {navTop.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  height: 36,
                  padding: "0 12px",
                  borderRadius: 9,
                  border: active ? "1px solid var(--border)" : "1px solid transparent",
                  cursor: "pointer",
                  fontSize: 13.5,
                  fontWeight: active ? 600 : 500,
                  background: active ? "var(--brand-soft)" : "transparent",
                  color: active ? "var(--brand)" : "var(--text)",
                  textAlign: "left",
                }}
              >
                <NavIcon id={item.id} />
                {item.label}
              </button>
            );
          })}
        </div>

        <div style={{ height: 1, background: "var(--border)", margin: "14px 8px" }} />

        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {navBottom.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  height: 36,
                  padding: "0 12px",
                  borderRadius: 9,
                  border: active ? "1px solid var(--border)" : "1px solid transparent",
                  cursor: "pointer",
                  fontSize: 13.5,
                  fontWeight: active ? 600 : 500,
                  background: active ? "var(--brand-soft)" : "transparent",
                  color: active ? "var(--brand)" : "var(--text)",
                  textAlign: "left",
                }}
              >
                <NavIcon id={item.id} />
                {item.label}
              </button>
            );
          })}
        </div>

        <div style={{ flex: 1 }} />

        {/* Bottom next prayer card matching settings.jpg */}
        {next && (
          <div
            style={{
              background: "var(--brand-soft)",
              borderRadius: 12,
              padding: "11px 13px",
              color: "var(--brand)",
            }}
          >
            <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>
              {copy.nextLabel} · {prayerName(next.id, lang)}
            </div>
            <div className="tabular" style={{ fontSize: 13.5, fontWeight: 600, marginTop: 3 }}>
              {next.time_str} · {formatDurationShort(next.seconds_until, lang)}
            </div>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: "18px 34px 32px", minWidth: 0 }} className="scroll-y">
        {tab === "general" && (
          <div>
            <h1 style={{ fontSize: 23, fontWeight: 700, marginBottom: 22 }}>{copy.navGeneral}</h1>

            <div className="group-eyebrow">{copy.grpLock}</div>
            <div className="card-group">
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.strictness}</div>
                  <div className="row-desc">{copy.strictDesc[s.strictness]}</div>
                </div>
                <div className="segmented">
                  {(["gentle", "firm", "strict"] as Strictness[]).map((opt) => (
                    <button
                      key={opt}
                      className={s.strictness === opt ? "active" : ""}
                      onClick={() => patch({ strictness: opt })}
                    >
                      {opt === "gentle" ? copy.gentle : opt === "firm" ? copy.firm : copy.strict}
                    </button>
                  ))}
                </div>
              </div>
              {(() => {
                const autoHoldSecs = s.strictness === "gentle" ? 0 : s.strictness === "firm" ? 5 : 10;
                const isCustomHold = s.emergency_hold_seconds != null;
                const holdVal = Math.max(1, Math.min(60, s.emergency_hold_seconds ?? Math.max(3, autoHoldSecs || 5)));
                return (
                  <div className="card-row" style={{ flexDirection: "column", alignItems: "stretch", gap: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
                      <div>
                        <div className="row-label">{copy.emergencyHoldLabel}</div>
                        <div className="row-desc">
                          {isCustomHold ? copy.emergencyHoldCustomDesc(holdVal) : copy.emergencyHoldAutoDesc(autoHoldSecs)}
                        </div>
                      </div>
                      <div className="segmented">
                        <button
                          className={!isCustomHold ? "active" : ""}
                          onClick={() => patch({ emergency_hold_seconds: null })}
                        >
                          {copy.emergencyHoldAuto}
                        </button>
                        <button
                          className={isCustomHold ? "active" : ""}
                          onClick={() => patch({ emergency_hold_seconds: holdVal })}
                        >
                          {copy.emergencyHoldCustom}
                        </button>
                      </div>
                    </div>
                    {isCustomHold && (
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8 }}>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ height: 30, width: 30, padding: 0 }}
                          onClick={() => patch({ emergency_hold_seconds: Math.max(1, holdVal - 1) })}
                        >
                          −
                        </button>
                        <input
                          type="number"
                          className="pn-input tabular"
                          min={1}
                          max={60}
                          value={holdVal}
                          onChange={(e) => {
                            const n = Number(e.target.value);
                            if (Number.isFinite(n)) {
                              patch({ emergency_hold_seconds: Math.max(1, Math.min(60, Math.round(n))) });
                            }
                          }}
                          style={{ width: 64, height: 30, textAlign: "center", padding: "0 8px" }}
                        />
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ height: 30, width: 30, padding: 0 }}
                          onClick={() => patch({ emergency_hold_seconds: Math.min(60, holdVal + 1) })}
                        >
                          +
                        </button>
                        <span style={{ fontSize: 12.5, color: "var(--text2)", marginLeft: 2 }}>{copy.secondsUnit}</span>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            <div className="group-eyebrow" style={{ marginTop: 22 }}>{copy.grpApp}</div>
            <div className="card-group">
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.launchAtLogin}</div>
                  <div className="row-desc">{copy.launchAtLoginDesc}</div>
                </div>
                <button
                  className={`switch ${s.launch_at_login ? "on" : ""}`}
                  onClick={() => patch({ launch_at_login: !s.launch_at_login })}
                />
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.language}</div>
                  <div className="row-desc">{copy.languageDesc}</div>
                </div>
                <select
                  className="pn-select"
                  value={s.language}
                  onChange={(e) => patch({ language: e.target.value as "id" | "en" })}
                >
                  <option value="id">Bahasa Indonesia</option>
                  <option value="en">English</option>
                </select>
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.showCountdown}</div>
                  <div className="row-desc">{copy.showCountdownDesc}</div>
                </div>
                <button
                  className={`switch ${s.show_countdown ? "on" : ""}`}
                  onClick={() => patch({ show_countdown: !s.show_countdown })}
                />
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.showWelcomeCard}</div>
                  <div className="row-desc">{copy.showWelcomeDesc}</div>
                </div>
                <button
                  className={`switch ${s.show_welcome_card ? "on" : ""}`}
                  onClick={() => patch({ show_welcome_card: !s.show_welcome_card })}
                />
              </div>
            </div>

            <div className="group-eyebrow" style={{ marginTop: 22 }}>{copy.grpTheme}</div>
            <div className="card-group" style={{ padding: "14px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, paddingBottom: 14, marginBottom: 14, borderBottom: "1px solid var(--border)" }}>
                <div>
                  <div className="row-label">{copy.appearanceLabel}</div>
                  <div className="row-desc">{copy.appearanceDesc}</div>
                </div>
                <div className="segmented">
                  {(["system", "light", "dark"] as AppearanceMode[]).map((m) => (
                    <button
                      key={m}
                      className={(s.appearance ?? "system") === m ? "active" : ""}
                      onClick={() => patch({ appearance: m })}
                    >
                      {m === "system" ? copy.modeSystem : m === "light" ? copy.modeLight : copy.modeDark}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ marginBottom: 12 }}>
                <div className="row-label">{copy.themeLabel}</div>
                <div className="row-desc">{copy.themeDesc}</div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
                {THEMES.map((th) => {
                  const active = (s.theme ?? "ocean") === th.id;
                  return (
                    <button
                      key={th.id}
                      onClick={() => patch({ theme: th.id as ThemeId })}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 9,
                        padding: "9px 11px",
                        borderRadius: 11,
                        border: `1.5px solid ${active ? "var(--brand)" : "var(--border)"}`,
                        background: active ? "var(--brand-soft)" : "var(--surface-muted)",
                        cursor: "pointer",
                        textAlign: "left",
                        transition: "all 0.15s ease",
                      }}
                    >
                      <ThemeSwatch id={`set-${th.id}`} swatch={th.swatch} accent={th.accent} size={22} />
                      <span style={{ fontSize: 12.5, fontWeight: active ? 600 : 500, color: active ? "var(--brand)" : "var(--text)", flex: 1 }}>
                        {lang === "id" ? th.labelId : th.labelEn}
                      </span>
                      {active && <span style={{ fontSize: 12, fontWeight: 700, color: "var(--brand)" }}>✓</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === "times" && (
          <div>
            <h1 style={{ fontSize: 23, fontWeight: 700, marginBottom: 22 }}>{copy.navTimes}</h1>

            <div className="card-group">
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.city}</div>
                  <div className="row-desc tabular">
                    {s.latitude.toFixed(4)}, {s.longitude.toFixed(4)}
                  </div>
                </div>
                <select
                  className="pn-select"
                  value={CITIES.some((c) => c.name === s.city_name) ? s.city_name : "__custom"}
                  onChange={(e) => {
                    const c = CITIES.find((x) => x.name === e.target.value);
                    if (c) patch({ city_name: c.name, latitude: c.lat, longitude: c.lon });
                  }}
                >
                  {CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.country})
                    </option>
                  ))}
                  {!CITIES.some((c) => c.name === s.city_name) && (
                    <option value="__custom">{s.city_name}</option>
                  )}
                </select>
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.method}</div>
                  <div className="row-desc">{lang === "id" ? methodMeta.descId : methodMeta.descEn}</div>
                </div>
                <select
                  className="pn-select"
                  value={s.method}
                  onChange={(e) => patch({ method: e.target.value as CalculationMethod })}
                >
                  {METHODS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.asrTime}</div>
                </div>
                <div className="segmented">
                  <button className={s.madhab === "Shafi" ? "active" : ""} onClick={() => patch({ madhab: "Shafi" as Madhab })}>
                    {copy.shafi}
                  </button>
                  <button className={s.madhab === "Hanafi" ? "active" : ""} onClick={() => patch({ madhab: "Hanafi" as Madhab })}>
                    {copy.hanafi}
                  </button>
                </div>
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.hijriOffsetLabel}</div>
                  <div className="row-desc">{copy.hijriOffsetDesc}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <button
                    className="btn btn-secondary"
                    style={{ height: 28, width: 28, padding: 0 }}
                    onClick={() => patch({ hijri_offset: Math.max(-2, (s.hijri_offset ?? 0) - 1) })}
                  >
                    −
                  </button>
                  <span className="tabular" style={{ width: 42, textAlign: "center", fontSize: 13, fontWeight: 600 }}>
                    {(s.hijri_offset ?? 0) > 0 ? `+${s.hijri_offset}` : s.hijri_offset ?? 0}d
                  </span>
                  <button
                    className="btn btn-secondary"
                    style={{ height: 28, width: 28, padding: 0 }}
                    onClick={() => patch({ hijri_offset: Math.min(2, (s.hijri_offset ?? 0) + 1) })}
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.ayyamulBidhNotifLabel}</div>
                  <div className="row-desc">{copy.ayyamulBidhNotifDesc}</div>
                </div>
                <button
                  className={`switch ${s.ayyamul_bidh_notif ? "on" : ""}`}
                  onClick={() => patch({ ayyamul_bidh_notif: !s.ayyamul_bidh_notif })}
                />
              </div>
            </div>

            <div className="group-eyebrow" style={{ marginTop: 22 }}>{copy.adjustMinutes}</div>
            <div className="card-group">
              {prayerKeys.map((k) => {
                const entry = state.schedule.entries.find((e) => e.id === k);
                const val = s.nudges[k];
                return (
                  <div key={k} className="card-row" style={{ padding: "11px 18px" }}>
                    <div>
                      <div className="row-label">{prayerName(k as PrayerId, lang)}</div>
                      <div className="row-desc tabular">{entry ? entry.time_str : ""}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <button
                        className="btn btn-secondary"
                        style={{ height: 28, width: 28, padding: 0 }}
                        onClick={() => patch({ nudges: { ...s.nudges, [k]: Math.max(-15, val - 1) } })}
                      >
                        −
                      </button>
                      <span className="tabular" style={{ width: 44, textAlign: "center", fontSize: 13, fontWeight: 600 }}>
                        {val > 0 ? `+${val}` : val}m
                      </span>
                      <button
                        className="btn btn-secondary"
                        style={{ height: 28, width: 28, padding: 0 }}
                        onClick={() => patch({ nudges: { ...s.nudges, [k]: Math.min(15, val + 1) } })}
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <p style={{ marginTop: 8, fontSize: 12, color: "var(--text3)" }}>{copy.adjustDesc}</p>
          </div>
        )}

        {tab === "locks" && (
          <div>
            <h1 style={{ fontSize: 23, fontWeight: 700, marginBottom: 22 }}>{copy.navLocks}</h1>

            <div className="card-group">
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.defaultLockDuration}</div>
                  <div className="row-desc">{copy.minutes(s.default_lock_minutes)}</div>
                </div>
                <input
                  type="range"
                  className="pn-range"
                  min={2}
                  max={20}
                  value={s.default_lock_minutes}
                  onChange={(e) => patch({ default_lock_minutes: Number(e.target.value) })}
                  style={{ width: 170 }}
                />
              </div>
              <div className="card-row" style={{ flexDirection: "column", alignItems: "stretch", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <div>
                    <div className="row-label">{copy.snoozeDuration}</div>
                    <div className="row-desc">{copy.remindLaterDesc(s.snooze_minutes)}</div>
                  </div>
                  <div className="segmented">
                    {[10, 20, 30].map((m) => (
                      <button
                        key={m}
                        className={s.snooze_minutes === m ? "active" : ""}
                        onClick={() => patch({ snooze_minutes: m })}
                      >
                        {m} {lang === "id" ? "mnt" : "m"}
                      </button>
                    ))}
                    <button
                      className={![10, 20, 30].includes(s.snooze_minutes) ? "active" : ""}
                      onClick={() => patch({ snooze_minutes: ![10, 20, 30].includes(s.snooze_minutes) ? s.snooze_minutes : 15 })}
                    >
                      {copy.remindCustom}
                    </button>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8 }}>
                  <span style={{ fontSize: 12, color: "var(--text2)" }}>
                    {lang === "id" ? "Atur sendiri (1–60 menit):" : "Custom (1–60 min):"}
                  </span>
                  <input
                    type="number"
                    className="pn-input tabular"
                    min={1}
                    max={60}
                    style={{ width: 76, padding: "5px 10px", textAlign: "center" }}
                    value={s.snooze_minutes}
                    onChange={(e) => {
                      const v = Math.max(1, Math.min(60, Number(e.target.value) || 1));
                      patch({ snooze_minutes: v });
                    }}
                  />
                  <span style={{ fontSize: 12, color: "var(--text3)" }}>{lang === "id" ? "mnt" : "min"}</span>
                </div>
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.skipFriday}</div>
                  <div className="row-desc">{copy.skipFridayDesc}</div>
                </div>
                <button
                  className={`switch ${s.skip_friday_dhuhr ? "on" : ""}`}
                  onClick={() => patch({ skip_friday_dhuhr: !s.skip_friday_dhuhr })}
                />
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.travelMode}</div>
                  <div className="row-desc">{copy.travelModeDesc}</div>
                </div>
                <button
                  className={`switch ${s.travel_mode ? "on" : ""}`}
                  onClick={() => patch({ travel_mode: !s.travel_mode })}
                />
              </div>
            </div>

            <div className="group-eyebrow" style={{ marginTop: 22 }}>
              {lang === "id" ? "PILIH WAKTU SHOLAT" : "PER-PRAYER LOCKS"}
            </div>
            <div className="card-group">
              {prayerKeys.map((k) => {
                const pref = s.prayers[k];
                return (
                  <div key={k} className="card-row" style={{ padding: "11px 18px" }}>
                    <div className="row-label">{prayerName(k as PrayerId, lang)}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <select
                        className="pn-select"
                        style={{ padding: "5px 28px 5px 10px", fontSize: 12.5 }}
                        value={pref.lock_minutes ?? 0}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          patch({
                            prayers: {
                              ...s.prayers,
                              [k]: { ...pref, lock_minutes: v === 0 ? null : v },
                            },
                          });
                        }}
                      >
                        <option value={0}>{lang === "id" ? `Bawaan (${s.default_lock_minutes} mnt)` : `Default (${s.default_lock_minutes}m)`}</option>
                        {[3, 5, 7, 10, 12, 15, 20].map((m) => (
                          <option key={m} value={m}>
                            {copy.minutes(m)}
                          </option>
                        ))}
                      </select>
                      <button
                        className={`switch ${pref.enabled ? "on" : ""}`}
                        onClick={() =>
                          patch({
                            prayers: { ...s.prayers, [k]: { ...pref, enabled: !pref.enabled } },
                          })
                        }
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: 22,
                marginBottom: 8,
              }}
            >
              <div className="group-eyebrow" style={{ margin: "0 0 0 4px" }}>
                {copy.grpLockMessage}
              </div>
              <button
                className="btn btn-secondary"
                style={{ height: 28, padding: "0 12px", fontSize: 12 }}
                onClick={() => invoke("trigger_lock_preview")}
              >
                {copy.previewLockBtn}
              </button>
            </div>
            <div className="card-group">
              {LOCK_MESSAGE_PRESETS.map((p) => {
                const active = (s.lock_message_preset ?? "terjaga") === p.id;
                const l1 = lang === "id" ? p.line1Id : p.line1En;
                const l2 = lang === "id" ? p.line2Id : p.line2En;
                return (
                  <button
                    key={p.id}
                    className="card-row"
                    style={{
                      width: "100%",
                      border: "none",
                      borderTop: "1px solid var(--border)",
                      background: active ? "var(--brand-soft)" : "transparent",
                      cursor: "pointer",
                      textAlign: "left",
                      padding: "12px 16px",
                    }}
                    onClick={() =>
                      patch({
                        lock_message_preset: p.id,
                        lock_message_line1: l1,
                        lock_message_line2: l2,
                      })
                    }
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="row-label" style={{ color: active ? "var(--brand)" : "var(--text)" }}>
                        {l1}
                      </div>
                      <div className="row-desc">{l2}</div>
                    </div>
                    <div
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        flexShrink: 0,
                        border: `2px solid ${active ? "var(--brand)" : "var(--border-strong)"}`,
                        background: active ? "var(--brand)" : "transparent",
                        boxShadow: active ? "inset 0 0 0 3px #fff" : "none",
                      }}
                    />
                  </button>
                );
              })}

              {/* Custom message option */}
              <div
                className="card-row"
                style={{
                  flexDirection: "column",
                  alignItems: "stretch",
                  gap: 10,
                  background: s.lock_message_preset === "custom" ? "var(--brand-soft)" : "transparent",
                }}
              >
                <button
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                    textAlign: "left",
                    padding: 0,
                  }}
                  onClick={() =>
                    patch({
                      lock_message_preset: "custom",
                      lock_message_line1: customLine1,
                      lock_message_line2: customLine2,
                    })
                  }
                >
                  <div>
                    <div className="row-label" style={{ color: s.lock_message_preset === "custom" ? "var(--brand)" : "var(--text)" }}>
                      {copy.customMessage}
                    </div>
                    <div className="row-desc">{copy.customMessageDesc}</div>
                  </div>
                  <div
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: "50%",
                      flexShrink: 0,
                      border: `2px solid ${s.lock_message_preset === "custom" ? "var(--brand)" : "var(--border-strong)"}`,
                      background: s.lock_message_preset === "custom" ? "var(--brand)" : "transparent",
                      boxShadow: s.lock_message_preset === "custom" ? "inset 0 0 0 3px #fff" : "none",
                    }}
                  />
                </button>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <input
                    className="pn-input"
                    style={{ width: "100%", background: "var(--surface)" }}
                    placeholder={copy.line1Placeholder}
                    aria-label={copy.line1Label}
                    value={customLine1}
                    onChange={(e) => {
                      const v = e.target.value;
                      setCustomLine1(v);
                      patch({
                        lock_message_preset: "custom",
                        lock_message_line1: v,
                        lock_message_line2: customLine2,
                      });
                    }}
                  />
                  <input
                    className="pn-input"
                    style={{ width: "100%", background: "var(--surface)" }}
                    placeholder={copy.line2Placeholder}
                    aria-label={copy.line2Label}
                    value={customLine2}
                    onChange={(e) => {
                      const v = e.target.value;
                      setCustomLine2(v);
                      patch({
                        lock_message_preset: "custom",
                        lock_message_line1: customLine1,
                        lock_message_line2: v,
                      });
                    }}
                  />
                </div>
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.reminderModeLabel}</div>
                  <div className="row-desc">{copy.reminderModeDesc}</div>
                </div>
                <div className="segmented">
                  {(["verses", "dzikir", "both", "off"] as LockReminderMode[]).map((rm) => (
                    <button
                      key={rm}
                      className={(s.lock_reminder_mode ?? "verses") === rm ? "active" : ""}
                      onClick={() => patch({ lock_reminder_mode: rm })}
                    >
                      {rm === "verses"
                        ? copy.remVerses
                        : rm === "dzikir"
                        ? copy.remDzikir
                        : rm === "both"
                        ? copy.remBoth
                        : copy.remOff}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "adzan" && (
          <div>
            <h1 style={{ fontSize: 23, fontWeight: 700, marginBottom: 22 }}>{copy.navAdzan}</h1>
            <div className="card-group">
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.adzanMode}</div>
                  <div className="row-desc">
                    {lang === "id" ? "Allāhu akbar, Allāhu akbar (rekaman CC0)" : "Allāhu akbar, Allāhu akbar (CC0 recording)"}
                  </div>
                </div>
                <div className="segmented">
                  {(["first_verse", "full", "silent"] as AdzanMode[]).map((m) => (
                    <button
                      key={m}
                      className={s.adzan_mode === m ? "active" : ""}
                      onClick={() => patch({ adzan_mode: m })}
                    >
                      {m === "first_verse" ? copy.firstVerse : m === "full" ? copy.fullAdzan : copy.silent}
                    </button>
                  ))}
                </div>
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.volume}</div>
                  <div className="row-desc tabular">{Math.round(s.adzan_volume * 100)}%</div>
                </div>
                <input
                  type="range"
                  className="pn-range"
                  min={0}
                  max={100}
                  value={Math.round(s.adzan_volume * 100)}
                  onChange={(e) => patch({ adzan_volume: Number(e.target.value) / 100 })}
                  style={{ width: 170 }}
                />
              </div>
              <div className="card-row">
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="row-label">{copy.customAdzanLabel}</div>
                  <div
                    className="row-desc"
                    style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                    title={s.custom_adzan_path ?? undefined}
                  >
                    {s.custom_adzan_path
                      ? s.custom_adzan_path.split(/[\\/]/).pop()
                      : copy.defaultAdzanName}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                  {s.custom_adzan_path && (
                    <button
                      className="btn btn-secondary"
                      style={{ height: 32, padding: "0 12px", fontSize: 12.5 }}
                      onClick={() => invoke("clear_custom_adzan")}
                    >
                      {copy.resetDefault}
                    </button>
                  )}
                  <button
                    className="btn btn-secondary"
                    style={{ height: 32, padding: "0 12px", fontSize: 12.5 }}
                    onClick={() => invoke("pick_custom_adzan_file")}
                  >
                    {copy.chooseFile}
                  </button>
                </div>
              </div>
              <div className="card-row">
                <div className="row-label">{lang === "id" ? "Uji suara adzan" : "Preview adzan"}</div>
                <div style={{ display: "flex", gap: 8 }}>
                  {state.adzan_playing ? (
                    <button className="btn btn-secondary" onClick={() => invoke("stop_adzan")}>
                      {copy.stopAdzan}
                    </button>
                  ) : (
                    <button
                      className="btn btn-primary"
                      onClick={() => invoke("test_adzan", { mode: s.adzan_mode, volume: s.adzan_volume })}
                    >
                      {copy.testAdzan}
                    </button>
                  )}
                </div>
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.pauseMedia}</div>
                  <div className="row-desc">{copy.pauseMediaDesc}</div>
                </div>
                <button
                  className={`switch ${s.pause_media_on_adzan ? "on" : ""}`}
                  onClick={() => patch({ pause_media_on_adzan: !s.pause_media_on_adzan })}
                />
              </div>
            </div>
          </div>
        )}

        {tab === "calls" && (
          <div>
            <h1 style={{ fontSize: 23, fontWeight: 700, marginBottom: 22 }}>{copy.navCalls}</h1>
            <div className="card-group">
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.deferCalls}</div>
                  <div className="row-desc">{copy.deferCallsDesc}</div>
                </div>
                <button
                  className={`switch ${s.defer_during_calls ? "on" : ""}`}
                  onClick={() => patch({ defer_during_calls: !s.defer_during_calls })}
                />
              </div>
              <div className="card-row" style={{ flexDirection: "column", alignItems: "stretch", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <div>
                    <div className="row-label">{copy.snoozeDuration}</div>
                    <div className="row-desc">{copy.remindLaterDesc(s.snooze_minutes)}</div>
                  </div>
                  <div className="segmented">
                    {[10, 20, 30].map((m) => (
                      <button
                        key={m}
                        className={s.snooze_minutes === m ? "active" : ""}
                        onClick={() => patch({ snooze_minutes: m })}
                      >
                        {m} {lang === "id" ? "mnt" : "m"}
                      </button>
                    ))}
                    <button
                      className={![10, 20, 30].includes(s.snooze_minutes) ? "active" : ""}
                      onClick={() => patch({ snooze_minutes: ![10, 20, 30].includes(s.snooze_minutes) ? s.snooze_minutes : 15 })}
                    >
                      {copy.remindCustom}
                    </button>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8 }}>
                  <span style={{ fontSize: 12, color: "var(--text2)" }}>
                    {lang === "id" ? "Atur sendiri (1–60 menit):" : "Custom (1–60 min):"}
                  </span>
                  <input
                    type="number"
                    className="pn-input tabular"
                    min={1}
                    max={60}
                    style={{ width: 76, padding: "5px 10px", textAlign: "center" }}
                    value={s.snooze_minutes}
                    onChange={(e) => {
                      const v = Math.max(1, Math.min(60, Number(e.target.value) || 1));
                      patch({ snooze_minutes: v });
                    }}
                  />
                  <span style={{ fontSize: 12, color: "var(--text3)" }}>{lang === "id" ? "mnt" : "min"}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "test" && (
          <div>
            <h1 style={{ fontSize: 23, fontWeight: 700, marginBottom: 6 }}>{copy.navTest}</h1>
            <p style={{ fontSize: 13.5, color: "var(--text2)", marginBottom: 20 }}>{copy.testSubtitle}</p>

            <div className="card-group">
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.testFullTitle}</div>
                  <div className="row-desc">
                    {copy.testFullDesc}{" "}
                    <span style={{ color: "var(--brand)", fontWeight: 500 }}>
                      ({lang === "id" ? "Hitung mundur" : "Countdown"}: {s.show_countdown ? "ON" : "OFF"} ·{" "}
                      {lang === "id" ? "Selamat kembali" : "Welcome"}: {s.show_welcome_card ? "ON" : "OFF"})
                    </span>
                  </div>
                </div>
                <button className="btn btn-primary" onClick={() => invoke("trigger_full_flow_preview")}>
                  {copy.runTest}
                </button>
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.testCountdownTitle}</div>
                  <div className="row-desc">{copy.testCountdownDesc}</div>
                </div>
                <button className="btn btn-secondary" onClick={() => invoke("trigger_countdown_preview")}>
                  {copy.runTest}
                </button>
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.testLockTitle}</div>
                  <div className="row-desc">{copy.testLockDesc}</div>
                </div>
                <button className="btn btn-secondary" onClick={() => invoke("trigger_lock_preview")}>
                  {copy.runTest}
                </button>
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.testWelcomeTitle}</div>
                  <div className="row-desc">{copy.testWelcomeDesc}</div>
                </div>
                <button className="btn btn-secondary" onClick={() => invoke("trigger_welcome_preview")}>
                  {copy.runTest}
                </button>
              </div>
            </div>

            <div className="card-group" style={{ marginTop: 14 }}>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.testAdzanTitle}</div>
                  <div className="row-desc">{copy.testAdzanDesc}</div>
                </div>
                {state.adzan_playing ? (
                  <button className="btn btn-secondary" onClick={() => invoke("stop_adzan")}>
                    {copy.stopAdzan}
                  </button>
                ) : (
                  <button
                    className="btn btn-secondary"
                    onClick={() => invoke("test_adzan", { mode: s.adzan_mode, volume: s.adzan_volume })}
                  >
                    {copy.testAdzan}
                  </button>
                )}
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.testMediaTitle}</div>
                  <div className="row-desc">
                    {mediaSent ? copy.testMediaSent : copy.testMediaDesc}
                  </div>
                </div>
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    invoke("test_pause_media");
                    setMediaSent(true);
                    window.setTimeout(() => setMediaSent(false), 2500);
                  }}
                >
                  {copy.runTest}
                </button>
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.testCallTitle}</div>
                  <div className="row-desc" style={{ color: callStatus && callStatus !== copy.testCallNone ? "var(--brand)" : "var(--text2)", fontWeight: callStatus ? 500 : 400 }}>
                    {callStatus ?? copy.testCallDesc}
                  </div>
                </div>
                <button
                  className="btn btn-secondary"
                  onClick={async () => {
                    const app = await invoke<string | null>("check_active_call");
                    setCallStatus(app ? copy.testCallActive(app) : copy.testCallNone);
                  }}
                >
                  {copy.checkNow}
                </button>
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.testFastingTitle}</div>
                  <div className="row-desc">{copy.testFastingDesc}</div>
                </div>
                <button
                  className="btn btn-secondary"
                  onClick={() => invoke("trigger_fasting_notif_preview")}
                >
                  {copy.runTest}
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === "history" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
              <h1 style={{ fontSize: 23, fontWeight: 700 }}>{copy.navHistory}</h1>
              {state.history_recent.length > 0 && (
                <button className="btn btn-secondary" style={{ height: 32, fontSize: 12.5 }} onClick={() => invoke("clear_history")}>
                  {copy.clearHistory}
                </button>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 20 }}>
              <div className="card-group" style={{ padding: "15px 16px" }}>
                <div style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: "0.08em", color: "var(--text3)" }}>
                  {lang === "id" ? "HARI INI" : "TODAY"}
                </div>
                <div className="tabular" style={{ fontSize: 28, fontFamily: "var(--serif)", marginTop: 4, color: "var(--brand)" }}>
                  {state.today_completed_count} / 5
                </div>
              </div>
              <div className="card-group" style={{ padding: "15px 16px" }}>
                <div style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: "0.08em", color: "var(--text3)" }}>
                  {copy.streakLabel}
                </div>
                <div className="tabular" style={{ fontSize: 28, fontFamily: "var(--serif)", marginTop: 4, color: "var(--brand)" }}>
                  {copy.daysUnit(state.current_streak_days)}
                </div>
              </div>
              <div className="card-group" style={{ padding: "15px 16px" }}>
                <div style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: "0.08em", color: "var(--text3)" }}>
                  {copy.bestStreakLabel}
                </div>
                <div className="tabular" style={{ fontSize: 28, fontFamily: "var(--serif)", marginTop: 4 }}>
                  {copy.daysUnit(state.best_streak_days)}
                </div>
              </div>
            </div>

            <div className="card-group">
              {state.history_recent.length === 0 ? (
                <div style={{ padding: 28, textAlign: "center", color: "var(--text3)", fontSize: 13.5 }}>
                  {copy.noHistory}
                </div>
              ) : (
                state.history_recent.map((r, i) => (
                  <div key={`${r.timestamp_unix}-${i}`} className="card-row" style={{ padding: "11px 18px" }}>
                    <div>
                      <div className="row-label">{prayerName(r.prayer as PrayerId, lang)} · {r.time_str}</div>
                      <div className="row-desc">
                        {new Date(r.timestamp_unix * 1000).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", {
                          day: "numeric",
                          month: "short",
                        })}
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        padding: "3px 9px",
                        borderRadius: 999,
                        background:
                          r.status === "emergency_exit"
                            ? "#F4ECDB"
                            : r.status === "lock_finished" || r.status === "travel"
                            ? "var(--surface-muted)"
                            : "var(--brand-soft)",
                        color:
                          r.status === "emergency_exit"
                            ? "#8E6A20"
                            : r.status === "lock_finished" || r.status === "travel"
                            ? "var(--text2)"
                            : "var(--brand)",
                      }}
                    >
                      {r.status === "completed"
                        ? lang === "id"
                          ? "Selesai"
                          : "Completed"
                        : r.status === "lock_finished"
                        ? lang === "id"
                          ? "Jeda selesai"
                          : "Lock finished"
                        : r.status === "travel"
                        ? lang === "id"
                          ? "Mode safar"
                          : "Travel mode"
                        : r.status === "emergency_exit"
                        ? lang === "id"
                          ? "Keluar darurat"
                          : "Emergency exit"
                        : r.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === "about" && (
          <div>
            <h1 style={{ fontSize: 23, fontWeight: 700, marginBottom: 22 }}>{copy.navAbout}</h1>

            <div className="card-group">
              <div className="card-row">
                <div>
                  <div className="row-label">
                    {typeof navigator !== "undefined" && /mac/i.test(navigator.platform || navigator.userAgent)
                      ? "Sejedah for macOS"
                      : "Sejedah for Windows"}
                  </div>
                  <div className="row-desc">v1.0.0 · Rust + Tauri v2 · 100% Offline &amp; Private</div>
                </div>
                <button className="btn btn-secondary" style={{ height: 32, fontSize: 12.5 }} onClick={() => invoke("open_onboarding_window")}>
                  {lang === "id" ? "Ulangi panduan" : "Setup wizard"}
                </button>
              </div>
              <div className="card-row" style={{ flexDirection: "column", alignItems: "stretch", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14 }}>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="row-label">{copy.updateTitle}</div>
                    <div
                      className="row-desc"
                      style={{
                        color:
                          updateStatus === "available" || updateStatus === "up_to_date"
                            ? "var(--brand)"
                            : "var(--text2)",
                        fontWeight: updateStatus === "available" ? 500 : 400,
                      }}
                    >
                      {updateStatus === "checking"
                        ? copy.checkingUpdates
                        : updateStatus === "up_to_date"
                        ? copy.upToDate
                        : updateStatus === "available" && availableUpdate
                        ? copy.updateAvailable(availableUpdate.version)
                        : updateStatus === "downloading"
                        ? copy.downloading(updateProgress)
                        : updateStatus === "installing"
                        ? copy.installingRestart
                        : updateStatus === "error"
                        ? copy.updateCheckFailed
                        : "v1.0.0 · GitHub Releases"}
                    </div>
                  </div>
                  {updateStatus === "available" && availableUpdate ? (
                    <button
                      className="btn btn-primary"
                      style={{ height: 32, padding: "0 14px", fontSize: 12.5, flexShrink: 0 }}
                      onClick={async () => {
                        try {
                          setUpdateStatus("downloading");
                          setUpdateProgress(0);
                          let downloaded = 0;
                          let total = 0;
                          await availableUpdate.downloadAndInstall((event) => {
                            if (event.event === "Started") {
                              total = event.data.contentLength ?? 0;
                            } else if (event.event === "Progress") {
                              downloaded += event.data.chunkLength;
                              if (total > 0) {
                                setUpdateProgress(Math.min(100, Math.round((downloaded / total) * 100)));
                              }
                            } else if (event.event === "Finished") {
                              setUpdateProgress(100);
                              setUpdateStatus("installing");
                            }
                          });
                          setUpdateStatus("installing");
                          await relaunch();
                        } catch (err) {
                          console.error("Update install failed:", err);
                          setUpdateStatus("error");
                        }
                      }}
                    >
                      {copy.downloadInstall}
                    </button>
                  ) : (
                    <button
                      className="btn btn-secondary"
                      style={{ height: 32, padding: "0 14px", fontSize: 12.5, flexShrink: 0 }}
                      disabled={updateStatus === "checking" || updateStatus === "downloading" || updateStatus === "installing"}
                      onClick={async () => {
                        try {
                          setUpdateStatus("checking");
                          const upd = await check();
                          if (upd) {
                            setAvailableUpdate(upd);
                            setUpdateStatus("available");
                          } else {
                            setAvailableUpdate(null);
                            setUpdateStatus("up_to_date");
                          }
                        } catch (err) {
                          console.error("Update check failed:", err);
                          setUpdateStatus("error");
                        }
                      }}
                    >
                      {updateStatus === "checking" ? copy.checkingUpdates : copy.checkUpdates}
                    </button>
                  )}
                </div>
                {updateStatus === "downloading" && (
                  <div
                    style={{
                      width: "100%",
                      height: 6,
                      borderRadius: 999,
                      background: "var(--surface-muted)",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${updateProgress}%`,
                        background: "var(--brand)",
                        transition: "width 0.15s ease",
                      }}
                    />
                  </div>
                )}
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{lang === "id" ? "Pratinjau UI" : "UI Previews"}</div>
                  <div className="row-desc">{lang === "id" ? "Uji pill countdown, layar kunci, atau kartu selamat kembali." : "Test the countdown pill, lock screen, or welcome card."}</div>
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <button className="btn btn-secondary" style={{ height: 30, padding: "0 12px", fontSize: 12 }} onClick={() => invoke("trigger_full_flow_preview")}>
                    Flow
                  </button>
                  <button className="btn btn-secondary" style={{ height: 30, padding: "0 12px", fontSize: 12 }} onClick={() => invoke("trigger_lock_preview")}>
                    Lock
                  </button>
                  <button className="btn btn-secondary" style={{ height: 30, padding: "0 12px", fontSize: 12 }} onClick={() => invoke("trigger_welcome_preview")}>
                    Welcome
                  </button>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 18, fontSize: 12.5, color: "var(--text2)", lineHeight: 1.65 }}>
              <div>Sejedah — sejenak jeda untuk menunaikan sholat tepat waktu.</div>
              <div>Adzan bawaan: “Beautiful adhan” oleh Adam-synagda (CC0, Wikimedia Commons).</div>
              <div>Algoritma waktu sholat: BatoulApps Adhan (MIT).</div>
              <div>Tipografi judul: Instrument Serif (SIL Open Font License).</div>
            </div>
          </div>
        )}
      </main>
      </div>
    </div>
  );
}
