# Code Signing Policy

Free code signing provided by [SignPath.io](https://signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).

## Team Roles

- **Committers & Reviewers:** `SandwhyDev` (project maintainer)
- **Approvers:** `SandwhyDev` (project maintainer)

All release binaries submitted for signing are reviewed and approved before publication.

## Build Transparency

- All Windows release binaries intended for SignPath signing are built directly from this public repository on the [`desktop`](https://github.com/SandwhyDev/sejedah/tree/desktop) branch using GitHub Actions (`.github/workflows/build-windows.yml`).
- No locally compiled binaries are submitted to SignPath.
- Source code is licensed under the OSI-approved **MIT License** ([`LICENSE`](LICENSE)).

## Privacy Policy

This program will **not** transfer any information to other networked systems unless specifically requested by the user or the person installing or operating it.

- Prayer times, Hijri dates, settings, and daily prayer checklists are computed and stored **100% locally** on the user's device.
- Sejedah contains **no accounts, no advertisements, no analytics, and no tracking**.
- Network requests occur only if the user explicitly triggers an update check (GitHub Releases) or downloads an installer from the official website/GitHub.

## Security & Integrity

- All bundled third-party components are open source or permissive CC0/MIT assets:
  - Prayer time calculation: BatoulApps Adhan algorithm (MIT)
  - Default adzan recording: "Beautiful adhan" by Adam-synagda (CC0, Wikimedia Commons)
  - Typography: Instrument Serif (SIL Open Font License)
- No closed-source or proprietary modules are bundled.
