# Panduan Deploy Arabiyyah Adventure ke GitHub Pages + Google Sheets

Dokumen ini menjelaskan cara membuat game bisa dibuka siswa melalui link dan mengirim nilai ke Google Sheets.

## A. Buat Google Sheets

1. Buka Google Sheets.
2. Buat spreadsheet baru.
3. Beri nama, misalnya `Data Nilai Arabiyyah Adventure`.
4. Tidak perlu membuat kolom manual. Kolom akan dibuat otomatis oleh Apps Script.

## B. Pasang Google Apps Script

1. Di Google Sheets, buka `Extensions` > `Apps Script`.
2. Hapus kode bawaan.
3. Tempel seluruh isi file `APPS_SCRIPT_CODE.gs`.
4. Klik `Save`.
5. Klik `Deploy` > `New deployment`.
6. Klik ikon gear, pilih `Web app`.
7. Atur:
   - Description: `Arabiyyah Adventure API`
   - Execute as: `Me`
   - Who has access: `Anyone`
8. Klik `Deploy`.
9. Beri izin akses jika diminta.
10. Salin `Web app URL`.

## C. Isi konfigurasi game

Buka file `sheets-config.js`, lalu ubah:

```js
window.KALIMAH_SHEETS_CONFIG = {
  enabled: true,
  autoSync: true,
  schoolId: "arabiyyah-adventure",
  webAppUrl: "TEMPEL_WEB_APP_URL_DI_SINI",
  sheetUrl: "TEMPEL_LINK_GOOGLE_SHEETS_DI_SINI",
  debug: false
};
```

Catatan:

- `webAppUrl` wajib diisi dengan URL dari Apps Script.
- `sheetUrl` opsional. Isi dengan link Google Sheets agar tombol `Buka Google Sheets` aktif di panel guru.
- `schoolId` boleh diganti sesuai nama sekolah atau kelas. Gunakan huruf kecil dan tanda hubung, misalnya `kelas-x-ma-2026`.

## D. Upload ke GitHub Pages

1. Buat repository baru di GitHub, misalnya `arabiyyah-adventure`.
2. Upload semua file dan folder game ke repository tersebut.
3. Buka `Settings` > `Pages`.
4. Pada bagian `Build and deployment`, pilih:
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/root`
5. Klik `Save`.
6. Tunggu sampai GitHub menampilkan link Pages.

Contoh link:

```text
https://username.github.io/arabiyyah-adventure/
```

## E. Alur penggunaan oleh siswa

1. Siswa membuka link GitHub Pages.
2. Siswa mengisi data diri.
3. Siswa memainkan level.
4. Setelah selesai level, nilai tersimpan di browser dan dikirim ke Google Sheets.
5. Guru membuka Google Sheets untuk melihat rekap nilai.

## F. Catatan penting

- Sistem ini cocok untuk kelas kecil sampai menengah.
- Data dikirim satu arah dari game ke Google Sheets.
- Download balik dari Google Sheets ke game tidak diaktifkan.
- Jika koneksi internet siswa putus, data akan masuk antrean lokal di browser dan dapat dicoba ulang saat koneksi kembali aktif.
- Jangan menyimpan data sangat sensitif di sistem ini.
