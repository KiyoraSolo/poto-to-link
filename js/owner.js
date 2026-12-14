import { HOSTS } from './config.js';
import { icon } from './icons.js';
import { subscribe, refresh, state } from './state.js';
import { toast } from './toast.js';
import { escapeHtml, $ } from './utils.js';

async function send(payload, done) {
  try {
    const res = await fetch('/api/owner', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    toast(done);
    await refresh();
    return true;
  } catch (err) {
    toast(err.message || 'Gagal', 'alert');
    return false;
  }
}

export function initOwner() {
  const list = $('#lock-list');
  let drawn = '';

  subscribe((s) => {
    $('#owner-tab').hidden = !s.owner;
    if (!s.owner) return;
    $('#owner-warning').hidden = s.configured && !s.error;
    $('#owner-warning').textContent = s.error || 'FIREBASE_DB_SECRET belum diisi di Vercel.';
    const key = JSON.stringify(s.locks);
    if (key === drawn) return; // jangan hapus teks yang sedang diketik
    drawn = key;
    list.innerHTML = HOSTS.map((h) => {
      const lock = s.locks[h.id];
      return `<div class="lock-row" data-id="${h.id}">
        <div><b>${h.name}</b><small>${lock ? escapeHtml(lock.reason) : 'Aktif'}</small></div>
        ${lock ? '' : '<input maxlength="100" placeholder="Alasan singkat" aria-label="Alasan">'}
        <button type="button" class="neo-btn mini ${lock ? 'locked' : ''}" aria-label="${lock ? 'Buka' : 'Kunci'} ${h.name}">${icon(lock ? 'lock' : 'unlock', 16)}</button>
      </div>`;
    }).join('');
  });

  list.addEventListener('click', (e) => {
    const row = e.target.closest('button')?.closest('.lock-row');
    if (!row) return;
    const host = HOSTS.find((h) => h.id === row.dataset.id);
    const locked = Boolean(state.locks[host.id]);
    send({ action: locked ? 'unlock' : 'lock', host: host.id, name: host.name, reason: row.querySelector('input')?.value },
      `${host.name} ${locked ? 'dibuka' : 'dikunci'}`);
  });

  $('#notify-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    if (await send({ action: 'notify', title: form.title_.value, text: form.text.value }, 'Notifikasi terkirim')) form.reset();
  });
  $('#clear-notif').addEventListener('click', () => confirm('Hapus semua notifikasi?') && send({ action: 'clear' }, 'Notifikasi dihapus'));
}
