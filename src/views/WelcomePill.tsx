import { invoke } from "@tauri-apps/api/core";
import { usePrayNowState } from "../usePrayNow";
import { usePillAnimation } from "../usePillAnimation";
import { prayerName, t } from "../i18n";

export default function WelcomePill() {
  const [state] = usePrayNowState();
  const { animClass, dismissWithAnim } = usePillAnimation();
  const lang = state?.settings.language ?? "id";
  const copy = t(lang);
  const doneId = state?.welcome_completed_prayer ?? "asr";
  const next = state?.next_prayer;

  return (
    <div className="pill-wrap">
      <div
        className={`pill-capsule ${animClass}`}
        style={{ cursor: "pointer" }}
        onClick={() => dismissWithAnim(() => invoke("dismiss_welcome_pill"))}
        title={lang === "id" ? "Klik untuk menutup" : "Click to dismiss"}
      >
        <div className="pill-check-badge">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-ring)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 13l4.5 4.5L19 7.5" />
          </svg>
        </div>

        <div className="pill-body">
          <div className="pill-title">{copy.welcomeBack(prayerName(doneId, lang))}</div>
          {next && (
            <div className="pill-sub">
              {copy.nextIs(prayerName(next.id, lang), next.time_str)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
