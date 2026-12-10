// Mirilla (enter/1) as an engine for its refined variations (enter/1a, 1b, 1c). Lab 1 itself is not touched and keeps
// its own copy, so the two can be compared. The same machinery, with these changes:
//  - the hole is drawn into two identical <clipPath>s and the room flips from one to the other on every change: Safari
//    (WebKit) does not always repaint an HTML element when the contents of the clipPath it uses change, but it always
//    does when the reference itself changes;
//  - the hole can hold a circle as well as the letters (opts.lens), so a variation can open a peephole of its own;
//  - a click on the name itself goes through the letters too (in lab 1 it followed the link without the transition);
//  - opts.tapAnywhere: on a phone, a tap anywhere on the picture goes in;
//  - opts.laid(rect) is told where the name is whenever it is set; opts.phase(u) follows the way in (u 0 → 1) and the
//    way back (1 → 0); body.press is on while the hand presses.
import {STYLE,MARKUP,corte,behind,choose,leaving,returning,ease,tween,clamp,reduced} from './corte.js';
export {ease,tween,clamp,reduced};

const CSS=`
.room{position:fixed;inset:0;z-index:4;pointer-events:none;overflow:hidden;background:var(--ink)}
.inside{position:absolute;inset:0;will-change:transform}
.behind{position:absolute;inset:0;width:100%;height:100%;border:0;opacity:0;transition:opacity .5s ease;pointer-events:none;background:transparent}
.behind.here.ready{opacity:1}
.peep{position:fixed;left:0;top:0;width:100%;height:100%;z-index:5;pointer-events:none;overflow:visible}
.peep .rim{fill:none;stroke:var(--ink);stroke-width:1.1px;vector-effect:non-scaling-stroke;transition:opacity .3s}
.word{color:transparent}
.word .bl{display:inline-block;width:0;height:0}
.card{justify-content:flex-start;padding-top:max(17vh,120px)}
body.going .edit,body.going .cap,body.going .count,body.going .sign,body.going .cut{opacity:0;transition:opacity .3s}
@media (max-width:760px){.card{padding-top:20vh}}`;

export async function mirilla(o={}){
 document.getElementById('corte').textContent=STYLE+CSS;
 const hole=id=>`<clipPath id="${id}" clipPathUnits="userSpaceOnUse"><text class="ht"></text><circle class="hc" r="0"></circle></clipPath>`;
 document.body.insertAdjacentHTML('afterbegin',MARKUP+`<div class="room" aria-hidden="true"><div class="inside"></div></div>
<svg class="peep" aria-hidden="true"><defs>${hole('holeA')}${hole('holeB')}</defs>${o.under||''}<text class="rim"></text><circle class="rim rimc" r="0"></circle>${o.over||''}</svg>`+(o.markup||''));
 const room=document.querySelector('.room'),inside=room.querySelector('.inside'),word=document.querySelector('.word');
 const texts=[...document.querySelectorAll('.ht'),document.querySelector('text.rim')];
 const circles=[...document.querySelectorAll('.hc'),document.querySelector('.rimc')];
 const W=()=>innerWidth,H=()=>innerHeight,narrow=()=>W()<=760;
 const back=returning();
 let C=null,going=false,lines=[],font='',spacing='0px',loadT=0,base=0,px=.5,py=.5,here=null,flip=0,lensK=1,last=[1,[0,0],0];
 const api={get C(){return C},get going(){return going},word,room,W,H,narrow,draw:()=>pose(...last),rect:null};

 function clip(){flip^=1;const v=`url(#hole${flip?'A':'B'})`;room.style.clipPath=v;room.style.webkitClipPath=v}
 function setWord(){
  const label=word.textContent||'';if(!label)return;
  word.innerHTML=(narrow()?label.split(' '):[label]).map(p=>`<span class="ln">${p}</span><i class="bl"></i>`).join(' ');
  lay();
 }
 function lay(){
  const cs=getComputedStyle(word);font=`800 ${cs.fontSize} Syne`;spacing=cs.letterSpacing;
  lines=[...word.querySelectorAll('.ln')].map(s=>({t:s.textContent,x:s.getBoundingClientRect().left,y:s.nextElementSibling.getBoundingClientRect().bottom}));
  const ts=lines.map(l=>`<tspan x="${l.x.toFixed(1)}" y="${l.y.toFixed(1)}">${l.t}</tspan>`).join('');
  for(const t of texts){t.innerHTML=ts;t.style.font=font;t.style.letterSpacing=spacing}
  // The ink of the name, line by line (the box of the <a> is taller than its letters).
  const rs=[...word.querySelectorAll('.ln')].map(s=>s.getBoundingClientRect());
  const r=word.getBoundingClientRect(),fs=parseFloat(cs.fontSize);
  const top=Math.min(...lines.map(l=>l.y))-fs*.72,bottom=Math.max(...lines.map(l=>l.y));
  api.rect={left:Math.min(...rs.map(q=>q.left)),right:Math.max(...rs.map(q=>q.right)),top,bottom,size:fs};
  base=(r.top+r.bottom)/2-H()/2;
  o.laid?.(api.rect);
  if(!going)pose(1);
 }
 // What the letters (and the lens) show: the section, its middle behind the name, moved a little by the hand.
 function pose(s,P=[0,0],settle=0){
  last=[s,P,settle];
  const k=1-settle,tx=k*(.5-px)*46,ty=k*(base+(.5-py)*34);
  inside.style.transform=`translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px)`;
  const T=s===1?'':`translate(${P[0]} ${P[1]}) scale(${s}) translate(${-P[0]} ${-P[1]})`;
  for(const t of texts)T?t.setAttribute('transform',T):t.removeAttribute('transform');
  const L=o.lens?.()||null;
  for(const c of circles){
   if(L&&L.r*lensK>.5){c.setAttribute('cx',L.x.toFixed(1));c.setAttribute('cy',L.y.toFixed(1));c.setAttribute('r',(L.r*lensK).toFixed(1))}
   else c.setAttribute('r','0');
  }
  o.posed?.(L,lensK);
  clip();
 }
 function deep(){
  const k=4,w=Math.ceil(W()/k),h=Math.ceil(H()/k),c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');g.scale(1/k,1/k);g.font=font;if('letterSpacing' in g)g.letterSpacing=spacing;
  for(const l of lines)g.fillText(l.t,l.x,l.y);
  const a=g.getImageData(0,0,w,h).data,D=new Float32Array(w*h),I=1e9;
  for(let i=0;i<w*h;i++)D[i]=a[i*4+3]>128?I:0;
  const at=(x,y)=>x<0||y<0||x>=w||y>=h?0:D[y*w+x];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(D[i])D[i]=Math.min(D[i],at(x-1,y)+1,at(x,y-1)+1,at(x-1,y-1)+1.414,at(x+1,y-1)+1.414)}
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;if(D[i])D[i]=Math.min(D[i],at(x+1,y)+1,at(x,y+1)+1,at(x+1,y+1)+1.414,at(x-1,y+1)+1.414)}
  let best=0,bi=0;for(let i=0;i<w*h;i++)if(D[i]>best){best=D[i];bi=i}
  const P=[(bi%w+.5)*k,(Math.floor(bi/w)+.5)*k],d=Math.max(2,best*k);
  const far=Math.max(...[[0,0],[W(),0],[0,H()],[W(),H()]].map(([x,y])=>Math.hypot(x-P[0],y-P[1])));
  return {P,smax:far/d*1.15};
 }
 function room4(i){
  clearTimeout(loadT);
  loadT=setTimeout(()=>{here=behind(inside,C.to(i));choose(here,C.to(i));here.ready.then(()=>here.classList.add('ready'))},back?0:380);
 }
 const zoom=(smax,u)=>Math.exp(Math.log(smax)*u);
 const rims=on=>document.querySelectorAll('.peep .rim').forEach(r=>r.style.opacity=on?'':0);
 async function go(href,i){
  if(going)return;going=true;C.lock(true);document.body.classList.add('going');document.body.classList.remove('press');
  here=behind(inside,href);choose(here,href);
  await Promise.race([here.ready,new Promise(r=>setTimeout(r,1200))]);here.classList.add('ready');
  const {P,smax}=deep();rims(false);
  await tween(1150,u=>{const e=ease(u);lensK=1-clamp(u/.3);o.phase?.(u);pose(zoom(smax,e),P,e)});
  leaving(i);location.href=href;
 }
 async function out(){
  going=true;C.lock(true);document.body.classList.add('going');
  const {P,smax}=deep();rims(false);lensK=0;o.phase?.(1);
  pose(smax,P,1);
  if(here){await Promise.race([here.ready,new Promise(r=>setTimeout(r,1500))]);here.classList.add('ready')}
  await tween(1100,u=>{const e=ease(1-u);lensK=clamp((u-.7)/.3);o.phase?.(1-u);pose(zoom(smax,e),P,e)});
  lensK=1;o.phase?.(0);rims(true);going=false;document.body.classList.remove('going');C.lock(false);pose(1);
 }
 api.go=()=>go(C.to(C.cur),C.cur);

 addEventListener('pointermove',e=>{px=e.clientX/W();py=e.clientY/H();if(!going)pose(1)},{passive:true});
 addEventListener('pointerdown',e=>{if(!going&&e.button===0&&!e.target.closest('.edit,.sign'))document.body.classList.add('press')});
 addEventListener('pointerup',()=>document.body.classList.remove('press'));
 addEventListener('pointercancel',()=>document.body.classList.remove('press'));
 // The name is a link: a click on it goes through the letters as well.
 word.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();api.go()});
 C=await corte({cards:false,go,tapAnywhere:o.tapAnywhere!==false,start:()=>back?.i??0,
  shown:i=>{setWord();room4(i);o.shown?.(i)},fitted:()=>setWord()});
 if(back){here=behind(inside,C.to(back.i));choose(here,C.to(back.i));out()}
 addEventListener('pageshow',e=>{if(e.persisted&&going)out()});
 return api;
}
