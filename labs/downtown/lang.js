// The site's language: English, unless the visitor chose Spanish (kept for the visit, under the same key as Fragile's
// own switch, so the two always agree). Every page reads it here once, on arrival; the switch
// beside the doors stores the other language and reads the page again in it.
import './drop.js';
const KEY='fragiles-lang';
export const ES=sessionStorage.getItem(KEY)==='es';
export const L=(en,es)=>ES?es:en;
document.documentElement.lang=ES?'es':'en';

// The page's title, in Spanish where it says something in words.
const TITLES={'Out of frame — Mar del Corral':'Fuera de campo — Mar del Corral','Mar del Corral — Director & Writer':'Mar del Corral — Directora y guionista',
 'Fragile — A Feature Film by Mar del Corral':'Frágiles — Un largometraje de Mar del Corral'};
if(ES&&TITLES[document.title])document.title=TITLES[document.title];

// EN / ES, as on Fragile: the language in use underlined, after the doors.
export const langSwitch=()=>`<button class="lang" type="button" aria-label="English / Español"><b data-l="en"${ES?'':' class="on"'}>EN</b> / <b data-l="es"${ES?' class="on"':''}>ES</b></button>`;
if(!document.getElementById('lang-css')){const s=document.createElement('style');s.id='lang-css';
 s.textContent=`.switch .lang{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0 0 0 .7em;cursor:pointer;opacity:.6;white-space:nowrap;letter-spacing:inherit}
.switch .lang:hover{opacity:1}.switch .lang b{font-weight:inherit}
.switch .lang b.on{text-decoration:underline;text-underline-offset:.35em;text-decoration-thickness:1px}
/* One menu on every page (Dec 2026): the same place, size, spacing and greys everywhere, so that going from one page
   to another the menu does not move. Each page keeps only its ink (black, white or the picture's). Fragile's header
   is brought to the same: its doors and EN / ES where the others have them, its signature below them on a phone. */
.switch{top:max(20px,2vw)!important;right:max(20px,2vw)!important;gap:1.1em!important;font:400 12px/1 Syne,sans-serif!important;letter-spacing:.01em!important}
.switch a{opacity:.55}.switch a:hover,.switch a[aria-current]{opacity:1}
.switch a[aria-current]{text-decoration:underline;text-underline-offset:.25em;text-decoration-thickness:1px}
.switch .lang{opacity:.55}.switch .lang:hover{opacity:1}
.chrome{padding:max(20px,2vw)!important;gap:1.1em!important}
.chrome nav{gap:1.1em!important;font:400 12px/1 Syne,sans-serif!important;letter-spacing:.01em}
.chrome nav a{opacity:.55!important}.chrome nav a:hover,.chrome nav a[aria-current]{opacity:1!important}
.chrome nav a[aria-current]{text-underline-offset:.25em!important}
.chrome .lang{font:400 12px/1 Syne,sans-serif!important;letter-spacing:.01em;opacity:.55!important;margin-left:.62em}.chrome .lang:hover{opacity:1!important}
@media (max-width:760px){
 .switch{top:16px!important;right:16px!important;gap:.8em!important;font-size:11px!important}
 .chrome{padding:16px!important;flex-wrap:nowrap!important;gap:.8em!important}
 .chrome nav{order:0!important;width:auto!important;margin:0 0 0 auto!important;justify-content:flex-end!important;gap:.8em!important;font-size:11px!important}
 .chrome .lang{font-size:11px!important}
 .chrome .sign{position:absolute;left:16px;top:44px;width:120px!important}
}`;
 document.head.append(s)}
addEventListener('click',e=>{if(!e.target.closest?.('.switch .lang'))return;sessionStorage.setItem(KEY,ES?'en':'es');location.reload()});

// Where the visitor was on the page they leave, so that the Home's gate comes down over it as it was (persiana.js).
addEventListener('pagehide',()=>{try{sessionStorage.setItem('mdc-left',JSON.stringify({p:location.pathname,y:scrollY}))}catch(e){}});
