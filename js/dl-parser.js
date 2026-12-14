// Baca respons downloader (bentuk JSON bisa beda-beda per endpoint): ambil judul, pratinjau, dan semua link
const URL_RE = /^https?:\/\/[^\s"'<>\\]+$/i;
const SKIP_KEY = /creator|author|owner|channel|contact|docs|source_url|avatar|profile/i;
const TITLE_KEY = /^(title|caption|name|desc|description|text|judul)$/i;
const EXT = {
  video: /\.(mp4|webm|mov|mkv|m4v)(\?|#|$)/i,
  audio: /\.(mp3|m4a|aac|ogg|opus|wav|flac)(\?|#|$)/i,
  image: /\.(jpe?g|png|webp|gif|heic)(\?|#|$)/i,
};

export function kindOfLink(url, path = '') {
  for (const [kind, re] of Object.entries(EXT)) if (re.test(url)) return kind;
  if (/audio|mp3|music/i.test(path)) return 'audio';
  if (/video|mp4|hd|nowm/i.test(path)) return 'video';
  if (/image|photo|thumb|cover|poster|preview/i.test(path)) return 'image';
  return 'file';
}

export function parseDownload(body) {
  let data = body;
  try { data = JSON.parse(body); } catch { /* respons teks biasa */ }
  const links = [];
  let title = '';
  const walk = (value, path) => {
    if (typeof value === 'string') {
      const key = path.split('.').pop();
      if (!title && TITLE_KEY.test(key) && !URL_RE.test(value) && value.trim()) title = value.trim().slice(0, 200);
      if (URL_RE.test(value.trim()) && !SKIP_KEY.test(path)) links.push({ url: value.trim(), path });
      else if (!URL_RE.test(value)) (value.match(/https?:\/\/[^\s"'<>\\]+/g) || []).forEach((u) => !SKIP_KEY.test(path) && links.push({ url: u, path }));
    } else if (value && typeof value === 'object') {
      Object.entries(value).forEach(([k, v]) => walk(v, `${path}.${k}`));
    }
  };
  walk(data, '');
  const seen = new Set();
  const unique = links.filter((l) => !seen.has(l.url) && seen.add(l.url)).map((l) => ({ ...l, kind: kindOfLink(l.url, l.path) }));
  // Gambar kecil (thumbnail) hanya untuk pratinjau, kecuali tidak ada link lain
  const files = unique.filter((l) => l.kind !== 'image' || !/thumb|cover|poster|preview/i.test(l.path));
  return { title, links: files.length ? files : unique, thumb: unique.find((l) => l.kind === 'image') };
}

export function isFailure(body) {
  try {
    const d = JSON.parse(body);
    return d.status === false || d.success === false || Boolean(d.error);
  } catch {
    return false;
  }
}

export function errorMessage(body, status) {
  try {
    const d = JSON.parse(body);
    const msg = d.message || d.error?.message || d.error || d.msg;
    if (typeof msg === 'string') return msg;
  } catch { /* bukan JSON */ }
  return `Server membalas kode ${status}`;
}
