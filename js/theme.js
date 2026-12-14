import { icon } from './icons.js';
import { store, $ } from './utils.js';

export function initTheme() {
  const btn = $('#theme-btn');
  const apply = (theme) => {
    document.documentElement.dataset.theme = theme;
    btn.innerHTML = icon(theme === 'dark' ? 'sun' : 'moon');
    btn.setAttribute('aria-label', theme === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap');
  };
  apply(store.get('theme', matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
  btn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    store.set('theme', next);
    apply(next);
  });
}
