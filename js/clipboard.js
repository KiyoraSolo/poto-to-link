import { copyText } from './utils.js';
import { toast } from './toast.js';

export function initClipboard() {
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    const ok = await copyText(btn.dataset.copy);
    toast(ok ? 'Link disalin' : 'Gagal menyalin', ok ? 'check' : 'alert');
  });
}
