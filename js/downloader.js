import { DOWNLOAD_URL, DOWNLOADERS } from './config.js';
import { parseDownload, isFailure, errorMessage } from './dl-parser.js';
import { addHistory } from './history.js';
import { icon } from './icons.js';
import { toast } from './toast.js';
import { store, escapeHtml, $ } from './utils.js';

const saved = store.get('dl-service', 'aio');
let selected = DOWNLOADERS.find((s) => s.id === saved) || DOWNLOADERS[0];
let busy = false;

const mediaTag = (l) => {
  const u = escapeHtml(l.url);
  if (l.kind === 'video') return `<video src="${u}" controls playsinline preload="metadata"></video>`;
  if (l.kind === 'audio') return `<audio src="${u}" controls preload="none"></audio>`;
  if (l.kind === 'image') return `<img src="${u}" alt="Pratinjau" loading="lazy" referrerpolicy="no-referrer">`;
  return '';
};

const linkBlock = (l, i) => `
  <div class="dl-link">
    <small>${escapeHtml(({ video: 'Video', audio: 'Audio', image: 'Gambar', file: 'File' })[l.kind])} ${i + 1}</small>
    <div class="link-row">
      <a href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.url)}</a>
      <button type="button" class="neo-btn mini" data-copy="${escapeHtml(l.url)}" aria-label="Salin link">${icon('copy', 16)}</button>
      <a class="neo-btn mini" href="${escapeHtml(l.url)}" target="_blank" rel="noopener" download aria-label="Unduh">${icon('download', 16)}</a>
    </div>
  </div>`;

function showSuccess(box, parsed, blob) {
  const media = blob
    ? mediaTag({ kind: blob.kind, url: blob.url })
    : [parsed.links.find((l) => l.kind === 'video') || parsed.links.find((l) => l.kind === 'audio') || parsed.thumb].filter(Boolean).map(mediaTag).join('');
  const links = blob
    ? `<div class="link-row"><a href="${blob.url}" download="${escapeHtml(blob.name)}">${escapeHtml(blob.name)}</a><a class="neo-btn mini" href="${blob.url}" download="${escapeHtml(blob.name)}" aria-label="Unduh">${icon('download', 16)}</a></div>`
    : parsed.links.map(linkBlock).join('');
  box.innerHTML = `<article class="result ok"><header><b>${escapeHtml(selected.name)}</b><span class="state">${icon('check', 16)} Berhasil</span></header>
    <div class="body">${parsed.title ? `<p class="dl-title">${escapeHtml(parsed.title)}</p>` : ''}${media ? `<div class="dl-media">${media}</div>` : ''}${links}</div></article>`;
}

function showFail(box, message, raw) {
  box.innerHTML = `<article class="result fail"><header><b>${escapeHtml(selected.name)}</b><span class="state">${icon('alert', 16)} Gagal</span></header>
    <div class="body"><p>${escapeHtml(message)}</p><p class="tip">Pastikan link benar, atau coba layanan lain.</p><button type="button" class="neo-btn pill" data-dl-switch>Ganti layanan</button>${raw ? `<details><summary>Lihat respons server</summary><pre>${escapeHtml(raw.slice(0, 1500))}</pre></details>` : ''}</div></article>`;
}

export function initDownloader() {
  const sheet = $('#dl-sheet');
  const grid = $('#dl-services');
  const input = $('#dl-url');
  const btn = $('#dl-btn');
  const results = $('#dl-results');
  let lastBlob = null;

  const refresh = () => {
    btn.disabled = busy || !/^https?:\/\/\S+/i.test(input.value.trim());
    btn.querySelector('span').textContent = busy ? 'Memproses' : 'Ambil link download';
  };

  const renderOpt = () => {
    const opt = selected.opt;
    $('#dl-opt-box').hidden = !opt;
    if (!opt) return;
    $('#dl-opt-label').textContent = opt.label;
    $('#dl-opt-slot').innerHTML = opt.options
      ? `<select id="dl-opt">${opt.options.map((o) => `<option value="${o}">${o}</option>`).join('')}</select>`
      : `<input id="dl-opt" maxlength="40" placeholder="${escapeHtml(opt.placeholder || '')}">`;
  };

  const render = () => {
    grid.innerHTML = DOWNLOADERS.map((s) => `
      <button type="button" class="host" data-id="${s.id}" aria-pressed="${s === selected}">
        <span class="info"><b>${s.name}</b><small>${s.note}</small></span>
        <span class="tick">${icon('check', 12)}</span>
      </button>`).join('');
    $('#dl-service-summary').textContent = selected.name;
    store.set('dl-service', selected.id);
    renderOpt();
    refresh();
  };

  grid.addEventListener('click', (e) => {
    const s = DOWNLOADERS.find((x) => x.id === e.target.closest('.host')?.dataset.id);
    if (!s) return;
    selected = s;
    render();
    sheet.close();
  });
  $('#dl-service-btn').addEventListener('click', () => sheet.showModal());
  $('#dl-sheet-close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', (e) => e.target === sheet && sheet.close());
  results.addEventListener('click', (e) => e.target.closest('[data-dl-switch]') && sheet.showModal());
  input.addEventListener('input', refresh);
  input.addEventListener('keydown', (e) => e.key === 'Enter' && !btn.disabled && run());
  $('#dl-paste').addEventListener('click', async () => {
    try { input.value = (await navigator.clipboard.readText()).trim(); refresh(); }
    catch { toast('Tidak bisa membaca clipboard, tempel manual', 'alert'); }
  });

  async function run() {
    const link = input.value.trim();
    if (busy || !link) return;
    busy = true;
    refresh();
    if (lastBlob) { URL.revokeObjectURL(lastBlob); lastBlob = null; }
    results.innerHTML = `<article class="result"><header><b>${escapeHtml(selected.name)}</b><span class="state">Memproses link</span></header><div class="bar"><i style="width:100%"></i></div></article>`;
    const params = new URLSearchParams({ type: selected.id, url: link });
    const opt = $('#dl-opt')?.value.trim();
    if (opt) params.set('opt', opt);
    try {
      const res = await fetch(`${DOWNLOAD_URL}?${params}`, { cache: 'no-store' });
      const mime = res.headers.get('content-type') || '';
      if (res.ok && !/json|text/i.test(mime)) {
        const url = URL.createObjectURL(await res.blob());
        lastBlob = url;
        const kind = mime.startsWith('audio/') ? 'audio' : mime.startsWith('image/') ? 'image' : 'video';
        const ext = (mime.split('/')[1] || 'bin').split(';')[0].replace('mpeg', 'mp3');
        showSuccess(results, { title: '', links: [] }, { url, kind, name: `${selected.id}.${ext}` });
        addHistory(selected.name, link);
        return toast('Berhasil diambil');
      }
      const body = await res.text();
      const parsed = parseDownload(body);
      if (!res.ok || isFailure(body)) throw Object.assign(new Error(errorMessage(body, res.status)), { raw: body });
      if (!parsed.links.length) throw Object.assign(new Error('Tidak ada link download di respons server'), { raw: body });
      showSuccess(results, parsed);
      addHistory(selected.name, parsed.links[0].url);
      toast('Berhasil diambil');
    } catch (err) {
      showFail(results, err.raw !== undefined ? err.message : 'Koneksi gagal', err.raw);
      toast('Gagal mengambil link', 'alert');
    } finally {
      busy = false;
      refresh();
    }
  }
  btn.addEventListener('click', run);
  render();
}
