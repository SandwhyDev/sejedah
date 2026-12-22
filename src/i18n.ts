import { AppSettings, CalculationMethod, LockMessagePresetId, PrayerId, ThemeId } from "./types";

export const PRAYER_REMINDERS: Array<{
  arabic: string;
  id: string;
  en: string;
  sourceId: string;
  sourceEn: string;
}> = [
  {
    arabic: "إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا",
    id: "“Sesungguhnya sholat itu adalah kewajiban yang ditentukan waktunya atas orang-orang yang beriman.”",
    en: "“Indeed, prayer has been decreed upon the believers a decree of specified times.”",
    sourceId: "QS. An-Nisa (4): 103",
    sourceEn: "Qur’an 4:103",
  },
  {
    arabic: "أَيُّ الْعَمَلِ أَحَبُّ إِلَى اللَّهِ؟ قَالَ: «الصَّلَاةُ عَلَى وَقْتِهَا»",
    id: "“Amalan apakah yang paling dicintai Allah?” Beliau menjawab: “Sholat tepat pada waktunya.”",
    en: "“Which deed is most beloved to Allah?” He said: “Prayer offered at its proper time.”",
    sourceId: "HR. Bukhari no. 527 · Muslim no. 85 (Shahih)",
    sourceEn: "Sahih al-Bukhari 527 · Muslim 85",
  },
  {
    arabic: "حَافِظُوا عَلَى الصَّلَوَاتِ وَالصَّلَاةِ الْوُسْطَىٰ وَقُومُوا لِلَّهِ قَانِتِينَ",
    id: "“Peliharalah semua sholat(mu), dan (peliharalah) sholat wustha. Berdirilah untuk Allah dengan khusyuk.”",
    en: "“Maintain with care the [obligatory] prayers and the middle prayer, and stand before Allah, devoutly obedient.”",
    sourceId: "QS. Al-Baqarah (2): 238",
    sourceEn: "Qur’an 2:238",
  },
  {
    arabic: "يَا بِلَالُ، أَقِمِ الصَّلَاةَ، أَرِحْنَا بِهَا",
    id: "“Wahai Bilal, kumandangkanlah iqamah sholat, tenangkanlah hati kami dengannya.”",
    en: "“O Bilal, call the iqamah for prayer; bring us comfort through it.”",
    sourceId: "HR. Abu Dawud no. 4985 (Shahih)",
    sourceEn: "Sunan Abi Dawud 4985 (Sahih)",
  },
  {
    arabic: "إِنَّ الصَّلَاةَ تَنْهَىٰ عَنِ الْفَحْشَاءِ وَالْمُنكَرِ",
    id: "“Sesungguhnya sholat itu mencegah dari (perbuatan-perbuatan) keji dan mungkar.”",
    en: "“Indeed, prayer prohibits immorality and wrongdoing.”",
    sourceId: "QS. Al-Ankabut (29): 45",
    sourceEn: "Qur’an 29:45",
  },
  {
    arabic: "إِنَّ أَوَّلَ مَا يُحَاسَبُ بِهِ الْعَبْدُ يَوْمَ الْقِيَامَةِ مِنْ عَمَلِهِ صَلَاتُهُ، فَإِنْ صَلُحَتْ فَقَدْ أَفْلَحَ وَأَنْجَحَ",
    id: "“Sesungguhnya amalan pertama yang dihisab pada hari kiamat adalah sholatnya. Jika baik, maka ia beruntung dan berhasil.”",
    en: "“The first deed a servant will be called to account for on the Day of Resurrection is his prayer; if it is sound, he has succeeded.”",
    sourceId: "HR. Tirmidzi no. 413 · Abu Dawud no. 864 (Shahih)",
    sourceEn: "Jami’ at-Tirmidhi 413 · Abi Dawud 864 (Sahih)",
  },
  {
    arabic: "قَدْ أَفْلَحَ الْمُؤْمِنُونَ ۝ الَّذِينَ هُمْ فِي صَلَاتِهِمْ خَاشِعُونَ",
    id: "“Sungguh beruntung orang-orang yang beriman, (yaitu) orang-orang yang khusyuk dalam sholatnya.”",
    en: "“Certainly will the believers have succeeded: they who are during their prayer humbly submissive.”",
    sourceId: "QS. Al-Mu’minun (23): 1–2",
    sourceEn: "Qur’an 23:1–2",
  },
  {
    arabic: "الصَّلَوَاتُ الْخَمْسُ وَالْجُمُعَةُ إِلَى الْجُمُعَةِ مُكَفِّرَاتٌ مَا بَيْنَهُنَّ إِذَا اجْتَنَبَ الْكَبَائِرَ",
    id: "“Sholat lima waktu dan Jumat ke Jumat berikutnya menjadi penghapus dosa di antara keduanya selama menjauhi dosa besar.”",
    en: "“The five daily prayers and from one Friday prayer to the next expiate what is between them, so long as major sins are avoided.”",
    sourceId: "HR. Muslim no. 233 (Shahih)",
    sourceEn: "Sahih Muslim 233",
  },
];

export const DZIKIR_ITEMS: Array<{ id: string; ar: string; latin: string }> = [
  { id: "subhanallah", ar: "سُبْحَانَ اللهِ", latin: "Subhanallah" },
  { id: "alhamdulillah", ar: "الْحَمْدُ لِلَّهِ", latin: "Alhamdulillah" },
  { id: "allahuakbar", ar: "اللهُ أَكْبَرُ", latin: "Allahu Akbar" },
];

export const LOCK_MESSAGE_PRESETS: Array<{
  id: Exclude<LockMessagePresetId, "custom">;
  line1Id: string;
  line2Id: string;
  line1En: string;
  line2En: string;
}> = [
  {
    id: "terjaga",
    line1Id: "Saat sholatmu terjaga, hidupmu pun ditata",
    line2Id: "Tarik napas sejenak — pekerjaanmu tetap aman di tempatnya",
    line1En: "Guard your prayer, and your life falls into place",
    line2En: "Take a breath — your work stays safely where you left it",
  },
  {
    id: "perbaiki",
    line1Id: "Perbaiki sholatmu, maka Allah akan memperbaiki hidupmu",
    line2Id: "Semoga sholat ini menenangkan hati dan melapangkan urusanmu",
    line1En: "Mend your prayer, and Allah will mend your life",
    line2En: "May this prayer bring calm to your heart and ease to your affairs",
  },
  {
    id: "sibuk",
    line1Id: "Bukan sibuk yang menata hidupmu — sholatmu yang meluruskannya",
    line2Id: "Semoga sholatmu diterima, dan langkah setelah ini dimudahkan",
    line1En: "Busyness doesn’t order your life — your prayer does",
    line2En: "May your prayer be accepted and your next steps made easy",
  },
  {
    id: "sujud",
    line1Id: "Sejenak meluruskan sujud, agar Allah meluruskan urusan hidupmu",
    line2Id: "Hati kembali tenang. Lanjutkan harimu dengan keberkahan",
    line1En: "Pause to straighten your sujud, and He will straighten your path",
    line2En: "Return to your day with a calm heart and barakah",
  },
  {
    id: "dunia",
    line1Id: "Dunia bisa menunggu sejenak. Tunaikan sholat dengan tenang",
    line2Id: "Semoga sholatmu diterima. Layar akan terbuka sebentar lagi",
    line1En: "The world can wait a moment. Pray in peace",
    line2En: "May your prayer be accepted. Your screen will return shortly",
  },
];

export function resolveLockMessage(
  settings?: Pick<AppSettings, "language" | "lock_message_preset" | "lock_message_line1" | "lock_message_line2">
): { line1: string; line2: string } {
  const lang = settings?.language ?? "id";
  if (settings?.lock_message_preset === "custom") {
    return {
      line1: settings.lock_message_line1 || "",
      line2: settings.lock_message_line2 || "",
    };
  }
  const preset =
    LOCK_MESSAGE_PRESETS.find((p) => p.id === settings?.lock_message_preset) ??
    LOCK_MESSAGE_PRESETS[0];
  return {
    line1: lang === "id" ? preset.line1Id : preset.line1En,
    line2: lang === "id" ? preset.line2Id : preset.line2En,
  };
}

export const THEMES: Array<{
  id: ThemeId;
  labelId: string;
  labelEn: string;
  swatch: string;
  accent: string;
}> = [
  { id: "ocean", labelId: "Biru Fajar", labelEn: "Fajr Blue", swatch: "#1A3F66", accent: "#E8C987" },
  { id: "emerald", labelId: "Hijau", labelEn: "Emerald", swatch: "#1F5A4A", accent: "#E2C27A" },
  { id: "crimson", labelId: "Merah", labelEn: "Crimson", swatch: "#8F2433", accent: "#F0C99A" },
  { id: "amethyst", labelId: "Ungu", labelEn: "Amethyst", swatch: "#5B367C", accent: "#E4CBF5" },
  { id: "amber", labelId: "Emas", labelEn: "Amber", swatch: "#8C5A1E", accent: "#F2D59B" },
  { id: "teal", labelId: "Toska", labelEn: "Teal", swatch: "#176066", accent: "#A8E4E0" },
  { id: "rose", labelId: "Merah Muda", labelEn: "Rose", swatch: "#943B5C", accent: "#F6C9D8" },
  { id: "slate", labelId: "Abu Malam", labelEn: "Slate", swatch: "#334155", accent: "#CBD5E1" },
];

export const METHODS: Array<{
  id: CalculationMethod;
  label: string;
  descEn: string;
  descId: string;
}> = [
  { id: "KemenagRI", label: "Kemenag RI (Indonesia)", descEn: "Recommended for Indonesia · Fajr 20° · Isha 18°", descId: "Standar Indonesia · Subuh 20° · Isya 18°" },
  { id: "Jakim", label: "JAKIM (Malaysia)", descEn: "Malaysia standard · Fajr 20° · Isha 18°", descId: "Standar Malaysia · Subuh 20° · Isya 18°" },
  { id: "Muis", label: "MUIS (Singapore)", descEn: "Singapore standard · Fajr 20° · Isha 18°", descId: "Standar Singapura · Subuh 20° · Isya 18°" },
  { id: "MuslimWorldLeague", label: "Muslim World League", descEn: "Global standard · Fajr 18° · Isha 17°", descId: "Standar global · Subuh 18° · Isya 17°" },
  { id: "UmmAlQura", label: "Umm al-Qura (Makkah)", descEn: "Saudi Arabia · Fajr 18.5° · Isha 90m", descId: "Arab Saudi · Subuh 18.5° · Isya +90 mnt" },
  { id: "Isna", label: "ISNA (North America)", descEn: "North America · Fajr 15° · Isha 15°", descId: "Amerika Utara · Subuh 15° · Isya 15°" },
  { id: "Egyptian", label: "Egyptian General Authority", descEn: "Egypt & Africa · Fajr 19.5° · Isha 17.5°", descId: "Mesir & Afrika · Subuh 19.5° · Isya 17.5°" },
  { id: "Karachi", label: "University of Karachi", descEn: "South Asia · Fajr 18° · Isha 18°", descId: "Asia Selatan · Subuh 18° · Isya 18°" },
  { id: "Dubai", label: "Dubai", descEn: "UAE · Fajr 18.2° · Isha 18.2°", descId: "UEA · Subuh 18.2° · Isya 18.2°" },
  { id: "Qatar", label: "Qatar", descEn: "Qatar · Fajr 18° · Isha 90m", descId: "Qatar · Subuh 18° · Isya +90 mnt" },
];

export function prayerName(id: PrayerId, lang: "id" | "en"): string {
  if (lang === "id") {
    switch (id) {
      case "fajr": return "Subuh";
      case "sunrise": return "Syuruq";
      case "dhuhr": return "Dzuhur";
      case "asr": return "Ashar";
      case "maghrib": return "Maghrib";
      case "isha": return "Isya";
    }
  }
  switch (id) {
    case "fajr": return "Fajr";
    case "sunrise": return "Sunrise";
    case "dhuhr": return "Dhuhr";
    case "asr": return "Asr";
    case "maghrib": return "Maghrib";
    case "isha": return "Isha";
  }
}

export function formatDurationShort(secs: number, lang: "id" | "en"): string {
  const s = Math.max(0, Math.floor(secs));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (lang === "id") {
    if (h > 0) return `dalam ${h} j ${m} mnt`;
    if (m > 0) return `dalam ${m} mnt`;
    return `dalam ${s} dtk`;
  }
  if (h > 0) return `in ${h} h ${m} min`;
  if (m > 0) return `in ${m} min`;
  return `in ${s} sec`;
}

export function formatMmSs(secs: number): string {
  const s = Math.max(0, Math.floor(secs));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export function formatDateLong(lang: "id" | "en"): string {
  return new Date().toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "long",
  });
}

export function t(lang: "id" | "en") {
  const id = lang === "id";
  const isMac =
    typeof navigator !== "undefined" &&
    /mac/i.test(navigator.platform || navigator.userAgent);
  return {
    appName: "Sejedah",
    tagline: id ? "Panggilan untuk berhenti sejenak." : "A call to pause in peace.",
    nextLabel: id ? "BERIKUTNYA" : "NEXT",
    tomorrow: id ? "Besok" : "Tomorrow",
    pausedToday: id ? "Dijeda hari ini" : "Paused today",
    travelMode: id ? "Mode safar" : "Travel mode",
    travelModeDesc: id ? "Adzan saja, tanpa kunci layar" : "Adzan only, no screen lock",
    pauseToday: id ? "Jeda hari ini" : "Pause today",
    resumeToday: id ? "Lanjutkan" : "Resume",
    testFlow: id ? "Coba alur sholat" : "Test prayer flow",
    settings: id ? "Pengaturan" : "Settings",
    quit: id ? "Keluar" : "Quit",
    fridaySkipped: id ? "Jumat" : "Friday",
    deferredCall: (app: string) =>
      id ? `Menunggu panggilan ${app} selesai…` : `Waiting for ${app} call to end…`,

    // Countdown pill
    adzanIn: (s: number) =>
      id ? `Adzan dalam ${s} detik — waktunya jeda` : `Adzan in ${s} seconds — time to pause`,
    snooze: (m: number) => (id ? `Ingatkan ${m} mnt` : `Remind ${m}m`),
    remindLater: id ? "Ingatkan kembali" : "Remind me later",
    remindLaterTitle: id ? "Ingatkan kembali & kunci lagi" : "Remind later & re-lock",
    remindLaterDesc: (m: number) =>
      id
        ? `Tunda sementara, lalu layar terkunci otomatis lagi setelah ${m} menit.`
        : `Pause briefly, then automatically lock again after ${m} min.`,
    remindCustom: id ? "Isi sendiri" : "Custom",
    remindSet: id ? "Atur" : "Set",
    holdToRemind: (holdSecs: number, mins: number) =>
      holdSecs === 0
        ? id
          ? `Ingatkan dalam ${mins} mnt`
          : `Remind in ${mins}m`
        : id
        ? `Tahan ${holdSecs} dtk · Ingatkan ${mins} mnt`
        : `Hold ${holdSecs}s · Remind in ${mins}m`,
    remindArmed: (name: string, dur: string) =>
      id
        ? `Ingatkan kembali ${name} ${dur} — layar akan terkunci lagi`
        : `Re-locking for ${name} ${dur}`,
    cancelReminder: id ? "Batalkan" : "Cancel",

    // Welcome pill
    welcomeBack: (name: string) =>
      id ? `Selamat kembali · Jeda ${name} selesai` : `Welcome back · ${name} pause ended`,
    nextIs: (name: string, time: string) =>
      id ? `Berikutnya ${name} pukul ${time}` : `Next is ${name} at ${time}`,

    // Lock screen
    itsTimeFor: (name: string) => (id ? `Waktunya ${name}` : `It’s time for ${name}`),
    lockSubCalm: id
      ? "Letakkan pekerjaan sejenak, tunaikan sholat dengan tenang."
      : "Step away, pray, and return to where you left off.",
    lockSubAlmost: id
      ? "Sebentar lagi selesai. PC Anda segera kembali."
      : "Almost done. Your PC returns in a moment.",
    remaining: id ? "TERSISA" : "REMAINING",
    almostDone: id ? "SEBENTAR LAGI" : "ALMOST DONE",
    notNow: id ? "Nanti dulu" : "Not now",
    holdEmergency: (s: number) =>
      id ? `Tahan ${s} detik untuk darurat` : `Hold ${s}s for emergency`,
    keepHolding: (s: number) =>
      id ? `Terus tahan… (${s} dtk)` : `Keep holding… (${s}s)`,
    strictWait: (s: number) =>
      id ? `Tombol darurat tersedia dalam ${s} dtk` : `Emergency unlock available in ${s}s`,
    callsNote: id
      ? "Panggilan masuk & alarm tetap berdering"
      : "Incoming calls & alarms still ring",
    muteAdzan: id ? "Bisukan adzan" : "Mute adzan",
    previewBadge: id ? "PRATINJAU" : "PREVIEW",

    // Onboarding
    back: id ? "Kembali" : "Back",
    continue: id ? "Lanjut" : "Continue",
    finish: id ? "Mulai Sejedah" : "Start Sejedah",
    stepOf: (a: number, b: number) => (id ? `Langkah ${a} dari ${b}` : `Step ${a} of ${b}`),
    obTitle1: id ? "Pilih bahasa Anda." : "Choose your language.",
    obSub1: id
      ? "Sejedah bekerja 100% di PC Anda — tanpa akun, tanpa pelacakan."
      : "Sejedah runs entirely on your PC — no accounts, no tracking.",
    obTitle2: id ? "Di mana lokasi Anda?" : "Where are you located?",
    obSub2: id
      ? "Jadwal sholat dihitung offline dari koordinat kota Anda."
      : "Prayer times are calculated offline from your city coordinates.",
    obTitle3: id ? "Bagaimana jadwal dihitung?" : "How should we calculate times?",
    obSub3: id
      ? "Kami pilih standar untuk wilayah Anda. Ubah jika masjid sekitar mengikuti metode lain."
      : "We picked the standard for your region. Change it if your local mosque follows another.",
    obTitle4: id ? "Seberapa tegas penguncian?" : "How firm should the pause be?",
    obSub4: id
      ? "Anda selalu bisa mengubahnya nanti di Pengaturan."
      : "You can always adjust this later in Settings.",
    sunriseNote: id
      ? "Syuruq bukan waktu sholat sehingga tidak mengunci layar. Waktu dapat disesuaikan ±menit di Pengaturan."
      : "Sunrise isn’t a prayer, so it never locks. Times can be adjusted ±minutes later in Settings.",
    todayIn: (city: string) =>
      id ? `HARI INI DI ${city.toUpperCase()}` : `TODAY IN ${city.toUpperCase()}`,

    // Settings sidebar
    navGeneral: id ? "Umum" : "General",
    navTimes: id ? "Jadwal sholat" : "Prayer times",
    navLocks: id ? "Kunci layar" : "Locks",
    navAdzan: id ? "Adzan & suara" : "Adzan & sound",
    navCalls: id ? "Panggilan & jeda" : "Calls & exceptions",
    navTest: id ? "Uji & Pratinjau" : "Test & Preview",
    navHistory: id ? "Riwayat" : "History",
    navAbout: id ? "Tentang" : "About",
    grpTheme: id ? "TEMA & TAMPILAN" : "THEME & APPEARANCE",
    appearanceLabel: id ? "Tampilan" : "Appearance",
    appearanceDesc: id
      ? "Ikuti mode Windows, atau pilih terang / gelap."
      : "Follow Windows theme, or choose light / dark.",
    modeSystem: id ? "Sistem" : "System",
    modeLight: id ? "Terang" : "Light",
    modeDark: id ? "Gelap" : "Dark",
    reminderModeLabel: id ? "Ayat, Hadits & Dzikir" : "Verses, Hadith & Dzikir",
    reminderModeDesc: id
      ? "Pengingat sholat tepat waktu yang tampil di layar kunci."
      : "On-time prayer reminders displayed on the lock screen.",
    remVerses: id ? "Ayat & Hadits" : "Verses & Hadith",
    remDzikir: id ? "Dzikir" : "Dzikir",
    remBoth: id ? "Keduanya" : "Both",
    remOff: id ? "Mati" : "Off",
    customAdzanLabel: id ? "File audio adzan" : "Adzan audio file",
    defaultAdzanName: id ? "Adzan bawaan (CC0)" : "Default adzan (CC0)",
    chooseFile: id ? "Pilih file…" : "Choose file…",
    resetDefault: id ? "Pakai bawaan" : "Use default",
    streakLabel: id ? "STREAK" : "STREAK",
    bestStreakLabel: id ? "REKOR TERBAIK" : "BEST STREAK",
    daysUnit: (n: number) => (id ? `${n} hari` : `${n} day${n === 1 ? "" : "s"}`),
    tapForNext: id ? "Klik untuk ayat/hadits berikutnya" : "Click for next verse/hadith",
    updateTitle: id ? "Pembaruan aplikasi" : "App updates",
    checkUpdates: id ? "Periksa pembaruan" : "Check for updates",
    checkingUpdates: id ? "Memeriksa pembaruan…" : "Checking for updates…",
    upToDate: id ? "Sejedah sudah versi terbaru." : "Sejedah is up to date.",
    updateAvailable: (v: string) =>
      id ? `Versi baru tersedia: v${v}` : `Update available: v${v}`,
    downloadInstall: id ? "Unduh & Pasang" : "Download & Install",
    downloading: (pct: number) =>
      id ? `Mengunduh pembaruan… ${pct}%` : `Downloading update… ${pct}%`,
    installingRestart: id ? "Memasang & memulai ulang…" : "Installing & restarting…",
    updateCheckFailed: id
      ? "Belum dapat memeriksa pembaruan (pastikan koneksi & rilis GitHub tersedia)."
      : "Could not check for updates (check your connection and GitHub release).",
    trackerTitle: id ? "Tracker Sholat" : "Prayer Tracker",
    trackerHint: id ? "Klik untuk menandai selesai" : "Click to mark completed",
    calendarTitle: id ? "Kalender Masehi & Hijriah" : "Gregorian & Hijri Calendar",
    todayBtn: id ? "Hari ini" : "Today",
    ayyamulBidh: id ? "Puasa Ayyamul Bidh" : "Ayyamul Bidh Fast",
    ayyamulBidhNext: id ? "Ayyamul Bidh berikutnya" : "Next Ayyamul Bidh",
    ayyamulBidhEveTitle: id ? "Besok Puasa Ayyamul Bidh" : "Ayyamul Bidh Fast Tomorrow",
    ayyamulBidhEveBody: id
      ? "Jangan lupa niat & sahur untuk puasa sunnah tengah bulan (13–15 Hijriah)."
      : "Remember your intention & suhoor for the Sunnah mid-month fast (13–15 Hijri).",
    ayyamulBidhDayTitle: id ? "Hari ini Puasa Ayyamul Bidh" : "Ayyamul Bidh Fast Today",
    ayyamulBidhDayBody: id
      ? "Semoga puasa sunnah hari ini dimudahkan & diterima oleh Allah."
      : "May today’s Sunnah fast be eased and accepted by Allah.",
    hijriOffsetLabel: id ? "Penyesuaian tanggal Hijriah" : "Hijri date adjustment",
    hijriOffsetDesc: id
      ? "Sesuaikan ±hari jika penetapan awal bulan berbeda."
      : "Adjust ±days if local moon sighting differs.",
    ayyamulBidhNotifLabel: id ? "Pengingat Puasa Ayyamul Bidh" : "Ayyamul Bidh fasting reminder",
    ayyamulBidhNotifDesc: id
      ? "Tampilkan notifikasi pengingat pada H-1 malam & hari-H (13–15 Hijriah)."
      : "Show a gentle reminder the evening before and on fasting days (13–15 Hijri).",
    testFastingTitle: id ? "Uji Notif Puasa Ayyamul Bidh" : "Ayyamul Bidh Reminder Preview",
    testFastingDesc: id
      ? "Tampilkan pill pengingat puasa sunnah Ayyamul Bidh selama 10 detik."
      : "Show the Ayyamul Bidh fasting reminder pill for 10 seconds.",
    themeLabel: id ? "Warna tema" : "Color theme",
    themeDesc: id ? "Berlaku langsung di tray, pill, dan layar kunci." : "Applies live to tray, pills, and lock screen.",
    testSubtitle: id
      ? "Coba setiap fitur Sejedah langsung sekarang tanpa menunggu waktu sholat."
      : "Try every Sejedah feature immediately without waiting for a prayer time.",
    testFullTitle: id ? "Uji Alur Lengkap" : "Full Prayer Flow",
    testFullDesc: id
      ? "10 dtk hitung mundur → adzan → jeda media → layar kunci 25 dtk → kartu selamat kembali."
      : "10s countdown → adzan → pause media → 25s lock screen → welcome card.",
    testLockTitle: id ? "Uji Layar Kunci" : "Lock Screen Preview",
    testLockDesc: id
      ? "Langsung tampilkan overlay layar kunci di semua monitor dengan tema aktif."
      : "Show the calm lock screen on all monitors using the active theme.",
    testWelcomeTitle: id ? "Uji Kartu Selamat Kembali" : "Welcome Card Preview",
    testWelcomeDesc: id
      ? "Tampilkan pill sambutan singkat di bagian atas layar selama 5 detik."
      : "Show the floating welcome-back pill at the top of your screen for 5 seconds.",
    testAdzanTitle: id ? "Uji Suara Adzan" : "Test Adzan Audio",
    testAdzanDesc: id
      ? "Putar adzan sesuai mode dan volume yang sedang dipilih."
      : "Play adzan using your current mode and volume.",
    testMediaTitle: id ? "Uji Jeda Musik & Video" : "Test Media Pause",
    testMediaDesc: id
      ? "Mengirim perintah jeda via Windows SMTC ke Spotify, YouTube, atau pemutar aktif."
      : "Sends a pause command via Windows SMTC to Spotify, YouTube, or active players.",
    testMediaSent: id ? "Perintah jeda dikirim ✓" : "Pause sent ✓",
    testCallTitle: id ? "Cek Deteksi Panggilan / Mikrofon" : "Check Active Call / Mic",
    testCallDesc: id
      ? "Memeriksa apakah ada aplikasi yang sedang memakai mikrofon saat ini."
      : "Checks if any app is currently using your microphone.",
    testCallNone: id ? "Tidak ada panggilan aktif" : "No active call detected",
    testCallActive: (app: string) => (id ? `Aktif: ${app}` : `Active: ${app}`),
    runTest: id ? "Jalankan" : "Run",
    checkNow: id ? "Cek sekarang" : "Check now",
    grpLockMessage: id ? "PESAN LAYAR KUNCI" : "LOCK SCREEN MESSAGE",
    previewLockBtn: id ? "Pratinjau" : "Preview",
    customMessage: id ? "Tulis kalimat sendiri" : "Write your own",
    customMessageDesc: id
      ? "Gunakan pengingat pribadi untuk ditampilkan di layar kunci."
      : "Display a personal reminder on your lock screen.",
    line1Label: id ? "Baris atas" : "Top line",
    line2Label: id ? "Baris bawah (opsional)" : "Second line (optional)",
    line1Placeholder: id ? "Tulis kalimat pengingat utama…" : "Write your main reminder…",
    line2Placeholder: id ? "Tambahkan kalimat penenang di bawahnya…" : "Add a calm closing note…",

    // Settings groups & fields
    grpLock: id ? "KUNCI LAYAR" : "LOCK",
    grpApp: id ? "APLIKASI" : "APP",
    strictness: id ? "Ketegasan" : "Strictness",
    gentle: id ? "Ringan" : "Gentle",
    firm: id ? "Tegas" : "Firm",
    strict: id ? "Ketat" : "Strict",
    strictDesc: {
      gentle: id
        ? "Ringan: ada tombol “Nanti dulu” untuk menutup langsung (0 detik)."
        : "Gentle: shows a “Not now” button to dismiss immediately (0s).",
      firm: id
        ? "Tegas: tahan tombol 5 detik saat ada keadaan darurat."
        : "Firm: hold a button for 5 seconds in a real emergency.",
      strict: id
        ? "Ketat: tunggu 30 detik, lalu tahan tombol 10 detik untuk darurat."
        : "Strict: wait 30 seconds, then hold a button for 10 seconds for an emergency.",
    },
    emergencyHoldLabel: id ? "Durasi tahan tombol darurat" : "Emergency hold duration",
    emergencyHoldAuto: id ? "Otomatis" : "Auto",
    emergencyHoldCustom: id ? "Isi sendiri" : "Custom",
    emergencyHoldAutoDesc: (s: number) =>
      s === 0
        ? id
          ? "Mengikuti ketegasan: langsung terbuka (0 detik)."
          : "Follows strictness: unlocks immediately (0s)."
        : id
        ? `Mengikuti ketegasan saat ini: tahan ${s} detik.`
        : `Follows current strictness: hold ${s}s.`,
    emergencyHoldCustomDesc: (s: number) =>
      id
        ? `Kustom: tahan ${s} detik untuk membuka paksa (1–60 detik).`
        : `Custom: hold ${s}s to unlock in an emergency (1–60s).`,
    secondsUnit: id ? "detik" : "sec",
    showCallsNote: id
      ? "Tampilkan catatan “panggilan & alarm” di layar kunci"
      : "Show “calls & alarms” note on the lock screen",
    showCountdown: id ? "Tampilkan hitung mundur (10 detik)" : "Show 10-second countdown",
    showCountdownDesc: id
      ? "Pill hitung mundur di atas layar sebelum adzan dan layar kunci."
      : "A floating countdown pill before adzan and screen lock begin.",
    showWelcomeCard: id ? "Tampilkan kartu selamat kembali" : "Show welcome-back card",
    showWelcomeDesc: id
      ? "Notifikasi singkat setelah layar terbuka kembali."
      : "A short note after each lock lifts.",
    testCountdownTitle: id ? "Uji Hitung Mundur" : "Countdown Pill Preview",
    testCountdownDesc: id
      ? "Tampilkan pill hitung mundur 10 detik beserta tombol Tunda (Snooze)."
      : "Show the 10-second countdown pill with the Snooze button.",
    launchAtLogin: isMac
      ? id
        ? "Jalankan saat macOS menyala"
        : "Launch at login"
      : id
      ? "Jalankan saat Windows menyala"
      : "Launch at login",
    launchAtLoginDesc: isMac
      ? id
        ? "Mulai Sejedah dengan tenang di menu bar."
        : "Start Sejedah quietly in the menu bar."
      : id
      ? "Mulai Sejedah dengan tenang di system tray."
      : "Start Sejedah quietly in the system tray.",
    language: id ? "Bahasa" : "Language",
    languageDesc: id
      ? "Perubahan langsung diterapkan ke seluruh jendela."
      : "Changes apply immediately across all windows.",
    defaultLockDuration: id ? "Durasi kunci bawaan" : "Default lock duration",
    minutes: (m: number) => (id ? `${m} menit` : `${m} min`),
    skipFriday: id ? "Lewati Dzuhur di hari Jumat" : "Skip Dhuhr on Fridays",
    skipFridayDesc: id
      ? "Tidak mengunci saat sholat Jumat berlangsung."
      : "Leave your PC unlocked during Jumu’ah.",
    method: id ? "Metode" : "Method",
    asrTime: id ? "Waktu Ashar" : "Asr time",
    shafi: id ? "Standar" : "Standard",
    hanafi: "Hanafi",
    city: id ? "Kota" : "City",
    adjustMinutes: id ? "Penyesuaian menit (±)" : "Nudge times (± minutes)",
    adjustDesc: id
      ? "Sesuaikan agar persis dengan jadwal masjid sekitar Anda."
      : "Nudge any time to match your local mosque.",
    adzanMode: id ? "Suara adzan" : "Adzan playback",
    firstVerse: id ? "Bait pertama" : "First verse",
    fullAdzan: id ? "Penuh" : "Full",
    silent: id ? "Senyap" : "Silent",
    volume: id ? "Volume" : "Volume",
    testAdzan: id ? "Putar uji" : "Test",
    stopAdzan: id ? "Hentikan" : "Stop",
    pauseMedia: id ? "Jeda musik & video saat adzan" : "Pause music & video on adzan",
    pauseMediaDesc: isMac
      ? id
        ? "Otomatis menjeda Spotify & Apple Music lewat AppleScript."
        : "Automatically pauses Spotify & Apple Music via AppleScript."
      : id
      ? "Otomatis menjeda media lewat Windows SMTC."
      : "Automatically pauses active media via Windows SMTC.",
    deferCalls: id ? "Tunda saat sedang telepon / meeting" : "Defer during calls & meetings",
    deferCallsDesc: id
      ? "Mendeteksi mikrofon aktif (Zoom, Meet, Teams, Discord, dll.)."
      : "Detects active microphone use (Zoom, Meet, Teams, Discord, etc.).",
    snoozeDuration: id ? "Ingatkan kembali (kunci lagi)" : "Remind again (re-lock)",
    clearHistory: id ? "Hapus riwayat" : "Clear history",
    noHistory: id ? "Belum ada riwayat sholat tercatat." : "No prayer history recorded yet.",
  };
}
