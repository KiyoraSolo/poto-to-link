import { $ } from './utils.js';

// Kacamata yang melayang membaca judul: teks judul diburamkan, hanya bagian
// di dalam lensa yang tajam. Kalau jari/kursor lewat di area judul, kacamata mengikuti.
// lama satu putaran bolak-balik (ms), diukur dari video referensi
const PERIOD_X = 6900;
const PERIOD_Y = 10600;
const FOLLOW_MS = 2500;    // berapa lama mengikuti pointer setelah gerakan terakhir
const GAP = 20;            // lebar jembatan kacamata (px)

export function initGlasses() {
  const stage = $('#hero-stage');
  const glasses = $('#glasses');
  if (!stage || !glasses || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const title = $('.ht-base', stage);
  const lenses = [...glasses.querySelectorAll('.lens')];
  const clones = lenses.map((lens) => {
    const c = document.createElement('div');
    c.className = 'ht ht-sharp';
    c.setAttribute('aria-hidden', 'true');
    c.innerHTML = title.innerHTML;
    lens.prepend(c);
    return c;
  });

  let W = 0, H = 0, D = 58, x = 0, y = 0, tx = 0, ty = 0, t0 = 0;
  let lastPointer = -1e9, visible = true, raf = 0;

  const measure = () => {
    D = lenses[0].offsetWidth;
    W = stage.clientWidth;
    H = stage.clientHeight;
    clones.forEach((c) => { c.style.width = `${title.offsetWidth}px`; });
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const half = () => D + GAP / 2;

  // titik tujuan otomatis: dua gelombang sinus dengan periode berbeda
  const roam = (now) => {
    const t = now - t0;
    const ax = Math.max(0, W / 2 - half() * 0.65);   // boleh sedikit keluar tepi
    const ay = Math.max(0, H / 2 - D * 0.3);
    tx = W / 2 + ax * Math.sin((t / PERIOD_X) * 2 * Math.PI + 1.2);
    ty = H / 2 + ay * Math.sin((t / PERIOD_Y) * 2 * Math.PI);
  };

  const draw = (now) => {
    const auto = now - lastPointer > FOLLOW_MS;
    if (auto) roam(now);
    x += (tx - x) * 0.13;
    y += (ty - y) * 0.13;
    glasses.style.transform = `translate(${x - half()}px,${y - D / 2}px)`;
    lenses.forEach((lens, i) => {
      const lx = x - half() + i * (D + GAP);
      const ly = y - D / 2;
      clones[i].style.transform = `translate(${-lx}px,${-ly}px)`;
    });
    raf = visible ? requestAnimationFrame(draw) : 0;
  };

  const start = () => {
    measure();
    stage.classList.add('glasses-on');
    t0 = performance.now();
    roam(t0);
    x = tx; y = ty;
    raf = requestAnimationFrame(draw);
  };

  stage.addEventListener('pointermove', (e) => {
    const s = stage.getBoundingClientRect();
    lastPointer = performance.now();
    tx = clamp(e.clientX - s.left, half(), W - half());
    ty = clamp(e.clientY - s.top, D / 2, H - D / 2);
  });
  new ResizeObserver(measure).observe(stage);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(draw);
  }).observe(stage);
  document.addEventListener('visibilitychange', () => {
    visible = !document.hidden;
    if (visible && !raf) raf = requestAnimationFrame(draw);
  });

  (document.fonts?.ready ?? Promise.resolve()).then(start);
}
