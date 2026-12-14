// Daftar endpoint downloader (api.axai.my.id). API key diambil dari env AXAI_API_KEY di Vercel.
export const AXAI_BASE = 'https://api.axai.my.id/api';

// param = nama parameter opsional yang diteruskan ke API (format / platform)
export const DOWNLOADERS = {
  'yt-mp4': {},
  'yt-mp3': {},
  twitter: {},
  aio: {},
  applemusic: {},
  instagram: {},
  tiktok: { param: 'format' },
  omdown: { param: 'platform' },
  pinterest: { param: 'format' },
  spotify: { param: 'format' },
  terabox: { param: 'format' },
  'tiktok-mp4-hd': {},
  'tiktok-mp3': {},
  'tiktok-mp4': {},
  tiktokstiker: {},
};
