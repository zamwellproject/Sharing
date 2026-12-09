# ShareWeb — Tahap 1 (PWA shell)

Tahap pertama menyiapkan frontend ShareWeb agar dapat dipublikasikan melalui GitHub Pages dan ditambahkan ke Home Screen iPad/iPhone/Android.

## Isi folder
- `index.html` — antarmuka ShareWeb saat ini.
- `manifest.webmanifest` — metadata PWA.
- `sw.js` — service worker untuk cache shell aplikasi.
- `icons/` — ikon aplikasi.

## Publikasi melalui iPad
1. Ekstrak `ShareWeb_Tahap1_GitHubPages.zip` di aplikasi Files.
2. Buka repositori GitHub melalui Safari.
3. Masuk ke folder root repositori, pilih **Add file → Upload files**.
4. Unggah `index.html`, `manifest.webmanifest`, `sw.js`, dan folder `icons` beserta isinya. Jika pemilih file iPad tidak mendukung pemilihan folder, buat folder `icons` di GitHub lalu unggah file ikon ke dalamnya.
5. Pilih **Commit changes**.
6. Buka **Settings → Pages**, pilih branch `main` dan folder `/ (root)`, lalu simpan.
7. Buka URL GitHub Pages setelah proses deployment selesai.

## Pasang di iPad
1. Buka URL ShareWeb di Safari (bukan browser in-app).
2. Tekan tombol Share.
3. Pilih **Add to Home Screen**.
4. Buka ShareWeb dari ikon di Home Screen.

## Status tahap ini
Tahap 1 menyiapkan shell PWA dan pemasangan. Fitur transfer lintas internet belum dianggap selesai: versi saat ini masih menggunakan mekanisme koneksi P2P/pertukaran sinyal yang sudah ada. Tahap 2 akan mengganti mekanisme tersebut dengan signaling backend publik, lalu tahap berikutnya menambahkan konfigurasi TURN/relay dan pengujian lintas perangkat.

## Catatan kompatibilitas
- HTTPS diperlukan untuk service worker, kamera, dan sejumlah API browser.
- iOS/iPadOS memiliki aturan pemilihan file, unduhan, kamera, dan proses latar belakang yang berbeda dari Android/desktop.
- Transfer WebRTC memerlukan halaman tetap aktif; Safari dapat membatasi aktivitas ketika tab berada di latar belakang.
- Cache PWA hanya menyimpan shell aplikasi; transfer file tetap memerlukan jaringan.
