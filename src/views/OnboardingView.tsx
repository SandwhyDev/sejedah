import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { usePrayNowState } from "../usePrayNow";
import { CITIES } from "../cities";
import { formatDateLong, METHODS, prayerName, t, THEMES } from "../i18n";
import { AppSettings, CalculationMethod, DailySchedule, Madhab, Strictness, ThemeId } from "../types";
import { HayyaMark, PrayerIcon, ThemeSwatch } from "../icons";
import WindowTitleBar from "../components/WindowTitleBar";
import AmbientBg from "../components/AmbientBg";

export default function OnboardingView() {
  const [state] = usePrayNowState();
  const [draft, setDraft] = useState<AppSettings | null>(null);
  const [step, setStep] = useState(1);
  const [cityQuery, setCityQuery] = useState("");
  const [preview, setPreview] = useState<DailySchedule | null>(null);
  const totalSteps = 4;

  useEffect(() => {
    if (state && !draft) {
      setDraft(structuredClone(state.settings));
    }
  }, [state, draft]);

  useEffect(() => {
    if (!draft) return;
    document.documentElement.setAttribute("data-theme", draft.theme ?? "ocean");
  }, [draft?.theme]);

  useEffect(() => {
    if (!draft) return;
    invoke<DailySchedule>("preview_schedule", {
      lat: draft.latitude,
      lon: draft.longitude,
      method: draft.method,
      madhab: draft.madhab,
      nudges: draft.nudges,
    })
      .then(setPreview)
      .catch(console.error);
  }, [draft?.latitude, draft?.longitude, draft?.method, draft?.madhab]);

  if (!draft) {
    return (
      <div className="app-shell" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
        <AmbientBg />
        <WindowTitleBar title="Sejedah" />
        <div style={{ flex: 1, display: "grid", placeItems: "center", color: "var(--text2)" }}>Loading…</div>
      </div>
    );
  }

  const lang = draft.language;
  const copy = t(lang);
  const methodMeta = METHODS.find((m) => m.id === draft.method) ?? METHODS[0];
  const filteredCities = CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(cityQuery.toLowerCase()) ||
      c.country.toLowerCase().includes(cityQuery.toLowerCase())
  ).slice(0, 12);

  const finish = () => {
    invoke("complete_onboarding", { settings: draft });
  };

  return (
    <div className="app-shell" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <AmbientBg />
      <WindowTitleBar title={lang === "id" ? "Selamat datang di Sejedah" : "Welcome to Sejedah"} />
      {/* Body */}
      <div style={{ flex: 1, padding: "24px 48px 24px", overflowY: "auto" }} className="scroll-y">
        {step === 1 && (
          <div style={{ maxWidth: 520 }}>
            <div style={{ marginBottom: 20 }}>
              <HayyaMark size={52} />
            </div>
            <h1 style={{ fontFamily: "var(--serif)", fontSize: 44, fontWeight: 400, lineHeight: 1.05, letterSpacing: "-0.015em" }}>
              {copy.obTitle1}
            </h1>
            <p style={{ marginTop: 10, fontSize: 15, color: "var(--text2)", lineHeight: 1.5 }}>{copy.obSub1}</p>

            <div className="card-group" style={{ marginTop: 28 }}>
              <button
                className="card-row"
                style={{ width: "100%", border: "none", background: draft.language === "id" ? "var(--brand-soft)" : "transparent", cursor: "pointer", textAlign: "left" }}
                onClick={() => setDraft({ ...draft, language: "id" })}
              >
                <div>
                  <div className="row-label">Bahasa Indonesia</div>
                  <div className="row-desc">Subuh, Dzuhur, Ashar, Maghrib, Isya</div>
                </div>
                <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${draft.language === "id" ? "var(--brand)" : "var(--border-strong)"}`, background: draft.language === "id" ? "var(--brand)" : "transparent", boxShadow: draft.language === "id" ? "inset 0 0 0 3px #fff" : "none" }} />
              </button>
              <button
                className="card-row"
                style={{ width: "100%", border: "none", borderTop: "1px solid var(--border)", background: draft.language === "en" ? "var(--brand-soft)" : "transparent", cursor: "pointer", textAlign: "left" }}
                onClick={() => setDraft({ ...draft, language: "en" })}
              >
                <div>
                  <div className="row-label">English</div>
                  <div className="row-desc">Fajr, Dhuhr, Asr, Maghrib, Isha</div>
                </div>
                <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${draft.language === "en" ? "var(--brand)" : "var(--border-strong)"}`, background: draft.language === "en" ? "var(--brand)" : "transparent", boxShadow: draft.language === "en" ? "inset 0 0 0 3px #fff" : "none" }} />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h1 style={{ fontFamily: "var(--serif)", fontSize: 42, fontWeight: 400, lineHeight: 1.06, letterSpacing: "-0.015em" }}>
              {copy.obTitle2}
            </h1>
            <p style={{ marginTop: 8, fontSize: 15, color: "var(--text2)" }}>{copy.obSub2}</p>

            <input
              className="pn-input"
              placeholder={lang === "id" ? "Cari kota (cth: Jakarta, Bandung, Yogyakarta)…" : "Search city (e.g. Jakarta, Singapore, London)…"}
              value={cityQuery}
              onChange={(e) => setCityQuery(e.target.value)}
              style={{ width: "100%", marginTop: 22, padding: "10px 14px", background: "var(--surface)" }}
            />

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 8,
                marginTop: 14,
              }}
            >
              {filteredCities.map((c) => {
                const active = draft.city_name === c.name;
                return (
                  <button
                    key={`${c.name}-${c.country}`}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        city_name: c.name,
                        latitude: c.lat,
                        longitude: c.lon,
                      })
                    }
                    style={{
                      border: `1px solid ${active ? "var(--brand)" : "var(--border)"}`,
                      background: active ? "var(--brand-soft)" : "var(--surface)",
                      borderRadius: 12,
                      padding: "10px 12px",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: active ? "var(--brand)" : "var(--text)" }}>
                      {c.name}
                    </div>
                    <div style={{ fontSize: 11.5, color: "var(--text2)", marginTop: 1 }}>{c.country}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h1 style={{ fontFamily: "var(--serif)", fontSize: 42, fontWeight: 400, lineHeight: 1.06, letterSpacing: "-0.015em" }}>
              {copy.obTitle3}
            </h1>
            <p style={{ marginTop: 8, fontSize: 15, color: "var(--text2)" }}>{copy.obSub3}</p>

            <div className="card-group" style={{ marginTop: 22 }}>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.method}</div>
                  <div className="row-desc">{lang === "id" ? methodMeta.descId : methodMeta.descEn}</div>
                </div>
                <select
                  className="pn-select"
                  value={draft.method}
                  onChange={(e) => setDraft({ ...draft, method: e.target.value as CalculationMethod })}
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
                  <div className="row-desc">
                    {lang === "id" ? "Mayoritas mazhab menggunakan Standar" : "Most schools use Standard"}
                  </div>
                </div>
                <div className="segmented">
                  <button
                    className={draft.madhab === "Shafi" ? "active" : ""}
                    onClick={() => setDraft({ ...draft, madhab: "Shafi" as Madhab })}
                  >
                    {copy.shafi}
                  </button>
                  <button
                    className={draft.madhab === "Hanafi" ? "active" : ""}
                    onClick={() => setDraft({ ...draft, madhab: "Hanafi" as Madhab })}
                  >
                    {copy.hanafi}
                  </button>
                </div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 24,
                marginBottom: 10,
                fontSize: 11.5,
              }}
            >
              <span style={{ fontWeight: 600, letterSpacing: "0.08em", color: "var(--text2)" }}>
                {copy.todayIn(draft.city_name)}
              </span>
              <span style={{ color: "var(--text3)" }}>{formatDateLong(lang)}</span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 9 }}>
              {(preview?.entries ?? []).map((e) => (
                <div
                  key={e.id}
                  style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: 13,
                    padding: "14px 6px",
                    textAlign: "center",
                    opacity: e.is_prayer ? 1 : 0.62,
                  }}
                >
                  <div style={{ color: e.is_prayer ? "var(--brand)" : "var(--text3)", display: "flex", justifyContent: "center" }}>
                    <PrayerIcon id={e.id} size={18} />
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 7 }}>{prayerName(e.id, lang)}</div>
                  <div
                    className="tabular"
                    style={{
                      fontSize: 16,
                      fontWeight: 600,
                      color: e.is_prayer ? "var(--text)" : "var(--text3)",
                      marginTop: 4,
                    }}
                  >
                    {e.time_str}
                  </div>
                </div>
              ))}
            </div>
            <p style={{ marginTop: 12, fontSize: 12.5, color: "var(--text3)" }}>{copy.sunriseNote}</p>
          </div>
        )}

        {step === 4 && (
          <div>
            <h1 style={{ fontFamily: "var(--serif)", fontSize: 42, fontWeight: 400, lineHeight: 1.06, letterSpacing: "-0.015em" }}>
              {copy.obTitle4}
            </h1>
            <p style={{ marginTop: 8, fontSize: 15, color: "var(--text2)" }}>{copy.obSub4}</p>

            <div className="card-group" style={{ marginTop: 24 }}>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.strictness}</div>
                  <div className="row-desc">{copy.strictDesc[draft.strictness]}</div>
                </div>
                <div className="segmented">
                  {(["gentle", "firm", "strict"] as Strictness[]).map((s) => (
                    <button
                      key={s}
                      className={draft.strictness === s ? "active" : ""}
                      onClick={() => setDraft({ ...draft, strictness: s })}
                    >
                      {s === "gentle" ? copy.gentle : s === "firm" ? copy.firm : copy.strict}
                    </button>
                  ))}
                </div>
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.defaultLockDuration}</div>
                  <div className="row-desc">{copy.minutes(draft.default_lock_minutes)}</div>
                </div>
                <input
                  type="range"
                  className="pn-range"
                  min={2}
                  max={15}
                  value={draft.default_lock_minutes}
                  onChange={(e) => setDraft({ ...draft, default_lock_minutes: Number(e.target.value) })}
                  style={{ width: 170 }}
                />
              </div>
              <div className="card-row">
                <div>
                  <div className="row-label">{copy.launchAtLogin}</div>
                  <div className="row-desc">{copy.launchAtLoginDesc}</div>
                </div>
                <button
                  className={`switch ${draft.launch_at_login ? "on" : ""}`}
                  onClick={() => setDraft({ ...draft, launch_at_login: !draft.launch_at_login })}
                />
              </div>
            </div>

            <div className="group-eyebrow" style={{ marginTop: 22 }}>{copy.grpTheme}</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
              {THEMES.map((th) => {
                const active = (draft.theme ?? "ocean") === th.id;
                return (
                  <button
                    key={th.id}
                    onClick={() => setDraft({ ...draft, theme: th.id as ThemeId })}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 9,
                      padding: "9px 11px",
                      borderRadius: 11,
                      border: `1.5px solid ${active ? "var(--brand)" : "var(--border)"}`,
                      background: active ? "var(--brand-soft)" : "var(--surface)",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <ThemeSwatch id={`ob-${th.id}`} swatch={th.swatch} accent={th.accent} size={22} />
                    <span style={{ fontSize: 12.5, fontWeight: active ? 600 : 500, color: active ? "var(--brand)" : "var(--text)" }}>
                      {lang === "id" ? th.labelId : th.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Footer matching times.jpg */}
      <div
        style={{
          borderTop: "1px solid var(--border)",
          padding: "16px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "var(--sidebar)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                style={{
                  height: 6,
                  width: i === step ? 20 : 6,
                  borderRadius: 999,
                  background: i <= step ? "var(--brand)" : "var(--border-strong)",
                  transition: "all 0.2s ease",
                }}
              />
            ))}
          </div>
          <span style={{ fontSize: 12.5, color: "var(--text3)" }}>{copy.stepOf(step, totalSteps)}</span>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          {step > 1 && (
            <button className="btn btn-secondary" onClick={() => setStep(step - 1)}>
              {copy.back}
            </button>
          )}
          {step < totalSteps ? (
            <button className="btn btn-primary" onClick={() => setStep(step + 1)}>
              {copy.continue}
            </button>
          ) : (
            <button className="btn btn-primary" onClick={finish}>
              {copy.finish}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
