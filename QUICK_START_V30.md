# Quick Start V30 - Google Sheets Edition

## 1. Jalankan lokal

Buka `index.html` langsung di browser untuk uji coba lokal.

## 2. Aktifkan Google Sheets

1. Buat Google Sheets baru.
2. Buka `Extensions > Apps Script`.
3. Tempel kode dari `APPS_SCRIPT_CODE.gs`.
4. Deploy sebagai Web app.
5. Salin Web app URL.
6. Masukkan URL tersebut ke `sheets-config.js`.
7. Ubah `enabled: false` menjadi `enabled: true`.

## 3. Deploy ke GitHub Pages

1. Upload semua file ke repository GitHub.
2. Buka `Settings > Pages`.
3. Pilih branch `main` dan folder `/root`.
4. Simpan.
5. Bagikan link GitHub Pages ke siswa.

## 4. Cek data

Setelah siswa menyelesaikan level, buka Google Sheets.
Data akan masuk ke sheet `scores`.
