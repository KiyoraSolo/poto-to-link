// Notifikasi dan kunci server realtime lewat streaming Realtime Database (hanya baca)
import { RTDB_URL } from './config.js';
import { state, emit } from './state.js';
import { toast } from './toast.js';

// Terapkan perubahan dari Firebase ke salinan lokal
function apply(tree, path, data) {
  const keys = path.split('/').filter(Boolean);
  const last = keys.pop();
  if (last === undefined) return data || {};
  let node = tree;
  for (const k of keys) node = node[k] ??= {};
  if (data === null) delete node[last];
  else node[last] = data;
  return tree;
}

function watch(name, onData) {
  let tree = {};
  const source = new EventSource(`${RTDB_URL}/${name}.json`);
  const handle = (e) => {
    const { path, data } = JSON.parse(e.data);
    if (e.type === 'patch') Object.entries(data).forEach(([k, v]) => { tree = apply(tree, `${path}/${k}`, v); });
    else tree = apply(tree, path, data);
    onData(tree);
  };
  source.addEventListener('put', handle);
  source.addEventListener('patch', handle);
}

export function startRealtime() {
  let known = null;
  watch('notifications', (tree) => {
    const list = Object.entries(tree).map(([id, n]) => ({ id, ...n })).sort((a, b) => b.time - a.time).slice(0, 20);
    const fresh = known && list.find((n) => !known.has(n.id));
    known = new Set(Object.keys(tree));
    state.notifications = list;
    emit();
    if (fresh) toast(`${fresh.title}: ${fresh.text}`);
  });
  watch('stats', (tree) => {
    state.active = tree.active ?? state.active;
    state.total = tree.total ?? state.total;
    emit();
  });
  watch('locks', (tree) => {
    state.locks = { ...tree };
    emit();
  });
}
