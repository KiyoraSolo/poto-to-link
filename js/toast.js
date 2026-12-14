import { icon } from './icons.js';
import { escapeHtml, $ } from './utils.js';

export function toast(message, type = 'check') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `${icon(type, 18)}<span>${escapeHtml(message)}</span>`;
  $('#toasts').append(el);
  setTimeout(() => el.remove(), 3200);
}
