import { db, configured, clientIp, isOwner } from './_lib/firebase.js';

const ACTIVE_MS = 75000;
const validId = (id) => /^[A-Za-z0-9-]{8,40}$/.test(id);

// Hitung pengunjung aktif, buang yang sudah pergi, lalu simpan agar tersiar realtime
async function countActive(now) {
  const entries = Object.entries((await db('presence')) || {});
  const stale = entries.filter(([, t]) => now - t > ACTIVE_MS);
  if (stale.length) await db('presence', 'PATCH', Object.fromEntries(stale.map(([k]) => [k, null])));
  const active = entries.length - stale.length;
  await db('stats', 'PATCH', { active });
  return active;
}

// Dipanggil saat pengunjung menutup halaman
export async function POST(request) {
  const id = new URL(request.url).searchParams.get('leave') || '';
  if (configured() && validId(id)) {
    try {
      await db(`presence/${id}`, 'DELETE');
      await countActive(Date.now());
    } catch { /* akan dibersihkan oleh hitungan berikutnya */ }
  }
  return new Response(null, { status: 204 });
}

export async function GET(request) {
  const id = new URL(request.url).searchParams.get('id') || '';
  const out = { owner: isOwner(request), ip: clientIp(request), configured: configured(), active: null, total: null, locks: {}, notifications: [] };

  if (out.configured) {
    try {
      const now = Date.now();
      if (validId(id)) {
        await db(`presence/${id}`, 'PUT', now);
        if ((await db(`visitors/${id}`)) === null) {
          await db(`visitors/${id}`, 'PUT', now);
          await db('stats', 'PATCH', { total: { '.sv': { increment: 1 } } });
        }
      }
      const [active, total, locks, notes] = await Promise.all([countActive(now), db('stats/total'), db('locks'), db('notifications')]);
      out.active = active;
      out.total = total || 0;
      out.locks = locks || {};
      out.notifications = Object.entries(notes || {}).map(([key, n]) => ({ id: key, ...n })).sort((a, b) => b.time - a.time).slice(0, 20);
    } catch (err) {
      out.error = err.message;
    }
  }
  return Response.json(out, { headers: { 'cache-control': 'no-store' } });
}
