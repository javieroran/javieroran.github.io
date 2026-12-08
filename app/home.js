export function home(root,on,signal,catalogues){
 let cat,edit,laps;
 const screen=root.querySelector('.home-screen'),hero=root.querySelector('.hero'),btn=root.querySelector('.motion');
 const pathsets=[['M18 281 L110 40 Q107 264 143 122 L200 6 Q209 12 211 116 L217 173 L268 49 Q274 145 305 178','M215 163 L285 114','M322 179 Q301 50 348 63 Q376 74 320 137 Q331 150 387 145','M458 78 Q450 158 463 159 M429 74 Q431 47 469 40 C518 36 500 126 447 181','M528 75 Q499 112 507 155 Q519 190 554 142 M517 95 L564 68 M507 132 L552 107','M596 26 Q561 175 580 166 L667 124'],['M91 4 Q63 0 30 92 Q8 178 55 158 L120 139 M0 123 L42 131','M127 86 C160 7 221 30 185 99 Q148 154 118 130','M227 131 Q192 46 244 17 Q297 4 249 77 L217 102 L278 119','M306 123 Q279 47 327 14 Q377 -11 344 56 L299 95 L379 101','M364 132 L405 31 Q418 -9 425 55 L449 135 M359 112 L452 73','M501 0 L460 155 L601 118']];
 const h=root.querySelector('h1');
 // V012 · 01 — The photograph appears, the signature is written from nothing at its full size,
 // and only then does it settle where About keeps it (top 8%, left 3.2%, width 36% / 62% on mobile).
 const original='<img src="/assets/MAR-DEL.png" alt=""><img src="/assets/CORRAL.png" alt="">';
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function dock(animate){
  if(signal.aborted)return;
  const role=root.querySelector('.identity p');
  h.style.transition=role.style.transition='none';h.style.transform=role.style.transform='none';
  const r=h.getBoundingClientRect(),q=role.getBoundingClientRect(),w=innerWidth,ht=innerHeight,narrow=w<=740;
  const left=w*.032,top=ht*.08,width=w*(narrow?.62:.36),k=width/r.width;
  const shift='translate('+(left-r.left)+'px,'+(top-r.top)+'px) scale('+k+')';
  // V012 — "Director & Writer" travels with the signature.
  // Tucked under the body of the M, A and R: the long left stroke of the M stays in front of it.
  const s=width*.49/669, under=top+s*196, inset=left+s*140;
  const follow='translate('+(inset-q.left)+'px,'+(under-q.top)+'px)';
  if(animate){void h.offsetWidth;h.style.transition=role.style.transition='transform 1.25s cubic-bezier(.65,0,.35,1)'}
  h.style.transform=shift;role.style.transform=follow;h.dataset.docked='true';h.classList.add('ink-ready');
 }
 on(window,'resize',()=>{if(h.dataset.docked)dock(false)});
 if(!sessionStorage.getItem('ink')&&!still){let delay=0;const drawing=pathsets.map((paths,i)=>{const [w,ht,n]=i?[620,175,'CORRAL']:[669,292,'MAR-DEL'];return '<svg class="inkpiece signed" viewBox="0 0 '+w+' '+ht+'"><defs><mask id="ink'+i+'">'+paths.map(path=>{let start=delay;delay+=.21;return '<path d="'+path+'" pathLength="1" fill="none" stroke="white" stroke-width="36" stroke-linecap="round" style="--dur:.29s;--delay:'+start+'s"/>'}).join('')+'</mask></defs><image href="/assets/'+n+'.png" width="'+w+'" height="'+ht+'" mask="url(#ink'+i+')"/></svg>'}).join('');
  const written=(delay-.21+.29)*1000; // last stroke delay + its duration
  const first=screen.querySelector('img');
  const begin=()=>{if(signal.aborted)return;
   sessionStorage.setItem('ink','1');
   h.innerHTML=drawing;h.classList.add('ink-ready');
   const swap=setTimeout(()=>{h.innerHTML=original;requestAnimationFrame(()=>requestAnimationFrame(()=>dock(true)))},written+90);
   signal.addEventListener('abort',()=>clearTimeout(swap),{once:true})};
  // Wait for the photograph before writing.
  if(first.complete&&first.naturalWidth)requestAnimationFrame(begin);else first.decode().then(begin,begin);
 }else{h.innerHTML=original;const ready=()=>dock(false);const im=h.querySelector('img');if(im.complete)ready();else{im.addEventListener('load',ready,{once:true});im.addEventListener('error',ready,{once:true})}}
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const mobile = matchMedia('(max-width:740px)');
 let pos = 0, target = 0, serial = 0, timer, warmed, paused = reduced.matches;
 // Each lap keeps the photographic pairs and the three exposures of the runner intact.

 function scene(index) {
   const cycle = Math.floor(index / edit.length);
   return laps[(cycle % 2 + 2) % 2][(index % edit.length + edit.length) % edit.length];
 }
 const descriptions={
 "0": [
  "A passenger sits between two metal doors.",
  "Un pasajero sentado entre dos puertas metálicas."
 ],
 "1": [
  "A railway platform seen through diagonal steel beams.",
  "Un andén visto entre vigas diagonales."
 ],
 "2": [
  "A figure in a blue coat looks across the street.",
  "Una persona con abrigo azul mira hacia el otro lado de la calle."
 ],
 "3": [
  "Yellow taxis beneath rows of red-brick windows.",
  "Taxis amarillos bajo hileras de ventanas de ladrillo rojo."
 ],
 "4": [
  "A person in red leans out of a food stall.",
  "Una persona vestida de rojo se asoma al mostrador."
 ],
 "5": [
  "A platform and a carriage divide the frame diagonally.",
  "Un andén y un vagón dividen la imagen en diagonal."
 ],
 "6": [
  "Two figures stand on opposite sides of a doorway.",
  "Dos personas a ambos lados de una entrada."
 ],
 "7": [
  "A row of rooftops beneath an expanse of blue sky.",
  "Una hilera de tejados bajo un cielo azul."
 ],
 "8": [
  "Trees and water through a car window.",
  "Árboles y agua a través de la ventanilla de un coche."
 ],
 "9": [
  "Seated figures outside a shop painted green.",
  "Varias personas sentadas frente a un comercio verde."
 ],
 "10": [
  "Green fruit piled high at a stall.",
  "Fruta verde apilada en un puesto."
 ],
 "11": [
  "Small figures on a pale beach under low clouds.",
  "Figuras pequeñas en una playa clara bajo las nubes."
 ],
 "12": [
  "Open water and a distant shoreline.",
  "Agua abierta y una orilla al fondo."
 ],
 "13": [
  "Passengers under the yellow lights of a train carriage.",
  "Viajeros bajo las luces amarillas de un vagón."
 ],
 "14": [
  "Pedestrians beside dark cars under bare trees.",
  "Peatones junto a coches oscuros y árboles sin hojas."
 ],
 "16": [
  "Two people walking, seen from below.",
  "Dos personas que caminan, vistas desde abajo."
 ],
 "17": [
  "A figure travels along a sunlit pavement.",
  "Una figura avanza por una acera iluminada."
 ],
 "18": [
  "A low wall, a tree and buildings across an open space.",
  "Un muro bajo, un árbol y varios edificios al otro lado de una explanada."
 ],
 "19": [
  "Low shopfronts on a street corner.",
  "Fachadas bajas en una esquina."
 ],
 "20": [
  "A tall, narrow building seen from the street.",
  "Un edificio alto y estrecho visto desde la calle."
 ],
 "21": [
  "People moving between tall city buildings.",
  "Personas que atraviesan una calle entre edificios altos."
 ],
 "22": [
  "A counter, a person behind it and warm overhead lights.",
  "Un mostrador, una persona al fondo y luces cálidas en el techo."
 ],
 "23": [
  "Rows of washing machines seen at a slant.",
  "Hileras de lavadoras vistas en diagonal."
 ],
 "24": [
  "Green vegetation beneath a pale sky.",
  "Vegetación verde bajo un cielo claro."
 ],
 "25": [
  "A figure under an umbrella at a roadside stall.",
  "Una figura bajo una sombrilla junto a la carretera."
 ],
 "26": [
  "The interior of a bus seen past a passenger.",
  "El interior de un autobús visto detrás de un pasajero."
 ],
 "27": [
  "Two buildings rising on either side of the sun.",
  "Dos edificios se alzan a ambos lados del sol."
 ],
 "28": [
  "A small running figure caught in a pool of light.",
  "Una figura que corre dentro de un pequeño círculo de luz."
 ],
 "29": [
  "A closer view of the runner stretching into a stride.",
  "La figura de quien corre, más cerca y en plena zancada."
 ],
 "30": [
  "The illuminated runner lifts one leg against darkness.",
  "La figura iluminada levanta una pierna sobre el fondo oscuro."
 ],
 "31": [
  "Headlights cut through darkness.",
  "Unos faros atraviesan la oscuridad."
 ],
 "32": [
  "A wide road crossing beneath a grey sky.",
  "Un cruce amplio bajo un cielo gris."
 ],
 "33": [
  "A line of empty chairs outside a café.",
  "Una fila de sillas vacías fuera de un café."
 ],
 "34": [
  "A standing figure beside a park bench.",
  "Una persona de pie junto a un banco del parque."
 ],
 "35": [
  "A street opens towards a bright blue sky.",
  "Una calle se abre hacia un cielo azul intenso."
 ],
 "36": [
  "People at rest on the grass in a city park.",
  "Personas que descansan sobre el césped de un parque."
 ],
 "37": [
  "Figures beside a bright shop window.",
  "Figuras junto a un escaparate iluminado."
 ],
 "38": [
  "Late light at the end of a narrow street.",
  "La luz del atardecer al fondo de una calle estrecha."
 ],
 "39": [
  "A pedestrian crosses beneath bare branches.",
  "Una persona cruza bajo las ramas desnudas."
 ],
 "40": [
  "People sitting outside a café on a street corner.",
  "Personas sentadas en la terraza de un café en una esquina."
 ],
 "41": [
  "A patch of sunlight across a dark street corner.",
  "Un rectángulo de sol en una esquina oscura."
 ],
 "43": [
  "A figure in a hat against a blue sky.",
  "Una persona con sombrero recortada contra el cielo azul."
 ],
 "44": [
  "Two figures reach towards each other in silhouette.",
  "Dos figuras extienden las manos una hacia la otra a contraluz."
 ],
 "45": [
  "A blue waterfront seen past a railing.",
  "Agua azul al otro lado de una barandilla."
 ],
 "46": [
  "A figure on a bright bodyboard at the water’s edge.",
  "Una persona sobre una tabla de color vivo en la orilla."
 ],
 "48": [
  "People at play on the water near the shore.",
  "Personas jugando en el agua cerca de la costa."
 ],
 "49": [
  "A figure on the other side of a sunlit windscreen.",
  "Una figura al otro lado de un parabrisas iluminado."
 ],
 "50": [
  "Two figures inside a car, seen from behind.",
  "Dos personas en el interior de un coche, vistas desde atrás."
 ],
 "51": [
  "A pale horse in a green field.",
  "Un caballo claro en un prado verde."
 ],
 "52": [
  "A tree-lined road through a car windscreen.",
  "Una carretera arbolada vista a través del parabrisas."
 ],
 "53": [
  "A curved structure behind a fence.",
  "Una estructura curva tras una valla."
 ],
 "54": [
  "A vehicle between buildings on a narrow road.",
  "Un vehículo entre edificios en una calle estrecha."
 ],
 "55": [
  "Pedestrians in front of tall brick buildings.",
  "Peatones frente a altos edificios de ladrillo."
 ],
 "56": [
  "Overhead wires and an antenna against a blue sky.",
  "Cables y una antena contra el cielo azul."
 ],
 "57": [
  "A shaft of sunlight beneath an elevated road.",
  "Un rayo de sol bajo una carretera elevada."
 ]
};
 function prepare(index) {
   const [, boxes, type, moving] = scene(index);
   const images = boxes.map(([id,x,y,w,height,position],j) => {
     const asset = cat['home-'+String(id).padStart(2,'0')];
     if (mobile.matches && type === 'paper') {
       [x,y,w,height] = boxes.length === 2 ? (j ? [33,57,60,28] : [5,17,83,36]) : [7,21,86,56];
     }
     const im = new Image();
     const words=descriptions[id];im.dataset.altEn=words[0];im.dataset.altEs=words[1];im.alt=document.documentElement.lang==='es'?words[1]:words[0];im.decoding = 'async';
     Object.assign(im.style,{left:x+'%',top:y+'%',width:w+'%',height:height+'%',objectPosition:position,objectFit:id===20?'contain':'cover'});
     im.sizes = w+'vw'; im.srcset = asset.srcset; im.src = asset.src;
     return im;
   });
   if (moving) { const poster = new Image(); poster.alt=''; poster.src=cat['home-video'].poster; images.push(poster); }
   return {index, images, ready: Promise.all(images.map(im=>im.decode())).then(()=>true,()=>false)};
 }
 function schedule() {
   clearTimeout(timer);
   if (!laps || paused || document.hidden || signal.aborted) return;
   if (!navigator.connection?.saveData) warmed = prepare(pos+1);
   timer = setTimeout(()=>show(pos+1),scene(pos)[0]);
 }
 async function show(index) {
   clearTimeout(timer);target=index;if(!laps)return;
   const ticket=++serial, batch=warmed?.index===index?warmed:prepare(index);
   if (!await batch.ready || signal.aborted || ticket!==serial) {
     if (!signal.aborted && ticket===serial) {pos=index;schedule();}
     return;
   }
   const [,boxes,type,moving]=scene(index);
   batch.images.forEach(im=>{if(im.dataset.altEn)im.alt=document.documentElement.lang==='es'?im.dataset.altEs:im.dataset.altEn;});
   screen.querySelector('video')?.pause(); screen.replaceChildren(...batch.images);
   hero.dataset.scene=type; hero.dataset.frame=String(boxes[0]?.[0]??'film');
   pos=index; warmed=null;
   if (moving && !reduced.matches && !navigator.connection?.saveData) {
     const video=document.createElement('video');video.muted=true;video.playsInline=true;
     video.poster=cat['home-video'].poster;
     const sources=cat['home-video'].sources;
     video.src=(sources.find(s=>s.width>=Math.min(1920,innerWidth*devicePixelRatio))||sources.at(-1)).src;
     screen.append(video);if(!paused) video.play().catch(()=>{});
   }
   schedule();
 }
 function controls() {
   btn.textContent=paused?'▷':'Ⅱ';
   btn.ariaLabel=document.documentElement.lang==='es'?(paused?'Reanudar fotografías':'Pausar fotografías'):(paused?'Resume photographs':'Pause photographs');
 }
 function toggle() {
   paused=!paused;controls();const video=screen.querySelector('video');
   if(video){if(paused)video.pause();else video.play().catch(()=>{});}
   schedule();
 }
 let touchY, wheelAt=-Infinity;
 on(hero,'touchstart',e=>{touchY=e.touches[0].clientY},{passive:true});
 on(hero,'touchend',e=>{const d=touchY-e.changedTouches[0].clientY;if(Math.abs(d)>45)show(target+Math.sign(d));},{passive:true});
 on(hero,'wheel',e=>{const now=performance.now();if(e.ctrlKey||Math.abs(e.deltaY)<14||now-wheelAt<440)return;wheelAt=now;show(target+Math.sign(e.deltaY));},{passive:true});
 on(window,'keydown',e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();show(target+(e.key==='ArrowRight'?1:-1));}});
 on(reduced,'change',()=>{paused=reduced.matches;if(paused)screen.querySelector('video')?.pause();controls();schedule();});
 on(window,'mdc-language',controls);on(btn,'click',toggle);
 on(mobile,'change',()=>show(target));
 on(document,'visibilitychange',()=>{const v=screen.querySelector('video');if(document.hidden)v?.pause();else if(v&&!paused)v.play().catch(()=>{});schedule();});
 signal.addEventListener('abort',()=>{clearTimeout(timer);screen.querySelector('video')?.pause();warmed=null;});
 hero.dataset.frame='0';controls();
 catalogues.then(([archive,montage])=>{
   if(signal.aborted)return;
   cat=archive;edit=montage;
   laps=[edit,[...edit.slice(0,5),...edit.slice(16,-1),...edit.slice(5,16),edit.at(-1)]];
   if(target!==0)show(target);else schedule();
 }).catch(()=>{if(!signal.aborted)btn.hidden=true;});
}
