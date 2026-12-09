// Purple Cinema V02: one source for the V02 lab and for the transition labs built on it.
import {lab,between} from '../core.js';

// Active picture of each master, measured frame by frame with the bars excluded (width × height in pixels).
export const MASTER={'no-es-un-lugar':[1534,1080],'just-ball':[1573,1080],'for-hemma':[1920,816],'altius':[1920,1080],'meet-cycle':[1920,1080],'the-del-pieros':[1559,1080],'where-dreams-find-their-way':[1550,1080]};
export const RATIOS=Object.fromEntries(Object.entries(MASTER).map(([k,[w,h]])=>[k,w/h]));
const TALLEST=Math.min(...Object.values(RATIOS));
export const format=slug=>RATIOS[slug].toFixed(2)+' : 1';

// Title size on the page, shared with the transitions.
export const titleSize=(W,H,narrow)=>narrow?Math.min(W*.13,64):Math.min(W*.088,H*.15);

// An ellipse whose centre is off the page to the left: the active film is its rightmost point.
const ANGLE=[0,27,49,66,80],FADE=[1,.5,.24,.1,0],SIZE=[.62,.3,.19,.13,.1];
export function place(d,{W,H,narrow,ratio}){
 return between(d,k=>{
  const n=Math.min(4,Math.abs(k)),s=Math.sign(k),a=ANGLE[n]*Math.PI/180;
  if(!narrow){
   const h0=Math.min(H*.66,W*.66/ratio),h=n?H*SIZE[n]:h0,w=h*ratio;
   const right=W*.53-W*.86*(1-Math.cos(a)),cy=H*.5+s*H*.6*Math.sin(a);
   return {x:right-w,y:cy-h/2,w,h,o:FADE[n],rot:s*n*1.6};
  }
  // Phone: the same wheel, but the films below the active one wait under a clear band,
  // so the title, the client and the format are read on paper, never over another film.
  const cy0=H*.3,h0=Math.min(W*.92/ratio,H*.36),h=n?H*[0,.15,.1,.07,.05][n]:h0,w=h*ratio;
  const right=W*.84-W*.9*(1-Math.cos(a));let cy=cy0+s*H*.42*Math.sin(a);
  if(s>0){
   const size=titleSize(W,H,true),lowest=cy0+Math.min(W*.92/TALLEST,H*.36)/2;
   const band=size*1.25+size*.3+2*16.5+22,first=cy0+H*.42*Math.sin(ANGLE[1]*Math.PI/180)-H*.15/2;
   cy+=Math.max(0,lowest+band-first);
  }
  return {x:right-w,y:cy-h/2,w,h,o:FADE[n],rot:s*n*1.6};
 });
}

export const MARKUP=`<h1 class="sr">Mar del Corral — View Films</h1>
 <p class="title ink" aria-hidden="true"><span class="t"></span><span class="fmt"></span></p>
 <div class="stage" aria-hidden="true"></div>
 <p class="title light" aria-hidden="true"><span class="t"></span><span class="fmt"></span></p>
 <p class="client" aria-hidden="true"></p>
 <nav aria-label="Films"><ol class="index"></ol></nav>
 <div class="sign" aria-label="Mar del Corral" role="img"><img alt="" src="/assets/MAR-DEL.png"><img alt="" src="/assets/CORRAL.png"></div>`;

export async function purple(root,{onOpen=null,blocked=()=>false,onFrame=()=>{}}={}){
 root.insertAdjacentHTML('afterbegin',MARKUP);
 const ink=root.querySelector('.title.ink .t'),light=root.querySelector('.title.light .t'),lightBox=root.querySelector('.title.light');
 const fmts=[...root.querySelectorAll('.title .fmt')],client=root.querySelector('.client');
 const view={ink,light,lightBox,fmts,client,size:0,ratios:RATIOS};
 function set(f){
  for(const el of [ink,light])el.textContent=f.title;
  for(const el of fmts)el.textContent=format(f.slug);
  client.textContent=f.client;
 }
 // The title starts inside the picture and runs out onto the paper; the white copy is clipped to the picture.
 function frame(ctx){
  const {active,rects,W,H,narrow}=ctx,r=rects[active];if(!r)return;
  const m=narrow?16:Math.max(20,W*.02),start=r.x+r.w*(narrow?.42:.6),room=W-start-m-(narrow?0:Math.min(W*.16,220)+W*.02);
  const size=view.size=titleSize(W,H,narrow);
  for(const el of [ink,light]){el.style.fontSize=size+'px';el.style.left=start+'px';el.style.width=room+'px';el.style.top=(narrow?r.y+r.h-size*.55:r.y+r.h*.58)+'px'}
  // Where the letters really end (the box is wider than the text).
  const range=document.createRange();range.selectNodeContents(ink);
  const lines=[...range.getClientRects()],right=Math.max(...lines.map(l=>l.right)),bottom=ink.getBoundingClientRect().bottom;
  const line=parseFloat(getComputedStyle(fmts[0]).lineHeight),cx=narrow?start:r.x+r.w+W*.02;
  // The client keeps its place under the title; the format takes the line below it, flush with the client's right end.
  const row=bottom+size*.3,fw=fmts[0].offsetWidth,fx=Math.max(cx,cx+client.offsetWidth-fw),fy=row+line;
  client.style.transform=`translate(${cx}px,${row}px)`;
  for(const el of fmts)el.style.transform=`translate(${fx}px,${fy}px)`;
  view.title={left:start,top:parseFloat(ink.style.top),right,bottom,size};
  lightBox.style.clipPath=`inset(${r.y}px ${W-r.x-r.w}px ${H-r.y-r.h}px ${r.x}px)`;
  onFrame(ctx);
 }
 view.L=await lab({root,place,ratios:RATIOS,cut:'flash',onActive:(i,f)=>set(f),onFrame:frame,onOpen,blocked});
 return view;
}
