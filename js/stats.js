import { subscribe } from './state.js';
import { $ } from './utils.js';

export function initStats() {
  subscribe((s) => {
    $('#stat-active').textContent = s.active ?? '-';
    $('#stat-total').textContent = s.total ?? '-';
  });
}
