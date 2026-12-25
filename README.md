# Sejedah

> *Saat sholatmu terjaga, hidupmu pun ditata.*  
> A lightweight, offline-first prayer-time pause app for Windows and macOS.

## Repository Structure

- **`main` branch** — Official Sejedah landing page and live interactive prayer-time preview (Vite + React + TypeScript).
- **[`desktop` branch](https://github.com/SandwhyDev/sejedah/tree/desktop)** — Sejedah Desktop source code for Windows & macOS (Rust + Tauri v2 + React/TypeScript).

## Key Features

- **100% Offline & Private** — local prayer-time calculation (Kemenag RI, JAKIM, MUIS, MWL, Umm al-Qura, ISNA, Egyptian, Karachi, Dubai, Qatar) with no accounts, ads, or tracking.
- **Calm Prayer Flow** — 10-second countdown banner, adzan with automatic media pause & call deferral, Mihrab Sanctuary lock screen, and welcome-back card.
- **Remind Later & Re-lock** — postpone 10/20/30 minutes (or custom 1–60 minutes) with mandatory hold-to-confirm on the lock screen.
- **Manual Prayer Tracker & Hijri Calendar** — days reaching 5/5 completed prayers highlight green, with Ayyamul Bidh fasting reminders.

## Privacy Policy

Sejedah computes and stores all schedules, settings, and prayer logs locally on your device. No telemetry, analytics, or personal data are transmitted to external servers.

## Code Signing

Free code signing provided by [SignPath.io](https://signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).

See [`CODE_SIGNING.md`](CODE_SIGNING.md) for the full code signing policy and team roles.

## License

Licensed under the [MIT License](LICENSE).
