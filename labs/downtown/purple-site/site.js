// Purple Cinema, the whole site: navigation, the crossing line, and the masking between pages.
export const BASE='/labs/downtown/purple-site/';
export const PAGES=[['work/','Selected Work'],['fragiles/','Frágiles'],['about/','About'],['contact/','Contact']];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
export const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

// The site's switcher (top right) and, everywhere but the home, the signature as the way home (bottom left).
export function chrome(current,{sign=true}={}){
 const nav=document.createElement('nav');nav.className='switch';nav.setAttribute('aria-label','Site');
 nav.innerHTML=PAGES.map(([p,t])=>`<a href="${BASE}${p}"${p===current?' aria-current="page"':''}>${t}</a>`).join('');
 document.body.append(nav);
 if(sign){const a=document.createElement('a');a.className='sign';a.href=BASE;a.setAttribute('aria-label','Mar del Corral, home');
  a.innerHTML='<img alt="" src="/assets/MAR-DEL.png"><img alt="" src="/assets/CORRAL.png">';document.body.append(a)}
 let y=scrollY;
 addEventListener('scroll',()=>{const d=scrollY-y;if(Math.abs(d)<6)return;document.body.classList.toggle('aside',d>0&&scrollY>innerHeight*.5);y=scrollY},{passive:true});
 addEventListener('focusin',e=>{if(e.target.closest?.('.switch,.sign'))document.body.classList.remove('aside')});
}

// A section where one Caslon line crosses one picture. place(W,H,narrow) gives the picture's box and the line's
// start, top, size and width; the white copy is clipped to the picture, so the line is white only where it is on it.
// The note goes under the line (or where place says), and the format hangs under the note, flush with its right end.
export function cross(sec,place){
 const pic=sec.querySelector('.pic'),ink=sec.querySelector('.say'),note=sec.querySelector('.note'),fmt=sec.querySelector('.fmt');
 const white=document.createElement('div');white.className='white';white.setAttribute('aria-hidden','true');
 const light=ink.cloneNode(true);light.removeAttribute('id');for(const a of light.querySelectorAll('a'))a.tabIndex=-1;
 white.append(light);sec.append(white);
 function draw(){
  const W=innerWidth,H=innerHeight,narrow=W<=760,p=place(W,H,narrow);
  Object.assign(pic.style,{left:p.pic.x+'px',top:p.pic.y+'px',width:p.pic.w+'px',height:p.pic.h+'px'});
  for(const el of [ink,light])Object.assign(el.style,{left:p.say.x+'px',top:p.say.y+'px',width:p.say.w+'px',fontSize:p.say.size+'px'});
  const r=document.createRange();r.selectNodeContents(ink);const lines=[...r.getClientRects()],sb=sec.getBoundingClientRect();
  const right=Math.max(...lines.map(l=>l.right))-sb.left,bottom=Math.max(...lines.map(l=>l.bottom))-sb.top;
  white.style.clipPath=`inset(${p.pic.y}px ${sb.width-p.pic.x-p.pic.w}px ${sec.offsetHeight-p.pic.y-p.pic.h}px ${p.pic.x}px)`;
  let nb=bottom;
  if(note){const nx=p.note?.x??p.say.x,ny=p.note?.y??bottom+p.say.size*.3;Object.assign(note.style,{left:nx+'px',top:ny+'px'});nb=ny+note.offsetHeight;
   if(fmt)Object.assign(fmt.style,{left:Math.max(nx,nx+note.offsetWidth-fmt.offsetWidth)+'px',top:nb+'px'})}
  if(p.height)sec.style.height=p.height+'px';
  return {...p,right,bottom,noteBottom:nb+(fmt?fmt.offsetHeight:0)};
 }
 const api={draw,last:null};
 const go=()=>{api.last=draw()};go();
 addEventListener('resize',go);document.fonts?.addEventListener('loadingdone',go);
 return api;
}
export const format=(w,h)=>(w/h).toFixed(2)+' : 1';

// ---------- The masking between pages ----------
// Leaving: the room goes dark from the edges of the page's picture outward, the picture staying on until the cut.
// Arriving: the next page's picture is shown alone in the dark, and the dark goes back into its edges.
function heroRect(hero){
 const W=innerWidth,H=innerHeight;
 if(hero){const r=hero.getBoundingClientRect();if(r.width&&r.bottom>0&&r.top<H&&r.right>0&&r.left<W)return {x:r.left,y:r.top,w:r.width,h:r.height,src:hero.querySelector('img')?.currentSrc||'',fill:getComputedStyle(hero).backgroundColor}}
 return {x:W/2,y:H/2,w:0,h:0,src:''};
}
function overlay(R){
 const o=document.createElement('div');o.className='masking';o.innerHTML='<div class="o"></div>'+(R.src?'<img alt="">':'');
 if(R.src){const i=o.querySelector('img');i.src=R.src;Object.assign(i.style,{left:R.x+'px',top:R.y+'px',width:R.w+'px',height:R.h+'px'})}
 else if(R.w){const s=document.createElement('div');Object.assign(s.style,{position:'absolute',left:R.x+'px',top:R.y+'px',width:R.w+'px',height:R.h+'px',background:R.fill||'#000'});o.append(s)}
 document.body.append(o);return o;
}
function sweep(o,R,from,to,ms){
 const W=innerWidth,H=innerHeight,D=Math.max(R.x,R.y,W-R.x-R.w,H-R.y-R.h,0)+2,box=o.querySelector('.o');
 return new Promise(done=>{const t0=performance.now();
  (function f(t){const k=Math.min(1,(t-t0)/ms),M=D*(from+(to-from)*ease(k));
   Object.assign(box.style,{width:R.w+2*M+'px',height:R.h+2*M+'px',transform:`translate(${R.x-M}px,${R.y-M}px)`});
   k<1?requestAnimationFrame(f):done()})(t0)});
}
export async function leave(url,hero){
 if(still){location.href=url;return}
 const R=heroRect(hero),o=overlay(R);
 await sweep(o,R,0,1,620);
 sessionStorage.setItem('purple-masking','1');location.href=url;
}
// Called by each page once its picture is in place.
export async function arrive(hero){
 const root=document.documentElement;
 if(!root.classList.contains('arriving'))return;
 const R=heroRect(hero),o=overlay(R);
 await sweep(o,R,1,1,1);root.classList.remove('arriving');
 // The picture is shown as soon as it can be drawn, but the page never waits more than half a second for it.
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 if(R.src)await Promise.race([o.querySelector('img').decode?.().catch(()=>{}),wait(500)]);
 await wait(120);
 await sweep(o,R,1,0,680);o.remove();
}
// Every link inside the site leaves through the masking. getHero says which picture the page is showing.
export function links(getHero){
 addEventListener('click',e=>{
  const a=e.target.closest?.('a[href]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||a.target)return;
  const u=new URL(a.href,location.href);if(u.origin!==location.origin||!u.pathname.startsWith(BASE)||u.pathname===location.pathname)return;
  e.preventDefault();leave(u.href,getHero());
 });
 addEventListener('pageshow',e=>{if(e.persisted)document.querySelectorAll('.masking').forEach(o=>o.remove())});
}
