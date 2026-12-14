// Proxy Vercel (file kecil, maks ~4 MB): browser -> /api/upload -> api.dinonic.web.id (bebas CORS, apikey tidak terlihat di browser)
import { db, configured } from './_lib/firebase.js';
import { API_KEY, HOSTS, buildTarget, rename } from './_lib/hosts.js';


export const config = { maxDuration: 60 };

const reply = (status, data) => Response.json(data, { status });

export async function POST(request) {
  const host = new URL(request.url).searchParams.get('host');
  if (!Object.hasOwn(HOSTS, host)) return reply(400, { error: 'Host tidak dikenal' });

  // Server yang dikunci owner ditolak di sini, jadi limit API tidak terpakai
  if (configured()) {
    const lock = await db(`locks/${host}`).catch(() => null);
    if (lock) return reply(423, { error: `Server dikunci: ${lock.reason}` });
  }

  const type = request.headers.get('content-type') || '';
  if (!type.startsWith('multipart/form-data')) return reply(400, { error: 'Body harus multipart/form-data' });

  const target = buildTarget(host);

  try {
    const res = await fetch(target, {
      method: 'POST',
      headers: { 'content-type': type },
      body: await request.arrayBuffer(),
      signal: AbortSignal.timeout(55000),
    });
    const text = await res.text();
    return new Response(rename(text.replaceAll(API_KEY, '***')), {
      status: res.status,
      headers: { 'content-type': res.headers.get('content-type') || 'text/plain' },
    });
  } catch (err) {
    return reply(502, { error: err.name === 'TimeoutError' ? 'Server upload terlalu lama merespons' : 'Gagal menghubungi server upload' });
  }
}
