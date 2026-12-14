import { PROXY_URL, SIGN_URL, FILE_FIELD, MAX_BYTES } from './config.js';
import { extractLinks, isFailure, errorMessage } from './parser.js';
import { fitToLimit } from './compress.js';

const hideCreator = (t) => t.replace(/("creator"\s*:\s*)"(?:[^"\\]|\\.)*"/gi, '$1"Kiyzx"');

// Kirim satu file lewat XHR (progress asli). direct = langsung ke API tanpa lewat Vercel
function send(url, file, onProgress, { direct = false } = {}) {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append(FILE_FIELD, file, file.name);
    const xhr = new XMLHttpRequest();
    let watchdog;
    const fail = (message, raw = '', extra = {}) => {
      clearTimeout(watchdog);
      reject(Object.assign(new Error(message), { raw }, extra));
    };
    // File besar boleh lama, tapi kalau macet tanpa kemajuan, batalkan
    const arm = (ms, message) => {
      if (!direct) return;
      clearTimeout(watchdog);
      watchdog = setTimeout(() => { xhr.abort(); fail(message); }, ms);
    };
    xhr.open('POST', url);
    if (direct) arm(90000, 'Upload macet (tidak ada kemajuan 90 detik). Cek koneksi lalu coba lagi');
    else xhr.timeout = 65000;
    xhr.upload.onprogress = (e) => {
      if (!e.lengthComputable) return;
      onProgress(Math.round((e.loaded / e.total) * 100), e.loaded, e.total);
      if (e.loaded < e.total) arm(90000, 'Upload macet (tidak ada kemajuan 90 detik). Cek koneksi lalu coba lagi');
      else arm(300000, 'Server terlalu lama memproses file. Coba server lain');
    };
    xhr.onload = () => {
      clearTimeout(watchdog);
      const body = direct ? hideCreator(xhr.responseText) : xhr.responseText;
      const links = extractLinks(body);
      const ok = xhr.status >= 200 && xhr.status < 300 && !isFailure(body);
      if (ok && links.length) return resolve({ links, raw: body });
      fail(ok ? 'Tidak ada link di respons server' : errorMessage(body, xhr.status), body);
    };
    xhr.onerror = () => fail(
      direct ? 'Koneksi gagal, atau server menolak upload langsung dari browser (CORS). Coba server lain' : 'Koneksi gagal',
      '', { network: direct },
    );
    xhr.ontimeout = () => fail('Waktu upload habis');
    xhr.send(form);
  });
}

// Minta alamat upload langsung ke server kita (sekaligus cek server dikunci atau tidak)
async function signUrl(host) {
  let res;
  try { res = await fetch(`${SIGN_URL}?host=${encodeURIComponent(host)}`, { cache: 'no-store' }); }
  catch { throw new Error('Koneksi gagal'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) throw new Error(data.error || `Gagal menyiapkan upload (kode ${res.status})`);
  return data.url;
}

export async function uploadTo(host, file, onProgress) {
  const viaProxy = (f) => send(`${PROXY_URL}?host=${encodeURIComponent(host)}`, f, onProgress);
  if (file.size <= MAX_BYTES) return viaProxy(file);

  const url = await signUrl(host);
  try {
    return await send(url, file, onProgress, { direct: true });
  } catch (err) {
    // Cadangan khusus foto: kalau upload langsung diblokir, kecilkan foto lalu kirim lewat proxy
    if (!err.network || !file.type.startsWith('image/')) throw err;
    const small = await fitToLimit(file).catch(() => null);
    if (!small) throw err;
    onProgress(0, 0, small.size);
    return viaProxy(small);
  }
}
