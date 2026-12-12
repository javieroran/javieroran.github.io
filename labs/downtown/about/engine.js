// The way through the three About labs. One horizontal journey measured in screens (t), driven by the wheel, the
// trackpad, a finger in either direction, the arrow keys and the chapter rail.
// Calm on purpose: the wheel moves the page at Treatment's approved pace (one screen per 1.9 screens of wheel), the
// page never runs more than about a screen ahead of what is shown, it eases towards where you sent it, and it never
// moves by itself (no resting points that pull). Time to look comes from the compositions: each lab holds a
// composition still for part of its stretch (see dwell), so the wheel keeps working but nothing slides away.
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
export const step=(a,b,t)=>clamp((t-a)/(b-a));
export const still=matchMedia('(prefers-reduced-motion: reduce)').matches;

// Chapters rest at whole numbers. Of each stretch between two of them, the share `hold` (split around both ends) is
// still; the rest is one eased move. dwell(2.1) is 2, dwell(2.5) is 2.5, dwell(2.9) is 3.
export function dwell(t,hold=.4){
 const n=Math.floor(t),f=t-n;
 return n+ease(clamp((f-hold/2)/(1-hold)));
}

// The page is measured with its own type, never with a fallback: wait for the faces the labs use, and measure again
// if a face arrives later.
export function fonts(){
 return Promise.all(["400 64px 'Libre Caslon Text'","italic 400 64px 'Libre Caslon Text'","400 16px Syne","800 64px Syne"].map(f=>document.fonts.load(f).catch(()=>{})));
}

import {ROUTES,switcher} from '../routes.js';

// lag: how long the page takes to catch up with the hand (ms); About keeps its calm 150.
// touch: screens of finger for one unit of the page; flick: how far a flick carries on (About keeps .9 and .22).
export function journey({length,draw,marks=[],layout=()=>{},speed=1.9,rail=true,lag=150,touch:TU=.9,flick=.22,cut=false,step=false,stepMs=1400,rest=null,tap=null,hand=null,manual=false}){
 let t=0,target=0,raf=0,last=0,L=length();
 const max=()=>L;
 // The page is never sent more than this far ahead of what it shows: a hard spin of the wheel cannot fly off.
 const LEAD=1.15;
 const send=x=>{target=clamp(x,Math.max(0,t-LEAD),Math.min(max(),t+LEAD));run()};
 function tick(now){
  const dt=Math.min(64,now-(last||now));last=now;
  const k=still?1:1-Math.exp(-dt/lag);
  t+=(target-t)*k;if(Math.abs(target-t)<.0004)t=target;
  draw(t);mark();
  raf=t===target?0:requestAnimationFrame(tick);if(!raf)last=0;
 }
 function run(){if(!raf){last=0;raf=requestAnimationFrame(tick)}}

 // Wheel and trackpad, either axis.
 addEventListener('wheel',e=>{if(e.ctrlKey)return;e.preventDefault();halt();
  const d=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
  if(manual)return;if(step){wheelStep(d);return}
  send(target+d/(innerHeight*speed))},{passive:false});
 // step: one gesture, one whole composition (Fragile). A flick of the wheel or trackpad sends the page to the next
 // whole number and plays the way there on its own; the rest of that gesture (a trackpad's inertia) is let go, so one
 // gesture never carries past one composition.
 // A new gesture is told from the last one only by a pause in the wheel or a turn of direction: a scroll held down, or
 // a trackpad's long inertia, is one gesture and moves one composition, never more. A new gesture counts even while
 // the page is still on its way (it goes on one more).
 let acc=0,lastW=0,lockW=false,dir=0;
 function wheelStep(d){const now=performance.now(),sg=Math.sign(d);
  if(now-lastW>160||sg!==dir){acc=0;lockW=false}
  lastW=now;dir=sg;
  if(lockW)return;acc+=d;if(Math.abs(acc)>10){lockW=true;acc=0;by(sg)}}
 function by(d){hand?.();go(Math.round(gliding?gTo:target)+d)}
 // A finger, either axis: the page follows it, and a flick carries on a little.
 let touch=null;
 addEventListener('touchstart',e=>{if(manual)return;halt();const p=e.touches[0];touch={x:p.clientX,y:p.clientY,t:target,axis:null,v:0,at:performance.now(),last:0}},{passive:true});
 addEventListener('touchmove',e=>{if(!touch||e.touches.length>1)return;const p=e.touches[0],dx=touch.x-p.clientX,dy=touch.y-p.clientY;
  if(!touch.axis&&Math.hypot(dx,dy)>8)touch.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';if(!touch.axis)return;
  if(step){e.preventDefault();touch.d=touch.axis==='x'?dx:dy;return}
  e.preventDefault();const d=touch.axis==='x'?dx/(innerWidth*TU/.9):dy/(innerHeight*TU),now=performance.now();
  touch.v=(d-touch.last)/Math.max(1,now-touch.at)*1000;touch.last=d;touch.at=now;
  target=clamp(touch.t+d,0,max());run()},{passive:false});
 addEventListener('touchend',()=>{if(step){if(touch?.axis&&Math.abs(touch.d||0)>20)by(Math.sign(touch.d));touch=null;return}
  if(touch?.axis)send(target+(performance.now()-touch.at<90?clamp(touch.v*flick,-flick*3.2,flick*3.2):0));touch=null},{passive:true});
 // Keys: chapter by chapter.
 const next=d=>{const m=marks.map(x=>x.at);const c=d>0?m.find(x=>x>target+.02):[...m].reverse().find(x=>x<target-.02);return c??(d>0?max():0)};
 addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;
  const k={ArrowRight:1,ArrowDown:1,PageDown:1,' ':1,ArrowLeft:-1,ArrowUp:-1,PageUp:-1}[e.key];
  if(k){e.preventDefault();hand?.();go(next(e.shiftKey&&e.key===' '?-1:k))}
  else if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:max())}});
 // A chosen chapter is reached by a glide, at most two screens a second.
 let glide=0,gliding=false,gTo=0;
 // A chosen chapter is a glide that speeds up as it goes; the hand takes the page back at once. A turn of the wheel, a
 // finger or a press anywhere but on the numbers stops the glide where it is, and from there the page is the hand's.
 function halt(){if(!gliding||step)return;cancelAnimationFrame(glide);gliding=false;target=t;mark()}
 addEventListener('pointerdown',e=>{if(!e.target.closest?.('.rail'))halt()},{passive:true});
 // In step mode the way between two compositions takes the same time whoever sends it, at an even pace (the page's own
 // draw gives it its S), and the page says when it has come to rest.
 function go(x){cancelAnimationFrame(glide);x=clamp(x,0,max());const from=t,dist=Math.abs(x-from),ms=step?stepMs*Math.max(.35,Math.min(dist,1)):Math.max(500,dist*520),t0=performance.now();
  cancelAnimationFrame(raf);raf=0;gliding=true;gTo=x;
  const g=now=>{const u=still?1:clamp((now-t0)/ms);t=target=from+(x-from)*(step?u:ease(u));draw(t);mark();if(u<1)glide=requestAnimationFrame(g);else{gliding=false;rest?.(t)}};glide=requestAnimationFrame(g)}
 if(step&&!manual)addEventListener('click',e=>{if(e.target.closest('a,button,nav,header,.rail,.switch,[role=button]'))return;
  if(tap?.(e))return;by(e.clientX>innerWidth*.35?1:-1)});

 // manual: the page moves only when told to (by, go, the numbers and the keys); the wheel and the finger do nothing.
 // cut: a chosen number two or more chapters away goes straight to it, without the glide through everything between;
 // the one just before or after the current one is reached by its glide, as Next does (Fragile).
 function jump(x){cancelAnimationFrame(glide);cancelAnimationFrame(raf);raf=0;gliding=false;t=target=clamp(x,0,max());draw(t);mark();rest?.(t)}
 // The chapter rail, as on the original About: numbers in Syne, the current one in 800.
 let bar=null,cur=-1;
 if(rail&&marks.length){bar=document.createElement('nav');bar.className='rail';bar.setAttribute('aria-label','About chapters');
  marks.forEach((m,i)=>{const b=document.createElement('button');b.type='button';b.textContent=String(i+1).padStart(2,'0');b.setAttribute('aria-label',m.label);b.onclick=()=>{hand?.();cut&&Math.abs(m.at-Math.round(gliding?gTo:t))>1?jump(m.at):go(m.at)};bar.append(b)});
  document.body.append(bar)}
 // A chapter is the current one from the moment its first thing is half a screen from the left edge, but never
 // before the page is halfway from the chapter before it: on a wide, low window the second chapter can already be
 // in the left half of the first screen, and the page must still begin on chapter 01. So the page at rest is on 01,
 // and each number, chosen, is the current one where its glide ends.
 function mark(){if(!bar)return;let i=0;marks.forEach((m,j)=>{if(j&&t>=Math.max(m.at-.5,(marks[j-1].at+m.at)/2)-1e-6)i=j});if(i===cur)return;cur=i;
  [...bar.children].forEach((b,j)=>b.setAttribute('aria-current',String(j===i)));document.body.dataset.chapter=marks[i].label}

 const remeasure=()=>{const f=L?t/L:0;layout();L=length();t=target=clamp(f*L,0,L);draw(t);mark()};
 addEventListener('resize',remeasure);document.fonts.addEventListener?.('loadingdone',remeasure);
 layout();L=length();draw(0);mark();
 window.about={seek(x){cancelAnimationFrame(raf);raf=0;t=target=clamp(x,0,max());draw(t);mark()},get t(){return t},get length(){return L},go,by,get gliding(){return gliding}};
 return window.about;
}

// The site's switcher, top right, as in Selected Work and Treatment.
export function nav(){
 const n=document.createElement('nav');n.className='switch';n.setAttribute('aria-label','Site');
 n.innerHTML=switcher(ROUTES.about);document.body.append(n);return n;
}
