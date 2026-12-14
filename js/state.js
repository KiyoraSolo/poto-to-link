// Data bersama dari server: statistik, kunci server, notifikasi, status owner
import { store } from './utils.js';

export const state = { owner: false, configured: false, active: null, total: null, locks: {}, notifications: [] };
const listeners = [];

export const emit = () => listeners.forEach((fn) => fn(state));

export const subscribe = (fn) => { listeners.push(fn); fn(state); };

let visitorId = store.get('vid', null);
if (!visitorId) {
  visitorId = crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  store.set('vid', visitorId);
}

export async function refresh() {
  try {
    const res = await fetch(`/api/state?id=${encodeURIComponent(visitorId)}`);
    if (!res.ok) return;
    Object.assign(state, await res.json());
    emit();
  } catch { /* offline, coba lagi nanti */ }
}

export function startPolling() {
  refresh();
  addEventListener('pagehide', () => navigator.sendBeacon(`/api/state?leave=${encodeURIComponent(visitorId)}`));
  addEventListener('pageshow', (e) => e.persisted && refresh());
  setInterval(() => document.visibilityState === 'visible' && refresh(), 30000);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && refresh());
}
