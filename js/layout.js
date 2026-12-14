import { APP_NAME, CONTACTS, HOSTS, MAX_SOURCE_MB } from './config.js';
import { icon } from './icons.js';

const LENS = `<svg class="lens-art" viewBox="0 0 48 48"><path class="ticks" d="M24 4v6M24 38v6M4 24h6M38 24h6"/><path class="glint" d="M14 7l2 5.500 5.500 2-5.500 2-2 5.500-2-5.500-5.500-2 5.500-2z"/></svg>`;
const BRIDGE = `<svg class="bridge" viewBox="0 0 20 20"><path class="arc" d="M0 12Q10 2 20 12"/><path class="gem" d="M10 2.500l4 4.500-4 4.500-4-4.500z"/></svg>`;

export function renderLayout(root) {
  root.innerHTML = `
  <header class="top">
    <button id="theme-btn" class="neo-btn square" type="button"></button>
    <div class="brand"><img src="icon.png" alt="" width="32" height="32"><span>${APP_NAME.replace('To Link', '<em>To Link</em>')}</span></div>
    <button id="notif-btn" class="neo-btn square bell" type="button" aria-label="Notifikasi">${icon('bell')}<i id="notif-badge" hidden></i></button>
  </header>
  <main class="wrap">
    <section class="hero" aria-label="Pengantar">
      <p class="eyebrow">// Photo &amp; Video Uploader</p>
      <div id="hero-stage" class="hero-stage">
        <h1 class="ht ht-base"><span class="w">Upload</span> <span class="w">foto</span> <span class="w">&amp;</span> <span class="w">video</span> <span class="w">jadi</span> <span class="w hl">link.</span></h1>
        <div id="glasses" class="glasses" aria-hidden="true">
          <span class="lens">${LENS}</span>${BRIDGE}<span class="lens">${LENS}</span>
        </div>
      </div>
      <p class="lede">Pilih ${HOSTS.length} server, unggah, lalu salin link-nya. Foto dan video sampai ${MAX_SOURCE_MB} MB.</p>
      <div class="cta">
        <button type="button" class="cta-btn solid" data-go="upload">Mulai Upload</button>
        <button type="button" class="cta-btn" data-go="download">Downloader</button>
      </div>
      <a class="cta-link" href="${CONTACTS[0].url}" target="_blank" rel="noopener">${CONTACTS[0].label}</a>
    </section>
    <nav class="tabs" aria-label="Menu">
      <button type="button" data-tab="upload" aria-pressed="true">Upload</button>
      <button type="button" data-tab="download" aria-pressed="false">Downloader</button>
      <button type="button" data-tab="history" aria-pressed="false">Riwayat</button>
      <button type="button" data-tab="owner" id="owner-tab" aria-pressed="false" hidden>Owner</button>
    </nav>
    <section id="tab-upload" class="stack">
      <label id="drop" class="drop" tabindex="0">
        <input id="file-input" type="file" accept="image/*,video/*" hidden>
        <div id="drop-empty"><span class="orb">${icon('upload', 28)}</span><b>Pilih foto atau video</b><small>Ketuk, tarik, atau tempel di sini · maksimal ${MAX_SOURCE_MB} MB</small></div>
        <div id="drop-preview" hidden><img id="preview-img" alt="Pratinjau foto" hidden><video id="preview-video" controls muted playsinline preload="metadata" hidden></video><small id="file-info"></small></div>
      </label>
      <button id="server-btn" class="neo-btn row" type="button" aria-haspopup="dialog">
        <span><small>Server tujuan</small><b id="server-summary"></b></span><em>Ubah</em>
      </button>
      <button id="upload-btn" class="primary" type="button" disabled>${icon('upload')}<span>Upload sekarang</span></button>
      <div id="results" class="results" aria-live="polite"></div>
      <div class="stats">
        <div>${icon('users', 18)}<b id="stat-active">-</b><small>Pengunjung aktif</small></div>
        <div>${icon('chart', 18)}<b id="stat-total">-</b><small>Total pengunjung</small></div>
      </div>
    </section>
    <section id="tab-download" class="stack" hidden>
      <button id="dl-service-btn" class="neo-btn row" type="button" aria-haspopup="dialog">
        <span><small>Layanan</small><b id="dl-service-summary"></b></span><em>Ubah</em>
      </button>
      <div class="field">
        <input id="dl-url" type="url" inputmode="url" autocomplete="off" placeholder="Tempel link di sini">
        <button id="dl-paste" class="neo-btn mini" type="button" aria-label="Tempel dari clipboard">${icon('paste', 16)}</button>
      </div>
      <label id="dl-opt-box" class="field-col" hidden><small id="dl-opt-label"></small><span id="dl-opt-slot"></span></label>
      <button id="dl-btn" class="primary" type="button" disabled>${icon('download')}<span>Ambil &amp; simpan ke HP</span></button>
      <div id="dl-results" class="results" aria-live="polite"></div>
    </section>
    <section id="tab-history" class="stack" hidden><div id="history" class="stack"></div></section>
    <section id="tab-owner" class="stack" hidden>
      <p id="owner-warning" class="warn" hidden></p>
      <form id="notify-form" class="panel">
        <h2>Kirim notifikasi</h2>
        <input name="title_" maxlength="60" placeholder="Judul" required>
        <textarea name="text" maxlength="300" rows="3" placeholder="Isi pesan" required></textarea>
        <button class="primary" type="submit">Kirim</button>
        <button id="clear-notif" class="neo-btn pill" type="button">Hapus semua notifikasi</button>
      </form>
      <div class="panel"><h2>Kunci server</h2><div id="lock-list" class="stack"></div></div>
    </section>
    <nav class="contacts" aria-label="Kontak">
      ${CONTACTS.map((c) => `<a class="neo-btn" href="${c.url}" target="_blank" rel="noopener" aria-label="${c.label}">${icon(c.icon, 20)}</a>`).join('')}
    </nav>
  </main>
  <div class="ticker" aria-hidden="true"><div class="ticker-track">${[0, 1].map(() => HOSTS.map((h) => `<span>${h.name}</span><i></i>`).join('')).join('')}</div></div>
  <footer>© Create by kiyzx</footer>
  <dialog id="server-sheet" aria-label="Pilih server">
    <div class="sheet-head"><h2>Pilih server</h2></div>
    <div id="hosts" class="hosts"></div>
    <button id="sheet-close" class="primary" type="button">Tutup</button>
  </dialog>
  <dialog id="notif-sheet" aria-label="Notifikasi">
    <div class="sheet-head"><h2>Notifikasi</h2></div>
    <div id="notif-list" class="notes"></div>
    <button id="notif-close" class="primary" type="button">Tutup</button>
  </dialog>
  <dialog id="dl-sheet" aria-label="Pilih layanan">
    <div class="sheet-head"><h2>Pilih layanan</h2></div>
    <div id="dl-services" class="hosts"></div>
    <button id="dl-sheet-close" class="primary" type="button">Tutup</button>
  </dialog>
  <div id="toasts" role="status"></div>`;
}
