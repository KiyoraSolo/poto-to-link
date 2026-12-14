// Semua pengaturan ada di sini. API key disimpan di server: api/upload.js
export const APP_NAME = 'Yuuka Poto To Link';
export const RTDB_URL = 'https://yuuka-781b9-default-rtdb.asia-southeast1.firebasedatabase.app';
export const PROXY_URL = '/api/upload';
export const SIGN_URL = '/api/sign';          // file besar dikirim langsung ke API (lihat js/api.js)
export const DOWNLOAD_URL = '/api/download';
export const MEDIA_URL = '/api/media';          // proxy file hasil downloader (auto-simpan ke HP)
export const FILE_FIELD = 'file';               // ganti kalau API minta nama field lain
export const MAX_BYTES = 4 * 1024 * 1024;       // batas body Vercel sekitar 4,5 MB (file lebih besar upload langsung)
export const MAX_SOURCE_MB = 200;
export const MAX_SOURCE_BYTES = MAX_SOURCE_MB * 1024 * 1024;

export const HOSTS = [
  { id: 'catbox', name: 'Catbox', note: 'Favorit' },
  { id: 'top4top', name: 'Top4Top', note: 'Populer' },
  { id: 'tmpfiles', name: 'TmpFiles', note: 'Sementara' },
  { id: 'shizuku', name: 'Shizuku', note: 'Alternatif' },
  { id: 'multihost', name: 'MultiHost', note: 'Banyak link' },
  { id: 'mediafire', name: 'MediaFire', note: 'Cloud' },
  { id: 'izzxd', name: 'Izzxd', note: 'Alternatif' },
  { id: 'imgbb', name: 'ImgBB', note: 'Hanya foto', imageOnly: true },
  { id: 'gofile', name: 'GoFile', note: 'Cloud' },
  { id: 'dinonic', name: 'Dinonic', note: 'Permanen' },
];

export const CONTACTS = [
  { label: 'Saluran WhatsApp', short: 'Saluran', url: 'https://whatsapp.com/channel/0029Vb8KFvB5K3zXkMDEiv1M', icon: 'channel' },
  { label: 'Telegram', short: 'Telegram', url: 'https://t.me/KiyzxOfficial', icon: 'telegram' },
  { label: 'WhatsApp', short: 'WhatsApp', url: 'https://wa.me/6283152561195', icon: 'whatsapp' },
];

// Layanan Downloader (id harus sama dengan api/_lib/downloaders.js)
// opt = parameter opsional: pilihan tetap (options) atau isian bebas
export const DOWNLOADERS = [
  { id: 'aio', name: 'All In One', note: 'Banyak platform' },
  { id: 'tiktok', name: 'TikTok', note: 'Video / MP3', opt: { label: 'Format', options: ['video', 'mp3'] } },
  { id: 'tiktok-mp4', name: 'TikTok MP4', note: 'Video' },
  { id: 'tiktok-mp4-hd', name: 'TikTok HD', note: 'Video HD' },
  { id: 'tiktok-mp3', name: 'TikTok MP3', note: 'Audio' },
  { id: 'tiktokstiker', name: 'TikTok Stiker', note: 'Stiker' },
  { id: 'yt-mp4', name: 'YouTube MP4', note: 'Video' },
  { id: 'yt-mp3', name: 'YouTube MP3', note: 'Audio' },
  { id: 'instagram', name: 'Instagram', note: 'Reel / Post' },
  { id: 'twitter', name: 'Twitter / X', note: 'Video' },
  { id: 'pinterest', name: 'Pinterest', note: 'Foto / Video', opt: { label: 'Format (opsional)', placeholder: 'kosongkan jika tidak perlu' } },
  { id: 'spotify', name: 'Spotify', note: 'Lagu', opt: { label: 'Format (opsional)', placeholder: 'kosongkan jika tidak perlu' } },
  { id: 'applemusic', name: 'Apple Music', note: 'Lagu' },
  { id: 'terabox', name: 'Terabox', note: 'File', opt: { label: 'Format (opsional)', placeholder: 'kosongkan jika tidak perlu' } },
  { id: 'omdown', name: 'OmDown', note: 'Multi platform', opt: { label: 'Platform (opsional)', placeholder: 'mis. tiktok' } },
];
