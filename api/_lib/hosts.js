// Daftar server upload dan akses ke API Dinonic, dipakai oleh upload.js (proxy) dan sign.js (upload langsung)
export const API_KEY = process.env.DINONIC_API_KEY || 'dinonic-s-i03qdvp7';
export const API_BASE = 'https://api.dinonic.web.id/uploader';

export const HOSTS = {
  catbox: {},
  top4top: {},
  tmpfiles: {},
  shizuku: {},
  multihost: {},
  mediafire: {},
  izzxd: {},
  imgbb: { expiration: 'never' },
  gofile: {},
  dinonic: { expiry: 'permanent' },
};

export function buildTarget(host) {
  const target = new URL(`${API_BASE}/${host}`);
  target.search = new URLSearchParams({ apikey: API_KEY, ...HOSTS[host] });
  return target;
}

// Ganti nama "creator" di respons API
export const rename = (text) => text.replace(/("creator"\s*:\s*)"(?:[^"\\]|\\.)*"/gi, '$1"Kiyzx"');
