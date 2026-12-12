// Shared by the three entrance labs: where each door leads, and Mar's own material for each one.
// Nothing here is written for the labs: titles, texts and photographs come from the site as it is.
import {A} from '/labs/downtown/about/content.js';
import {ROUTES,ES} from '/labs/downtown/routes.js';
export {write} from '/labs/downtown/home/manifesto.js';
import {ALT} from '/labs/downtown/home/manifesto.js';

export const DOORS={
 work:{label:'View Films',href:ROUTES.work},
 about:{label:'About',href:ROUTES.about},
 archive:{label:'Photo',href:ROUTES.archive},
 fragiles:{label:ES?'Frágiles':'Fragile',href:ROUTES.fragiles},
 contact:{label:'Contact',href:ROUTES.contact},
};
export const ORDER=['work','about','archive','fragiles','contact'];

export const TITLES={'no-es-un-lugar':ES?'No es un lugar':'It’s Not a Place','just-ball':'Just Ball','for-hemma':'For Hemma','altius':'Altius',
 'meet-cycle':'Meet Cycle','the-del-pieros':'The “del Piero’s”','where-dreams-find-their-way':'The Simple Act of Being'};

// Her words, as they are on the site.
export const WORDS={
 bio:A.bio[0],
 role:ES?'Directora y guionista':'Director & Writer',place:ES?'Madrid · Todo el mundo':'Madrid · Worldwide',
 inhabit:A.statement[0].split('. ')[1],
 attention:A.statement[5],
 logline:ES?'Una noche de verano en Usera, Madrid, Léonie y Javi se encuentran al cuidado de una niña.':'One summer night in Usera, Madrid, Léonie and Javi find themselves looking after a little girl.',
 byline:ES?'Escrita y dirigida por Mar del Corral':'Written and directed by Mar del Corral',
 stage:ES?'Largometraje en desarrollo':'Feature film in development',
 cima:ES?'Seleccionada en CIMA Impulsa — VII edición, 2026–2027.':'Selected for CIMA Impulsa — 7th Edition, 2026–2027.',
 email:'hello@mardelcorral.com',
 reps:ES?[['ROMA','Representación · España'],['MAMMA TEAM','Ficción']]:[['Repped by ROMA','Spain'],['MAMMA TEAM','Fiction']],
};

// A still from one of her films, cut to its real picture. The files are 16:9 (Just Ball 1576×1080, Simple. More. Joy.
// 1550×1080, some For Hemma frames 2048×873) and several carry black bands inside them: For Hemma is 2.35 letterboxed,
// No es un lugar and The Del Pieros are pillarboxed, two Meet Cycle frames are nearly square. cut gives the band on each
// side, as a part of the file's width (l) and height (t); r is the proportion of the picture itself.
const MASTER={'just-ball':[1576,1080],'where-dreams-find-their-way':[1550,1080]};
const BANDS={'for-hemma':{t:.12},'no-es-un-lugar':{l:.099},'the-del-pieros':{l:.09}};
export const still=(slug,n,o={})=>{
 const [w,h]=o.size||MASTER[slug]||[1920,1080],cut={l:0,t:0,...(o.size?{}:BANDS[slug]),...o.cut},full=w/h;
 return {door:'work',kind:'film',slug,title:TITLES[slug],full,cut,r:full*(1-2*cut.l)/(1-2*cut.t),focus:o.focus,
 src:`/media/films/${slug}/${n}.webp`,srcset:`/media/films/${slug}/${n}-small.webp 768w, /media/films/${slug}/${n}.webp ${w}w`,
 alt:ES?`Un fotograma de ${TITLES[slug]}`:`A frame from ${TITLES[slug]}`}};
// One of her own photographs from the archive.
let CAT=null;
export const catalog=async()=>CAT||=await fetch('/media/archive/catalog.json').then(r=>r.json());
// A number is a home-NN picture; 'a041' is the archive's own arc-041 (Photo's current files: Mar's edits, Leica scans).
export const photo=(id)=>{const a=CAT[typeof id==='string'&&id[0]==='a'?'arc-'+id.slice(1):'home-'+String(id).padStart(2,'0')];
 return {door:'archive',kind:'photo',id,r:a.width/a.height,src:a.src,srcset:a.srcset,alt:ALT[id]||''}};
// Mar herself, from About.
export const mar=(k)=>{const p=A.photos[k];return {door:'about',kind:'mar',k,r:p.r,src:p.src,srcset:p.srcset,alt:p.alt}};

export function img(m,sizes='50vw',cls=''){
 const i=new Image();i.alt=m.alt;i.decoding='async';i.draggable=false;
 if(m.srcset){i.srcset=m.srcset;i.sizes=sizes}i.src=m.src;if(cls)i.className=cls;return i;
}

// How light a picture is in a region (0 black, 1 white), to set the ink over it. Same-origin images only.
const probe=document.createElement('canvas');probe.width=48;probe.height=27;
const pctx=probe.getContext('2d',{willReadFrequently:true});
export function light(im,[x0,y0,x1,y1]=[0,0,1,1]){
 try{pctx.drawImage(im,0,0,48,27);const X0=Math.floor(x0*48),Y0=Math.floor(y0*27),w=Math.max(1,Math.ceil((x1-x0)*48)),h=Math.max(1,Math.ceil((y1-y0)*27));
  const d=pctx.getImageData(X0,Y0,w,h).data;let s=0;for(let i=0;i<d.length;i+=4)s+=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];return s/(d.length/4)/255}
 catch{return .5}
}
// Lay a picture in a box (overflow hidden). whole: all of the picture, fitted; otherwise it covers the box, the crop
// keeping its focus (x, y of the picture, 0..1) as near the middle as the edges allow. Bands are never shown.
export function cover(im,m,w,h,focus=m.focus||[.5,.5],whole=false){
 const c=m.cut||{l:0,t:0},rc=m.r;let cw,ch;
 if(whole?w/h<rc:w/h>rc){cw=w;ch=w/rc}else{ch=h;cw=h*rc}
 const [fx,fy]=focus,x=whole?(w-cw)/2:Math.min(0,Math.max(w-cw,w/2-fx*cw)),y=whole?(rc>w/h?(h-ch)*.4:(h-ch)/2):Math.min(0,Math.max(h-ch,h/2-fy*ch));
 const iw=cw/(1-2*c.l),ih=ch/(1-2*c.t);
 Object.assign(im.style,{position:'absolute',width:iw+'px',height:ih+'px',left:x-c.l*iw+'px',top:y-c.t*ih+'px',maxWidth:'none'});
}
// How much of a picture a box keeps when the picture covers it.
export const kept=(m,w,h)=>Math.min(m.r/(w/h),(w/h)/m.r);
export const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
