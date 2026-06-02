# Arabiyyah Adventure V30 - GitHub Pages + Google Sheets

Arabiyyah Adventure adalah game pembelajaran bahasa Arab berbasis HTML, CSS, dan JavaScript.
Versi ini sudah disesuaikan agar bisa dipakai melalui GitHub Pages dan mengirim nilai siswa ke Google Sheets.

## Fitur utama

- Game dapat dibuka siswa melalui link GitHub Pages.
- Nilai siswa dikirim ke Google Sheets melalui Google Apps Script.
- Tidak memakai Firebase.
- Tidak memerlukan login Google untuk siswa.
- Data tetap tersimpan lokal di browser sebagai cadangan.
- Panel guru tetap tersedia untuk melihat dan mengekspor data lokal.

## File penting

- `index.html` halaman utama game.
- `game.js` logika game dan panel guru.
- `style.css` tampilan game.
- `data.js` data dasar aplikasi.
- `arabiyyah-content.js` konten materi dan soal.
- `sheets-config.js` konfigurasi Google Sheets.
- `sheets-sync.js` pengirim data ke Google Sheets.
- `APPS_SCRIPT_CODE.gs` kode yang harus ditempel ke Google Apps Script.
- `GITHUB_PAGES_GOOGLE_SHEETS_SETUP.md` panduan lengkap setup.
- `DEPLOY_GITHUB_PAGES.md` panduan deploy cepat.

## Cara pakai singkat

1. Buat Google Sheets baru.
2. Buka `Extensions > Apps Script`.
3. Tempel isi file `APPS_SCRIPT_CODE.gs`.
4. Deploy Apps Script sebagai `Web app` dengan akses `Anyone`.
5. Salin `Web app URL`.
6. Buka `sheets-config.js`.
7. Ubah `enabled` menjadi `true`.
8. Tempel URL Apps Script ke `webAppUrl`.
9. Upload semua file ke GitHub.
10. Aktifkan GitHub Pages.
11. Bagikan link game kepada siswa.

## Catatan

Mode ini bersifat satu arah: game mengirim nilai ke Google Sheets. Untuk melihat data, guru membuka file Google Sheets langsung.
