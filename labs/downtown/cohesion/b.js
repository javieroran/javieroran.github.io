// B — Cinematic Cohesion: the cut between sections. The Persiana given a grammar:
//  - forward in the menu, the page leaves to the left like a blind pulled aside (Persiana's rise, 0.82 s), the next page
//    already whole beneath it, its shadow on the edge;
//  - back in the menu, the earlier page comes back over this one from the left and lands (Persiana's fall, 1 s);
//  - the menu is the frame and stays where it is: only its mark changes.
import { install, room, tween, lift, land, key } from './cut.js';
const h = document.documentElement;

// Copies onto a held clone the measures its original had in place: type, spacing and layout.
const KEEP = ['display', 'flexDirection', 'flexWrap', 'justifyContent', 'alignItems', 'gap', 'rowGap', 'columnGap', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'lineHeight', 'textTransform', 'whiteSpace', 'padding', 'margin', 'height', 'boxSizing', 'order', 'textDecorationLine', 'textDecorationThickness', 'textUnderlineOffset', 'opacity'];
function hold(src, dst) {
  const c = getComputedStyle(src);
  for (const k of KEEP) dst.style[k] = c[k];
  const a = [...src.children], b = [...dst.children];
  a.forEach((e, i) => b[i] && hold(e, b[i]));
}

const cut = install(async (t, href) => {
  const f = room(href), W = innerWidth, H = innerHeight, D = W + 90;
  // The frame: this page's menu, held above everything while the pages move under it.
  const sw = document.querySelector('.switch, header.chrome nav');
  let frame = null;
  if (sw && t.to !== 'home') {
    const r = sw.getBoundingClientRect();
    frame = sw.cloneNode(true); frame.dataset.expCut = '';
    // The clone is held outside the page, where the rules that set the menu inside its own header no longer reach it
    // (Fragile's menu is only spaced and sized as '.chrome nav'): it carries its own measures, read from the original.
    hold(sw, frame);
    const links = [...sw.querySelectorAll('a')], cur = links.find(a => a.hasAttribute('aria-current')), other = links.find(a => !a.hasAttribute('aria-current'));
    const look = a => { if (!a) return null; const c = getComputedStyle(a); return { opacity: c.opacity, textDecorationLine: c.textDecorationLine, textDecorationThickness: c.textDecorationThickness, textUnderlineOffset: c.textUnderlineOffset } };
    const on = look(cur), off = look(other);
    frame.querySelectorAll('[aria-current]').forEach(a => a.removeAttribute('aria-current'));
    frame.querySelectorAll('a').forEach(a => { const is = key(new URL(a.href).pathname) === t.to; if (is) a.setAttribute('aria-current', 'page'); const l = is ? on || off : off; if (l) Object.assign(a.style, l) });
    Object.assign(frame.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', margin: 0, transform: 'none', zIndex: 2147483646, pointerEvents: 'none', color: '#fff', mixBlendMode: 'difference' });
    frame.querySelectorAll('a').forEach(a => { a.style.color = '#fff' });
  }
  // Fragile's EN / ES sits beside its menu instead of inside it, as it does on every other page: it is held with the frame.
  const lg = sw && !sw.querySelector('.lang') ? sw.parentElement?.querySelector(':scope > .lang') : null;
  let lgf = null;
  if (frame && lg) {
    const r = lg.getBoundingClientRect();
    lgf = lg.cloneNode(true); lgf.dataset.expCut = ''; hold(lg, lgf);
    Object.assign(lgf.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', margin: 0, transform: 'none', zIndex: 2147483646, pointerEvents: 'none', color: '#fff', mixBlendMode: 'difference', background: 'none', border: 0 });
  }
  await f.ready;
  // While the pages move, the only menu is the frame: the two pages' own are hidden.
  if (frame) {
    sw.style.visibility = 'hidden'; if (lg) lg.style.visibility = 'hidden';
    try { const s = f.contentDocument.createElement('style'); s.textContent = '.switch,header.chrome nav,header.chrome>.lang{visibility:hidden!important}'; f.contentDocument.head.append(s) } catch (e) {}
  }
  f.style.visibility = 'visible';
  const shade = document.createElement('i'); shade.dataset.expCut = '';
  if (frame) h.append(frame);
  if (lgf) h.append(lgf);
  if (t.dir === 'fwd') {
    shade.style.cssText = 'position:fixed;top:0;bottom:0;width:56px;z-index:2147483601;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,.38),rgba(0,0,0,0))';
    h.append(shade);
    f.style.clipPath = `inset(0 0 0 ${W}px)`;
    await tween(820, p => {
      const x = lift(p) * D;
      document.body.style.transform = `translate3d(${-x}px,0,0)`;
      f.style.clipPath = `inset(0 0 0 ${Math.max(0, W - x)}px)`;
      shade.style.left = (W - x) + 'px';
    });
  } else {
    const v = t.dir === 'down';
    f.style.boxShadow = v ? '0 28px 56px rgba(0,0,0,.38)' : '28px 0 56px rgba(0,0,0,.38)';
    await tween(1000, p => { const o = (1 - land(p)) * (v ? H + 90 : D); f.style.transform = v ? `translate3d(0,${-o}px,0)` : `translate3d(${-o}px,0,0)` });
  }
});

// The next room is made as soon as the hand goes towards its door, so the blind can move at once.
addEventListener('pointerover', e => {
  const a = e.target.closest?.('.switch a[href], header.chrome nav a[href]'); if (!a || !cut) return;
  const u = new URL(a.href, location.href); if (key(u.pathname) === key(location.pathname) || key(u.pathname) === 'home') return;
  cut.prepare(u.pathname + u.search + u.hash);
});

// Arriving by a cut, the page was already seen whole in the blind: what it shows first is not uncovered a second time.
if (h.dataset.expArrive === 'cut') setTimeout(() => h.classList.add('exp-settled'), 1500); else h.classList.add('exp-settled');

// Back to a page kept by the browser: its menu is shown again.
addEventListener('pageshow', e => { if (e.persisted) document.querySelectorAll('.switch, header.chrome nav, header.chrome > .lang').forEach(n => n.style.visibility = '') });
