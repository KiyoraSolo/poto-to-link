# Catatan Diskusi: Yuuka Poto To Link

> Cara lanjut di akun lain: upload point.md DAN yuuka-poto-to-link.zip, lalu tulis
> "lanjutkan diskusi dari point.md, dan terus catat di file ini".

## Instruksi dari user
- Catat setiap point diskusi di `point.md`.
- Kalau mau limit, kasih ZIP dan MD.

## Permintaan (14 Des 2026)
1. Website uploader foto ke link, nama "Yuuka Poto To Link", deploy Vercel, simpel.
2. UI bagus, tombol tema gelap/terang di kiri atas, ikon SVG (tanpa emoji), icon.png.
3. index.html hanya kerangka, logika dipecah ke banyak file JS.
4. Bebas blokir CORS.
5. Saluran: https://whatsapp.com/channel/0029Vb8KFvB5K3zXkMDEiv1M
6. Kontak: Telegram KiyzxOfficial, WhatsApp 6283152561195.
7. Footer: © Create by kiyzx.
8. Endpoint (POST, base https://api.dinonic.web.id/uploader/): catbox, top4top, tmpfiles, shizuku,
   multihost, mediafire, izzxd, imgbb (expiration=never), gofile, dinonic (expiry=permanent).
9. API key: disimpan di variabel di api/upload.js (sengaja tidak ditulis di sini).

## Yang sudah dibuat (versi 1)
- index.html (kerangka), css/style.css, icon.png, package.json, README.md
- api/upload.js: proxy Vercel, API key (env DINONIC_API_KEY atau bawaan)
- js/: main, config, layout, theme, icons, hosts, picker, compress, api, parser, uploader, results, history, clipboard, toast, utils
- Fitur: pilih banyak server, drag/paste, kompres foto >4 MB, progress, salin link, riwayat

## Status pengujian
- Diuji lokal dengan respons API tiruan: upload, pesan gagal, ganti tema berjalan.
- BELUM diuji ke API asli. Nama field file diasumsikan `file` (ubah di js/config.js kalau beda).

## Langkah berikutnya
- Deploy ke Vercel, tes tiap server, kirim respons error jika ada yang gagal.

## Revisi 2 (14 Des 2026, 18.12)
- Permintaan: style Neumorphism, tampilan dalam harus rapi dan bagus.
- Selesai: tema Neumorphism gelap/terang, langkah bernomor (Pilih foto, Pilih server), kartu server seragam,
  tombol kontak 3 kolom, notifikasi di atas, tampilan 2 kolom di layar lebar.
- Diuji lokal (HP dan desktop) dengan respons tiruan. API asli masih belum dites.

## Revisi 3 (14 Des 2026, 18.14)
- Permintaan: tampilan jangan numpuk, rapikan lagi.
- Selesai: daftar server jadi panel pop-up, riwayat jadi tab sendiri, kontak jadi 3 tombol bulat,
  notifikasi pindah ke bawah. File JS baru: js/tabs.js, js/sheet.js.
- Diuji lokal dengan respons tiruan. API asli masih belum dites.
- 18.18: API key dihapus dari point.md (bisa terbaca publik kalau ikut ter-deploy), tambah .vercelignore.
- 18.19: tambah vercel.json (cleanUrls) supaya URL tanpa .html. Kode sumber tetap bisa dilihat lewat View Source.

## Revisi 4 (14 Des 2026, 18.35)
- Permintaan: "creator" di respons server diganti Kiyzx; server hanya bisa pilih satu (hemat limit API).
- Selesai: keduanya sudah dibuat.
- Tes asli user: Catbox dibalas {"status": false, "error": "Invalid uploader"} dari server API.
  Belum diketahui penyebabnya; perlu coba server lain atau dokumentasi API.
- 18.36: kalau upload gagal, muncul saran ganti server + tombol 'Ganti server'.

## Revisi 5 (14 Des 2026, 18.52)
- Permintaan: pengunjung aktif + total di beranda, ikon notifikasi kanan atas, tab Owner khusus IP
  103.97.140.252, owner bisa kirim notifikasi dan kunci/buka server dengan alasan singkat, pakai Firebase + rules.
- Selesai: api/_lib/firebase.js, api/state.js, api/owner.js, js/state.js, stats.js, notifications.js, owner.js,
  database.rules.json (semua akses klien ditolak, hanya server yang boleh).
- Diuji lokal dengan Firebase tiruan: member ditolak (403), server terkunci ditolak (423) tanpa memakai limit API.
- BELUM diuji ke Firebase asli. User harus isi env FIREBASE_DB_SECRET di Vercel (jangan dikirim di chat).

## Revisi 6 (14 Des 2026, 18.55)
- Permintaan: rules harus true, notifikasi realtime.
- Selesai: .read true untuk notifications dan locks; .write tetap false (kalau true siapa saja bisa jadi "owner").
  Notifikasi dan kunci server realtime (js/realtime.js).
- User harus Publish ulang rules di Firebase. Belum diuji ke Firebase asli.

## Revisi 7 (14 Des 2026, 18.56)
- Permintaan: pengunjung aktif dan total realtime.
- Selesai: streaming `stats`; saat halaman ditutup, hitungan aktif langsung berkurang.
  Rules bertambah: "stats": { ".read": true }. Perlu Publish ulang.

## Revisi 8 (14 Des 2026)
- Permintaan: bisa upload video, cepat, batas video/foto 200 MB harus bisa. Kalau mau limit, kasih MD dan ZIP.
- Masalah utama: Vercel hanya menerima body sekitar 4,5 MB lewat /api/upload, jadi 200 MB tidak mungkin lewat proxy.
- Solusi: file <= 4 MB tetap lewat proxy (API key tersembunyi). File > 4 MB dikirim browser langsung ke API
  (satu jalur, tanpa lewat Vercel, jadi paling cepat). Alamat upload diminta ke endpoint baru /api/sign
  yang tetap mengecek kunci server dari owner.
- File baru: api/sign.js, api/_lib/hosts.js (daftar host + API key dipindah ke sini, dipakai upload.js dan sign.js).
- File diubah: js/api.js (jalur proxy/langsung, deteksi macet 90 detik, tanpa batas waktu total), js/picker.js
  (foto + video, pratinjau video, maks 200 MB, foto besar tidak dikecilkan lagi), js/layout.js, js/results.js
  (progress menampilkan MB terkirim), js/uploader.js (peringatan tutup tab saat upload), js/config.js, js/utils.js, css/style.css.
- ImgBB ditandai hanya foto (video ditolak dengan pesan jelas).
- Cadangan: kalau upload langsung gagal karena CORS dan filenya foto, otomatis dikecilkan lalu lewat proxy.
  Untuk video tidak ada cadangan.
- Diuji lokal dengan XHR/fetch tiruan: jalur kecil, jalur langsung, galat CORS, /api/sign (host salah = 400).
- BELUM diuji ke API asli. Belum diketahui: (1) apakah api.dinonic.web.id mengizinkan CORS dari domain Vercel,
  (2) batas ukuran file di sisi API/host tujuan (TmpFiles biasanya sekitar 100 MB, jadi untuk video besar pilih Catbox/GoFile dulu).
- Catatan keamanan: pada jalur langsung, API key ikut terlihat browser (lewat respons /api/sign). Kalau disalahgunakan,
  ganti key di env DINONIC_API_KEY.

## Revisi 9 (15 Des 2026)
- Permintaan: fitur Downloader di navbar atas (sejajar Upload/Riwayat), semua endpoint downloader disatukan,
  pilih lewat button seperti pemilih server di Image to Link. API key disimpan di variabel Vercel.
- Selesai: tab "Downloader" (js/downloader.js, js/dl-parser.js), pemilih layanan berupa pop-up grid tombol,
  kolom link + tombol tempel, opsi tambahan (TikTok: video/mp3; Pinterest, Spotify, Terabox: format; OmDown: platform).
- Layanan (15): aio, tiktok, tiktok-mp4, tiktok-mp4-hd, tiktok-mp3, tiktokstiker, yt-mp4, yt-mp3, instagram,
  twitter, pinterest, spotify, applemusic, terabox, omdown (api.axai.my.id).
- Proxy: api/download.js + api/_lib/downloaders.js. API key dari env `AXAI_API_KEY` (TIDAK ditulis di kode/MD).
  Respons JSON diparse otomatis (judul, pratinjau video/audio/gambar, link salin/unduh); respons biner dialirkan.
- Tab navbar diubah ke flex (muat 4 tab). tabs.js dibuat generik.
- Diuji lokal: parser dan proxy dengan API tiruan (layanan salah = 400, link salah = 400, key disamarkan).
- BELUM diuji ke API axai asli; bentuk respons tiap endpoint belum diketahui, parser mencari semua link otomatis.
- WAJIB: isi env AXAI_API_KEY di Vercel lalu Redeploy.

## Revisi 10 (15 Des 2026, 01.xx)
- Permintaan: UI/UX dibuat seperti video referensi (Kyzz API): kacamata yang bergerak ke teks, rapikan lagi.
  Pengingat tetap: catat di point.md dan kalau mau limit kasih MD + ZIP.
- Selesai: style diganti dari Neumorphism ke Neo-brutalism (border tebal, bayangan keras, font mono, titik-titik latar,
  sinar di pojok, tombol "tekan" saat diklik), tema gelap/terang tetap ada.
- Hero baru: judul besar diburamkan, kacamata berjalan dari kata ke kata dan hanya isi lensa yang tajam.
  Kalau jari/kursor lewat di area judul, kacamata mengikuti selama 2,5 detik lalu lanjut membaca. Berhenti saat tab tidak terlihat.
  Pengguna yang mengaktifkan "kurangi gerakan" tidak melihat blur/kacamata/ticker bergerak (judul tetap terbaca).
- Ticker hitam berisi nama server di atas footer.
- File baru: js/glasses.js. File diubah: css/style.css (tulis ulang), js/layout.js (hero + ticker), js/main.js.
- Semua id/class yang dipakai JS lain tidak berubah, jadi upload, downloader, owner, notifikasi tetap jalan.
- Diuji lokal di Chromium (HP 390 px + desktop, terang + gelap, pop-up server, tab Downloader): tidak ada error JS.
  API asli dan Firebase tidak bisa dijangkau dari lingkungan tes, jadi belum diuji.
- Cara menyesuaikan: kecepatan kacamata di js/glasses.js (WORD_MS), ukuran lensa di css/style.css (.lens), warna di bagian :root.

## Revisi 11 (15 Des 2026, 01.xx)
- Permintaan: lanjutkan dari catatan, dengan video referensi (situs Kyzz API, api.kyzzz.xyz).
- Gerak kacamata disamakan dengan video: melayang mulus (bukan loncat per kata), kiri-kanan 6,9 dtk, naik-turun 10,6 dtk
  (PERIOD_X / PERIOD_Y di js/glasses.js). Tetap bisa mengikuti jari.
- Bentuk kacamata: lensa bergaris bidik + kilau, jembatan lengkung dengan permata merah, gagang siku.
- Hero: tombol "Mulai Upload" dan "Downloader" + tautan Saluran WhatsApp. "To Link" di header berwarna merah.
- Font Anton dan JetBrains Mono disimpan di folder fonts/ (sebelumnya font judul tidak ikut, di HP bisa tampil tipis).
- Bug diperbaiki: mode "kurangi animasi" menampilkan kacamata kosong di atas judul.
- File diubah: js/glasses.js, js/layout.js, js/tabs.js, css/style.css; folder baru fonts/.
- Diuji lokal di Chromium (320 dan 390 px, terang/gelap, kurangi animasi): tanpa error JS. API asli dan Firebase belum diuji.
- Belum selesai: Catbox membalas "Invalid uploader"; perlu dokumentasi API dinonic atau hasil "Lihat respons server" dari server lain.

## Revisi 12 (15 Des 2026, 01.40)
- Permintaan: (1) hasil Downloader (mis. TikTok) langsung tersimpan ke HP, (2) ada loading/progress download,
  (3) riwayat download digabung dengan riwayat foto/video to link. Pengingat tetap: kalau mau limit kasih ZIP + MD.
- Selesai:
  - Auto-simpan: setelah link didapat, file utama (video > audio > file > gambar) otomatis diunduh lewat proxy baru
    `api/media.js` (bebas CORS, hanya http/https ke alamat publik, anti-SSRF, stream) lalu disimpan ke perangkat
    (js/saver.js: fetchMedia, saveBlob). Tombol unduh di tiap link juga memakai jalur yang sama.
  - Loading: kartu hasil punya bar progress + teks "Mengunduh 45% · 3.2 MB / 7.1 MB" (tanpa ukuran: hanya MB terunduh).
  - Riwayat gabungan (js/history.js): satu daftar untuk Upload dan Download, lencana jenis, filter Semua/Upload/Download,
    tombol "Unduh lagi" (isi link + layanan lalu proses ulang). Data lama otomatis dianggap Upload. Maks 50 item.
  - addHistory sekarang menerima objek: { type, host, url, title?, source?, service? }.
- File baru: api/media.js, js/saver.js. Diubah: js/downloader.js, js/history.js, js/uploader.js, js/config.js (MEDIA_URL), js/layout.js, css/style.css.
- Diuji lokal di Chromium (HP 390 px) dengan API tiruan: progress tampil, file terunduh (Video Lucu.mp4), riwayat + filter, Unduh lagi,
  tanpa error JS. Guard SSRF dites (127.0.0.1, 169.254.x, ::1, localhost, file:// ditolak).
- BELUM diuji ke API axai asli dan CDN asli (TikTok bisa memblokir/kedaluwarsa link; kalau gagal muncul pesan dan tombol simpan manual).
- Catatan: browser HP menyimpan ke folder Download (Android) / Files (iOS). Video masuk Galeri bergantung browser; iOS bisa menanyakan lokasi simpan.
- Batas: proxy Vercel maxDuration 60 dtk, jadi video sangat besar/lambat bisa terpotong.
