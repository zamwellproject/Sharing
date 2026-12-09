# ShareWeb — Sinkronisasi PWA Tahap 1.5

Paket ini menyamakan struktur file PWA ShareWeb untuk GitHub Pages.

## Struktur wajib di root repository

- `index.html`
- `manifest.webmanifest`
- `sw.js`
- `icons/icon-192.png`
- `icons/icon-512.png`
- `icons/apple-touch-icon.png`

Jangan mengunggah folder `shareweb_v1` sebagai subfolder. Unggah ISI paket ini ke root repository `Sharing`.

## Cara memperbarui dari iPad

1. Ekstrak ZIP di aplikasi Files.
2. Buka `github.com/zamwellproject/Sharing` melalui Safari.
3. Pilih **Add file → Upload files**.
4. Unggah `index.html`, `manifest.webmanifest`, `sw.js`, dan folder `icons` beserta isinya ke root repository.
5. Commit perubahan pada branch `main`.
6. Tunggu GitHub Pages selesai memperbarui website.
7. Di Safari, buka ulang `https://zamwellproject.github.io/Sharing/`. Jika masih melihat versi lama, tutup tab ShareWeb lalu buka kembali; bila perlu hapus aplikasi Home Screen lama dan tambahkan ulang setelah situs diperbarui.

## Perubahan di paket 1.5

- Semua referensi ikon menggunakan folder `./icons/`.
- Cache service worker dinaikkan ke `shareweb-shell-v2`.
- Aktivasi service worker hanya membersihkan cache milik ShareWeb, bukan cache proyek lain pada origin GitHub Pages.
- Metadata PWA dan ikon Apple tetap dipertahankan.

## Status

Ini adalah sinkronisasi dan perbaikan fondasi PWA. Ini BELUM mengaktifkan koneksi otomatis lintas internet. Signaling publik dan TURN relay masih menjadi pekerjaan Tahap 2/3.
