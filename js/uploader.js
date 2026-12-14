import { uploadTo } from './api.js';
import { getSelected, getLock } from './hosts.js';
import { getFile } from './picker.js';
import { createResult } from './results.js';
import { addHistory } from './history.js';
import { toast } from './toast.js';
import { $, kindOf } from './utils.js';

let busy = false;

export function refreshButton() {
  const btn = $('#upload-btn');
  btn.disabled = busy || !getFile() || Boolean(getLock());
  btn.querySelector('span').textContent = busy ? 'Sedang mengunggah' : getLock() ? 'Server dikunci, pilih yang lain' : 'Upload sekarang';
}

async function run() {
  const file = getFile();
  const [host] = getSelected();
  if (busy || !file || getLock()) return;
  if (host.imageOnly && kindOf(file) === 'video') return toast(`${host.name} hanya untuk foto, pilih server lain`, 'alert');
  busy = true;
  refreshButton();
  const box = $('#results');
  box.innerHTML = '';
  const ui = createResult(box, host);
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  try {
    const { links } = await uploadTo(host.id, file, ui.progress);
    ui.success(links);
    addHistory({ type: 'upload', host: host.name, url: links[0] });
    toast('Upload berhasil');
  } catch (err) {
    ui.fail(err.message, err.raw);
    toast('Upload gagal', 'alert');
  }
  busy = false;
  refreshButton();
}

export function initUploader() {
  $('#upload-btn').addEventListener('click', run);
  // Jangan sampai upload besar terputus karena tab tertutup tidak sengaja
  addEventListener('beforeunload', (e) => { if (busy) e.preventDefault(); });
}
