// Google Analytics 4 for mardelcorral.com (Dec 2026), only with the visitor's consent.
//
// - Runs only on mardelcorral.com, on its public pages, in the window itself: never in a lab, never on this computer,
//   never in the pages the Persiana and the way back draw inside a frame (so a page is counted once, when it is visited).
// - Before a choice nothing of Google's is loaded and nothing is stored. The choice (accept or decline, equally easy)
//   is kept in this browser for 12 months, then asked again; it can be changed at any time on Privacy & cookies (/privacy/), linked from Contact and from this banner.
//   Declining afterwards deletes the Analytics cookies and stops all measuring at once.
// - Consent Mode: advertising is always denied; Google signals and ad personalisation are off. No names, addresses or
//   anything typed are ever sent: only the page, the film, the section and the kind of action.
// - What is measured: page views (also a film opened in View Films, which has its own address, and the way back to
//   View Films), sections reached from a link, each film opened, Vimeo plays (start, 10/25/50/75/90 %, end), Behind the
//   Film (opened, read, a moment, return to note), contact clicks (by kind and by whom: Mar, ROMA, MAMMA TEAM,
//   Instagram, Vimeo) and language changes. View Films says what happens with 'mdc:measure' events (see view/door.js).
import {L} from '/labs/downtown/lang.js';

const ID = 'G-BXS48Y0MCY';
const KEY = 'mdc-cookies', DAYS = 365;
// The address the visit arrived at, with any ?utm_… a link in a mail carried, before View Films puts a film's own
// address in its place (a film's address arriving is given back to View Films, then the film's again).
const FILM_ARRIVAL = /^\/films\//.test(location.pathname) || (location.pathname === '/work/' && location.hash.length > 1);
let early = true;
const LIVE = location.hostname === 'mardelcorral.com' && !location.pathname.startsWith('/labs/') && window.top === window;

const read = () => {
 try { const c = JSON.parse(localStorage.getItem(KEY)); return c && Date.now() - c.at < DAYS * 864e5 ? c.choice : null } catch (e) { return null }
};
const keep = choice => { try { localStorage.setItem(KEY, JSON.stringify({choice, at: Date.now(), v: 1})) } catch (e) {} };

let on = false, last = null;
// On this computer, ?cookies-test shows the choice and fills window.dataLayer exactly as on the site, but loads nothing
// of Google's and sends nothing: for checking.
const TEST = !LIVE && new URLSearchParams(location.search).has('cookies-test');
const lang = () => document.documentElement.lang === 'es' ? 'es' : 'en';
function gtag() { (window.dataLayer = window.dataLayer || []).push(arguments) }

function start() {
 if (on || !(LIVE || TEST)) return;
 on = true;
 window['ga-disable-' + ID] = false;
 // An address can carry anything a link put in it (?name=…, ?email=…). Only what the site itself uses is kept
 // (film, for View Films; drop, for the Home) and the campaign tags of a link (utm_…): the rest leaves the address
 // before Google's tag reads it, so it can never be sent. Nothing on the page changes. (Google also redacts email addresses itself.)
 const q = new URLSearchParams(location.search), keep = new URLSearchParams();
 for (const [k, v] of q) if (k === 'film' || k === 'drop' || k.startsWith('utm_')) keep.append(k, v);
 if ([...q].length !== [...keep].length)
  history.replaceState(history.state, '', location.pathname + (keep.toString() ? '?' + keep : '') + location.hash);
 gtag('consent', 'default', {analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
 gtag('consent', 'update', {analytics_storage: 'granted'});
 gtag('js', new Date());
 // The page in front is counted by Google's tag itself when it loads (the stream's 'Page loads'; checked against the
 // real gtag.js, Dec 2026): one view, never a second of ours. site_language goes with every event ('language' is
 // Google's own field, the browser's language, and is left alone).
 gtag('config', ID, {allow_google_signals: false, allow_ad_personalization_signals: false, site_language: lang()});
 if (LIVE) {
  const load = () => {
   const s = document.createElement('script');
   s.async = true;
   s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
   document.head.append(s);
  };
  // Google's tag counts the address in front when it has loaded. A visit that arrives at a film's address is given
  // back to View Films for a moment, then the film's again (view/door.js): the tag waits for the film, so that the
  // page counted is the film, with the ?utm_… the link carried, and not a View Films no one saw.
  if (early && FILM_ARRIVAL) {
   let done = false;
   const go = () => { if (!done) { done = true; load() } };
   addEventListener('mdc:measure', e => { if (e.detail?.type === 'film_open') setTimeout(go, 0) }, {once: true});
   setTimeout(go, 4000);
  } else load();
 }
 // Ours are the views Google's tag cannot see: a film opened or closed in View Films (its address changes without a
 // new page) and a page brought back from the browser's memory. This runs in the tag's own queue just after Google
 // has counted the page in front, and notes it, so that the same address is never counted twice.
 last = null;
 window.dataLayer.push(function () { if (last === null) last = location.pathname });
}

function stop() {
 window['ga-disable-' + ID] = true;
 if (on) gtag('consent', 'update', {analytics_storage: 'denied'});
 on = false;
 // Delete the Analytics cookies, wherever they were set (this host and the whole domain).
 for (const c of document.cookie.split(';')) {
  const name = c.split('=')[0].trim();
  if (name === '_ga' || name.startsWith('_ga_') || name === '_gid' || name === '_gat')
   for (const d of ['', location.hostname, '.' + location.hostname])
    document.cookie = `${name}=; Max-Age=0; path=/${d ? '; domain=' + d : ''}`;
 }
}

// One page view per address: the same address twice in a row (a film opened where the visit arrived, even if the
// arrival carried ?utm_… that the film's address does not keep) is one view.
// It waits its turn in the tag's queue, behind Google's own view of the page.
function page(path, title) {
 if (!on) return;
 const where = path.split('?')[0];
 window.dataLayer.push(function () {
  if (!on || where === last) return;
  last = where;
  gtag('set', {page_location: location.origin + path, page_title: title});
  gtag('event', 'page_view', {page_location: location.origin + path, page_title: title});
 });
}
function send(name, params) { if (on) gtag('event', name, params) }

// ---------- What View Films tells ----------
addEventListener('mdc:measure', e => {
 const {type, ...d} = e.detail || {};
 if (type === 'film_open') { page(location.pathname + location.search, document.title); send('film_open', d) }
 // Closing goes back a step in the history first: the address is View Films' once that step is taken.
 else if (type === 'film_close') setTimeout(() => page(location.pathname + location.search, document.title), 400);
 else send(type, d);
});

// A page brought back by Back or Forward from the browser's memory is seen again: one more view.
addEventListener('pageshow', e => { if (e.persisted) { last = ''; page(location.pathname + location.search, document.title) } });

// ---------- Links, contact, language ----------
const WHO = {'mardelcorral.com': 'Mar', 'salveroma.tv': 'ROMA', 'mammateam.com': 'MAMMA TEAM'};
const SOCIAL = {'https://www.instagram.com/mardelcorral/': 'Instagram', 'https://vimeo.com/mardelcorral': 'Vimeo'};
const whose = mail => WHO[(mail.split('@')[1] || '').toLowerCase()] || 'other';
const section = path => ({'/': 'home', '/work/': 'view_films', '/about/': 'about', '/photo/': 'photo', '/fragiles/': 'fragile',
 '/contact/': 'contact'})[path] || (path.startsWith('/films/') ? 'film' : null);

document.addEventListener('click', e => {
 if (!on) return;
 const t = e.target.closest?.('a,button');
 if (!t) return;
 // The language: the switch keeps the other language and reads the page again.
 if (t.matches('.lang')) { send('language_change', {language_to: lang() === 'es' ? 'en' : 'es', page_path: location.pathname}); return }
 if (t.matches('.copy')) { const a = document.querySelector('.addr a'); send('contact_click', {contact_method: 'copy', contact_group: whose((a?.getAttribute('href') || '').replace('mailto:', ''))}); return }
 if (t.tagName !== 'A') return;
 const href = t.getAttribute('href') || '';
 if (href.startsWith('mailto:')) { send('contact_click', {contact_method: 'email', contact_group: whose(href.slice(7))}); return }
 let u;
 try { u = new URL(href, location.href) } catch (err) { return }
 if (SOCIAL[u.href]) { send('contact_click', {contact_method: 'social', contact_group: SOCIAL[u.href]}); return }
 if (u.hostname.endsWith('salveroma.tv')) { send('contact_click', {contact_method: 'website', contact_group: 'ROMA'}); return }
 // A section reached from a link (the menu, the doors of the Home, the signature, a film's name): where from, where to.
 if (u.origin === location.origin && section(u.pathname) && u.pathname !== location.pathname && !t.closest('.stage,.frame'))
  send('section_link', {link_from: section(location.pathname) || location.pathname, link_to: section(u.pathname),
   link_place: t.closest('nav') ? 'menu' : t.matches('.sign') ? 'signature' : 'page'});
}, true);

// ---------- The choice ----------
// A block of type, opaque, as the ENTER label is on the Home, the other way round: paper letters on black, so it reads
// the same over a photograph and over the paper pages. No shadow, no veil over the page, nothing moves.
// A small box fixed in the bottom-right corner (Dec 2026), over whatever is there until the visitor chooses; it moves
// nothing on the page. More opens above it.
// It lives in its own shadow root: no page's styles reach it (About and Fragile style their sections and buttons), and
// nothing done in it reaches the page (see isolate()).
const CSS = `:host{all:initial}
.mdc-cookies{position:fixed;z-index:2147483000;right:var(--m);bottom:var(--m);width:236px;max-width:calc(100vw - 2*var(--m));
 --m:max(16px,1.65vw);box-sizing:border-box;margin:0;padding:11px 14px 12px;background:#000;color:#fdfdfb;font:400 12px/1.5 Syne,sans-serif;
 letter-spacing:.01em;text-align:left;-webkit-font-smoothing:antialiased;display:flex;flex-wrap:wrap;cursor:auto;
 -webkit-tap-highlight-color:transparent;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.mdc-cookies p{margin:0}
.mdc-cookies .more{order:-1;flex:1 0 100%;margin-bottom:.8em;color:#b9b7b2;user-select:text;-webkit-user-select:text}
.mdc-cookies .more[hidden]{display:none}
.mdc-cookies .row{flex:1 0 100%;display:flex;gap:1.4em;align-items:baseline;margin-top:.6em}
.mdc-cookies button{font:inherit;color:inherit;letter-spacing:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;
 text-decoration:underline;text-underline-offset:.25em;text-decoration-thickness:1px}
.mdc-cookies button:hover{text-decoration-thickness:2px}
.mdc-cookies button:focus-visible{outline:1px solid currentColor;outline-offset:3px}
.mdc-cookies .info{color:#9d9b96}
.mdc-cookies a{color:inherit;text-decoration:underline;text-underline-offset:.2em;text-decoration-thickness:1px}
`;

// Nothing done in the block reaches the page: a press, a tap, a click, a key, a wheel or the pointer passing over it
// stop at its door, so that Accept, Decline or More never cut to another shot, open a section, move the Home's cut or
// scroll View Films. (The page's own listeners are all on the window, the document or the body, past the door.)
function isolate(el) {
 for (const t of ['pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'pointerover', 'pointerout', 'mousedown',
  'mouseup', 'mousemove', 'mouseover', 'mouseout', 'click', 'dblclick', 'auxclick', 'contextmenu', 'touchstart',
  'touchmove', 'touchend', 'touchcancel', 'wheel', 'keydown', 'keyup', 'keypress', 'focusin', 'focusout'])
  el.addEventListener(t, e => e.stopPropagation());
}

let host = null, box = null;
const link = t => `<a href="/privacy/">${t}</a>`;
// Accepting or declining, from the banner or from the page Privacy & cookies, where the two are one click each.
export function choose(c) {
 if (c !== 'granted' && c !== 'denied') return;
 keep(c);
 if (c === 'granted') start(); else stop();
 if (host) { host.remove(); host = box = null }
 dispatchEvent(new CustomEvent('mdc:cookies', {detail: c}));
}
export const choice = read;
function ask() {
 if (box) { box.querySelector('button').focus(); return }
 host = document.createElement('mdc-cookies');
 const root = host.attachShadow({mode: 'open'});
 const st = document.createElement('style');
 st.textContent = CSS;
 root.append(st);
 box = document.createElement('section');
 box.className = 'mdc-cookies';
 box.setAttribute('role', 'dialog');
 box.setAttribute('aria-label', 'Cookies');
 const now = read();
 box.innerHTML = `<p>${L('We use cookies to measure and improve your experience.',
  'Usamos cookies para medir y mejorar tu experiencia.')}</p>
 <p class="more" hidden>${L('They are Google Analytics cookies, set only if you accept: until you choose, none is set and nothing is measured. Cookies _ga and _ga_BXS48Y0MCY, from Google Ireland Ltd., kept for up to two years, only to measure visits to this site; no advertising. Google may process the data in the United States under the EU–US Data Privacy Framework. Your choice is kept for a year in this browser; you can change it whenever you like in ' + link('Privacy & cookies') + ', which says it all. Questions: hello@mardelcorral.com.',
  'Son cookies de Google Analytics y solo se guardan si las aceptas: hasta que elijas, no se guarda ninguna ni se mide nada. Cookies _ga y _ga_BXS48Y0MCY, de Google Ireland Ltd., que se guardan hasta dos años, solo para medir las visitas a esta web; nada de publicidad. Google puede tratar los datos en Estados Unidos, dentro del Marco de Privacidad de Datos UE–EE. UU. Tu elección se guarda un año en este navegador; puedes cambiarla cuando quieras en ' + link('Privacidad y cookies') + ', donde se explica todo. Dudas: hello@mardelcorral.com.')}</p>
 ${now ? `<p class="more now">${now === 'granted' ? L('Now: accepted.', 'Ahora: aceptadas.') : L('Now: declined.', 'Ahora: rechazadas.')}</p>` : ''}
 <div class="row"><button type="button" data-c="granted">${L('Accept', 'Aceptar')}</button><button type="button" data-c="denied">${L('Decline', 'Rechazar')}</button><button type="button" class="info" aria-expanded="false">${L('More', 'Más')}</button></div>`;
 box.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.classList.contains('info')) { const m = box.querySelector('.more'); m.hidden = !m.hidden; b.setAttribute('aria-expanded', !m.hidden); return }
  choose(b.dataset.c);
 });
 root.append(box);
 isolate(host);
 // It appears once the page has arrived, so that it never competes with the page's first moments. Asked again from a
 // page (Privacy & cookies), at once.
 const shown = host;
 host.style.visibility = 'hidden';
 document.body.append(host);
 const reveal = () => { if (host === shown) host.style.visibility = '' };
 if (early) (document.readyState === 'complete' ? Promise.resolve() : new Promise(r => addEventListener('load', r, {once: true})))
  .then(() => (window.requestIdleCallback || (f => setTimeout(f, 200)))(reveal, {timeout: 1500}));
 else reveal();
}

if (LIVE || TEST) {
 const c = read();
 if (c === 'granted') start();
 else if (!c) ask();
 early = false;
 // Anywhere a page puts [data-cookies], a click asks again.
 document.addEventListener('click', e => { if (e.target.closest?.('[data-cookies]')) { e.preventDefault(); ask() } });
}
