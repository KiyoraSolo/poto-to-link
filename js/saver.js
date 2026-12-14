// Ambil file dengan progress lalu simpan ke perangkat (HP/PC) tanpa membuka tab baru
import { MEDIA_URL } from './config.js';
import { formatSize } from './utils.js';

const MIME_EXT = {
  'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3',
  'audio/mp4': 'm4a', 'audio/aac': 'aac', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'image/jpeg': 'jpg',
  'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif',
};

export const cleanName = (s) => String(s || '').replace(/[\\/:*?"<>|\n\r#&']/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);

// Nama file: judul + ekstensi dari tipe file, kalau tidak ada dari link, terakhir dari jenis (video/audio/gambar)
export function fileName(base, mime = '', url = '', kind = '') {
  const type = mime.split(';')[0].trim().toLowerCase();
  const fromUrl = (url.split(/[?#]/)[0].match(/\.([a-z0-9]{2,4})$/i) || [])[1];
  const ext = MIME_EXT[type] || (fromUrl && fromUrl.toLowerCase()) || ({ video: 'mp4', audio: 'mp3', image: 'jpg' })[kind] || 'bin';
  return `${cleanName(base) || 'download'}.${ext}`;
}

// Baca isi respons sambil melapor progress; total = null kalau server tidak memberi ukuran
export async function readWithProgress(res, onProgress) {
  const total = Number(res.headers.get('content-length')) || null;
  if (!res.body?.getReader) {
    const blob = await res.blob();
    onProgress(blob.size, blob.size);
    return blob;
  }
  const reader = res.body.getReader();
  const chunks = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    onProgress(loaded, total);
  }
  return new Blob(chunks, { type: res.headers.get('content-type') || '' });
}

export const progressText = (loaded, total) =>
  total ? `Mengunduh ${Math.min(100, Math.round((loaded / total) * 100))}% · ${formatSize(loaded)} / ${formatSize(total)}` : `Mengunduh · ${formatSize(loaded)}`;

export const progressPercent = (loaded, total) => (total ? Math.min(100, Math.round((loaded / total) * 100)) : null);

// Unduh link media lewat proxy /api/media (bebas CORS)
export async function fetchMedia(url, name, onProgress) {
  const res = await fetch(`${MEDIA_URL}?${new URLSearchParams({ url, name })}`, { cache: 'no-store' });
  if (!res.ok) {
    let msg = `Server membalas kode ${res.status}`;
    try { msg = (await res.json()).error || msg; } catch { /* bukan JSON */ }
    throw new Error(msg);
  }
  const blob = await readWithProgress(res, onProgress);
  if (!blob.size) throw new Error('File kosong');
  return blob;
}

// Memicu penyimpanan ke perangkat (masuk ke folder Download / Galeri sesuai browser)
export function saveBlob(blob, name) {
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = href;
  a.download = name;
  a.rel = 'noopener';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 60000);
}
