# ShareWeb — Tahap 2: Firebase Signaling + WebRTC

Paket ini menambahkan koneksi otomatis berbasis kode ruang. File dikirim melalui WebRTC DataChannel; Firebase hanya menangani signaling.

## File tambahan
- `firebase-config.js` — konfigurasi proyek Firebase.
- `firebase-signaling.js` — anonymous auth, pembuatan kode ruang, offer/answer.
- `database.rules.json` — aturan Realtime Database untuk struktur `rooms`.

## 1. Isi konfigurasi
Firebase Console → Project settings → General → Your apps → ShareWeb → Config.
Salin `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId` ke `firebase-config.js`.

Untuk `databaseURL`, buka Realtime Database dan salin URL persis yang tampil di halaman database. Jangan menebak URL.

## 2. Authentication
Authentication → Sign-in method → Anonymous → Enable → Save.

## 3. Authorized domain
Authentication → Settings → Authorized domains → Add domain:
`zamwellproject.github.io`

## 4. Realtime Database Rules
Buat database di lokasi Singapore jika tersedia. Buka tab Rules, ganti rules dengan isi `database.rules.json`, lalu tekan Publish. Jangan gunakan Test Mode.

## 5. Upload dari iPad
Unggah/replace file ke root repository `zamwellproject/Sharing`:
`index.html`, `firebase-config.js`, `firebase-signaling.js`, `database.rules.json`, `README.md`.
Pastikan `manifest.webmanifest`, `sw.js`, dan `icons/` tetap ada. Commit ke `main`.

## 6. Uji
Buka ShareWeb di dua perangkat. Pengirim: Hubungkan HP/PC → Buat Kode Sambungan. Penerima: masukkan kode 10 karakter → Gabung. Setelah DataChannel terbuka, uji dengan file kecil dahulu.

## Batasan
- ICE memakai STUN publik Google; jaringan tertentu memerlukan TURN relay yang belum termasuk.
- SDP dikirim setelah ICE gathering selesai; sambungan dapat memerlukan beberapa detik.
- Isi file tidak melewati Firebase.
- Pengujian dua perangkat fisik tetap diperlukan. Safari iOS dapat membatasi proses saat tab berada di latar belakang.
- Ini implementasi awal signaling, bukan audit keamanan formal.
