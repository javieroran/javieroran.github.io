// The cut between two sections, for B and C. Built the way the site already builds its own doors (persiana.js,
// drop.js): the next page is loaded quietly, then the movement, then the visitor is taken there; the browser keeps the
// last frame on screen until the new page has drawn, so there is never a blank between them.
// The Home is left alone: its Persiana in, drop.js back.
const h = document.documentElement;
const ORDER = { home: -1, work: 0, about: 1, photo: 2, fragile: 3, contact: 4, privacy: 5, other: 5 };
export const key = p => p === '/' ? 'home' : /^\/(work|films)\//.test(p) ? 'work' : /^\/(photo|archive)\//.test(p) ? 'photo' : /^\/about\//.test(p) ? 'about'
  : /^\/fragiles\//.test(p) ? 'fragile' : /^\/contact\//.test(p) ? 'contact' : /^\/privacy\//.test(p) ? 'privacy' : 'other';
const inFrame = window.top !== window;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const lift = u => 1.8 * u * u - .8 * u * u * u;      // Persiana's rise: slow off the ground, then away
export const land = p => 1 - Math.pow(1 - p, 3);             // Persiana's fall: slows before it touches
const SLOW = 1;
export const tween = (ms, f) => new Promise(r => { ms *= SLOW; const t0 = performance.now(); const k = now => { const p = Math.min(1, (now - t0) / ms); f(p); p < 1 ? requestAnimationFrame(k) : r() }; requestAnimationFrame(k) });

// A page loaded unseen, ready once what it shows first has arrived (at the worst after 2.4 s, as persiana.js).
const rooms = new Map();
export function room(href) {
  if (rooms.has(href)) return rooms.get(href);
  rooms.forEach(o => o.remove()); rooms.clear();       // one room at a time
  const f = document.createElement('iframe');
  f.src = href; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.title = '';
  f.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;border:0;z-index:2147483600;visibility:hidden;pointer-events:none;background:transparent';
  f.ready = Promise.race([new Promise(r => f.addEventListener('load', () => setTimeout(r, 250), { once: true })), new Promise(r => setTimeout(r, 2400))]);
  h.append(f); rooms.set(href, f); return f;
}

export function install(play) {
  if (key(location.pathname) === 'home') return;
  let busy = false;
  const target = e => {
    if (busy || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
    const a = e.target.closest?.('a[href]'); if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return null;
    const u = new URL(a.href, location.href); if (u.origin !== location.origin) return null;
    const from = key(location.pathname), to = key(u.pathname);
    if (from === to) return null;
    if (to === 'home' && !inFrame) return null;   // drop.js
    return { u, from, to, dir: to === 'home' ? 'down' : ORDER[to] > ORDER[from] ? 'fwd' : 'back' };
  };
  addEventListener('click', async e => {
    const t = target(e); if (!t) return;
    e.preventDefault(); busy = true;
    const href = t.u.pathname + t.u.search + t.u.hash;
    if (reduced) { location.href = href; return }
    await play(t, href);
    location.href = href;
  });
  addEventListener('pageshow', e => { if (e.persisted) { busy = false; document.body.style.transform = ''; document.querySelectorAll('[data-exp-cut]').forEach(n => n.remove()); rooms.forEach(f => f.remove()); rooms.clear() } });
  return { prepare: href => room(href) };
}
