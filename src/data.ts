export type Lang = "id" | "en";

export type ThemeId =
  | "ocean"
  | "emerald"
  | "crimson"
  | "amethyst"
  | "amber"
  | "teal"
  | "rose"
  | "slate";

export interface ThemeSpec {
  id: ThemeId;
  labelId: string;
  labelEn: string;
  swatch: string;
  accent: string;
  heroTop: string;
  heroBottom: string;
  baseTop: string;
  baseBottom: string;
  orb1: string;
  orb2: string;
  orb3: string;
  soft: string;
}

export const THEMES: ThemeSpec[] = [
  {
    id: "ocean",
    labelId: "Biru Fajar",
    labelEn: "Fajr Blue",
    swatch: "#1a3f66",
    accent: "#e8c987",
    heroTop: "#20466e",
    heroBottom: "#0e2036",
    baseTop: "#0c1d33",
    baseBottom: "#06101e",
    orb1: "rgba(68, 144, 224, 0.44)",
    orb2: "rgba(38, 108, 182, 0.36)",
    orb3: "rgba(232, 201, 135, 0.20)",
    soft: "rgba(232, 201, 135, 0.16)",
  },
  {
    id: "emerald",
    labelId: "Hijau",
    labelEn: "Emerald",
    swatch: "#1f5a4a",
    accent: "#e2c27a",
    heroTop: "#235445",
    heroBottom: "#102820",
    baseTop: "#0b241d",
    baseBottom: "#06130f",
    orb1: "rgba(54, 184, 140, 0.42)",
    orb2: "rgba(30, 124, 98, 0.35)",
    orb3: "rgba(226, 194, 122, 0.20)",
    soft: "rgba(226, 194, 122, 0.16)",
  },
  {
    id: "crimson",
    labelId: "Merah",
    labelEn: "Crimson",
    swatch: "#8f2433",
    accent: "#f0c99a",
    heroTop: "#73202d",
    heroBottom: "#2b0c12",
    baseTop: "#2f0b15",
    baseBottom: "#16050a",
    orb1: "rgba(226, 72, 104, 0.42)",
    orb2: "rgba(154, 34, 62, 0.35)",
    orb3: "rgba(240, 201, 154, 0.20)",
    soft: "rgba(240, 201, 154, 0.16)",
  },
  {
    id: "amethyst",
    labelId: "Ungu",
    labelEn: "Amethyst",
    swatch: "#5b367c",
    accent: "#e4cbf5",
    heroTop: "#4f2f70",
    heroBottom: "#1d102c",
    baseTop: "#220d47",
    baseBottom: "#100522",
    orb1: "rgba(196, 76, 240, 0.40)",
    orb2: "rgba(112, 48, 206, 0.34)",
    orb3: "rgba(228, 203, 245, 0.20)",
    soft: "rgba(228, 203, 245, 0.16)",
  },
  {
    id: "amber",
    labelId: "Emas",
    labelEn: "Amber",
    swatch: "#8c5a1e",
    accent: "#f2d59b",
    heroTop: "#6d4618",
    heroBottom: "#291807",
    baseTop: "#2c1806",
    baseBottom: "#140b03",
    orb1: "rgba(232, 152, 54, 0.40)",
    orb2: "rgba(154, 94, 26, 0.34)",
    orb3: "rgba(242, 213, 155, 0.20)",
    soft: "rgba(242, 213, 155, 0.16)",
  },
  {
    id: "teal",
    labelId: "Toska",
    labelEn: "Teal",
    swatch: "#176066",
    accent: "#a8e4e0",
    heroTop: "#17565d",
    heroBottom: "#0a262a",
    baseTop: "#082529",
    baseBottom: "#041215",
    orb1: "rgba(42, 192, 200, 0.42)",
    orb2: "rgba(24, 122, 134, 0.35)",
    orb3: "rgba(168, 228, 224, 0.20)",
    soft: "rgba(168, 228, 224, 0.16)",
  },
  {
    id: "rose",
    labelId: "Merah Muda",
    labelEn: "Rose",
    swatch: "#943b5c",
    accent: "#f6c9d8",
    heroTop: "#752c48",
    heroBottom: "#2b101b",
    baseTop: "#310d1e",
    baseBottom: "#16050d",
    orb1: "rgba(238, 88, 148, 0.42)",
    orb2: "rgba(158, 48, 98, 0.34)",
    orb3: "rgba(246, 201, 216, 0.20)",
    soft: "rgba(246, 201, 216, 0.16)",
  },
  {
    id: "slate",
    labelId: "Abu Malam",
    labelEn: "Slate",
    swatch: "#334155",
    accent: "#cbd5e1",
    heroTop: "#354459",
    heroBottom: "#111827",
    baseTop: "#151d2a",
    baseBottom: "#0b0f16",
    orb1: "rgba(114, 144, 186, 0.38)",
    orb2: "rgba(66, 88, 118, 0.32)",
    orb3: "rgba(203, 213, 225, 0.18)",
    soft: "rgba(203, 213, 225, 0.16)",
  },
];

export const REMINDERS = [
  {
    ar: "أَيُّ الْعَمَلِ أَحَبُّ إِلَى اللَّهِ؟ قَالَ: «الصَّلَاةُ عَلَى وَقْتِهَا»",
    id: "“Amalan apakah yang paling dicintai Allah?” Beliau menjawab: “Sholat tepat pada waktunya.”",
    en: "“Which deed is most beloved to Allah?” He said: “Prayer offered at its proper time.”",
    sourceId: "HR. Bukhari no. 527 · Muslim no. 85",
    sourceEn: "Sahih al-Bukhari 527 · Muslim 85",
  },
  {
    ar: "إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا",
    id: "“Sesungguhnya sholat itu adalah kewajiban yang ditentukan waktunya atas orang-orang yang beriman.”",
    en: "“Indeed, prayer has been decreed upon the believers a decree of specified times.”",
    sourceId: "QS. An-Nisa (4): 103",
    sourceEn: "Qur’an 4:103",
  },
  {
    ar: "يَا بِلَالُ، أَقِمِ الصَّلَاةَ، أَرِحْنَا بِهَا",
    id: "“Wahai Bilal, kumandangkanlah iqamah sholat, tenangkanlah hati kami dengannya.”",
    en: "“O Bilal, call the iqamah for prayer; bring us comfort through it.”",
    sourceId: "HR. Abu Dawud no. 4985 (Shahih)",
    sourceEn: "Sunan Abi Dawud 4985 (Sahih)",
  },
];

export const SAMPLE_PRAYERS = [
  { id: "fajr", labelId: "Subuh", labelEn: "Fajr", time: "04.14", isPrayer: true },
  { id: "sunrise", labelId: "Syuruq", labelEn: "Sunrise", time: "05.36", isPrayer: false },
  { id: "dhuhr", labelId: "Dzuhur", labelEn: "Dhuhr", time: "11.53", isPrayer: true },
  { id: "asr", labelId: "Ashar", labelEn: "Asr", time: "15.20", isPrayer: true },
  { id: "maghrib", labelId: "Maghrib", labelEn: "Maghrib", time: "18.08", isPrayer: true },
  { id: "isha", labelId: "Isya", labelEn: "Isha", time: "19.24", isPrayer: true },
] as const;

export const COPY = {
  id: {
    navPreview: "Pratinjau",
    navFlow: "Cara kerja",
    navDownload: "Unduh",
    navCta: "Unduh",
    heroTitle: "Saat sholatmu terjaga, hidupmu pun ditata.",
    heroLead:
      "Aplikasi desktop ringan untuk Windows dan macOS yang memutar adzan, menjeda musik dan video otomatis, lalu meneduhkan layar sejenak saat waktu sholat tiba. Bekerja penuh secara offline tanpa akun.",
    heroDownloadWin: "Unduh Windows",
    heroDownloadMac: "Unduh macOS",
    heroMeta: "Windows 10/11 (3,41 MB) · macOS Universal M-series & Intel (7,13 MB) · v1.0.0 · Gratis",
    heroTry: "Coba pratinjau",
    previewHint: "Coba klik tab, centang sholat, ganti warna tema, atau tahan tombol di Layar Kunci.",
    tabHome: "Beranda",
    tabCalendar: "Kalender",
    tabLock: "Layar Kunci",
    flowTitle: "Empat langkah tenang setiap waktu sholat",
    flowLead: "Dirancang agar tidak mengagetkan saat Anda bekerja, namun cukup tegas menjaga sholat tepat waktu.",
    steps: [
      {
        title: "Hitung mundur 10 detik",
        desc: "Notifikasi tipis muncul di tepi atas layar sebelum adzan berkumandang. Tersedia tombol tunda bila sedang di tengah momen penting.",
      },
      {
        title: "Adzan dan jeda media otomatis",
        desc: "Pemutaran Spotify, YouTube, atau video lain dijeda otomatis lewat Windows SMTC. Jika mikrofon sedang dipakai Zoom, Meet, atau Discord, jeda akan menunggu.",
      },
      {
        title: "Layar kunci Mihrab",
        desc: "Latar aurora lembut menutup layar dengan hitung mundur, ayat atau hadits shahih yang berganti tiap waktu, dzikir interaktif, dan tombol Ingatkan kembali 10/20/30 menit yang wajib ditahan klik.",
      },
      {
        title: "Selamat kembali",
        desc: "Setelah waktu jeda usai, pekerjaan tetap utuh di tempatnya. Anda bisa mencentang tracker sholat harian dan memantau kalender Hijriah beserta puasa Ayyamul Bidh.",
      },
    ],
    principlesTitle: "Ringan di PC, tenang di hati",
    principles: [
      {
        title: "100% offline dan tanpa akun",
        desc: "Jadwal dihitung lokal memakai standar Kemenag RI, JAKIM, MUIS, dan 7 metode dunia lainnya. Tidak ada pendaftaran, iklan, atau pelacakan.",
      },
      {
        title: "Kecil dan hemat sumber daya",
        desc: "Dibangun dengan Rust dan Tauri v2. Ukuran installer hanya 3,41 MB dengan penggunaan CPU di bawah 1% saat terbuka dan hampir 0% di system tray.",
      },
      {
        title: "Ketegasan yang bisa diatur",
        desc: "Pilih mode Ringan, Tegas, atau Ketat. Durasi tahan tombol darurat serta Ingatkan kembali (10, 20, 30 menit, atau isi sendiri 1–60 menit) dapat disesuaikan kapan saja.",
      },
      {
        title: "Tracker manual dan kalender Hijriah",
        desc: "Sholat tidak pernah dicentang otomatis. Setiap tanggal yang sudah 5/5 sholat otomatis ditandai kotak hijau agar progres sebulan mudah terbaca, lengkap dengan pengingat puasa Ayyamul Bidh.",
      },
    ],
    dlTitle: "Unduh Sejedah",
    dlLead: "Versi Windows dan macOS sudah siap Anda coba hari ini. Versi mobile sedang disiapkan agar hadir dengan kualitas dan ketenangan yang sama.",
    winBadge: "Tersedia sekarang",
    winTitle: "Sejedah untuk Windows",
    winDesc: "Installer resmi NSIS (x64) dengan pembaruan otomatis langsung dari dalam aplikasi. Tidak perlu hapus-install manual saat ada versi baru.",
    winMeta: "Windows 10 / 11 · 64-bit · v1.0.0 · 3,41 MB",
    winBtn: "Unduh untuk Windows",
    macBadge: "Tersedia sekarang",
    macTitle: "Sejedah untuk macOS",
    macDesc: "Universal installer (.dmg) untuk Apple Silicon (M1–M4) dan Intel dengan menu bar & layar kunci Mihrab.",
    macMeta: "macOS 11+ · Universal · v1.0.0 · 7,13 MB",
    macNote: "Buka pertama kali: klik kanan Sejedah → Open (belum ditandatangani Apple Developer ID).",
    macBtn: "Unduh untuk macOS",
    soonBadge: "Coming Soon",
    otherPlatforms: [
      {
        id: "android",
        name: "Android",
        desc: "Aplikasi Kotlin native dengan adzan, jeda audio, dan layar kunci Mihrab.",
      },
      {
        id: "ios",
        name: "iOS",
        desc: "Fokus waktu sholat dengan integrasi Screen Time dan widget layar utama.",
      },
    ],
    footerTagline: "Sejenak jeda untuk menunaikan sholat tepat waktu.",
    footerCredits:
      "Algoritma jadwal: BatoulApps Adhan (MIT) · Adzan bawaan: Adam-synagda (CC0) · Tipografi judul: Instrument Serif (OFL).",
  },
  en: {
    navPreview: "Preview",
    navFlow: "How it works",
    navDownload: "Download",
    navCta: "Download",
    heroTitle: "Guard your prayer, and your life falls into place.",
    heroLead:
      "A lightweight desktop app for Windows and macOS that plays adzan, pauses music and video automatically, and gently rests your screen when prayer time arrives. Completely offline, with no accounts.",
    heroDownloadWin: "Download Windows",
    heroDownloadMac: "Download macOS",
    heroMeta: "Windows 10/11 (3.41 MB) · macOS Universal M-series & Intel (7.13 MB) · v1.0.0 · Free",
    heroTry: "Try live preview",
    previewHint: "Try switching tabs, checking prayers, changing the theme color, or holding the Lock Screen button.",
    tabHome: "Home",
    tabCalendar: "Calendar",
    tabLock: "Lock Screen",
    flowTitle: "Four calm steps at every prayer time",
    flowLead: "Designed not to startle you mid-work, yet firm enough to keep your prayers on time.",
    steps: [
      {
        title: "10-second countdown",
        desc: "A subtle banner slides down at the top edge before adzan starts, giving you a calm heads-up or a quick postpone option.",
      },
      {
        title: "Adzan and automatic media pause",
        desc: "Spotify, YouTube, and active players pause cleanly through Windows SMTC. If your mic is active on Zoom, Meet, or Discord, Sejedah waits politely.",
      },
      {
        title: "Mihrab lock screen",
        desc: "A soft aurora backdrop surrounds a countdown portal, rotating Qur’an verses and Sahih Hadith, interactive dzikir counters, and a hold-to-confirm Remind Later option (10/20/30 min).",
      },
      {
        title: "Welcome back",
        desc: "Your work stays right where you left it. Check off prayers manually in your daily tracker alongside a dual Gregorian–Hijri calendar and Ayyamul Bidh reminders.",
      },
    ],
    principlesTitle: "Light on your PC, calm on your mind",
    principles: [
      {
        title: "100% offline, no account",
        desc: "Prayer times are computed locally using Kemenag RI, JAKIM, MUIS, and 7 global methods. Zero sign-ups, zero ads, zero tracking.",
      },
      {
        title: "Tiny and efficient",
        desc: "Built with Rust and Tauri v2. The installer is just 3.41 MB, uses under 1% CPU while open, and rests near 0% in the system tray.",
      },
      {
        title: "Flexible strictness",
        desc: "Choose Gentle, Firm, or Strict mode. Customize emergency hold duration and Remind Later intervals (10, 20, 30 min, or custom 1–60 min).",
      },
      {
        title: "Manual tracker and Hijri calendar",
        desc: "Prayers are never auto-checked. Any day reaching 5/5 prayers lights up green in the calendar, paired with Ayyamul Bidh fasting alerts.",
      },
    ],
    dlTitle: "Download Sejedah",
    dlLead: "Try Windows and macOS today. Mobile editions are on the way with the same calm, offline-first experience.",
    winBadge: "Available now",
    winTitle: "Sejedah for Windows",
    winDesc: "Official NSIS installer (x64) with built-in automatic updates right inside the app—no manual uninstall and reinstall needed.",
    winMeta: "Windows 10 / 11 · 64-bit · v1.0.0 · 3.41 MB",
    winBtn: "Download for Windows",
    macBadge: "Available now",
    macTitle: "Sejedah for macOS",
    macDesc: "Universal installer (.dmg) for Apple Silicon (M1–M4) and Intel with menu bar & Mihrab lock screen.",
    macMeta: "macOS 11+ · Universal · v1.0.0 · 7.13 MB",
    macNote: "First launch: right-click Sejedah → Open (not yet signed with Apple Developer ID).",
    macBtn: "Download for macOS",
    soonBadge: "Coming Soon",
    otherPlatforms: [
      {
        id: "android",
        name: "Android",
        desc: "Native Kotlin app with adzan, audio focus pause, and Mihrab lock screen.",
      },
      {
        id: "ios",
        name: "iOS",
        desc: "Prayer-time focus powered by Screen Time and home screen widgets.",
      },
    ],
    footerTagline: "A quiet pause to keep every prayer on time.",
    footerCredits:
      "Calculation engine: BatoulApps Adhan (MIT) · Default adzan: Adam-synagda (CC0) · Display font: Instrument Serif (OFL).",
  },
} as const;
