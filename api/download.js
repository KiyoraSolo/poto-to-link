// Proxy downloader: browser -> /api/download -> api.axai.my.id. API key hanya ada di server (env AXAI_API_KEY).
import { AXAI_BASE, DOWNLOADERS } from './_lib/downloaders.js';

export const config = { maxDuration: 60 };

const reply = (status, data) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } });

export async function GET(request) {
  const key = process.env.AXAI_API_KEY;
  if (!key) return reply(500, { error: 'AXAI_API_KEY belum diisi di Environment Variables Vercel' });

  const q = new URL(request.url).searchParams;
  const type = q.get('type');
  const link = (q.get('url') || '').trim();
  if (!Object.hasOwn(DOWNLOADERS, type)) return reply(400, { error: 'Layanan tidak dikenal' });
  if (!/^https?:\/\/\S{4,2000}$/i.test(link)) return reply(400, { error: 'Link tidak valid' });

  const target = new URL(`${AXAI_BASE}/${type}`);
  target.searchParams.set('url', link);
  const { param } = DOWNLOADERS[type];
  const extra = (q.get('opt') || '').trim().slice(0, 40);
  if (param && extra) target.searchParams.set(param, extra);

  try {
    const res = await fetch(target, { headers: { 'x-api-key': key }, signal: AbortSignal.timeout(55000) });
    const mime = res.headers.get('content-type') || 'application/octet-stream';
    // Respons teks/JSON: samarkan API key kalau ikut terbawa. Respons biner (video/audio/gambar): alirkan apa adanya
    if (/json|text/i.test(mime)) {
      const text = (await res.text()).replaceAll(key, '***');
      return new Response(text, { status: res.status, headers: { 'content-type': mime, 'cache-control': 'no-store' } });
    }
    const headers = { 'content-type': mime, 'cache-control': 'no-store' };
    const disp = res.headers.get('content-disposition');
    if (disp) headers['content-disposition'] = disp;
    return new Response(res.body, { status: res.status, headers });
  } catch (err) {
    return reply(502, { error: err.name === 'TimeoutError' ? 'Server downloader terlalu lama merespons' : 'Gagal menghubungi server downloader' });
  }
}
