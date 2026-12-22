import { invoke } from "@tauri-apps/api/core";
import { usePrayNowState } from "../usePrayNow";
import { usePillAnimation } from "../usePillAnimation";
import { t } from "../i18n";

export default function FastingPill() {
  const [state] = usePrayNowState();
  const { animClass, dismissWithAnim } = usePillAnimation();
  const lang = state?.settings.language ?? "id";
  const copy = t(lang);
  const isDay = state?.fasting_notif_kind === "day";
  const h = state?.today_hijri;

  const title = isDay ? copy.ayyamulBidhDayTitle : copy.ayyamulBidhEveTitle;
  const body = isDay ? copy.ayyamulBidhDayBody : copy.ayyamulBidhEveBody;
  const hijriStr = h
    ? `${h.day} ${lang === "id" ? h.month_name_id : h.month_name_en} ${h.year} ${lang === "id" ? "H" : "AH"}`
    : "";

  return (
    <div className="pill-wrap">
      <div
        className={`pill-capsule ${animClass}`}
        style={{ cursor: "pointer" }}
        onClick={() => dismissWithAnim(() => invoke("dismiss_fasting_pill"))}
        title={lang === "id" ? "Klik untuk menutup" : "Click to dismiss"}
      >
        <div
          className="pill-check-badge"
          style={{ width: 52, height: 52, background: "var(--accent-ring-soft)" }}
        >
          {/* Full moon icon symbolizing Ayyamul Bidh (the bright white days) */}
          <svg width="24" height="24" viewBox="0 0 24 24" fill="var(--accent-ring)">
            <circle cx="12" cy="12" r="7" />
          </svg>
        </div>

        <div className="pill-body">
          <div className="pill-title" style={{ fontSize: 15 }}>
            {title}
            {hijriStr ? ` · ${hijriStr}` : ""}
          </div>
          <div className="pill-sub" style={{ whiteSpace: "normal", lineHeight: 1.32, marginTop: 2 }}>
            {body}
          </div>
        </div>
      </div>
    </div>
  );
}
