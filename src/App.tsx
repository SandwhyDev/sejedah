import { useState } from "react";
import {
  APP_NAME,
  APP_VERSION,
  MACOS_DOWNLOAD_URL,
  MACOS_INSTALLER_FILENAME,
  WINDOWS_DOWNLOAD_URL,
  WINDOWS_INSTALLER_FILENAME,
} from "./config";
import { COPY, Lang } from "./data";
import { PlatformIcon, SejedahMark } from "./components/Icons";
import LivePreview from "./components/LivePreview";

export default function App() {
  const [lang, setLang] = useState<Lang>("id");
  const copy = COPY[lang];

  return (
    <div className="site">
      <div className="site-aurora" aria-hidden="true">
        <span className="site-orb site-orb-1" />
        <span className="site-orb site-orb-2" />
      </div>

      {/* Navigation */}
      <header className="nav">
        <a href="#" className="nav-brand">
          <SejedahMark size={28} />
          <span className="nav-word">{APP_NAME}</span>
        </a>

        <nav className="nav-links" aria-label="Primary">
          <a href="#preview">{copy.navPreview}</a>
          <a href="#flow">{copy.navFlow}</a>
          <a href="#download">{copy.navDownload}</a>
        </nav>

        <div className="nav-actions">
          <div className="lang-toggle" role="group" aria-label="Language">
            <button
              type="button"
              className={lang === "id" ? "active" : ""}
              onClick={() => setLang("id")}
            >
              ID
            </button>
            <button
              type="button"
              className={lang === "en" ? "active" : ""}
              onClick={() => setLang("en")}
            >
              EN
            </button>
          </div>
          <a className="btn-nav" href="#download">
            {copy.navCta}
          </a>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="hero">
          <h1 className="hero-title">{copy.heroTitle}</h1>
          <p className="hero-lead">{copy.heroLead}</p>

          <div className="hero-cta-row">
            <a
              className="btn-primary"
              href={WINDOWS_DOWNLOAD_URL}
              download={WINDOWS_INSTALLER_FILENAME}
            >
              <PlatformIcon id="windows" size={18} />
              <span>{copy.heroDownloadWin}</span>
            </a>
            <a
              className="btn-secondary"
              href={MACOS_DOWNLOAD_URL}
              download={MACOS_INSTALLER_FILENAME}
            >
              <PlatformIcon id="macos" size={18} />
              <span>{copy.heroDownloadMac}</span>
            </a>
          </div>
          <p className="hero-meta">{copy.heroMeta}</p>
        </section>

        {/* Interactive App Preview Centerpiece */}
        <section id="preview" className="section-preview">
          <LivePreview lang={lang} />
        </section>

        {/* Chronological 4-step pause flow */}
        <section id="flow" className="section-block">
          <div className="section-intro">
            <h2>{copy.flowTitle}</h2>
            <p>{copy.flowLead}</p>
          </div>

          <ol className="flow-list">
            {copy.steps.map((step, i) => (
              <li key={step.title} className="flow-item">
                <span className="flow-num">{i + 1}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Editorial principles grid */}
        <section className="section-block">
          <div className="section-intro">
            <h2>{copy.principlesTitle}</h2>
          </div>

          <div className="principles-grid">
            {copy.principles.map((item) => (
              <article key={item.title} className="principle-item">
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Download & Platform Availability */}
        <section id="download" className="section-block download-section">
          <div className="section-intro">
            <h2>{copy.dlTitle}</h2>
            <p>{copy.dlLead}</p>
          </div>

          <div className="download-grid">
            <div className="download-windows">
              <div className="dl-win-info">
                <div className="dl-win-top">
                  <span className="dl-icon-wrap">
                    <PlatformIcon id="windows" size={24} />
                  </span>
                  <span className="badge-live">{copy.winBadge}</span>
                </div>
                <h3>{copy.winTitle}</h3>
                <p>{copy.winDesc}</p>
                <span className="dl-meta">{copy.winMeta}</span>
              </div>
              <a
                className="btn-primary btn-dl-large"
                href={WINDOWS_DOWNLOAD_URL}
                download={WINDOWS_INSTALLER_FILENAME}
              >
                <PlatformIcon id="windows" size={18} />
                <span>{copy.winBtn}</span>
              </a>
            </div>

            <div className="download-windows">
              <div className="dl-win-info">
                <div className="dl-win-top">
                  <span className="dl-icon-wrap">
                    <PlatformIcon id="macos" size={24} />
                  </span>
                  <span className="badge-live">{copy.macBadge}</span>
                </div>
                <h3>{copy.macTitle}</h3>
                <p>{copy.macDesc}</p>
                <span className="dl-meta">{copy.macMeta}</span>
                <p className="dl-note">{copy.macNote}</p>
              </div>
              <a
                className="btn-primary btn-dl-large"
                href={MACOS_DOWNLOAD_URL}
                download={MACOS_INSTALLER_FILENAME}
              >
                <PlatformIcon id="macos" size={18} />
                <span>{copy.macBtn}</span>
              </a>
            </div>
          </div>

          <div className="platform-list">
            {copy.otherPlatforms.map((plat) => (
              <div key={plat.id} className="platform-row">
                <div className="platform-id">
                  <span className="platform-icon">
                    <PlatformIcon id={plat.id} size={20} />
                  </span>
                  <div>
                    <div className="platform-name">{plat.name}</div>
                    <div className="platform-desc">{plat.desc}</div>
                  </div>
                </div>
                <span className="badge-soon">{copy.soonBadge}</span>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-brand">
          <SejedahMark size={24} />
          <div>
            <strong>{APP_NAME}</strong>
            <span>{copy.footerTagline}</span>
          </div>
        </div>
        <div className="footer-right">
          <p>{copy.footerCredits}</p>
          <p className="footer-copy">
            © 2026 {APP_NAME} · v{APP_VERSION}
          </p>
        </div>
      </footer>
    </div>
  );
}
