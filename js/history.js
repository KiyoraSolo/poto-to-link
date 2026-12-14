import { icon } from './icons.js';
import { linkRow } from './results.js';
import { store, escapeHtml, $ } from './utils.js';

let items = store.get('history', []);

function render() {
  const box = $('#history');
  if (!items.length) {
    box.innerHTML = '<p class="empty">Belum ada riwayat upload.</p>';
    return;
  }
  box.innerHTML = `${items.map((i) => `<div class="hist"><small>${escapeHtml(i.host)} · ${escapeHtml(i.time)}</small>${linkRow(i.url)}</div>`).join('')}
    <button type="button" class="neo-btn pill center" id="clear-history">${icon('trash', 16)} Hapus riwayat</button>`;
}

export function addHistory(host, url) {
  items = [{ host, url, time: new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) }, ...items].slice(0, 30);
  store.set('history', items);
  render();
}

export function initHistory() {
  $('#history').addEventListener('click', (e) => {
    if (!e.target.closest('#clear-history')) return;
    items = [];
    store.set('history', items);
    render();
  });
  render();
}
