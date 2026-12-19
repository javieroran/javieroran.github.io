// U — the unified version (B on A's base, with About, View Films and Photo as decided). See u.css.
import { write } from '/labs/downtown/home/manifesto.js';
const h = document.documentElement, page = h.dataset.expPage;
const wait = (f, ms = 8000) => new Promise(r => { const t0 = performance.now(); const k = () => { const v = f(); if (v) return r(v); if (performance.now() - t0 > ms) return r(null); setTimeout(k, 50) }; k() });

// 01 — About: the signature is written once, in its corner, as the page opens; it stays there (a.js has made the
// corner link the signature; About's own showing and hiding of it is overridden in u.css).
if (page === 'about') {
  wait(() => document.querySelector('a.home.exp-sig')).then(async a => {
    if (!a) return;
    if (h.dataset.expArrive === 'cut' || window.top !== window) return;   // seen whole in the blind already
    await document.fonts.ready;
    write(a, { speed: .9 });
  });
}

// 03 — Photo: the Montage viewer.
if (page === 'photo') import('./montage.js').then(m => m.montage());
