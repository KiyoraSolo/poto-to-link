import { subscribe, state } from './state.js';
import { store, escapeHtml, $ } from './utils.js';

export function initNotifications() {
  const sheet = $('#notif-sheet');
  const badge = $('#notif-badge');
  const list = $('#notif-list');
  const unread = () => state.notifications.filter((n) => n.time > store.get('seen', 0)).length;

  const render = () => {
    const count = unread();
    badge.hidden = !count;
    badge.textContent = count > 9 ? '9+' : count;
    list.innerHTML = state.notifications.length
      ? state.notifications.map((n) => `<article class="note"><b>${escapeHtml(n.title)}</b><p>${escapeHtml(n.text)}</p><small>${new Date(n.time).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</small></article>`).join('')
      : '<p class="empty">Belum ada notifikasi.</p>';
  };

  $('#notif-btn').addEventListener('click', () => {
    sheet.showModal();
    if (state.notifications.length) store.set('seen', state.notifications[0].time);
    badge.hidden = true;
  });
  $('#notif-close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', (e) => e.target === sheet && sheet.close());
  subscribe(render);
}
