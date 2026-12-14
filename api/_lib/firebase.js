// Akses Realtime Database dari server saja. Secret TIDAK pernah dikirim ke browser.
const DB_URL = process.env.FIREBASE_DB_URL || 'https://yuuka-781b9-default-rtdb.asia-southeast1.firebasedatabase.app';
const SECRET = process.env.FIREBASE_DB_SECRET || '';
const OWNER_IP = process.env.OWNER_IP || '103.97.140.252';

export const configured = () => Boolean(SECRET);

export async function db(path, method = 'GET', body) {
  if (!SECRET) throw new Error('FIREBASE_DB_SECRET belum diisi di Vercel');
  const res = await fetch(`${DB_URL}/${path}.json?auth=${encodeURIComponent(SECRET)}`, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Firebase menolak (kode ${res.status})`);
  return res.json();
}

// Header ini diisi oleh Vercel, bukan oleh pengunjung
export const clientIp = (request) =>
  (request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0] || '').trim();

export const isOwner = (request) => clientIp(request) === OWNER_IP;
