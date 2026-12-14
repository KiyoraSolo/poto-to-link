import { icon } from './icons.js';
import { escapeHtml, formatSize } from './utils.js';

export const linkRow = (url) => `
  <div class="link-row">
    <a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(url)}</a>
    <button type="button" class="neo-btn mini" data-copy="${escapeHtml(url)}" aria-label="Salin link">${icon('copy', 16)}</button>
    <a class="neo-btn mini" href="${escapeHtml(url)}" target="_blank" rel="noopener" aria-label="Buka link">${icon('open', 16)}</a>
  </div>`;

export function createResult(container, host) {
  const el = document.createElement('article');
  el.className = 'result';
  el.innerHTML = `<header><b>${host.name}</b><span class="state">Mengunggah 0%</span></header><div class="bar"><i></i></div><div class="body"></div>`;
  container.append(el);
  const state = el.querySelector('.state');
  const bar = el.querySelector('.bar i');
  const body = el.querySelector('.body');
  return {
    progress(p, loaded = 0, total = 0) {
      bar.style.width = `${p}%`;
      const size = total ? ` · ${formatSize(loaded)} / ${formatSize(total)}` : '';
      state.textContent = p < 100 ? `Mengunggah ${p}%${size}` : 'Memproses, mohon tunggu';
    },
    success(links) {
      el.classList.add('ok');
      state.innerHTML = `${icon('check', 16)} Berhasil`;
      body.innerHTML = links.map(linkRow).join('');
    },
    fail(message, raw) {
      el.classList.add('fail');
      state.innerHTML = `${icon('alert', 16)} Gagal`;
      body.innerHTML = `<p>${escapeHtml(message)}</p><p class="tip">Server ini sedang gagal. Coba ganti server lain.</p><button type="button" class="neo-btn pill" data-switch>Ganti server</button>${raw ? `<details><summary>Lihat respons server</summary><pre>${escapeHtml(raw.slice(0, 1500))}</pre></details>` : ''}`;
    },
  };
}
