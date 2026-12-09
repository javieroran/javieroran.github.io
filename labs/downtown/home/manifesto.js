// The Photographic Manifesto, shared by the three Home labs: Mar's edit exactly as the site plays it (two laps,
// the pairs and the runner's three exposures kept together, the moving shot), the way through it (wheel, swipe,
// arrow keys, pause), and her signature written stroke by stroke with the strokes of the original Home.
export const ALT={"0": "A passenger sits between two metal doors.", "1": "A railway platform seen through diagonal steel beams.", "2": "A figure in a blue coat looks across the street.", "3": "Yellow taxis beneath rows of red-brick windows.", "4": "A person in red leans out of a food stall.", "5": "A platform and a carriage divide the frame diagonally.", "6": "Two figures stand on opposite sides of a doorway.", "7": "A row of rooftops beneath an expanse of blue sky.", "8": "Trees and water through a car window.", "9": "Seated figures outside a shop painted green.", "10": "Green fruit piled high at a stall.", "11": "Small figures on a pale beach under low clouds.", "12": "Open water and a distant shoreline.", "13": "Passengers under the yellow lights of a train carriage.", "14": "Pedestrians beside dark cars under bare trees.", "16": "Two people walking, seen from below.", "17": "A figure travels along a sunlit pavement.", "18": "A low wall, a tree and buildings across an open space.", "19": "Low shopfronts on a street corner.", "20": "A tall, narrow building seen from the street.", "21": "People moving between tall city buildings.", "22": "A counter, a person behind it and warm overhead lights.", "23": "Rows of washing machines seen at a slant.", "24": "Green vegetation beneath a pale sky.", "25": "A figure under an umbrella at a roadside stall.", "26": "The interior of a bus seen past a passenger.", "27": "Two buildings rising on either side of the sun.", "28": "A small running figure caught in a pool of light.", "29": "A closer view of the runner stretching into a stride.", "30": "The illuminated runner lifts one leg against darkness.", "31": "Headlights cut through darkness.", "32": "A wide road crossing beneath a grey sky.", "33": "A line of empty chairs outside a café.", "34": "A standing figure beside a park bench.", "35": "A street opens towards a bright blue sky.", "36": "People at rest on the grass in a city park.", "37": "Figures beside a bright shop window.", "38": "Late light at the end of a narrow street.", "39": "A pedestrian crosses beneath bare branches.", "40": "People sitting outside a café on a street corner.", "41": "A patch of sunlight across a dark street corner.", "43": "A figure in a hat against a blue sky.", "44": "Two figures reach towards each other in silhouette.", "45": "A blue waterfront seen past a railing.", "46": "A figure on a bright bodyboard at the water’s edge.", "48": "People at play on the water near the shore.", "49": "A figure on the other side of a sunlit windscreen.", "50": "Two figures inside a car, seen from behind.", "51": "A pale horse in a green field.", "52": "A tree-lined road through a car windscreen.", "53": "A curved structure behind a fence.", "54": "A vehicle between buildings on a narrow road.", "55": "Pedestrians in front of tall brick buildings.", "56": "Overhead wires and an antenna against a blue sky.", "57": "A shaft of sunlight beneath an elevated road."};
export const STROKES=[['M18 281 L110 40 Q107 264 143 122 L200 6 Q209 12 211 116 L217 173 L268 49 Q274 145 305 178','M215 163 L285 114','M322 179 Q301 50 348 63 Q376 74 320 137 Q331 150 387 145','M458 78 Q450 158 463 159 M429 74 Q431 47 469 40 C518 36 500 126 447 181','M528 75 Q499 112 507 155 Q519 190 554 142 M517 95 L564 68 M507 132 L552 107','M596 26 Q561 175 580 166 L667 124'],['M91 4 Q63 0 30 92 Q8 178 55 158 L120 139 M0 123 L42 131','M127 86 C160 7 221 30 185 99 Q148 154 118 130','M227 131 Q192 46 244 17 Q297 4 249 77 L217 102 L278 119','M306 123 Q279 47 327 14 Q377 -11 344 56 L299 95 L379 101','M364 132 L405 31 Q418 -9 425 55 L449 135 M359 112 L452 73','M501 0 L460 155 L601 118']];
export const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
export const NAV=[['/labs/downtown/purple-pages/work/','Selected Work'],['/fragiles/','Frágiles'],['/about/','About'],['/contact/','Contact']];
const pad=n=>String(n).padStart(2,'0');

export async function data(){
 const [cat,edit]=await Promise.all([fetch('/media/archive/catalog.json').then(r=>r.json()),fetch('/data/edit.json').then(r=>r.json())]);
 // The two laps of the original: the second keeps the opening, then plays the middle of the edit in another order.
 const laps=[edit,[...edit.slice(0,5),...edit.slice(16,-1),...edit.slice(5,16),edit.at(-1)]];
 return {cat,edit,laps};
}
export function photo(cat,id,sizes){
 const a=cat['home-'+pad(id)],im=new Image();
 im.alt=ALT[id]||'';im.decoding='async';im.sizes=sizes;im.srcset=a.srcset;im.src=a.src;
 im.dataset.ratio=a.width/a.height;im.dataset.id=id;return im;
}
export function film(cat){
 const v=document.createElement('video'),s=cat['home-video'].sources;
 v.muted=true;v.playsInline=true;v.loop=false;v.poster=cat['home-video'].poster;
 v.src=(s.find(x=>x.width>=Math.min(1920,innerWidth*devicePixelRatio))||s.at(-1)).src;return v;
}
export const decoded=els=>Promise.all(els.map(e=>e.tagName==='IMG'?e.decode().catch(()=>{}):Promise.resolve()));

// The montage engine. prepare(scene, index) builds the next shot off-screen and returns {ready}; render(shot, scene,
// index) puts it on screen in one frame. A shot is only cut in once its photographs are decoded.
export function montage({laps,prepare,render,length=null}){
 const total=laps[0].length;
 const scene=i=>{const c=Math.floor(i/total);return laps[((c%2)+2)%2][((i%total)+total)%total]};
 let pos=-1,target=0,serial=0,timer,warmed=null,paused=still;
 const m={scene,total,get pos(){return pos},get paused(){return paused},listeners:new Set()};
 function schedule(){clearTimeout(timer);if(paused||document.hidden||pos<0)return;
  if(!navigator.connection?.saveData&&warmed?.index!==pos+1)warmed={index:pos+1,shot:prepare(scene(pos+1),pos+1)};
  timer=setTimeout(()=>show(pos+1),(length?length(scene(pos),pos):scene(pos)[0]))}
 async function show(i){clearTimeout(timer);target=i;const t=++serial;
  const shot=warmed?.index===i?warmed.shot:prepare(scene(i),i);warmed=null;
  await shot.ready;if(t!==serial)return;
  pos=i;render(shot,scene(i),i);m.listeners.forEach(f=>f(i));schedule()}
 m.show=show;m.step=d=>show(target+d);
 m.toggle=()=>{paused=!paused;m.listeners.forEach(f=>f(pos));schedule();return paused};
 m.schedule=schedule;
 // The way through it, as on the site.
 let touchY,wheelAt=-Infinity;
 addEventListener('touchstart',e=>{touchY=e.touches[0].clientY},{passive:true});
 addEventListener('touchend',e=>{const d=touchY-e.changedTouches[0].clientY;if(Math.abs(d)>45)m.step(Math.sign(d))},{passive:true});
 addEventListener('wheel',e=>{const now=performance.now();if(e.ctrlKey||Math.abs(e.deltaY)<14||now-wheelAt<440)return;wheelAt=now;m.step(Math.sign(e.deltaY))},{passive:true});
 addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();m.step(e.key==='ArrowRight'?1:-1)}});
 document.addEventListener('visibilitychange',schedule);
 return m;
}

// Mar's signature, written from nothing: each stroke uncovers the original ink as a pen would.
// Resolves once it is written, with the two original images in place of the drawing.
export function write(el,{speed=1}={}){
 const original='<img src="/assets/MAR-DEL.png" alt=""><img src="/assets/CORRAL.png" alt="">';
 if(still){el.innerHTML=original;return Promise.resolve()}
 let delay=0;const step=.21/speed,dur=.29/speed;
 el.innerHTML=STROKES.map((paths,i)=>{const [w,h,n]=i?[620,175,'CORRAL']:[669,292,'MAR-DEL'],id='ink'+i+Math.random().toString(36).slice(2,6);
  return `<svg class="ink" viewBox="0 0 ${w} ${h}"><defs><mask id="${id}">`+paths.map(p=>{const s=delay;delay+=step;return `<path d="${p}" pathLength="1" fill="none" stroke="white" stroke-width="36" stroke-linecap="round" style="--dur:${dur}s;--delay:${s}s"/>`}).join('')+`</mask></defs><image href="/assets/${n}.png" width="${w}" height="${h}" mask="url(#${id})"/></svg>`}).join('');
 const written=(delay-step+dur)*1000+90;
 return new Promise(r=>setTimeout(()=>{el.innerHTML=original;r()},written));
}

// The site's switcher, as in Selected Work.
export function nav(){
 const n=document.createElement('nav');n.className='switch';n.setAttribute('aria-label','Site');
 n.innerHTML=NAV.map(([h,t])=>`<a href="${h}">${t}</a>`).join('');document.body.append(n);return n;
}
// Move an element from where it is to a box, scaling from its top left corner.
export function settle(el,box,ms=1250){
 const r=el.getBoundingClientRect(),k=box.w/r.width;
 el.style.transition=still?'none':`transform ${ms}ms cubic-bezier(.65,0,.35,1)`;
 el.style.transformOrigin='0 0';
 el.style.transform=`translate(${box.x-r.left}px,${box.y-r.top}px) scale(${k})`;
 return new Promise(r=>setTimeout(r,still?0:ms));
}
