# Yuuka Poto To Link

## Deploy ke Vercel
1. Ekstrak ZIP, lalu upload isi folder ke repo GitHub.
2. Di vercel.com: Add New > Project > pilih repo > Deploy (Framework: Other, tanpa build command).
3. Opsional: tambah Environment Variable `DINONIC_API_KEY`, lalu redeploy.

Alternatif CLI: jalankan `npx vercel --prod` di dalam folder.
Catatan: membuka index.html langsung dari HP/PC tidak bisa upload, karena /api/upload hanya jalan di Vercel.

## Jika upload gagal
- Buka "Lihat respons server" pada hasil yang gagal.
- Jika API minta nama field selain `file`, ganti `FILE_FIELD` di `js/config.js`.

## Setel Firebase (wajib untuk statistik, notifikasi, kunci server)
1. Firebase Console > Realtime Database > Rules: tempel isi `database.rules.json`, lalu Publish.
2. Project settings > Service accounts > Database secrets > Show, salin secretnya.
3. Vercel > Settings > Environment Variables: tambah `FIREBASE_DB_SECRET`, lalu Redeploy.

## Owner
- Tab Owner hanya muncul untuk IP 103.97.140.252 (bisa diganti dengan env `OWNER_IP`).
- Kalau tab tidak muncul, buka `/api/state` dan lihat nilai "ip".

## Video dan file besar (sampai 200 MB)
- File sampai 4 MB lewat proxy `/api/upload`; file lebih besar dikirim langsung dari browser ke API (alamat dari `/api/sign`).
- Jika upload langsung gagal dengan pesan CORS, API belum mengizinkan akses dari domain Anda: foto otomatis lewat proxy
  (dikecilkan), video belum bisa.
- Batas ukuran tiap server tujuan bisa berbeda. Jika video besar gagal, coba server lain (mis. Catbox atau GoFile).

## Downloader (tab Downloader)
- Endpoint dari api.axai.my.id, dipanggil lewat proxy `/api/download` supaya API key tidak terlihat di browser.
- Wajib: Vercel > Settings > Environment Variables > tambah `AXAI_API_KEY` (isi API key axai), lalu Redeploy.
- Daftar layanan ada di `js/config.js` (DOWNLOADERS) dan `api/_lib/downloaders.js`; tambah di dua file itu untuk menambah layanan.

## Simpan otomatis ke HP + riwayat gabungan
- Setelah link didapat, file utama otomatis diunduh lewat `/api/media` (proxy bebas CORS) dengan progress, lalu tersimpan ke perangkat.
- Tab Riwayat berisi upload dan download; filter Semua/Upload/Download, tombol "Unduh lagi" untuk mengambil ulang dari link asal.
