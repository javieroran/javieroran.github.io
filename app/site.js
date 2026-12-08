import {shot,fly,cancelFlight} from './direct.js';
import {fragiles} from './fragiles.js';
import {inside} from './inside.js';
import {editorialAnchor,photograph,blackCut} from './black-cut.js';
import {home} from './home.js';import {work} from './work.js';import {about} from './about.js';
const get=url=>fetch(url).then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
const catalogues=new Map();
function catalogue(path){
 if(!catalogues.has(path)){
  const pending=get(path).catch(error=>{catalogues.delete(path);throw error});
  catalogues.set(path,pending);
 }
 return catalogues.get(path);
}
// PROPUESTA 03 · one signature for Selected Work and the films, outside the page that changes beneath it.
const sign=document.createElement('a');sign.id='sign';sign.href='/';sign.className='signature-pair';sign.setAttribute('aria-label','Mar del Corral');sign.innerHTML='<img alt="" src="/assets/MAR-DEL.png"><img alt="" src="/assets/CORRAL.png">';document.querySelector('#global').after(sign);
let controller,request=0,lang=localStorage.getItem('mdc-language')||'en';
function translate(){document.documentElement.lang=lang;document.querySelectorAll('[data-es]').forEach(e=>{e.dataset.en??=e.innerHTML;e.innerHTML=e.dataset[lang]});document.querySelectorAll('[data-alt-es]').forEach(im=>{im.dataset.altEn??=im.alt;im.alt=lang==='es'?im.dataset.altEs:im.dataset.altEn});const toggle=document.querySelector('#lang');toggle.textContent=lang==='en'?'EN / es':'en / ES';toggle.setAttribute('aria-label',lang==='en'?'Cambiar a español':'Switch to English');document.querySelector('.skip').textContent=lang==='es'?'Saltar al contenido':'Skip to content';document.querySelectorAll('#global a,#global button').forEach(el=>el.dataset.measure=el.textContent)}
document.querySelector('#lang').onclick=()=>{lang=lang==='en'?'es':'en';localStorage.setItem('mdc-language',lang);translate();window.dispatchEvent(new Event('mdc-language'))};
async function mount(){controller?.abort();controller=new AbortController();let signal=controller.signal;const root=document.querySelector('#page'),type=root.dataset.view;document.documentElement.toggleAttribute('data-signed',type==='work'||type==='film');const on=(el,k,fn,opt={})=>el.addEventListener(k,fn,{...opt,signal});root.querySelectorAll('img[loading=lazy]').forEach(im=>{if(im.complete)return;im.classList.add('awaiting');const done=()=>im.classList.remove('awaiting');im.addEventListener('load',done,{once:true});im.addEventListener('error',done,{once:true})});document.querySelectorAll('#global a').forEach(a=>{let current=a.pathname===location.pathname||(type==='film'&&a.pathname==='/work/');if(current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});translate();
 if(type==='home')home(root,on,signal,Promise.all([catalogue('/media/archive/catalog.json'),catalogue('/data/edit.json')]));
 if(type==='work'){let data=await catalogue('/data/films.json');if(!signal.aborted)work(root,on,signal,data)}
 if(type==='fragiles')fragiles(root,on,signal);
 if(type==='about')about(root,on,signal);
 if(type==='film')inside(root,on,signal);
}
let cancelCut=()=>{};
const documents=new Map();
function readPage(url){
 const path=new URL(url,location.href).pathname;
 if(!documents.has(path))documents.set(path,fetch(path).then(async response=>{
  if(!response.ok)throw Error('Page unavailable');
  const doc=new DOMParser().parseFromString(await response.text(),'text/html');if(!doc.querySelector('#page'))throw Error('Page unavailable');return doc
 }).catch(e=>{documents.delete(path);throw e}));
 return documents.get(path)
}
async function preload(doc){
 const page=doc.querySelector('#page');let candidate=editorialAnchor(page),source;
 if(page.dataset.view==='work'){
  const films=await catalogue('/data/films.json');
  const slug=sessionStorage.getItem('atlas-slug')||history.state?.atlasSlug;
  source=(films.find(f=>f.slug===slug)||films[0]).poster;
 }
 if(!candidate&&!source)return false;
 const img=new Image();
 if(candidate&&!source){img.sizes=candidate.sizes;img.srcset=candidate.srcset}
 img.src=source||candidate.src;
 try{await img.decode();return true}catch{return false}
}
function warm(a){if(a?.closest('#global')&&a.tagName==='A'&&!navigator.connection?.saveData)readPage(a.href).then(preload).catch(()=>{})}
document.addEventListener('pointerover',e=>warm(e.target.closest('a')));document.addEventListener('focusin',e=>warm(e.target));
async function visit(url,push){
 const sequence=++request;cancelCut();cancelFlight();
 let doc;try{doc=await readPage(url)}catch{if(sequence===request)location.assign(url);return}
 if(sequence!==request)return;
 const old=document.querySelector('#page'),next=document.importNode(doc.querySelector('#page'),true);
 const travel=!matchMedia('(prefers-reduced-motion: reduce)').matches&&next.dataset.view!=='fragiles'&&next.dataset.view!=='film';
 const source=travel?photograph(editorialAnchor(old)):null;
 // Prepare the incoming resource while the outgoing photograph is still visible.
 const prepared=source&&await Promise.race([preload(doc).catch(()=>false),new Promise(resolve=>setTimeout(()=>resolve(false),75))]);
 if(sequence!==request)return;
 // V012 · 03 — the active frame becomes the film (and back), unless the film is left through its circular ending.
 // V012 · 08 — Frágiles is only shown once its own typefaces are ready (no momentary fallback face).
 if(next.dataset.view==='fragiles'){await Promise.race([Promise.all([document.fonts.load('italic 16px Caslon'),document.fonts.load('600 16px Tight')]),new Promise(r=>setTimeout(r,700))]).catch(()=>{});if(sequence!==request)return}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const entering=old.dataset.view==='work'&&next.dataset.view==='film'&&old.querySelector('.frame.active')?.dataset.slug===next.dataset.slug;
 const leaving=old.dataset.view==='film'&&next.dataset.view==='work'&&old.dataset.returning!=='true';
 const direct=(entering||leaving)&&!reduced;
 if(direct){await Promise.race([Promise.all([document.fonts.load('italic 16px Caslon'),document.fonts.load('16px Tight')]),new Promise(r=>setTimeout(r,250))]).catch(()=>{});if(sequence!==request)return}
 cancelFlight();
 const before=direct?shot(old):null;
 let backdrop=null;
 if(direct&&entering){
  backdrop=old.cloneNode(true);backdrop.classList.add('departing');backdrop.inert=true;backdrop.setAttribute('aria-hidden','true');backdrop.removeAttribute('tabindex');
  backdrop.querySelectorAll('video').forEach(v=>v.remove());
 }
 controller?.abort();old.querySelectorAll('video').forEach(v=>v.pause());
 old.replaceWith(next);if(backdrop)document.body.append(backdrop);document.title=doc.title;
 document.querySelectorAll('meta[name=description],meta[property^="og:"],meta[name^="twitter:"],link[rel=canonical]').forEach(el=>el.remove());
 doc.querySelectorAll('meta[name=description],meta[property^="og:"],meta[name^="twitter:"],link[rel=canonical]').forEach(el=>document.head.append(el.cloneNode(true)));
 if(push)history.pushState({},'',url);
 window.scrollTo({top:0,behavior:'instant'});await mount();if(sequence!==request)return;
 next.focus({preventScroll:true});
 if(direct){if(next.dataset.view==='work')await new Promise(r=>requestAnimationFrame(r));if(sequence!==request){backdrop?.remove();return}fly(before,shot(next),backdrop);return}
 const img=editorialAnchor(next);
 if(prepared&&img){cancelCut=blackCut(source,img)}
}
document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.origin!==location.origin||a.hash||!a.pathname.endsWith('/'))return;e.preventDefault();if(a.pathname!==location.pathname)visit(a.href,true);else{request++;cancelCut()}});
window.onpopstate=()=>visit(location.href,false);
mount()
