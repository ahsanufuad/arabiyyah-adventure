// Konfigurasi Google Sheets untuk Arabiyyah Adventure V30.
// Sistem ini disiapkan untuk GitHub Pages + Google Sheets + Google Apps Script.
//
// Cara pakai singkat:
// 1. Buat Google Sheets baru.
// 2. Buka Extensions > Apps Script.
// 3. Tempel isi file APPS_SCRIPT_CODE.gs.
// 4. Deploy sebagai Web app dengan akses Anyone.
// 5. Salin Web app URL.
// 6. Tempel URL ke webAppUrl di bawah ini.
// 7. Ubah enabled menjadi true.
// 8. Upload seluruh folder game ke GitHub Pages.

window.KALIMAH_SHEETS_CONFIG = {
  enabled: true,
  autoSync: true,
  schoolId: "arabiyyah-adventure",
  webAppUrl: "https://script.google.com/macros/s/AKfycbxjcEx3YRwa585Y6iBujdXjg54PoUrKp7bMACQV67As_aA8O9Jb6t4wG6KTkHl414rk9A/exec",
  sheetUrl: "",
  debug: false
};

// Kompatibilitas dengan kode game lama.
// Jangan dihapus karena beberapa fungsi game masih membaca nama konfigurasi lama.
window.KALIMAH_FIREBASE_CONFIG = {
  enabled: window.KALIMAH_SHEETS_CONFIG.enabled,
  autoSync: window.KALIMAH_SHEETS_CONFIG.autoSync,
  schoolId: window.KALIMAH_SHEETS_CONFIG.schoolId
};
