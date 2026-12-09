// The score: a montage written shot by shot, by hand. Shared by Lab D (photographs only) and Lab E (photographs,
// film stills and fragments of Mar's films). Nothing here decides a composition: every shot lists exactly which
// images are on the page, where, how large, and for how long. The engine only cuts.
//
// A shot: {ms, els:[{k, src, d, m, play}]}
//   k     the element's name. An element with the same name and source in the next shot stays exactly as it is
//         (same node, same place unless the shot moves it): that is how one image stays while the others change,
//         and how a frozen frame of a film comes to life without the slightest jump.
//   src   {p: photo number} | {s: 'film/still'} | {v: clip, t: seconds} (a frame of the film, held)
//   d, m  desktop and phone placement: 'full' (to the edges), 'scope' (the film's full width, on black),
//         or [x in vw, y in vh, width in vw]. The height is always the image's own proportion.
//   play  [in, out] in seconds of the clip: the held frame plays from in to out, then holds its last frame.
import {photo} from './manifesto.js';

export const CLIPS={
 jb:'/media/films/just-ball/clip-1080.mp4',
 mc:'/media/films/meet-cycle/clip-1080.mp4',
 no:'/media/films/no-es-un-lugar/clip-1080.mp4',
 fh:'/media/films/for-hemma/clip-1080.mp4',
 wd:'/media/films/where-dreams-find-their-way/clip-1080.mp4',
};
// The local server cannot seek inside a file it streams, so each clip is read once and played from memory.
const blobs=new Map();
const clip=k=>{if(!blobs.has(k))blobs.set(k,fetch(CLIPS[k]).then(r=>r.blob()).then(b=>URL.createObjectURL(b)));return blobs.get(k)};
export const warmClips=keys=>keys.forEach(clip);

const sig=src=>src.p!=null?'p'+src.p:src.s?'s'+src.s:'v'+src.v;
function node(cat,src){
 if(src.p!=null){const im=photo(cat,src.p,'60vw');return {el:im,ratio:+im.dataset.ratio,ready:im.decode().catch(()=>{})}}
 if(src.s){const im=new Image();im.alt='';im.decoding='async';im.src=`/media/films/${src.s}.webp`;
  const n={el:im,ratio:1.5};n.ready=im.decode().catch(()=>{}).then(()=>{n.ratio=im.naturalWidth/im.naturalHeight||1.5});return n}
 const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.setAttribute('aria-hidden','true');
 const n={el:v,ratio:16/9,video:true};
 n.ready=clip(src.v).then(url=>new Promise(res=>{v.src=url;v.onloadeddata=()=>{n.ratio=v.videoWidth/v.videoHeight;v.currentTime=src.t??0;v.onseeked=()=>res()}}));
 return n;
}

export function score(screen,{cat,shots,still:quiet}){
 const narrow=()=>innerWidth<=760;
 let live=new Map(),pos=-1,timer=null,paused=quiet,serial=0,watch=0;
 const api={get pos(){return pos},get paused(){return paused},total:shots.length,onshow:null};
 const at=i=>shots[((i%shots.length)+shots.length)%shots.length];
 function prepare(i){
  const shot=at(i),made=new Map(),waits=[];
  for(const e of shot.els){
   const old=live.get(e.k);
   if(old&&old.sig===sig(e.src)){made.set(e.k,old);continue}
   const n=node(cat,e.src);n.sig=sig(e.src);made.set(e.k,n);waits.push(n.ready);
  }
  return {i,shot,made,ready:Promise.all(waits)};
 }
 function place(n,e){
  const W=innerWidth,H=innerHeight,b=narrow()?(e.m??e.d):e.d,s=n.el.style;
  let mode=b;
  // A film on a phone is never cropped to fill the screen: it keeps its whole frame, across the full width.
  if(n.video&&b==='full'&&narrow())mode='scope';
  if(mode==='full'){Object.assign(s,{left:0,top:0,width:W+'px',height:H+'px',objectFit:'cover'});return}
  if(mode==='scope'){const h=W/n.ratio;Object.assign(s,{left:0,top:(H-h)/2+'px',width:W+'px',height:h+'px',objectFit:'cover'});return}
  let [x,y,w]=b;let pw=w/100*W,ph=pw/n.ratio;
  // On a screen shorter than the one the shot was written for, the image keeps its place and its proportions, and fits.
  const room=H*.95-y/100*H;if(ph>room){ph=room;pw=ph*n.ratio}
  Object.assign(s,{left:x/100*W+'px',top:y/100*H+'px',width:pw+'px',height:ph+'px',objectFit:'cover'});
 }
 function render(p){
  const {shot,made}=p;
  const full=shot.els.some(e=>{const b=narrow()?(e.m??e.d):e.d;return b==='full'||b==='scope'});
  screen.dataset.bg=shot.els.some(e=>(narrow()?(e.m??e.d):e.d)==='scope'||(narrow()&&made.get(e.k).video&&e.d==='full'))?'black':full?'full':'paper';
  const keep=new Set(made.values());
  for(const n of live.values())if(!keep.has(n)){if(n.video)n.el.pause();n.el.remove()}
  for(const e of shot.els){const n=made.get(e.k);place(n,e);screen.append(n.el);n.e=e}
  live=made;
  // The film moves only where the score says so.
  cancelAnimationFrame(watch);
  for(const e of shot.els){const n=made.get(e.k);if(!n.video)continue;
   if(e.play&&!paused){if(Math.abs(n.el.currentTime-e.play[0])>.04)n.el.currentTime=e.play[0];n.el.play().catch(()=>{});n.out=e.play[1]}
   else{n.el.pause();n.out=null;
    // A held frame: where the score says. A frame that has just finished playing is held where it stopped.
    const t=e.play?e.play[0]:e.src.t;if(t!=null&&Math.abs(n.el.currentTime-t)>.15)n.el.currentTime=t}}
  const stopAtOut=()=>{for(const n of live.values())if(n.video&&n.out!=null&&n.el.currentTime>=n.out){n.el.pause();n.out=null}watch=requestAnimationFrame(stopAtOut)};
  watch=requestAnimationFrame(stopAtOut);
 }
 let warmed=null;
 function schedule(){clearTimeout(timer);if(paused||document.hidden||pos<0)return;
  warmed=prepare(pos+1);timer=setTimeout(()=>show(pos+1),at(pos).ms)}
 async function show(i){clearTimeout(timer);const t=++serial;
  const p=warmed?.i===i?warmed:prepare(i);warmed=null;await p.ready;if(t!==serial)return;
  pos=i;render(p);api.onshow?.(i);schedule()}
 api.show=show;
 api.step=d=>show(pos+d);
 api.toggle=()=>{paused=!paused;for(const n of live.values())if(n.video){if(paused)n.el.pause();else if(n.out!=null)n.el.play().catch(()=>{})}schedule();return paused};
 addEventListener('resize',()=>{for(const n of live.values())if(n.e)place(n,n.e)});
 document.addEventListener('visibilitychange',schedule);
 let touchY,wheelAt=-Infinity;
 addEventListener('touchstart',e=>{touchY=e.touches[0].clientY},{passive:true});
 addEventListener('touchend',e=>{const d=touchY-e.changedTouches[0].clientY;if(Math.abs(d)>45)api.step(Math.sign(d))},{passive:true});
 addEventListener('wheel',e=>{const now=performance.now();if(e.ctrlKey||Math.abs(e.deltaY)<14||now-wheelAt<440)return;wheelAt=now;api.step(Math.sign(e.deltaY))},{passive:true});
 addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();api.step(e.key==='ArrowRight'?1:-1)}});
 return api;
}
