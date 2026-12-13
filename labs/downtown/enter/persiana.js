// Etiqueta + Persiana (lab enter/1b-p): the Mirilla engine (mirilla.js, untouched: it runs the Home) with its way in
// and its way back replaced by the vertical movement of the Persiana lab (enter/2), and nothing else of it.
//  - At rest the Home is exactly 01B. The whole Home is one surface (the gate), which stays at 0: it is never raised by
//    a single pixel, nor by the hand moving or resting, nor by the wheel, nor on a first visit. There is no gap.
//  - Going in (a click or a tap, Enter, a door's link): the whole surface rises, as it is, with its name, its letters,
//    its doors and its signature, and the section is under it. The letters do not open: there is no way through them.
//  - Back: the gate comes down from the top over the section being left, and the Home is on the shot it was left from.
// The movement is Persiana's: the same curve up (slow off the ground, then away), the same fall that slows near the
// ground, the same shadow under its edge.
//  - The name of the door is solid type, white or black by the picture under it (the edit's own ink): no Mirilla, no
//    mask, no hole, nothing of the section is seen through it. The section is loaded quietly under the gate, which
//    hides it whole, and it is seen only once the gate starts to rise.
//  - Each element's ink is read from the picture under it (tinta.js), not one ink for the whole shot.
import {STYLE,MARKUP,corte,choose,leaving,returning,lastShot,dropped,ease,tween,clamp,reduced,DOORS} from './corte.js';
import {tinta} from './tinta.js';
export {ease,tween,clamp,reduced};

const CSS=`
.word .bl{display:inline-block;width:0;height:0}
.card{justify-content:flex-start;padding-top:max(17vh,120px)}
.gate{position:fixed;inset:0;z-index:1;background:#000}
.gate.lifting{will-change:transform}
/* Persiana's shadow under the edge of the gate: below the screen while the gate is down, so the Home is untouched. */
.gate::after{content:'';position:absolute;left:0;right:0;top:100%;height:48px;background:linear-gradient(rgba(0,0,0,.42),rgba(0,0,0,0));pointer-events:none}
.under{position:fixed;inset:0;z-index:0;background:#fdfdfb;overflow:hidden}
.under iframe{position:absolute;inset:0;width:100%;height:100%;border:0;opacity:0;transition:opacity .35s ease;pointer-events:none}
.under iframe.ready{opacity:1}
/* Tinta (tinta.js): each element's own ink, read from the picture under it. */
html body .sign.ink-w img,html body .sign.ink-w svg{filter:invert(1)}
html body .sign.ink-k img,html body .sign.ink-k svg{filter:none}
html body .tag.ink-w{color:#000}html body .tag.ink-k{color:#fdfdfb}
@media (max-width:760px){.card{padding-top:20vh}}`;

export async function mirilla(o={}){
 // drop: this Home is the one coming down over a page (drop.js), unseen until it falls; dr: the Home it became. That
 // one is not drawn until its shot is: until then the browser keeps the fallen Home of the page left on screen.
 const drop=new URLSearchParams(location.search).has('drop'),dr=drop?null:dropped();
 if(dr)document.documentElement.style.visibility='hidden';
 document.getElementById('corte').textContent=STYLE+CSS;
 document.body.insertAdjacentHTML('afterbegin','<div class="under" aria-hidden="true"></div><div class="gate"></div>');
 const gate=document.querySelector('.gate'),under=document.querySelector('.under');
 gate.insertAdjacentHTML('afterbegin',MARKUP+(o.markup||''));
 const word=document.querySelector('.word');
 const W=()=>innerWidth,H=()=>innerHeight,narrow=()=>W()<=760;
 const back=drop||dr?null:returning();
 let C=null,going=false,lines=[],loadT=0,ink=null;
 const api={get C(){return C},get going(){return going},word,W,H,narrow,rect:null};

 function setWord(){
  const label=word.textContent||'';if(!label)return;
  word.innerHTML=(narrow()?label.split(' '):[label]).map(p=>`<span class="ln">${p}</span><i class="bl"></i>`).join(' ');
  lay();
 }
 function lay(){
  const cs=getComputedStyle(word);
  lines=[...word.querySelectorAll('.ln')].map(s=>({t:s.textContent,x:s.getBoundingClientRect().left,y:s.nextElementSibling.getBoundingClientRect().bottom}));
  // The ink of the name, line by line (the box of the <a> is taller than its letters).
  const rs=[...word.querySelectorAll('.ln')].map(s=>s.getBoundingClientRect());
  const fs=parseFloat(cs.fontSize);
  const top=Math.min(...lines.map(l=>l.y))-fs*.72,bottom=Math.max(...lines.map(l=>l.y));
  api.rect={left:Math.min(...rs.map(q=>q.left)),right:Math.max(...rs.map(q=>q.right)),top,bottom,size:fs};
  o.laid?.(api.rect);
 }
 // ---------- The gate ----------
 // Its height off the ground. It is 0 until there is a click, a tap or a key that goes somewhere; nothing else moves it.
 let lift=0;
 const set=y=>{lift=y;gate.style.transform=y?`translate3d(0,${(-y).toFixed(1)}px,0)`:''};
 // The section under the gate: the page itself, on its own paper until it has drawn. It is loaded quietly for the
 // shot on screen (a moment after the shot settles), under the gate, which covers it whole: nothing of it is seen
 // until the gate rises. One page at a time; View Films is not reloaded from one film to the next, it is told which
 // film to put in front.
 const path=h=>h.split(/[?#]/)[0];
 function floor(href,i){
  under.style.background=path(href)===DOORS.fragiles.href?'#000':'#fdfdfb';
  const old=under.querySelector('iframe');
  if(old&&path(old.dataset.href)===path(href)){if(old.dataset.href!==href){old.dataset.href=href;choose(old,href)}return old}
  old?.remove();
  const f=document.createElement('iframe');f.src=href;f.dataset.href=href;f.tabIndex=-1;f.setAttribute('inert','');f.title='';
  // Ready: loaded, or (Dec 2026) drawn: its first view on screen has its pictures, even if pictures further down the
  // page are still coming. On a slow line the section is shown as soon as what is on screen is there.
  f.ready=Promise.race([new Promise(r=>f.addEventListener('load',()=>setTimeout(r,200),{once:true})),firstView(f)]);
  f.ready.then(()=>f.classList.add('ready'));under.append(f);return f;
 }
 // The first view of a room is drawn when its page has its content and every picture on screen has arrived.
 function firstView(f){return new Promise(r=>{const t0=performance.now();const k=()=>{if(!f.isConnected&&performance.now()-t0>500)return;let d=null;try{d=f.contentDocument}catch(e){}
  if(d&&d.URL!=='about:blank'&&d.readyState!=='loading'&&performance.now()-t0>150){const w=d.documentElement.clientWidth,h=d.documentElement.clientHeight;
   const on=[...d.images].filter(m=>{const b=m.getBoundingClientRect();return b.width>40&&b.height>40&&b.bottom>0&&b.top<h&&b.right>0&&b.left<w});
   // A first view without pictures (words only) is drawn once its type has arrived.
   if(on.length?on.every(m=>m.complete):d.fonts?.status==='loaded')return setTimeout(r,120)}
  setTimeout(k,100)};k()})}
 // (The edit can show its first shot before it has finished loading: then the room is made once it has.)
 // Loading (Dec 2026): the first room waits until the Home is seen whole and sharp (calm), so on a first visit the
 // section under the gate does not take the line from the Home's first pictures. A visitor who goes in before that
 // is not kept waiting: go() makes the room at once, and the Home lets go of its own downloads.
 let calm=!!back;
 function room4(i){if(drop||!calm)return;clearTimeout(loadT);loadT=setTimeout(()=>{if(!going&&C)floor(C.to(i),i)},back?0:380)}
 function settle(){
  const s=C.S[C.cur],t0=performance.now();
  const sharp=()=>!s||s.kind==='card'||(s.high&&(s.high.complete))||performance.now()-t0>3000;
  const loaded=document.readyState==='complete'?Promise.resolve():new Promise(r=>addEventListener('load',r,{once:true}));
  loaded.then(()=>{(function k(){if(!sharp())return setTimeout(k,120);
   const idle=window.requestIdleCallback||(f=>setTimeout(f,200));idle(()=>{calm=true;if(!going)room4(C.cur)},{timeout:1200})})()});
 }
 async function go(href,i){
  if(going)return;going=true;C.lock(true);C.hush?.();document.body.classList.add('going');document.body.classList.remove('press');
  const f=floor(href,i);gate.classList.add('lifting');
  // Persiana's way up: slow off the ground, then away; past the top by the depth of its shadow.
  const to=H()+60;
  await tween(820,u=>set(to*(u*u*(3-2*u)*.4+u*u*.6)));
  // Loading (Dec 2026): the section is entered once its room is drawn (on a fast line, as before: at once), and on a
  // slow line no later than 2.4 s after the gate is up (it was 0.6 s: the page then started its pictures again from
  // nothing). Then the room stops fetching, so the page that replaces it does not have to share the line with it: what
  // the room has received is in the browser's cache, and the page takes it from there.
  await Promise.race([f.ready,new Promise(r=>setTimeout(r,2400))]);
  try{f.contentWindow.stop()}catch(e){}
  leaving(i);location.href=href;
 }
 // Back: the gate is up, over the section just left; it comes down and slows near the ground.
 async function down(i){
  going=true;C.lock(true);document.body.classList.add('going');gate.classList.add('lifting');
  const to=H()+60;set(to);
  const f=under.querySelector('iframe')||floor(back?.from||C.to(i),i);
  // Back by the browser, the page left is still in its cache and is waited for; back by a link, the gate does not
  // wait for it to load (there would be a blank page first): it comes down at once.
  if(back?.from){
   // The page just left is drawn under the gate as soon as it has its content (not its last picture), at once and
   // where the visitor was on it, so the gate covers it, not a blank screen.
   f.style.transition='none';const t0=Date.now();
   await new Promise(r=>{const k=()=>{let d=null;try{d=f.contentDocument}catch(e){}
    if(d&&d.URL!=='about:blank'&&d.readyState!=='loading'||Date.now()-t0>1200)return r();requestAnimationFrame(k)};k()});
   try{const v=JSON.parse(sessionStorage.getItem('mdc-left')||'null');if(v&&v.p===new URL(back.from).pathname)f.contentWindow.scrollTo(0,v.y)}catch(e){}
   f.classList.add('ready');await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  }else await Promise.race([f.ready,new Promise(r=>setTimeout(r,1500))]);
  await tween(1000,u=>set(to*Math.pow(1-u,3)));
  set(0);gate.classList.remove('lifting');
  going=false;document.body.classList.remove('going');C.wake?.();C.lock(false);room4(C.cur);
 }
 api.go=()=>go(C.to(C.cur),C.cur);

 addEventListener('pointerdown',e=>{if(!going&&e.button===0&&!e.target.closest('.edit,.sign'))document.body.classList.add('press')});
 addEventListener('pointerup',()=>document.body.classList.remove('press'));
 addEventListener('pointercancel',()=>document.body.classList.remove('press'));
 // The name is a link: a click on it raises the gate as well.
 word.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();api.go()});
 // Coming back, the gate is up before anything is drawn: the Home is not seen until it comes down.
 if(back)gate.style.transform=`translate3d(0,${-(H()+60)}px,0)`;
 C=await corte({cards:false,go,root:gate,enter:o.enter??'work',tapAnywhere:o.tapAnywhere!==false,start:()=>drop?lastShot():dr?dr.i:back?.i??0,
  shown:i=>{setWord();ink?.apply(i);room4(i);o.shown?.(i)},fitted:()=>{setWord();if(C)ink?.apply(C.cur)}});
 ink=tinta({C,word});ink.apply(C.cur);
 // The falling Home stays on its shot, so the Home it becomes starts on the very shot that came down.
 if(drop)C.lock(true);
 if(drop||dr){window.__home=api;const im=[...gate.querySelectorAll('.shot.on img')].pop();
  await Promise.race([im?.decode?.().catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);
  if(dr)document.documentElement.style.visibility='';
  requestAnimationFrame(()=>requestAnimationFrame(()=>{document.documentElement.dataset.ready='1'}))}
 if(back)down(back.i);else settle();
 addEventListener('pageshow',e=>{if(e.persisted&&going)down(C.cur)});
 return api;
}
