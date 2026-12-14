import { $ } from './utils.js';

export function initTabs() {
  const tabs = $('.tabs');
  tabs.addEventListener('click', (e) => {
    const name = e.target.closest('[data-tab]')?.dataset.tab;
    if (!name) return;
    tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab === name));
    document.querySelectorAll('main > section[id^="tab-"]').forEach((s) => { s.hidden = s.id !== `tab-${name}`; });
  });
  // tombol di hero: buka tab yang sesuai lalu gulir ke sana
  document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
    tabs.querySelector(`[data-tab="${b.dataset.go}"]`).click();
    tabs.scrollIntoView({ block: 'start' });
  }));
}
