# Panduan Rilis & Auto-Update Sejedah

Sejedah sudah dilengkapi **Tauri v2 Auto-Updater** (`tauri-plugin-updater` + `tauri-plugin-process`). Pengguna dapat mengeklik **Pengaturan → Tentang → Periksa pembaruan** untuk mengunduh & memasang versi baru langsung dari dalam aplikasi.

## Persiapan Sekali Saja (GitHub Repository)
1. Repository GitHub: **`SandwhyDev/sejedah`** (branch `desktop` berisi source code aplikasi Windows & macOS; branch `main` berisi website).
2. Buka **Settings → Secrets and variables → Actions → New repository secret**, lalu tambahkan:
   - `TAURI_SIGNING_PRIVATE_KEY`: isi seluruh teks dari file private key updater *(JANGAN commit file ini ke Git!)*
   - `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`: kosongkan jika kunci tidak berpassword.
   - *(Opsional, setelah disetujui SignPath Foundation)*:
     - `SIGNPATH_ORGANIZATION_ID`: Organization ID dari portal SignPath.
     - `SIGNPATH_API_TOKEN`: CI API Token dari akun SignPath dengan izin submit ke policy `release-signing`.

## Build Windows & SignPath Foundation
Workflow [`.github/workflows/build-windows.yml`](.github/workflows/build-windows.yml) otomatis:
1. Menjalankan `cargo test` dan membangun `Sejedah_<versi>_x64-setup.exe` di runner `windows-latest`.
2. Mengunggah artifact unsigned `sejedah-windows-installer` agar transparan dan dapat diperiksa.
3. Jika secret `SIGNPATH_ORGANIZATION_ID` dan `SIGNPATH_API_TOKEN` sudah terisi, workflow otomatis mengirim permintaan code signing ke SignPath Foundation, mengunggah artifact bertanda tangan, dan menerbitkannya ke GitHub Releases.

## Cara Merilis Versi Baru (Contoh `v1.0.1`)
1. Naikkan nomor versi di 3 file berikut:
   - `package.json` (`"version": "1.0.1"`)
   - `src-tauri/tauri.conf.json` (`"version": "1.0.1"`)
   - `src-tauri/Cargo.toml` (`version = "1.0.1"`)
2. Commit & push tag:
   ```powershell
   git add .
   git commit -m "chore: release v1.0.1"
   git tag v1.0.1
   git push origin desktop --tags
   ```
3. GitHub Actions (`.github/workflows/release.yml` / `build-windows.yml`) akan otomatis membangun installer & menerbitkan rilis.
4. Pengguna Sejedah tinggal klik **Periksa pembaruan → Unduh & Pasang** dari dalam UI!
