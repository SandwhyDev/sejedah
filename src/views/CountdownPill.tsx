import { invoke } from "@tauri-apps/api/core";
import { usePrayNowState } from "../usePrayNow";
import { usePillAnimation } from "../usePillAnimation";
import { prayerName, t } from "../i18n";

export default function CountdownPill() {
  const [state] = usePrayNowState();
  const { animClass, dismissWithAnim } = usePillAnimation();
  const lang = state?.settings.language ?? "id";
  const copy = t(lang);
  const remaining = state?.headsup_remaining ?? 10;
  const prayerId = state?.active_prayer ?? "asr";
  const timeStr = state?.active_prayer_time_str ?? "";
  const snoozeMins = state?.settings.snooze_minutes ?? 5;

  const r = 21;
  const c = 2 * Math.PI * r;
  const progress = Math.max(0, Math.min(1, remaining / 10));
  const dashOffset = c * (1 - progress);

  return (
    <div className="pill-wrap">
      <div className={`pill-capsule ${animClass}`}>
        <div className="pill-ring">
          <svg
            width="50"
            height="50"
            viewBox="0 0 50 50"
            style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}
          >
            <circle cx="25" cy="25" r={r} fill="none" stroke="var(--accent-ring-soft)" strokeWidth="3.5" />
            <circle
              cx="25"
              cy="25"
              r={r}
              fill="none"
              stroke="var(--accent-ring)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={dashOffset}
              style={{ transition: "stroke-dashoffset 0.9s linear" }}
            />
          </svg>
          <span className="pill-ring-num tabular">{remaining}</span>
        </div>

        <div className="pill-body">
          <div className="pill-title">
            {prayerName(prayerId, lang)}
            {timeStr ? ` · ${timeStr}` : ""}
          </div>
          <div className="pill-sub">{copy.adzanIn(remaining)}</div>
        </div>

        <button
          className="pill-snooze"
          onClick={() => dismissWithAnim(() => invoke("snooze_countdown", { minutes: snoozeMins }))}
        >
          {copy.snooze(snoozeMins)}
        </button>
      </div>
    </div>
  );
}
