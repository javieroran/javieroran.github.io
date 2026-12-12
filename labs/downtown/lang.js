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
.switch .lang b.on{text-decoration:underline;text-underline-offset:.35em;text-decoration-thickness:1px}`;
 document.head.append(s)}
addEventListener('click',e=>{if(!e.target.closest?.('.switch .lang'))return;sessionStorage.setItem(KEY,ES?'en':'es');location.reload()});

// Where the visitor was on the page they leave, so that the Home's gate comes down over it as it was (persiana.js).
addEventListener('pagehide',()=>{try{sessionStorage.setItem('mdc-left',JSON.stringify({p:location.pathname,y:scrollY}))}catch(e){}});
