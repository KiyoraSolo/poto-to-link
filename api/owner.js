import { db, isOwner } from './_lib/firebase.js';

const reply = (status, data) => Response.json(data, { status });
const clean = (value, max) => String(value ?? '').trim().slice(0, max);
const notify = (title, text) => db('notifications', 'POST', { title, text, time: Date.now() });

export async function POST(request) {
  if (!isOwner(request)) return reply(403, { error: 'Khusus owner' });
  // Wajib JSON supaya situs lain tidak bisa mengirim perintah lewat browser owner
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply(415, { error: 'Harus JSON' });

  try {
    const body = await request.json();
    const host = clean(body.host, 20);
    const validHost = /^[a-z0-9]+$/.test(host);

    if (body.action === 'notify') {
      const title = clean(body.title, 60);
      const text = clean(body.text, 300);
      if (!title || !text) return reply(400, { error: 'Judul dan pesan wajib diisi' });
      await notify(title, text);
    } else if (body.action === 'lock' && validHost) {
      const reason = clean(body.reason, 100) || 'Sedang error';
      await db(`locks/${host}`, 'PUT', { reason, time: Date.now() });
      await notify(`Server ${clean(body.name, 30) || host} dikunci`, reason);
    } else if (body.action === 'unlock' && validHost) {
      await db(`locks/${host}`, 'DELETE');
      await notify(`Server ${clean(body.name, 30) || host} dibuka`, 'Sudah bisa dipakai lagi.');
    } else if (body.action === 'clear') {
      await db('notifications', 'DELETE');
    } else {
      return reply(400, { error: 'Perintah tidak dikenal' });
    }
    return reply(200, { ok: true });
  } catch (err) {
    return reply(502, { error: err.message });
  }
}
