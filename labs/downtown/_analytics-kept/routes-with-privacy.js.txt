// The public site's addresses, in one place. Every door, switcher and signature of the chosen labs reads them here,
// so the labs and the published pages always lead to the same site. Photo lives at /photo/ (it was /archive/, which
// still sends visitors there: see integrar.py).
import {ES,langSwitch} from './lang.js';
export {ES,L} from './lang.js';
export const ROUTES={home:'/',work:'/work/',about:'/about/',archive:'/photo/',fragiles:'/fragiles/',contact:'/contact/',privacy:'/privacy/'};
// The switcher, in its final order: [label, address].
export const SITE=[['View Films',ROUTES.work],['About',ROUTES.about],['Photo',ROUTES.archive],[ES?'Frágiles':'Fragile',ROUTES.fragiles],['Contact',ROUTES.contact]];
// A switcher for the page at `here` (one of the addresses above): the current one is marked, not linked away; then EN / ES.
// The names of the doors stay in English in both languages (they are the site's signage), except Fragile, which is
// Frágiles in Spanish: the film's own title.
export const switcher=here=>SITE.map(([t,h])=>h===here?`<a href="${h}" aria-current="page">${t}</a>`:`<a href="${h}">${t}</a>`).join('')+langSwitch();
