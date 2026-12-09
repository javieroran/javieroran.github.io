// Opening a film from Purple Cinema V02 without leaving the page.
// One number, q, runs from 0 (Selected Work) to 1 (inside the film). A spring drives it, so a reversal
// mid-way carries its momentum; the wheel and a swipe scrub it directly. Each lab only draws q.
import {format} from './purple.js';

export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const step=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)};
export const lerpRect=(a,b,t)=>({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),w:lerp(a.w,b.w,t),h:lerp(a.h,b.h,t)});
export const inset=(r,W,H)=>`inset(${r.y}px ${W-r.x-r.w}px ${H-r.y-r.h}px ${r.x}px)`;

// The film inside: its whole picture, as large as the screen allows, never cropped.
export function screen(ratio,W,H){const w=Math.min(W,H*ratio),h=w/ratio;return {x:(W-w)/2,y:(H-h)/2,w,h}}

export function cinema(view,{enter,render,leave=()=>{},stiffness=36,label='Selected Work',lines=0}){
 const root=view.L.frames[0].closest('.lab'),L=view.L;
 const back=document.createElement('a');back.className='back';back.href='#';back.textContent=label;back.tabIndex=-1;
 root.append(back);
 let q=0,v=0,target=0,raf=0,last=0,film=-1,scrub=false,timer=0,dir=1,geo=null;
 const open=()=>q>0||target>0;

 function measure(){
  const W=innerWidth,H=innerHeight,narrow=W<=760,f=L.films[film],ratio=f&&view.ratios[f.slug];
  const A={...L.rects[film]},F=screen(ratio,W,H),t=view.title;
  // The title keeps its line breaks all the way: it only travels and grows.
  const m=narrow?16:Math.max(20,W*.03),s1=narrow?Math.min(W*.15,70):Math.min(W*.1,H*.17);
  const tw=t.right-t.left,th=t.bottom-t.top,k=Math.min(s1/t.size,(W-2*m)/tw);
  const x1=narrow?m:Math.max(m,F.x+W*.04);
  const room=F.y+F.h-th*k*(narrow?.4:.55);// across the lower edge of the picture, as on the page
  const line=parseFloat(getComputedStyle(view.fmts[0]).lineHeight);
  const y1=Math.min(room,H-m-th*k-s1*.3-(2+lines)*line);// room below for the client, the format a line lower, and any lines a lab adds
  const end={x:x1,y:y1,k,right:x1+tw*k,bottom:y1+th*k};
  end.client={x:x1,y:end.bottom+s1*.3};
  const cw=view.client.offsetWidth,fw=view.fmts[0].offsetWidth;
  end.fmt={x:Math.max(x1,x1+cw-fw),y:end.client.y+line};end.clientRight=x1+cw;
  end.line=line;
  const start={fmt:pos(view.fmts[0]),client:pos(view.client)};
  geo={W,H,narrow,A,F,t,start,end,film:f,frame:L.frames[film],ratio};
 }
 function pos(el){const m=/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(el.style.transform);return m?{x:+m[1],y:+m[2]}:{x:0,y:0}}

 // Title, format and client travel together from their place on the page to their place in the film.
 geoTools();
 function geoTools(){
  view.move=(e)=>{
   const {t,end,start}=geo,dx=lerp(0,end.x-t.left,e),dy=lerp(0,end.y-t.top,e),k=lerp(1,end.k,e);
   for(const el of [view.ink,view.light])el.style.transform=`translate(${dx}px,${dy}px) scale(${k})`;
   const fx=lerp(start.fmt.x,end.fmt.x,e),fy=lerp(start.fmt.y,end.fmt.y,e);
   for(const el of view.fmts)el.style.transform=`translate(${fx}px,${fy}px)`;
   view.client.style.transform=`translate(${lerp(start.client.x,end.client.x,e)}px,${lerp(start.client.y,end.client.y,e)}px)`;
  };
 }

 function roll(){
  const frame=L.frames[film],vid=frame.querySelector('video');
  if(!vid.getAttribute('src')){vid.src=L.films[film].video;vid.preload='auto'}
  vid.play().then(()=>{const on=()=>vid.classList.add('on');vid.readyState>=3?on():vid.addEventListener('canplay',on,{once:true})},()=>{});
 }
 function tick(t){
  const dt=Math.min(.1,last?(t-last)/1000:1/60);last=t;
  if(!scrub){const a=(target-q)*stiffness-v*2*Math.sqrt(stiffness);v+=a*dt;q+=v*dt;
   if(Math.abs(target-q)<.0006&&Math.abs(v)<.002){q=target;v=0}}
  q=clamp(q);
  render(q,geo);
  back.style.opacity=step(.82,1,q);back.style.pointerEvents=q>.9?'auto':'none';back.tabIndex=q>.9?0:-1;
  if(q===target&&!scrub){raf=0;last=0;if(q===0)reset();return}
  raf=requestAnimationFrame(tick);
 }
 function run(){if(!raf){last=0;raf=requestAnimationFrame(tick)}}
 function reset(){
  leave(geo);
  const vid=L.frames[film].querySelector('video');vid.classList.remove('on');vid.pause();
  for(const el of [view.ink,view.light,...view.fmts,view.client,view.lightBox,root.querySelector('.index'),root.querySelector('.sign'),root.querySelector('.switch')])if(el){el.style.transform=el.style.opacity=el.style.color=el.style.zIndex=el.style.clipPath='';}
  root.classList.remove('inside');film=-1;geo=null;L.redraw();
  root.querySelector('.index li.on a')?.focus({preventScroll:true});
 }
 function go(j){
  if(open())return;
  film=j;measure();roll();root.classList.add('inside');
  enter(geo);target=1;history.pushState({film:L.films[j].slug},'','#'+L.films[j].slug);run();
  setTimeout(()=>{if(target===1)back.focus({preventScroll:true})},700);
 }
 function close(){if(!open())return;if(history.state?.film)history.back();else{target=0;run()}}
 addEventListener('popstate',()=>{if(open()&&!history.state?.film){target=0;run()}});
 back.addEventListener('click',e=>{e.preventDefault();close()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&open())close()});
 // Inside, the wheel and the finger scrub the same move; letting go finishes it whichever way it was going.
 function release(){scrub=false;target=dir<0?(q<.82?0:1):(q>.18?1:0);if(target===0&&history.state?.film)history.back();run()}
 addEventListener('wheel',e=>{if(!open()||e.ctrlKey)return;e.preventDefault();scrub=true;v=0;
  const d=(e.deltaY||e.deltaX)*(e.deltaMode===1?16:1);dir=Math.sign(d)||dir;q=clamp(q+d/(innerHeight*1.4));run();
  clearTimeout(timer);timer=setTimeout(release,160)},{passive:false});
 let touch=null;
 addEventListener('touchstart',e=>{if(open())touch={y:e.touches[0].clientY,q}},{passive:true});
 addEventListener('touchmove',e=>{if(!touch)return;const d=touch.y-e.touches[0].clientY;if(Math.abs(d)>6){e.preventDefault();scrub=true;v=0;dir=Math.sign(d)||dir;q=clamp(touch.q+d/(innerHeight*.9));run()}},{passive:false});
 addEventListener('touchend',()=>{if(touch&&scrub)release();touch=null});
 addEventListener('resize',()=>{if(open()&&film>=0){L.redraw();measure();enter(geo);render(q,geo)}});
 // For checking a transition frame by frame: open(j) then seek(0…1). Not used by the page itself.
 const api={go,close,seek(x){cancelAnimationFrame(raf);raf=0;q=target=clamp(x);v=0;render(q,geo);back.style.opacity=step(.82,1,q);if(q===0)reset()},get q(){return q},get open(){return open()}};
 window.cinema=api;
 return api;
}
export {format};
