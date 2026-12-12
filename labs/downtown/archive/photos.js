// Archive labs: Mar's own photographs, and the one list that says how the archive is kept.
import {ROUTES,switcher,ES} from '/labs/downtown/routes.js';
// To add a photograph: put its files in /media/archive (as the others: id-768/1440/2560/3840.webp, through
// the same export) and add one line below. A number is a home-NN picture; aNNN is an arc-NNN one, the archive's own
// files (Mar's edits and Leica scans), kept apart so the Home and Contact, which share home-NN, never change with it. Nothing else changes: each lab hangs it by these fields.
//   set:   the series it belongs to (a run of pictures made together, or the same kind of looking)
//   w:     1 an archive picture, 2 a strong one, 3 one that holds a whole page
//   look:  the person in it looks back at Mar
const LIST=`
a041 below 3 look
a019 below 1
a024 below 2
a010 below 2
04 counter 3 look
06 counter 3 look
a040 counter 2
09 counter 2 look
10 counter 2 look
a092 counter 2
22 counter 3
a104 counter 1
23 counter 1
a014 counter 1
25 counter 2
a023 street 3 look
a025 street 1
a013 street 1
16 street 3 look
17 street 1
a001 street 1
a015 street 1
a021 street 2
21 street 2
a016 street 2
a022 street 1
27 street 3
a038 street 2
54 street 1
a020 street 1
56 street 2
a026 street 2
a006 street 1
a008 street 1
a053 street 1
a012 night 2
a017 night 2
a054 night 3
a007 glass 2
18 glass 1
a037 glass 2
26 glass 2
a048 glass 2
a029 glass 3
50 glass 3
a102 glass 1
52 glass 2
28 fire 2
29 fire 2
30 fire 3
31 fire 2
a032 close 3 look
a042 close 2
a035 close 2
a043 close 3 look
a039 winter 2
a002 winter 2
a004 winter 3
11 water 1
12 water 2
a044 water 3
43 water 2
44 water 3
a105 water 2
46 water 3 look
a045 water 3
a055 water 3 look
a058 water 2
53 water 1
a049 land 3
a050 land 1
a028 land 2
a046 land 3
a051 land 2
a052 land 2
24 land 1
a005 land 2
a064 road 3
a065 road 2
a059 road 1
a009 road 2
a063 road 2
a062 road 1
a066 road 2
a060 road 1
a061 road 2
a072 air 3
a067 air 2
a071 air 2
a070 air 1
a069 air 2
07 boulevard 2
a030 boulevard 1
a031 boulevard 1
35 boulevard 2
a080 boulevard 2
36 boulevard 1
a093 boulevard 2
37 boulevard 2
a077 boulevard 2
38 boulevard 2
a095 boulevard 1
39 boulevard 1
a083 boulevard 2
a096 boulevard 2
a097 boulevard 1
a098 boulevard 1
a099 boulevard 2
41 boulevard 1
a094 boulevard 1
33 terrace 2
a087 terrace 1
40 terrace 2
a091 terrace 2
a090 terrace 1`;
// The series, in the order they are first met, with a word for each. Words, not places: what the pictures do.
const SETS_EN={below:'Below',counter:'Counters',street:'Street',night:'Night',glass:'Glass',fire:'Fire',close:'Close',winter:'Winter',water:'Water',land:'Land',road:'Road',air:'Air',boulevard:'Boulevard',terrace:'Terraces'};
// In Spanish, a word of its own for each series, not a gloss of the English one.
export const SETS=ES?{below:'Subsuelo',counter:'Barras',street:'Calle',night:'Noche',glass:'Cristal',fire:'Fuego',close:'Cerca',winter:'Invierno',water:'Agua',land:'Tierra',road:'Carretera',air:'Aire',boulevard:'Bulevar',terrace:'Terrazas'}:SETS_EN;

let CAT=null;
export async function photos(){
 CAT||=await fetch('/media/archive/catalog.json').then(r=>r.json());
 return LIST.trim().split('\n').map(l=>{const [n,set,w,look]=l.trim().split(/\s+/),id=n[0]==='a'?'arc-'+n.slice(1):'home-'+n,c=CAT[id];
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
