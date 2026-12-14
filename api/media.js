// Proxy media: browser -> /api/media -> CDN video/audio/foto. Dipakai supaya hasil downloader bisa
// langsung disimpan ke HP (tanpa terblokir CORS) dengan progress. Hanya http(s) ke alamat publik.
import { lookup } from 'node:dns/promises';
import net from 'node:net';

export const config = { maxDuration: 60 };

const MAX_REDIRECT = 5;
const UA = 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36';

const reply = (status, error) => Response.json({ error }, { status, headers: { 'cache-control': 'no-store' } });

// Tolak alamat lokal/privat supaya proxy tidak bisa dipakai membuka jaringan internal (SSRF)
function isPrivate(ip) {
  if (net.isIPv6(ip)) {
    const v = ip.toLowerCase();
    if (v.startsWith('::ffff:')) return isPrivate(v.slice(7));
    return v === '::1' || v === '::' || /^f[cd]/.test(v) || /^fe[89ab]/.test(v);
  }
  const [a, b] = ip.split('.').map(Number);
  return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31)
    || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
}

async function assertPublic(url) {
  if (!/^https?:$/.test(url.protocol)) throw new Error('Link tidak valid');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  const ips = net.isIP(host) ? [host] : (await lookup(host, { all: true })).map((r) => r.address);
  if (!ips.length || ips.some(isPrivate)) throw new Error('Alamat tidak diizinkan');
}

const safeName = (s) => String(s || 'file').replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 80) || 'file';

export async function GET(request) {
  const q = new URL(request.url).searchParams;
  let target;
  try { target = new URL((q.get('url') || '').trim()); } catch { return reply(400, 'Link tidak valid'); }

  try {
    let res;
    for (let i = 0; ; i++) {
      await assertPublic(target);
      res = await fetch(target, {
        redirect: 'manual',
        headers: { 'user-agent': UA, accept: '*/*', referer: `${target.origin}/` },
        signal: AbortSignal.timeout(55000),
      });
      const next = res.status >= 300 && res.status < 400 && res.headers.get('location');
      if (!next) break;
      if (i >= MAX_REDIRECT) return reply(502, 'Terlalu banyak pengalihan');
      target = new URL(next, target);
    }
    if (!res.ok) return reply(502, `Sumber file membalas kode ${res.status}`);

    const headers = {
      'content-type': res.headers.get('content-type') || 'application/octet-stream',
      'cache-control': 'no-store',
      'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(safeName(q.get('name')))}`,
    };
    // content-length hanya dipercaya kalau tidak dikompres, supaya progress di browser akurat
    const len = res.headers.get('content-length');
    if (len && !res.headers.get('content-encoding')) headers['content-length'] = len;
    return new Response(res.body, { status: 200, headers });
  } catch (err) {
    if (err.name === 'TimeoutError') return reply(504, 'Sumber file terlalu lama merespons');
    return reply(502, err.message === 'Alamat tidak diizinkan' || err.message === 'Link tidak valid' ? err.message : 'Gagal mengambil file');
  }
}
