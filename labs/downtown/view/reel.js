// View Films labs: the seven films, their frames and clips, and one number (pos) that moves through them, circular.
// Each lab draws pos as it likes; this only keeps what the approved wheel already does well: the films in a loop,
// direct selection of any of them, the clip playing inside the active frame, and a calm wheel, finger and keys.
import {RATIOS} from '../purple/purple.js';
import {ES} from '../lang.js';
export {RATIOS};
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
export const smooth=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)};
export const reduce=matchMedia('(prefers-reduced-motion: reduce)');
// Clips play where there is a mouse, on the film the mouse is over; on a phone (Dec 2026), the film in front plays its
// loop once the page has arrived, on a line that can carry it (see clips()).
export const hoverable=matchMedia('(hover:hover) and (pointer:fine)');
export const DUR={'no-es-un-lugar':68.82,'just-ball':95.06,'for-hemma':280.8,'altius':45.05,'meet-cycle':114.17,'the-del-pieros':66.64,'where-dreams-find-their-way':93.05};
export const clock=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
export const format=slug=>RATIOS[slug].toFixed(2)+' : 1';

// draw(state): place everything for the current pos. direct: choosing a film goes straight to it (state.blend),
// instead of travelling past the films in between. unit: pixels of wheel for one film.
export async function reel(root,{draw,direct=false,unit=()=>Math.max(260,innerHeight*.55),onActive=()=>{},onOpen=null,blocked=()=>false,stage=root.querySelector('.stage'),jumpMs=820}){
 const films=await fetch('/data/films.json').then(r=>r.json());
 // In Spanish, No es un lugar goes by its own title and the Ministry by its Spanish name; every other title and client is a name.
 if(ES)for(const f of films){if(f.slug==='no-es-un-lugar')f.title='No es un lugar';if(f.client==='MINISTRY OF EQUALITY')f.client='MINISTERIO DE IGUALDAD'}
 const N=films.length,mod=n=>(n%N+N)%N,rects=[];
 const offset=(j,p)=>mod(j-p+N/2)-N/2;// signed circular distance, in [-N/2,N/2)
 let pos=0,goal=0,raf=0,timer=0,active=-1,blend=null;

 const want=new URLSearchParams(location.search).get('film')||(location.pathname.match(/^\/films\/([^/]+)/)||[])[1]||decodeURIComponent(location.hash.slice(1));
 const lead=Math.max(0,films.findIndex(f=>f.slug===want));
 const frames=films.map((f,j)=>{
  const a=document.createElement('a');a.className='frame';a.href='/films/'+f.slug+'/';a.tabIndex=-1;a.setAttribute('aria-hidden','true');
  a.innerHTML='<img alt="" decoding="async"><video muted playsinline loop preload="none"></video>';
  // Loading (Dec 2026): the film that will stand in front (the one in the address, or the first) is fetched first.
  // The others follow once it has arrived (on a fast line, a moment later): on a slow one the film in front is not
  // kept waiting while seven stills share the line.
  const im=a.querySelector('img');im.fetchPriority=j===lead?'high':'low';
  if(j===lead)im.src=f.poster;
  // A distinction (the Staff Pick of For Hemma) in the corner of the picture, as on Vimeo.
  if(f.badge){const b=new Image();b.className='pick';b.alt='Vimeo Staff Pick';b.decoding='async';b.src=f.badge;a.append(b)}
  a.addEventListener('click',e=>{e.preventDefault();choose(j)});
  stage.append(a);return a;
 });
 {const first=frames[lead].querySelector('img');const rest=()=>frames.forEach((a,j)=>{const im=a.querySelector('img');if(!im.getAttribute('src'))im.src=films[j].poster});
  first.decode().then(rest,rest)}
 // A film chosen: another one comes; the one already there opens.
 function choose(j){if(blocked())return;if(j!==active)jump(j);else onOpen?.(j)}
 // Seen from the Home, through the letters of its door (the page is then inside a frame), the films stay as their
 // stills: every cut of the Home would otherwise fetch another film's clip (4-5 MB each) that nobody is watching.
 const seen=window.top!==window;
 // Phones (Dec 2026): the film in front plays its loop too, silent, as a computer does. Only that film's, only once the
 // page has arrived and is still (never beside its first pictures), only when the film has stayed in front a moment
 // (not every film a finger passes), and not on a line that asks to save data or is too slow to carry it (the still
 // stays). The loop appears once it can play to the end without stopping; the film that leaves lets go of its file.
 const phone=!hoverable.matches;
 let calm=false,settle=0;
 const lean=()=>{const c=navigator.connection;if(c?.saveData||/2g|3g/.test(c?.effectiveType||''))return true;
  // The line, as this page measured it on its own stills: under 4 Mbit/s a 12-second loop (3.5 Mbit/s) would stall.
  const e=performance.getEntriesByType('resource').filter(r=>r.initiatorType==='img'&&r.transferSize>40000&&r.responseEnd>r.responseStart);
  if(!e.length)return false;const bps=Math.max(...e.map(r=>r.transferSize*8/((r.responseEnd-r.responseStart)/1000)));return bps<4e6};
 if(phone&&!seen)(document.readyState==='complete'?Promise.resolve():new Promise(r=>addEventListener('load',r,{once:true})))
  .then(()=>Promise.race([Promise.all(frames.map(a=>{const im=a.querySelector('img');return new Promise(r=>{const k=()=>im.getAttribute('src')&&im.complete?r():setTimeout(k,150);k()})})),new Promise(r=>setTimeout(r,6000))]))
  // Arriving at a film's own address, the film opens and plays its own loop: the wheel's waits until it is closed.
  .then(()=>!(/^\/films\/[^/]+/.test(location.pathname)||location.hash.length>1)?0:new Promise(r=>{const t0=performance.now();let seenOpen=false;
   const k=()=>{if(blocked())seenOpen=true;if(seenOpen?!blocked():performance.now()-t0>4000)return r();setTimeout(k,seenOpen?500:150)};k()}))
  .then(()=>(window.requestIdleCallback||(f=>setTimeout(f,300)))(()=>{calm=true;clips()},{timeout:1500}));
 const release=v=>{if(v.getAttribute('src')){v.pause();v.removeAttribute('src');v.load()}};
 function clips(){
  if(phone){clearTimeout(settle);
   frames.forEach((a,j)=>{const v=a.querySelector('video');if(j!==active||blocked()){v.classList.remove('on');setTimeout(()=>{if(!v.classList.contains('on')&&j!==active)release(v);else if(!v.classList.contains('on'))v.pause()},400)}});
   if(!calm||seen||reduce.matches||blocked()||lean())return;
   // The wheel at rest, and the film still in front a moment later: a film a finger only passes is not fetched.
   const j=active,wait=()=>{settle=setTimeout(()=>{if(j!==active||blocked())return;if(blend||pos!==goal||touch)return wait();const v=frames[j].querySelector('video');
    if(!v.getAttribute('src')){v.src=films[j].video;v.preload='auto'}
    v.play().then(()=>{const on=()=>{if(j===active&&!blocked())v.classList.add('on')};v.readyState>=4?on():v.addEventListener('canplaythrough',on,{once:true})},()=>{});
   },900)};wait();
   return;
  }
  frames.forEach((a,j)=>{const v=a.querySelector('video');
   if(j===active&&hoverable.matches&&!reduce.matches&&!blocked()&&!seen){
    if(!v.getAttribute('src')){v.src=films[j].video;v.preload='auto'}
    v.play().then(()=>{const on=()=>{if(j===active)v.classList.add('on')};v.readyState>=3?on():v.addEventListener('canplay',on,{once:true})},()=>{});
   }else if(!blocked()||j!==active){v.classList.remove('on');setTimeout(()=>{if(!v.classList.contains('on'))v.pause()},400)}
  });
 }
 function frame(){
  cancelAnimationFrame(raf);
  if(blend){const k=Math.min(1,(performance.now()-blend.t0)/blend.ms);blend.t=ease(k);if(k>=1){pos=goal=blend.to;blend=null}}
  else{pos+=(goal-pos)*(reduce.matches?1:.14);if(Math.abs(goal-pos)<.002)pos=goal}
  const W=innerWidth,H=innerHeight,narrow=W<=760;
  const i=blend?mod(blend.t<.5?blend.from:blend.to):mod(Math.round(pos));
  if(i!==active){active=i;onActive(i,films[i]);clips()}
  frames.forEach((a,j)=>a.classList.toggle('active',j===i));
  draw({pos,blend,active:i,films,frames,rects,W,H,narrow,N,mod,offset});
  if(blend||pos!==goal)raf=requestAnimationFrame(frame);
 }
 const nearest=j=>{const g=Math.round(goal);return g+offset(j,g)};
 function jump(j){
  if(blend||j===active)return;
  const to=nearest(j);
  if(direct&&!reduce.matches){blend={from:Math.round(pos),to,t:0,t0:performance.now(),ms:jumpMs};goal=to}
  else goal=to;
  frame();
 }
 function by(n){if(blend)return;clearTimeout(timer);goal=Math.round(goal)+n;frame()}
 addEventListener('wheel',e=>{if(e.ctrlKey||blocked())return;e.preventDefault();if(blend)return;
  const d=(Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX)*(e.deltaMode===1?16:1);
  goal+=clamp(d/unit(),-1.2,1.2);frame();clearTimeout(timer);timer=setTimeout(()=>{goal=Math.round(goal);frame()},150)},{passive:false});
 addEventListener('keydown',e=>{if(blocked()||e.altKey||e.metaKey)return;
  const k={ArrowDown:1,ArrowRight:1,PageDown:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1}[e.key];
  if(k){e.preventDefault();by(k)}
  else if(e.key==='Enter'&&!e.target.closest?.('a,button')){e.preventDefault();onOpen?.(active)}});
 let touch=null;
 addEventListener('touchstart',e=>{if(blocked()||blend)return;touch={y:e.touches[0].clientY,x:e.touches[0].clientX,g:goal}},{passive:true});
 addEventListener('touchmove',e=>{if(!touch||blocked())return;const dy=touch.y-e.touches[0].clientY,dx=touch.x-e.touches[0].clientX,d=Math.abs(dy)>Math.abs(dx)?dy:dx;
  if(Math.abs(d)>8){e.preventDefault();goal=touch.g+d/(innerHeight*.35);frame()}},{passive:false});
 addEventListener('touchend',()=>{if(!touch)return;const d=goal-touch.g;goal=Math.abs(d)>.15?Math.round(touch.g)+Math.sign(d)*Math.max(1,Math.round(Math.abs(d))):Math.round(touch.g);touch=null;frame()});
 addEventListener('resize',()=>frame());
 await document.fonts?.ready;frame();
 // For checking any moment: reel.seek(p).
 window.reel={seek(p){blend=null;pos=goal=p;frame()},get pos(){return pos}};
 // A film put in front at once, with no move: for arriving with it already chosen.
 function set(j){blend=null;pos=goal=nearest(j);frame()}
 return {films,frames,rects,choose,jump,by,set,
  redraw(){frame();clips()},
  get active(){return active},get pos(){return pos},N,mod,offset};
}

// The active film's title, client and format, in the classes the way in expects: the black title on the paper, a
// white copy clipped to the picture, the client, the format twice (black and white). Placed by transform only.
export function titles(parent,{cls='',base=100}={}){
 const ink=document.createElement('p');ink.className='title ink vt '+cls;ink.setAttribute('aria-hidden','true');ink.innerHTML='<span class="t"></span><span class="fmt"></span>';
 const light=document.createElement('p');light.className='title light vt '+cls;light.setAttribute('aria-hidden','true');light.innerHTML='<span class="t"></span><span class="fmt"></span>';
 const client=document.createElement('p');client.className='client';client.setAttribute('aria-hidden','true');
 parent.append(ink,light,client);
 const t={ink:ink.querySelector('.t'),light:light.querySelector('.t'),lightBox:light,fmts:[ink.querySelector('.fmt'),light.querySelector('.fmt')],client,base};
 for(const el of [t.ink,t.light])el.style.fontSize=base+'px';
 t.set=f=>{for(const el of [t.ink,t.light])el.textContent=f.title;for(const el of t.fmts)el.textContent=format(f.slug);client.textContent=f.client};
 // Title at (x,y), at a given size, wrapped within a width; returns its box on the page.
 t.place=(x,y,size,width)=>{
  const s=size/base;
  for(const el of [t.ink,t.light]){el.style.width=width?width/s+'px':'';el.style.transform=`translate(${r2(x)}px,${r2(y)}px) scale(${s})`}
  const range=document.createRange();range.selectNodeContents(t.ink);
  const lines=[...range.getClientRects()],b=t.ink.getBoundingClientRect();
  return {left:x,top:y,right:lines.length?Math.max(...lines.map(l=>l.right)):b.right,bottom:b.bottom,size};
 };
 t.meta=(cx,cy,fx,fy)=>{client.style.transform=`translate(${r2(cx)}px,${r2(cy)}px)`;for(const el of t.fmts)el.style.transform=`translate(${r2(fx)}px,${r2(fy)}px)`};
 return t;
}
export const r2=v=>Math.round(v*100)/100;
export const inset=(r,W,H)=>`inset(${r.y}px ${W-r.x-r.w}px ${H-r.y-r.h}px ${r.x}px)`;

// The index of the seven titles, in Syne: the active film at 800, the others at 400 in grey (as Mar liked it).
export function index(root,films,choose,cls=''){
 const nav=document.createElement('nav');nav.className='vindex vx '+cls;nav.setAttribute('aria-label','Films');
 const ol=document.createElement('ol');nav.append(ol);
 const items=films.map((f,j)=>{const li=document.createElement('li'),a=document.createElement('a');a.href='/films/'+f.slug+'/';a.textContent=f.title;
  a.addEventListener('click',e=>{e.preventDefault();choose(j)});li.append(a);ol.append(li);return li});
 root.append(nav);
 return {el:nav,items,set(i){items.forEach((li,j)=>{li.classList.toggle('on',j===i);li.firstChild.setAttribute('aria-current',j===i?'true':'false')})}};
}
