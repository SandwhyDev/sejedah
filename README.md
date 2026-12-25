# Sejedah Desktop (Windows & macOS)

> *Saat sholatmu terjaga, hidupmu pun ditata.*  
> A lightweight, offline-first desktop app that plays adzan, pauses active media, and gently rests your screen when prayer time arrives.

Sejedah (*Sejenak Jeda + Sajadah*) is built with **Rust**, **Tauri v2**, and **React / TypeScript**.

## Features

- **100% Offline & Private** — prayer times are calculated locally using Kemenag RI, JAKIM, MUIS, MWL, Umm al-Qura, ISNA, Egyptian, Karachi, Dubai, and Qatar methods. No accounts, no ads, no tracking.
- **Calm 4-step prayer flow** — 10-second top countdown banner → adzan + automatic media pause (and automatic call/mic deferral) → Mihrab Sanctuary lock screen → welcome-back card.
- **Remind later & re-lock** — postpone for 10, 20, or 30 minutes (or custom 1–60 minutes) with mandatory hold-to-confirm on the lock screen, plus a status banner to cancel anytime.
- **Manual prayer tracker & Hijri calendar** — prayers are never auto-checked. Days with all 5 obligatory prayers completed light up emerald green, alongside Ayyamul Bidh fasting reminders (13–15 Hijri).
- **Lightweight** — ~3.4 MB Windows installer, low idle CPU and memory footprint.
- **8 calm themes**, bilingual UI (**Bahasa Indonesia** & **English**), custom lock messages, rotating Qur'an verses & Sahih Hadith, and interactive dzikir counters.

## Build from Source

Prerequisites: [Node.js 20+](https://nodejs.org/), [Rust (stable)](https://rustup.rs/), and [Tauri v2 platform prerequisites](https://v2.tauri.app/start/prerequisites/).

```bash
npm ci
cargo test --manifest-path src-tauri/Cargo.toml
npm run tauri build
```

For Windows CI (NSIS installer without local updater signing key):

```bash
npx tauri build --bundles nsis --config src-tauri/tauri.windows.ci.conf.json
```

## Automated Builds

- **Windows NSIS Installer:** [`.github/workflows/build-windows.yml`](.github/workflows/build-windows.yml)
- **macOS Universal DMG (Apple Silicon & Intel):** [`.github/workflows/build-macos.yml`](.github/workflows/build-macos.yml)

## Code Signing

Free code signing provided by [SignPath.io](https://signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).

See [`CODE_SIGNING.md`](CODE_SIGNING.md) for our code signing policy, team roles, and privacy commitment.

## License

Licensed under the [MIT License](LICENSE).

## Credits

- Prayer time algorithm: BatoulApps Adhan (MIT)
- Default adzan audio: "Beautiful adhan" by Adam-synagda (CC0, Wikimedia Commons)
- Display typography: Instrument Serif (SIL Open Font License)
