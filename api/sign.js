// Upload langsung untuk file besar (video/foto sampai 200 MB): batas body Vercel hanya ~4,5 MB,
// jadi file besar dikirim browser langsung ke API. Server hanya memberi alamat upload setelah cek kunci server.
import { db, configured } from './_lib/firebase.js';
import { HOSTS, buildTarget } from './_lib/hosts.js';

const reply = (status, data) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } });

export async function GET(request) {
  const host = new URL(request.url).searchParams.get('host');
  if (!Object.hasOwn(HOSTS, host)) return reply(400, { error: 'Host tidak dikenal' });

  if (configured()) {
    const lock = await db(`locks/${host}`).catch(() => null);
    if (lock) return reply(423, { error: `Server dikunci: ${lock.reason}` });
  }
  return reply(200, { url: buildTarget(host).toString() });
}
