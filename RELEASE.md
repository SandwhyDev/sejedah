# Panduan Rilis & Auto-Update Hayya

Hayya sudah dilengkapi **Tauri v2 Auto-Updater** (`tauri-plugin-updater` + `tauri-plugin-process`). Pengguna dapat mengeklik **Pengaturan → Tentang → Periksa pembaruan** untuk mengunduh & memasang versi baru langsung dari dalam aplikasi.

## Persiapan Sekali Saja (GitHub Repository)
1. Buat repository GitHub **`SandwhyDev/hayya`** (atau ubah URL `endpoints` di `src-tauri/tauri.conf.json` sesuai nama repo Anda).
2. Buka **Settings → Secrets and variables → Actions → New repository secret**, lalu tambahkan:
   - `TAURI_SIGNING_PRIVATE_KEY`: isi seluruh teks dari file `C:\Users\siswa\.tauri\hayya.key` *(JANGAN commit file ini ke Git!)*
   - `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`: kosongkan (atau isi jika suatu saat Anda membuat kunci berpassword).
3. Push folder proyek ini ke GitHub.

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
   git push origin main --tags
   ```
3. GitHub Actions (`.github/workflows/release.yml`) akan otomatis:
   - Build `Hayya_1.0.1_x64-setup.exe`
   - Menandatangani file dengan private key Anda
   - Membuat GitHub Release & mengunggah `latest.json`
4. Pengguna Hayya tinggal klik **Periksa pembaruan → Unduh & Pasang** dari dalam UI!
