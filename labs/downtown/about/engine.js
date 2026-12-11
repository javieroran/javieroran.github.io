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
// settle (Frágiles): when a gesture ends (the wheel and its inertia have stopped, or the finger has lifted), the page
// goes on, in the direction it was going, to the next whole composition and rests there; it never stops between two.
export function journey({length,draw,marks=[],layout=()=>{},speed=1.9,rail=true,lag=150,settle=false}){
 let t=0,target=0,raf=0,last=0,L=length();
 const max=()=>L;
 // The page is never sent more than this far ahead of what it shows: a hard spin of the wheel cannot fly off.
 const LEAD=1.15;
 const send=x=>{target=clamp(x,Math.max(0,t-LEAD),Math.min(max(),t+LEAD));run()};
 let dir=0,rest=0;
 const land=()=>{if(!settle)return;const n=Math.floor(target+1e-4),f=target-n;
  // Within the composition's own hold (a little either side of it) it stays where it is: the last of the inertia
  // never sends it on to the next one.
  target=clamp(f<.12?n:f>.88?n+1:dir>0?n+1:n,0,max());run()};
 const later=()=>{if(!settle)return;clearTimeout(rest);rest=setTimeout(land,140)};
 function tick(now){
  const dt=Math.min(64,now-(last||now));last=now;
  const k=still?1:1-Math.exp(-dt/lag);
  t+=(target-t)*k;if(Math.abs(target-t)<.0004)t=target;
  draw(t);mark();
  raf=t===target?0:requestAnimationFrame(tick);if(!raf)last=0;
 }
 function run(){if(!raf){last=0;raf=requestAnimationFrame(tick)}}

 // Wheel and trackpad, either axis.
 addEventListener('wheel',e=>{if(e.ctrlKey)return;e.preventDefault();
  const d=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
  if(d)dir=Math.sign(d);send(target+d/(innerHeight*speed));later()},{passive:false});
 // A finger, either axis: the page follows it, and a flick carries on a little.
 let touch=null;
 addEventListener('touchstart',e=>{const p=e.touches[0];touch={x:p.clientX,y:p.clientY,t:target,axis:null,v:0,at:performance.now(),last:0}},{passive:true});
 addEventListener('touchmove',e=>{if(!touch||e.touches.length>1)return;const p=e.touches[0],dx=touch.x-p.clientX,dy=touch.y-p.clientY;
  if(!touch.axis&&Math.hypot(dx,dy)>8)touch.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';if(!touch.axis)return;
  e.preventDefault();const d=touch.axis==='x'?dx/innerWidth:dy/(innerHeight*.9),now=performance.now();
  touch.v=(d-touch.last)/Math.max(1,now-touch.at)*1000;touch.last=d;touch.at=now;
  if(touch.last0!=null&&Math.abs(d-touch.last0)>1e-4)dir=Math.sign(d-touch.last0);touch.last0=d;clearTimeout(rest);
  target=clamp(touch.t+d,0,max());run()},{passive:false});
 addEventListener('touchend',()=>{if(touch?.axis){send(target+clamp(touch.v*.22,-.7,.7));if(settle){if(Math.abs(touch.v)>.05)dir=Math.sign(touch.v);land()}}touch=null},{passive:true});
 // Keys: chapter by chapter.
 const next=d=>{const m=marks.map(x=>x.at);const c=d>0?m.find(x=>x>target+.02):[...m].reverse().find(x=>x<target-.02);return c??(d>0?max():0)};
 addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;
  const k={ArrowRight:1,ArrowDown:1,PageDown:1,' ':1,ArrowLeft:-1,ArrowUp:-1,PageUp:-1}[e.key];
  if(k){e.preventDefault();go(next(e.shiftKey&&e.key===' '?-1:k))}
  else if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:max())}});
 // A chosen chapter is reached by a glide, at most two screens a second.
 let glide=0;
 function go(x){cancelAnimationFrame(glide);x=clamp(x,0,max());const from=t,dist=Math.abs(x-from),ms=Math.max(500,dist*520),t0=performance.now();
  cancelAnimationFrame(raf);raf=0;
  const g=now=>{const u=still?1:clamp((now-t0)/ms);t=target=from+(x-from)*ease(u);draw(t);mark();if(u<1)glide=requestAnimationFrame(g)};glide=requestAnimationFrame(g)}

 // The chapter rail, as on the original About: numbers in Syne, the current one in 800.
 let bar=null,cur=-1;
 if(rail&&marks.length){bar=document.createElement('nav');bar.className='rail';bar.setAttribute('aria-label','About chapters');
  marks.forEach((m,i)=>{const b=document.createElement('button');b.type='button';b.textContent=String(i+1).padStart(2,'0');b.setAttribute('aria-label',m.label);b.onclick=()=>go(m.at);bar.append(b)});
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
 window.about={seek(x){cancelAnimationFrame(raf);raf=0;t=target=clamp(x,0,max());draw(t);mark()},get t(){return t},get length(){return L},go};
 return window.about;
}

// The site's switcher, top right, as in Selected Work and Treatment.
export function nav(){
 const n=document.createElement('nav');n.className='switch';n.setAttribute('aria-label','Site');
 n.innerHTML=switcher(ROUTES.about);document.body.append(n);return n;
}
