// Etiqueta + Persiana (lab enter/1b-p): the Mirilla engine (mirilla.js, untouched: it runs the Home) with its way in
// and its way back replaced by the vertical movement of the Persiana lab (enter/2), and nothing else of it.
//  - At rest the Home is exactly 01B. The whole Home is one surface (the gate), which stays at 0: it is never raised by
//    a single pixel, nor by the hand moving or resting, nor by the wheel, nor on a first visit. There is no gap.
//  - Going in (a click or a tap, Enter, a door's link): the whole surface rises, as it is, with its name, its letters,
//    its doors and its signature, and the section is under it. The letters do not open: there is no way through them.
//  - Back: the gate comes down from the top over the section being left, and the Home is on the shot it was left from.
// The movement is Persiana's: the same curve up (slow off the ground, then away), the same fall that slows near the
// ground, the same shadow under its edge. The section under the gate is the page itself, loaded at the click.
import {STYLE,MARKUP,corte,behind,choose,leaving,returning,ease,tween,clamp,reduced,DOORS} from './corte.js';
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
.gate{position:fixed;inset:0;z-index:1}
.gate.lifting{will-change:transform}
/* Persiana's shadow under the edge of the gate: below the screen while the gate is down, so the Home is untouched. */
.gate::after{content:'';position:absolute;left:0;right:0;top:100%;height:48px;background:linear-gradient(rgba(0,0,0,.42),rgba(0,0,0,0));pointer-events:none}
.under{position:fixed;inset:0;z-index:0;background:#fdfdfb;overflow:hidden}
.under iframe{position:absolute;inset:0;width:100%;height:100%;border:0;opacity:0;transition:opacity .35s ease;pointer-events:none}
.under iframe.ready{opacity:1}
@media (max-width:760px){.card{padding-top:20vh}}`;

export async function mirilla(o={}){
 document.getElementById('corte').textContent=STYLE+CSS;
 const hole=id=>`<clipPath id="${id}" clipPathUnits="userSpaceOnUse"><text class="ht"></text><circle class="hc" r="0"></circle></clipPath>`;
 document.body.insertAdjacentHTML('afterbegin','<div class="under" aria-hidden="true"></div><div class="gate"></div>');
 const gate=document.querySelector('.gate'),under=document.querySelector('.under');
 gate.insertAdjacentHTML('afterbegin',MARKUP+`<div class="room" aria-hidden="true"><div class="inside"></div></div>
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
 function room4(i){
  clearTimeout(loadT);
  loadT=setTimeout(()=>{here=behind(inside,C.to(i));choose(here,C.to(i));here.ready.then(()=>here.classList.add('ready'))},back?0:380);
 }
 // ---------- The gate ----------
 // Its height off the ground. It is 0 until there is a click, a tap or a key that goes somewhere; nothing else moves it.
 let lift=0;
 const set=y=>{lift=y;gate.style.transform=y?`translate3d(0,${(-y).toFixed(1)}px,0)`:''};
 // The section under the gate: the page itself, loaded at the click (the Home has it in cache already, behind the
 // letters), on its own paper until it has drawn.
 function floor(href,i){
  under.style.background=C?.door(i)==='fragiles'?'#000':'#fdfdfb';
  under.querySelector('iframe')?.remove();
  const f=document.createElement('iframe');f.src=href;f.tabIndex=-1;f.setAttribute('inert','');f.title='';
  f.ready=new Promise(r=>f.addEventListener('load',()=>setTimeout(r,200),{once:true}));
  f.ready.then(()=>f.classList.add('ready'));under.append(f);return f;
 }
 async function go(href,i){
  if(going)return;going=true;C.lock(true);document.body.classList.add('going');document.body.classList.remove('press');
  const f=floor(href,i);gate.classList.add('lifting');
  // Persiana's way up: slow off the ground, then away; past the top by the depth of its shadow.
  const to=H()+60;
  await tween(820,u=>set(to*(u*u*(3-2*u)*.4+u*u*.6)));
  await Promise.race([f.ready,new Promise(r=>setTimeout(r,600))]);
  leaving(i);location.href=href;
 }
 // Back: the gate is up, over the section just left; it comes down and slows near the ground.
 async function down(i){
  going=true;C.lock(true);document.body.classList.add('going');gate.classList.add('lifting');
  const to=H()+60;set(to);
  const f=under.querySelector('iframe')||floor(C.to(i),i);
  await Promise.race([f.ready,new Promise(r=>setTimeout(r,1500))]);
  await tween(1000,u=>set(to*Math.pow(1-u,3)));
  set(0);gate.classList.remove('lifting');under.querySelector('iframe')?.remove();
  going=false;document.body.classList.remove('going');C.lock(false);pose(1);
 }
 api.go=()=>go(C.to(C.cur),C.cur);

 addEventListener('pointermove',e=>{px=e.clientX/W();py=e.clientY/H();if(!going)pose(1)},{passive:true});
 addEventListener('pointerdown',e=>{if(!going&&e.button===0&&!e.target.closest('.edit,.sign'))document.body.classList.add('press')});
 addEventListener('pointerup',()=>document.body.classList.remove('press'));
 addEventListener('pointercancel',()=>document.body.classList.remove('press'));
 // The name is a link: a click on it raises the gate as well.
 word.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();api.go()});
 // Coming back, the gate is up before anything is drawn: the Home is not seen until it comes down.
 if(back)gate.style.transform=`translate3d(0,${-(H()+60)}px,0)`;
 C=await corte({cards:false,go,root:gate,tapAnywhere:o.tapAnywhere!==false,start:()=>back?.i??0,
  shown:i=>{setWord();room4(i);o.shown?.(i)},fitted:()=>setWord()});
 if(back)down(back.i);
 addEventListener('pageshow',e=>{if(e.persisted&&going)down(C.cur)});
 return api;
}
