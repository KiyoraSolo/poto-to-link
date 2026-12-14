import { DOWNLOAD_URL, DOWNLOADERS } from './config.js';
import { parseDownload, isFailure, errorMessage } from './dl-parser.js';
import { addHistory } from './history.js';
import { fetchMedia, fileName, progressPercent, progressText, readWithProgress, saveBlob } from './saver.js';
import { icon } from './icons.js';
import { toast } from './toast.js';
import { store, escapeHtml, $ } from './utils.js';

const saved = store.get('dl-service', 'aio');
let selected = DOWNLOADERS.find((s) => s.id === saved) || DOWNLOADERS[0];
let busy = false;

const KIND_LABEL = { video: 'Video', audio: 'Audio', image: 'Gambar', file: 'File' };

const mediaTag = (kind, url) => {
  const u = escapeHtml(url);
  if (kind === 'video') return `<video src="${u}" controls playsinline preload="metadata"></video>`;
  if (kind === 'audio') return `<audio src="${u}" controls preload="none"></audio>`;
  if (kind === 'image') return `<img src="${u}" alt="Pratinjau" loading="lazy" referrerpolicy="no-referrer">`;
  return '';
};

// Prioritas file yang otomatis disimpan: video, lalu audio, lalu file lain, terakhir gambar
const pickPrimary = (links) =>
  links.find((l) => l.kind === 'video') || links.find((l) => l.kind === 'audio') || links.find((l) => l.kind === 'file') || links[0];

const linkBlock = (l, i) => `
  <div class="dl-link">
    <small>${KIND_LABEL[l.kind]} ${i + 1}</small>
    <div class="link-row">
      <a href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.url)}</a>
      <button type="button" class="neo-btn mini" data-copy="${escapeHtml(l.url)}" aria-label="Salin link">${icon('copy', 16)}</button>
      <button type="button" class="neo-btn mini" data-save="${i}" aria-label="Simpan ke perangkat">${icon('download', 16)}</button>
    </div>
  </div>`;

const cardHtml = (name, state) =>
  `<article class="result busy"><header><b>${escapeHtml(name)}</b><span class="state">${state}</span></header><div class="bar"><i style="width:100%"></i></div><div class="body"></div></article>`;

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
  let blobUrls = [];
  let current = { title: '', links: [], blob: null, blobName: '' };

  const refresh = () => {
    btn.disabled = busy || !/^https?:\/\/\S+/i.test(input.value.trim());
    btn.querySelector('span').textContent = busy ? 'Memproses' : 'Ambil & simpan ke HP';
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

  // --- kartu hasil: loading / progress / selesai ---
  const setBusy = (el, text, pct) => {
    el.classList.remove('ok', 'fail', 'partial');
    el.classList.add('busy');
    el.querySelector('.state').textContent = text;
    el.querySelector('.bar i').style.width = `${pct ?? 100}%`;
  };
  const setDone = (el, ok, html) => {
    el.classList.remove('busy');
    el.classList.toggle('ok', ok);
    el.classList.toggle('partial', !ok);
    el.querySelector('.state').innerHTML = html;
  };
  const showBlobPreview = (el, blob, kind) => {
    const url = URL.createObjectURL(blob);
    blobUrls.push(url);
    const media = el.querySelector('.dl-media');
    if (media && kind !== 'file') media.innerHTML = mediaTag(kind, url);
  };

  // Unduh satu link lewat proxy dengan progress, lalu simpan ke perangkat
  async function saveLink(el, link) {
    const base = current.title || selected.name;
    setBusy(el, 'Menyiapkan unduhan', 0);
    try {
      const blob = await fetchMedia(link.url, fileName(base, '', link.url, link.kind), (l, t) => setBusy(el, progressText(l, t), progressPercent(l, t)));
      if (/text\/html|json/i.test(blob.type)) throw new Error('Link file sudah kedaluwarsa, ambil ulang link-nya');
      const name = fileName(base, blob.type, link.url, link.kind);
      saveBlob(blob, name);
      current.blob = blob;
      current.blobName = name;
      showBlobPreview(el, blob, link.kind);
      setDone(el, true, `${icon('check', 16)} Tersimpan di perangkat`);
      toast('Tersimpan di perangkat');
      return true;
    } catch (err) {
      setDone(el, false, `${icon('alert', 16)} Gagal menyimpan`);
      toast(err.message || 'Gagal menyimpan', 'alert');
      return false;
    }
  }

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
  results.addEventListener('click', (e) => {
    if (e.target.closest('[data-dl-switch]')) return sheet.showModal();
    const el = e.target.closest('.result');
    if (!el || el.classList.contains('busy')) return;
    const save = e.target.closest('[data-save]');
    if (save) return saveLink(el, current.links[Number(save.dataset.save)]);
    if (e.target.closest('[data-resave]') && current.blob) {
      saveBlob(current.blob, current.blobName);
      toast('Tersimpan di perangkat');
    }
  });
  input.addEventListener('input', refresh);
  input.addEventListener('keydown', (e) => e.key === 'Enter' && !btn.disabled && run());
  $('#dl-paste').addEventListener('click', async () => {
    try { input.value = (await navigator.clipboard.readText()).trim(); refresh(); }
    catch { toast('Tidak bisa membaca clipboard, tempel manual', 'alert'); }
  });
  // Dari Riwayat: "Unduh lagi"
  document.addEventListener('dl:redo', (e) => {
    if (busy) return toast('Tunggu proses sebelumnya selesai', 'alert');
    selected = DOWNLOADERS.find((s) => s.id === e.detail.service) || selected;
    input.value = e.detail.source;
    render();
    document.querySelector('.tabs [data-tab="download"]').click();
    run();
  });

  async function run() {
    const link = input.value.trim();
    if (busy || !link) return;
    busy = true;
    refresh();
    blobUrls.forEach((u) => URL.revokeObjectURL(u));
    blobUrls = [];
    current = { title: '', links: [], blob: null, blobName: '' };
    results.innerHTML = cardHtml(selected.name, 'Memproses link');
    const el = results.firstElementChild;
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    const params = new URLSearchParams({ type: selected.id, url: link });
    const opt = $('#dl-opt')?.value.trim();
    if (opt) params.set('opt', opt);
    try {
      const res = await fetch(`${DOWNLOAD_URL}?${params}`, { cache: 'no-store' });
      const mime = res.headers.get('content-type') || '';

      // Server langsung membalas file (bukan JSON): tampilkan progress, simpan otomatis
      if (res.ok && !/json|text/i.test(mime)) {
        setBusy(el, 'Mengunduh', 0);
        const blob = await readWithProgress(res, (l, t) => setBusy(el, progressText(l, t), progressPercent(l, t)));
        const kind = mime.startsWith('audio/') ? 'audio' : mime.startsWith('image/') ? 'image' : 'video';
        const name = fileName(selected.name, mime, '', kind);
        saveBlob(blob, name);
        Object.assign(current, { blob, blobName: name });
        el.querySelector('.body').innerHTML = `<div class="dl-media"></div><button type="button" class="neo-btn pill center" data-resave>${icon('download', 14)} Simpan lagi</button>`;
        showBlobPreview(el, blob, kind);
        setDone(el, true, `${icon('check', 16)} Tersimpan di perangkat`);
        addHistory({ type: 'download', host: selected.name, service: selected.id, source: link, url: link });
        return toast('Tersimpan di perangkat');
      }

      const body = await res.text();
      const parsed = parseDownload(body);
      if (!res.ok || isFailure(body)) throw Object.assign(new Error(errorMessage(body, res.status)), { raw: body });
      if (!parsed.links.length) throw Object.assign(new Error('Tidak ada link download di respons server'), { raw: body });

      const primary = pickPrimary(parsed.links);
      current = { title: parsed.title, links: parsed.links, blob: null, blobName: '' };
      const preview = primary.kind === 'image' || primary.kind === 'file' ? parsed.thumb : primary;
      el.querySelector('.body').innerHTML = `${parsed.title ? `<p class="dl-title">${escapeHtml(parsed.title)}</p>` : ''}
        <div class="dl-media">${preview ? mediaTag(preview.kind, preview.url) : ''}</div>${parsed.links.map(linkBlock).join('')}`;
      addHistory({ type: 'download', host: selected.name, service: selected.id, source: link, url: primary.url, title: parsed.title });

      // Otomatis simpan file utama ke perangkat
      await saveLink(el, primary);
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
