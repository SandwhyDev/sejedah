import { invoke } from "@tauri-apps/api/core";
import { usePrayNowState } from "../usePrayNow";
import { formatDurationShort, prayerName, t } from "../i18n";
import { HayyaMark, PrayerIcon } from "../icons";
import AmbientBg from "../components/AmbientBg";

export default function TrayPopup() {
  const [state] = usePrayNowState();

  if (!state) {
    return (
      <div style={{ padding: 10, height: "100%", background: "transparent" }}>
        <div
          className="app-shell"
          style={{
            height: "100%",
            borderRadius: 18,
            border: "1px solid var(--border)",
            display: "grid",
            placeItems: "center",
            color: "var(--text2)",
            fontSize: 13,
          }}
        >
          <AmbientBg />
          Loading…
        </div>
      </div>
    );
  }

  const lang = state.settings.language;
  const copy = t(lang);
  const next = state.next_prayer;

  return (
    <div style={{ padding: 8, height: "100%", background: "transparent" }}>
      <div
        className="app-shell"
        style={{
          height: "100%",
          borderRadius: 18,
          border: "1px solid var(--border-strong)",
          boxShadow: "0 18px 40px -12px rgba(18, 38, 31, 0.28), 0 2px 6px rgba(0, 0, 0, 0.08)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <AmbientBg />
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "14px 16px 10px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <HayyaMark size={26} />
            <div>
              <div style={{ fontFamily: "var(--serif)", fontSize: 19, fontWeight: 400, lineHeight: 1 }}>Sejedah</div>
              <div style={{ fontSize: 11.5, color: "var(--text2)" }}>{state.settings.city_name}</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {state.paused_today ? (
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 600,
                  padding: "3px 8px",
                  borderRadius: 999,
                  background: "#EFE8D6",
                  color: "#8E6A20",
                }}
              >
                {copy.pausedToday}
              </span>
            ) : null}
            <button
              className="btn btn-ghost"
              style={{ width: 28, height: 28, padding: 0, borderRadius: 8 }}
              onClick={() => invoke("open_home_window")}
              title="Sejedah"
              aria-label="Open Sejedah"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 10.5 12 3l9 7.5" />
                <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
              </svg>
            </button>
            <button
              className="btn btn-ghost"
              style={{ width: 28, height: 28, padding: 0, borderRadius: 8 }}
              onClick={() => invoke("open_settings_window")}
              title={copy.settings}
              aria-label={copy.settings}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1Z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Hero next prayer card */}
        <div style={{ padding: "0 14px" }}>
          <div
            style={{
              background: "var(--hero-surface)",
              border: "1px solid rgba(255, 255, 255, 0.14)",
              borderRadius: 14,
              padding: "16px 18px",
              color: "#F3F1EB",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                fontSize: 10.5,
                fontWeight: 600,
                letterSpacing: "0.11em",
                color: "var(--accent-ring)",
                textTransform: "uppercase",
              }}
            >
              {state.phase === "deferred_for_call" && state.deferred_app_name
                ? copy.deferredCall(state.deferred_app_name)
                : next
                ? `${copy.nextLabel} · ${prayerName(next.id, lang)}${next.is_tomorrow ? ` (${copy.tomorrow})` : ""}`
                : copy.nextLabel}
            </div>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginTop: 6 }}>
              <div
                className="tabular"
                style={{ fontFamily: "var(--serif)", fontSize: 40, lineHeight: 1, letterSpacing: "-0.01em" }}
              >
                {next ? next.time_str : "--.--"}
              </div>
              {next && (
                <div style={{ fontSize: 12.5, color: "#AFC2B9", fontWeight: 500 }}>
                  {formatDurationShort(next.seconds_until, lang)}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Active re-lock reminder strip */}
        {state.pending_reminder && (
          <div
            style={{
              margin: "10px 14px 0",
              padding: "8px 11px",
              borderRadius: 10,
              background: "var(--accent-ring-soft)",
              border: "1px solid var(--accent-ring)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              fontSize: 11.5,
            }}
          >
            <span style={{ color: "var(--text)", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {copy.remindLater}: {prayerName(state.pending_reminder.prayer_id, lang)}{" "}
              {formatDurationShort(state.pending_reminder.seconds_until, lang)}
            </span>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ height: 24, padding: "0 8px", fontSize: 11, borderRadius: 6, flexShrink: 0 }}
              onClick={() => invoke("cancel_reminder")}
            >
              {copy.cancelReminder}
            </button>
          </div>
        )}

        {/* Today's schedule */}
        <div style={{ padding: "12px 14px 8px", flex: 1, minHeight: 0 }} className="scroll-y">
          <div className="card-group">
            {state.schedule.entries
              .filter((e) => e.is_prayer)
              .map((entry) => {
                const isNext = next && !next.is_tomorrow && next.id === entry.id;
                return (
                  <div
                    key={entry.id}
                    className="card-row"
                    style={{
                      padding: "9.5px 14px",
                      background: isNext ? "var(--brand-soft)" : "transparent",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ color: isNext ? "var(--brand)" : entry.completed ? "var(--brand)" : "var(--text3)", display: "flex" }}>
                        <PrayerIcon id={entry.id} size={16} />
                      </span>
                      <span
                        style={{
                          fontSize: 13.5,
                          fontWeight: isNext ? 600 : 500,
                          color: isNext ? "var(--brand)" : entry.enabled ? "var(--text)" : "var(--text3)",
                        }}
                      >
                        {prayerName(entry.id, lang)}
                      </span>
                      {entry.skipped_friday && (
                        <span style={{ fontSize: 10.5, color: "var(--text3)", background: "var(--surface-muted)", padding: "1px 6px", borderRadius: 6 }}>
                          {copy.fridaySkipped}
                        </span>
                      )}
                      {entry.completed && (
                        <span style={{ color: "var(--brand)", fontSize: 12, fontWeight: 600 }}>✓</span>
                      )}
                    </div>
                    <span
                      className="tabular"
                      style={{
                        fontSize: 13.5,
                        fontWeight: isNext ? 700 : 500,
                        color: isNext ? "var(--brand)" : entry.enabled ? "var(--text)" : "var(--text3)",
                      }}
                    >
                      {entry.time_str}
                    </span>
                  </div>
                );
              })}
          </div>

          {/* Quick toggle pills */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 10 }}>
            <button
              onClick={() => invoke("toggle_travel_mode")}
              style={{
                border: `1px solid ${state.settings.travel_mode ? "var(--brand)" : "var(--border)"}`,
                background: state.settings.travel_mode ? "var(--brand-soft)" : "var(--surface)",
                color: state.settings.travel_mode ? "var(--brand)" : "var(--text)",
                borderRadius: 11,
                padding: "8px 10px",
                fontSize: 12.5,
                fontWeight: 500,
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <div>{copy.travelMode}</div>
              <div style={{ fontSize: 10.5, color: state.settings.travel_mode ? "var(--brand)" : "var(--text3)", marginTop: 1 }}>
                {state.settings.travel_mode ? "ON" : "OFF"}
              </div>
            </button>
            <button
              onClick={() => invoke("toggle_pause_today")}
              style={{
                border: `1px solid ${state.paused_today ? "var(--gold)" : "var(--border)"}`,
                background: state.paused_today ? "#F4ECDB" : "var(--surface)",
                color: state.paused_today ? "#7F5D19" : "var(--text)",
                borderRadius: 11,
                padding: "8px 10px",
                fontSize: 12.5,
                fontWeight: 500,
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <div>{state.paused_today ? copy.resumeToday : copy.pauseToday}</div>
              <div style={{ fontSize: 10.5, color: state.paused_today ? "#8E6A20" : "var(--text3)", marginTop: 1 }}>
                {state.paused_today ? "PAUSED" : "ACTIVE"}
              </div>
            </button>
          </div>

          <button
            className="btn"
            style={{
              width: "100%",
              height: 36,
              marginTop: 9,
              fontSize: 12.5,
              fontWeight: 600,
              background: "var(--brand-soft)",
              color: "var(--brand)",
              borderColor: "transparent",
            }}
            onClick={() => invoke("trigger_full_flow_preview")}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7Z" />
            </svg>
            {copy.testFlow}
          </button>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "9px 14px",
            borderTop: "1px solid var(--border)",
            background: "var(--sidebar)",
          }}
        >
          <button
            className="btn btn-ghost"
            style={{ height: 30, padding: "0 10px", fontSize: 12.5 }}
            onClick={() => invoke("open_settings_window")}
          >
            {copy.settings}
          </button>
          <button
            className="btn btn-ghost"
            style={{ height: 30, padding: "0 10px", fontSize: 12.5, color: "var(--text2)" }}
            onClick={() => invoke("quit_app")}
          >
            {copy.quit}
          </button>
        </div>
      </div>
    </div>
  );
}
