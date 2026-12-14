import { HOSTS } from './config.js';
import { icon } from './icons.js';
import { subscribe, state } from './state.js';
import { store, escapeHtml, $ } from './utils.js';

const saved = store.get('hosts', ['catbox'])[0];
let selected = HOSTS.find((h) => h.id === saved) || HOSTS[0];

export const getSelected = () => [selected];
export const getLock = () => state.locks[selected.id];

export function initHosts(onChange) {
  const box = $('#hosts');
  const render = () => {
    box.innerHTML = HOSTS.map((h) => `
      <button type="button" class="host" data-id="${h.id}" aria-pressed="${h === selected}" ${state.locks[h.id] ? 'disabled' : ''}>
        <span class="info"><b>${h.name}</b>${state.locks[h.id] ? `<small>${escapeHtml(state.locks[h.id].reason)}</small>` : ''}</span>
        <span class="tick">${icon(state.locks[h.id] ? 'lock' : 'check', 12)}</span>
      </button>`).join('');
    $('#server-summary').textContent = getLock() ? `${selected.name} (dikunci)` : selected.name;
    store.set('hosts', [selected.id]);
    onChange();
  };
  box.addEventListener('click', (e) => {
    const host = HOSTS.find((h) => h.id === e.target.closest('.host')?.dataset.id);
    if (!host) return;
    selected = host;
    render();
    $('#server-sheet').close();
  });
  subscribe(render);
}
