// Purple Cinema, page by page: navigation, fitting a line of type to a width, and the masking between pages.
export const BASE='/labs/downtown/purple-pages/';
export const PAGES=[['work/','View Films'],['fragiles/','Frágiles'],['about/','About'],['contact/','Contact']];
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

// The size at which one line of text, in the given font, is exactly `room` pixels wide.
const ctx=document.createElement('canvas').getContext('2d');
export function fit(text,font,room,spacing=0){ctx.font=font.replace('SIZE','100px');const w=ctx.measureText(text).width+spacing*100*(text.length-1);return room/w*100}
export const format=(w,h)=>(w/h).toFixed(2)+' : 1';

// ---------- The masking between pages ----------
// Leaving: the room goes dark from the edges of the page's picture outward, the picture staying on until the cut.
// Arriving: the next page's picture is shown alone in the dark, and the dark goes back into its edges.
function heroRect(hero){
 const W=innerWidth,H=innerHeight;
 if(hero){const r=hero.getBoundingClientRect();if(r.width&&r.bottom>0&&r.top<H&&r.right>0&&r.left<W)return {x:r.left,y:r.top,w:r.width,h:r.height,src:hero.querySelector('img')?.currentSrc||hero.querySelector('img')?.src||'',pos:hero.querySelector('img')?getComputedStyle(hero.querySelector('img')).objectPosition:'',fill:getComputedStyle(hero).backgroundColor}}
 return {x:W/2,y:H/2,w:0,h:0,src:''};
}
function overlay(R){
 const o=document.createElement('div');o.className='masking';o.innerHTML='<div class="o"></div>'+(R.src?'<img alt="">':'');
 if(R.src){const i=o.querySelector('img');i.src=R.src;Object.assign(i.style,{left:R.x+'px',top:R.y+'px',width:R.w+'px',height:R.h+'px',objectPosition:R.pos})}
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
