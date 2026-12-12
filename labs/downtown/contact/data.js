// Contact labs: the confirmed contact details, exactly as on the current Contact page (/contact/), and nothing more.
import {ROUTES,switcher,ES,L} from '/labs/downtown/routes.js';
export {ES,L};
// Maite Miqueo's address (MAMMA TEAM) was given by the client on 10 Dec 2026. No MAMMA TEAM website is confirmed, so
// the company is not a link.
// Checked on salveroma.tv (Dec 2026): pablo@ and oscar@ are published there; Albert Soler is listed without an
// address, so albert@salveroma.tv comes only from Mar's own published Contact page.
export const MAIL='hello@mardelcorral.com';
export const ROLE=L('Director & Writer','Directora y guionista');
export const PLACE=L('Madrid · Worldwide','Madrid · Todo el mundo');
export const REPS=[
 {territory:L('Spain','España'),company:'ROMA',href:'https://www.salveroma.tv/director/mar-del-corral/',people:[['Pablo García Acón','pablo@salveroma.tv'],['Albert Soler','albert@salveroma.tv']]},
 {territory:L('International','Internacional'),company:'ROMA',href:'https://www.salveroma.tv/director/mar-del-corral/',people:[['Oscar Romagosa','oscar@salveroma.tv']]},
 {territory:L('Fiction','Ficción'),company:'MAMMA TEAM',href:null,people:[['Maite Miqueo','maite@mammateam.com']]},
];
export const SOCIAL=[['Instagram','https://www.instagram.com/mardelcorral/'],['Vimeo','https://vimeo.com/mardelcorral']];
export const ext='target="_blank" rel="noopener noreferrer"';

// The site's switcher and the signature home, as on the other labs.
export function chrome(root){
 const nav=document.createElement('nav');nav.className='switch';nav.setAttribute('aria-label','Site');
  nav.innerHTML=switcher(ROUTES.contact);
 const sign=document.createElement('a');sign.className='sign';sign.href=ROUTES.home;sign.setAttribute('aria-label','Mar del Corral, home');
 sign.innerHTML='<img alt="" src="/assets/MAR-DEL.png"><img alt="" src="/assets/CORRAL.png">';
 root.append(nav,sign);return {nav,sign};
}
// Copying an address, for those who write from somewhere other than a mail app.
export async function copy(text,btn,label=L('Copy','Copiar')){
 try{await navigator.clipboard.writeText(text);btn.textContent=L('Copied','Copiado')}catch(e){btn.textContent=L('Select and copy','Selecciona y copia')}
 clearTimeout(btn._t);btn._t=setTimeout(()=>btn.textContent=label,1600);
}
// The largest size at which a line set in a font fits a width.
export function fit(text,font,width,{min=10,max=2000}={}){
 const c=fit.c||(fit.c=document.createElement('canvas').getContext('2d'));c.font=font.replace('{s}','100px');
 const w=c.measureText(text).width;return Math.max(min,Math.min(max,100*width/w));
}
