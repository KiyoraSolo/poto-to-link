// Riwayat gabungan: upload (foto/video ke link) dan download (dari Downloader)
import { icon } from './icons.js';
import { linkRow } from './results.js';
import { store, escapeHtml, $ } from './utils.js';

const MAX_ITEMS = 50;
// Data lama (sebelum ada Downloader) tidak punya "type", dianggap upload
let items = store.get('history', []).map((i) => ({ type: 'upload', ...i }));
let filter = 'all';

const LABEL = { upload: 'Upload', download: 'Download' };

function card(i) {
  const badge = `<span class="badge ${i.type}">${icon(i.type === 'download' ? 'download' : 'upload', 12)} ${LABEL[i.type]}</span>`;
  const meta = `<small>${escapeHtml(i.host)} · ${escapeHtml(i.time)}</small>`;
  if (i.type !== 'download') return `<div class="hist">${badge}${meta}${linkRow(i.url)}</div>`;
  return `<div class="hist">${badge}${meta}
    ${i.title ? `<p class="dl-title">${escapeHtml(i.title)}</p>` : ''}
    ${linkRow(i.source || i.url)}
    <button type="button" class="neo-btn pill center" data-redo="${items.indexOf(i)}">${icon('download', 14)} Unduh lagi</button></div>`;
}

function render() {
  const box = $('#history');
  const count = (t) => items.filter((i) => t === 'all' || i.type === t).length;
  if (!items.length) {
    box.innerHTML = '<p class="empty">Belum ada riwayat upload atau download.</p>';
    return;
  }
  const shown = items.filter((i) => filter === 'all' || i.type === filter);
  box.innerHTML = `<div class="chips" role="group" aria-label="Filter riwayat">
      ${[['all', 'Semua'], ['upload', 'Upload'], ['download', 'Download']].map(([k, n]) => `<button type="button" data-filter="${k}" aria-pressed="${filter === k}">${n} <b>${count(k)}</b></button>`).join('')}
    </div>
    ${shown.length ? shown.map(card).join('') : `<p class="empty">Belum ada riwayat ${LABEL[filter].toLowerCase()}.</p>`}
    <button type="button" class="neo-btn pill center" id="clear-history">${icon('trash', 16)} Hapus riwayat</button>`;
}

// entry: { type: 'upload' | 'download', host, url, title?, source?, service? }
export function addHistory(entry) {
  const time = new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
  items = [{ ...entry, time }, ...items].slice(0, MAX_ITEMS);
  store.set('history', items);
  render();
}

export function initHistory() {
  $('#history').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-filter]');
    if (chip) {
      filter = chip.dataset.filter;
      return render();
    }
    const redo = e.target.closest('[data-redo]');
    if (redo) {
      const item = items[Number(redo.dataset.redo)];
      // Downloader mendengarkan event ini: isi link, pilih layanan, lalu ambil ulang
      if (item) document.dispatchEvent(new CustomEvent('dl:redo', { detail: { source: item.source || item.url, service: item.service } }));
      return;
    }
    if (!e.target.closest('#clear-history')) return;
    items = [];
    store.set('history', items);
    render();
  });
  render();
}
