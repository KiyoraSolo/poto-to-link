import { MAX_SOURCE_BYTES, MAX_SOURCE_MB } from './config.js';
import { toast } from './toast.js';
import { formatSize, kindOf, $ } from './utils.js';

let current = null;
let previewUrl = '';

export const getFile = () => current;

export function initPicker(onChange) {
  const drop = $('#drop');
  const input = $('#file-input');

  function take(file) {
    if (!file) return;
    const kind = kindOf(file);
    if (!kind) return toast('File harus berupa foto atau video', 'alert');
    if (file.size > MAX_SOURCE_BYTES) return toast(`Ukuran maksimal ${MAX_SOURCE_MB} MB`, 'alert');
    current = file;
    URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(file);
    const img = $('#preview-img');
    const video = $('#preview-video');
    img.hidden = kind !== 'image';
    video.hidden = kind !== 'video';
    if (kind === 'image') { video.removeAttribute('src'); video.load(); img.src = previewUrl; }
    else { img.removeAttribute('src'); video.src = previewUrl; }
    $('#file-info').textContent = `${file.name} · ${formatSize(file.size)}`;
    $('#drop-empty').hidden = true;
    $('#drop-preview').hidden = false;
    onChange();
  }

  input.addEventListener('change', () => { take(input.files[0]); input.value = ''; });
  drop.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); }
  });
  ['dragenter', 'dragover'].forEach((n) => drop.addEventListener(n, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((n) => drop.addEventListener(n, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => take(e.dataTransfer.files[0]));
  addEventListener('paste', (e) => take([...(e.clipboardData?.files || [])][0]));
}
