// Raccord (labs enter/1b-r1 and 1b-r2): the Mirilla engine (mirilla.js, untouched, it runs the Home) with one change.
// When the frame on the Home is a frame of a film, the way in no longer leaves that picture behind: the picture is
// carried to the exact place, and the exact size, its film has in View Films, which is already waiting behind the
// letters with that film chosen. The picture lands as that film's frame, and the page then becomes View Films
// itself. The way back (Back from View Films) is the same move reversed. It is the way in to Inside the Film run
// backwards: there a frame of the reel grows to the whole room; here the whole room comes down to its frame.
//  opts.raccord: 'through'  — the letters open as they always have, the room of View Films pours in through them,
//                              and the picture, cut by the opening letters, comes down to its frame; as it lands the
//                              letters close in it and it is whole (1b-r1);
//                'carried'  — the letters stay in the picture, at its scale, and go down with it; View Films opens
//                              around the picture as it recedes, and the letters close as it lands (1b-r2).
// The picture is drawn on a canvas for the move: the still on the Home, cut by the letters, so that the first frame
// of the move is exactly the Home. Anything other than a film (a photograph, a card) goes in as before.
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

 // While the picture flies, the room of View Films is whole under it (the canvas carries the letters).
 let flying=false;
 function clip(){if(flying){room.style.clipPath=room.style.webkitClipPath='none';return}flip^=1;const v=`url(#hole${flip?'A':'B'})`;room.style.clipPath=v;room.style.webkitClipPath=v}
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
  const F=C.S[i]?.kind==='film'&&!reduced?await flight(i,href):null;
  if(F){
   await tween(1500,u=>{lensK=0;o.phase?.(u);pose(1,P,ease(u));F.draw(u,P)});
   await F.land();
  }else await tween(1150,u=>{const e=ease(u);lensK=1-clamp(u/.3);o.phase?.(u);pose(zoom(smax,e),P,e)});
  leaving(i);location.href=href;
 }
 async function out(i=back?.i){
  // (also after the browser brings the Home back from its cache, where the picture was left landed)
  flying=false;cv.style.display='none';cv.style.opacity=1;
  going=true;C.lock(true);document.body.classList.add('going');
  const {P,smax}=deep();rims(false);lensK=0;o.phase?.(1);
  // a film: View Films stays whole on the screen (as it was a moment ago) until its frame can be found
  const film=i!=null&&C.S[i]?.kind==='film'&&!reduced&&!!here;if(film)flying=true;
  pose(smax,P,1);
  if(here){await Promise.race([here.ready,new Promise(r=>setTimeout(r,1500))]);here.classList.add('ready')}
  const F=film?await flight(i,C.to(i)):null;
  if(!F&&flying){flying=false;pose(smax,P,1)}
  if(F){
   pose(1,P,1);await F.rise(P);
   await tween(1500,u=>{const v=1-u;o.phase?.(v);pose(1,P,ease(v));F.draw(v,P)});
   F.done();
  }else await tween(1100,u=>{const e=ease(1-u);lensK=clamp((u-.7)/.3);o.phase?.(1-u);pose(zoom(smax,e),P,e)});
  lensK=1;o.phase?.(0);rims(true);going=false;document.body.classList.remove('going');C.lock(false);pose(1);
 }
 // ---------- The raccord ----------
 // Where the film's frame is in View Films (behind the letters, with the film chosen): its rectangle on the screen.
 async function target(slug){
  for(let n=0;n<40;n++){
   try{const d=here.contentDocument,fr=d&&d.querySelector('.frame.active');
    if(fr&&fr.getAttribute('href').includes('/'+slug+'/')){const r=fr.getBoundingClientRect();if(r.width>4)return {x:r.left,y:r.top,w:r.width,h:r.height,fr}}}catch(e){}
   await new Promise(r=>setTimeout(r,50))}
  return null;
 }
 const cv=document.createElement('canvas');cv.className='raccord';cv.setAttribute('aria-hidden','true');
 Object.assign(cv.style,{position:'fixed',left:0,top:0,width:'100%',height:'100%',zIndex:6,pointerEvents:'none',display:'none'});
 document.body.append(cv);
 const lerp=(a,b,t)=>a+(b-a)*t,lr=(A,B,t)=>({x:lerp(A.x,B.x,t),y:lerp(A.y,B.y,t),w:lerp(A.w,B.w,t),h:lerp(A.h,B.h,t)});
 const ss=(a,b,t)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)};
 async function flight(i,href){
  const s=C.S[i],R=await target(s.slug);if(!R)return null;const smax0=deep().smax;
  const im=s.high&&s.high.complete&&s.high.naturalWidth?s.high:s.low;if(!im||!im.naturalWidth)return null;
  const W0=W(),H0=H(),dpr=Math.min(2,devicePixelRatio||1);
  cv.width=Math.round(W0*dpr);cv.height=Math.round(H0*dpr);const g=cv.getContext('2d');
  // The picture is the still exactly as the Home shows it: the part of it on the screen (stills may carry black bars
  // at their edges that the Home leaves outside the screen; they must stay outside on the way down too), on the
  // Home's black where the Home shows it whole (a narrow screen): the black closes in as the still comes to cover
  // its frame.
  // (drawn from a bitmap of it: with srcset, naturalWidth is corrected for density, but drawImage reads the file's
  // own pixels, and the two disagree)
  let bm=im;try{bm=await createImageBitmap(im)}catch(e){}
  const b=im.getBoundingClientRect(),nw=bm.width||im.naturalWidth,nh=bm.height||im.naturalHeight;
  const src=[Math.max(0,-b.left/b.width*nw),Math.max(0,-b.top/b.height*nh)];
  src.push(Math.min(nw-src[0],W0/b.width*nw),Math.min(nh-src[1],H0/b.height*nh));
  const B0={x:Math.max(0,b.left),y:Math.max(0,b.top),w:Math.min(W0,b.right)-Math.max(0,b.left),h:Math.min(H0,b.bottom)-Math.max(0,b.top)};
  const ir=B0.w/B0.h,f=[.5,.5];
  const S0={x:0,y:0,w:W0,h:H0};
  const mode=o.raccord||'through';
  // The picture's way down, and the letters in it. The letters live in the picture: they go down with it, at its
  // scale. 'through' first opens them the way the Home always has (the zoom into the name), then carries them down;
  // 'carried' never opens them: they stay the size of the name. Nothing closes them: as the picture lands, what is
  // seen through them is the film's own frame in View Films, exactly under it, and as the still dissolves into that
  // frame the letters go with it.
  const at=u=>mode==='through'?ease(clamp((u-.22)/.78)):ease(u);
  const kmax=mode==='through'?Math.max(1,Math.sqrt(smax0)):1;
  const open=u=>mode==='through'?Math.exp(Math.log(kmax)*ease(clamp(u/.55))):1;
  function letters(u,P,Bt){
   const k=open(u),m=Bt.w/B0.w;
   g.save();g.globalCompositeOperation='destination-out';
   g.translate(Bt.x,Bt.y);g.scale(m,m);g.translate(-B0.x,-B0.y);
   g.translate(P[0],P[1]);g.scale(k,k);g.translate(-P[0],-P[1]);
   g.font=font;if('letterSpacing' in g)g.letterSpacing=spacing;g.fillStyle='#000';
   for(const l of lines)g.fillText(l.t,l.x,l.y);
   g.restore();
  }
  // View Films' own title for the film (and its client) waits until the picture has landed, then comes in on it.
  let vd=null;try{vd=here.contentDocument}catch(e){}
  const vt=vd?[...vd.querySelectorAll('.title,.client')]:[];
  // The frame is where it is in View Films, which still settles behind the name (the room's own drift, as on the
  // Home): the picture follows it there, so it is always over it and lands on it.
  // (measured on every frame: the reel may still be settling, and its frame is where the picture must end up)
  const live=()=>{const f=here.getBoundingClientRect(),r=R.fr.getBoundingClientRect();return {x:r.left+f.left,y:r.top+f.top,w:r.width,h:r.height}};
  const cover=T=>{let w=T.w,h=w/ir;if(h<T.h){h=T.h;w=h*ir}return {x:clamp(T.x+T.w/2-f[0]*w,T.x+T.w-w,T.x),y:clamp(T.y+T.h/2-f[1]*h,T.y+T.h-h,T.y),w,h}};
  let hushed=false;
  const hush=on=>{if(on===hushed)return;hushed=on;vt.forEach(el=>{const a=el.animate?.({opacity:on?[1,0]:[0,1]},{duration:on?300:450,easing:'ease-out',fill:on?'forwards':'none'});if(on&&!a)el.style.visibility='hidden';if(!on){el.getAnimations?.().forEach(x=>x!==a&&x.cancel());el.style.visibility=''}})};
  const api={
   zoom:()=>1,
   draw(u,P){
    cv.style.display='block';flying=true;hush(true);
    const e=at(u),L=live(),Rt=lr(S0,L,e),Bt=lr(B0,cover(L),e);
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W0,H0);
    g.save();g.beginPath();g.rect(Rt.x,Rt.y,Rt.w,Rt.h);g.clip();g.fillStyle='#000';g.fillRect(Rt.x,Rt.y,Rt.w,Rt.h);g.drawImage(bm,...src,Bt.x,Bt.y,Bt.w,Bt.h);g.restore();
    letters(u,P,Bt);
   },
   // landed: the still dissolves into the film's own frame, which is exactly under it, and its title comes in
   // back: View Films' title leaves and the still dissolves in over the film's frame, then goes up
   async rise(P){cv.style.opacity=0;this.draw(1,P);await tween(320,u=>{cv.style.opacity=u})},
   async land(){hush(false);await tween(320,u=>{cv.style.opacity=1-u})},
   done(){flying=false;hush(false);cv.style.display='none';cv.style.opacity=1;clip()}
  };
  return api;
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
 addEventListener('pageshow',e=>{if(e.persisted&&going)out(C.cur)});
 return api;
}
