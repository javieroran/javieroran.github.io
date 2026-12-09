// Archive labs: Mar's own photographs, and the one list that says how the archive is kept.
import {ROUTES,switcher} from '/labs/downtown/routes.js';
// To add a photograph: put its files in /media/archive (as the others: id-768/1440/2560/3840.webp, through
// the same export) and add one line below. Nothing else changes: each lab hangs it by these fields.
//   set:   the series it belongs to (a run of pictures made together, or the same kind of looking)
//   w:     1 an archive picture, 2 a strong one, 3 one that holds a whole page
//   look:  the person in it looks back at Mar
const LIST=`
00 below 3 look
01 below 1
05 below 2
13 below 2
04 counter 3 look
06 counter 3 look
09 counter 2 look
10 counter 2 look
22 counter 3
23 counter 1
25 counter 2
02 street 3 look
03 street 1
14 street 1
16 street 3 look
17 street 1
19 street 1
20 street 1
21 street 2
27 street 3
54 street 1
55 street 1
56 street 2
57 street 2
08 glass 2
18 glass 1
26 glass 2
49 glass 3
50 glass 3
52 glass 2
28 fire 2
29 fire 2
30 fire 3
31 fire 2
11 water 1
12 water 2
24 water 2
43 water 2
44 water 3
45 water 2
46 water 3 look
48 water 3
51 water 2
53 water 1
07 boulevard 2
32 boulevard 1
33 boulevard 1
34 boulevard 2
35 boulevard 1
36 boulevard 1
37 boulevard 2
38 boulevard 2
39 boulevard 1
40 boulevard 2
41 boulevard 1`;
// The series, in the order they are first met, with a word for each. Words, not places: what the pictures do.
export const SETS={below:'Below',counter:'Counters',street:'Street',glass:'Glass',fire:'Fire',water:'Water',boulevard:'Boulevard'};

let CAT=null;
export async function photos(){
 CAT||=await fetch('/media/archive/catalog.json').then(r=>r.json());
 return LIST.trim().split('\n').map(l=>{const [n,set,w,look]=l.trim().split(/\s+/),id='home-'+n,c=CAT[id];
  return {id,n,set,w:+w,look:look==='look',r:c.width/c.height,W:c.width,H:c.height,sources:c.sources,src:c.src,srcset:c.srcset}}).filter(p=>p.sources);
}
// The smallest file at least as wide as the picture will be drawn (in CSS pixels, times the screen's density).
export function pick(p,px){const need=px*(devicePixelRatio||1);const s=p.sources.find(s=>s.width>=need)||p.sources[p.sources.length-1];return s.src}
// The site's switcher and the signature home, as on the other sections.
export function chrome(root,{ink='#000'}={}){
 const nav=document.createElement('nav');nav.className='switch';nav.setAttribute('aria-label','Site');
  nav.innerHTML=switcher(ROUTES.archive);
 const sign=document.createElement('a');sign.className='sign';sign.href=ROUTES.home;sign.setAttribute('aria-label','Mar del Corral, home');
 sign.innerHTML='<img alt="" src="/assets/MAR-DEL.png"><img alt="" src="/assets/CORRAL.png">';
 root.append(nav,sign);return {nav,sign};
}
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
export const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
// The light of each picture: its mean colour and brightness, read once from the smallest file. Kept in light.json so
// the page need not read every picture; a picture added later and not yet in it is read on the spot.
export async function light(P){
 let L={};try{L=await fetch('/labs/downtown/archive/light.json').then(r=>r.ok?r.json():{})}catch(e){}
 const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d',{willReadFrequently:true});
 await Promise.all(P.filter(p=>!L[p.id]).map(p=>new Promise(res=>{const i=new Image();i.onload=()=>{g.drawImage(i,0,0,16,16);
  const d=g.getImageData(0,0,16,16).data;let r=0,gg=0,b=0;for(let k=0;k<d.length;k+=4){r+=d[k];gg+=d[k+1];b+=d[k+2]}const n=d.length/4;
  r/=n;gg/=n;b/=n;L[p.id]={l:+((.2126*r+.7152*gg+.0722*b)/255).toFixed(3),c:[r,gg,b].map(Math.round)};res()};i.onerror=res;i.src=p.sources[0].src})));
 P.forEach(p=>{const v=L[p.id]||{l:.5,c:[128,128,128]};p.l=v.l;p.c=v.c});return L;
}
