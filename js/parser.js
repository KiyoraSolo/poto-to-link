// Cari link di dalam respons apa pun bentuknya (JSON atau teks)
const URL_RE = /https?:\/\/[^\s"'<>\\]+/g;
const SKIP_KEY = /delete|thumb|creator|author|owner|channel|contact|docs|source/i;
const GOOD_KEY = /url|link|result|download|direct|file|image|data/i;

export function extractLinks(body) {
  let data = body;
  try { data = JSON.parse(body); } catch { /* respons teks biasa */ }
  const found = [];
  const walk = (value, path) => {
    if (typeof value === 'string') {
      (value.match(URL_RE) || []).forEach((url) => found.push({ url, path }));
    } else if (value && typeof value === 'object') {
      Object.entries(value).forEach(([k, v]) => walk(v, `${path}.${k}`));
    }
  };
  walk(data, '');
  const clean = found.filter((f) => !SKIP_KEY.test(f.path));
  const good = clean.filter((f) => GOOD_KEY.test(f.path));
  return [...new Set((good.length ? good : clean).map((f) => f.url))];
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
