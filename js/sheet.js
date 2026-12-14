import { $ } from './utils.js';

export function initSheet() {
  const sheet = $('#server-sheet');
  $('#server-btn').addEventListener('click', () => sheet.showModal());
  $('#results').addEventListener('click', (e) => e.target.closest('[data-switch]') && sheet.showModal());
  $('#sheet-close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', (e) => e.target === sheet && sheet.close());
}
