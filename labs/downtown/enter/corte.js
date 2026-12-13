// Corte, the Home Mar chose (entrance/3), as an engine the three "way in" labs share. It is entrance/3's script line
// for line; entrance/3 itself is not touched. What changed:
//  - going through a door calls opts.go(href, i) instead of setting location.href, so each lab can stage the way in;
//  - opts.shown(i) is told every cut, opts.hand(on) when a hand takes over or lets go;
//  - opts.cards: false keeps the door's name over the cards too (Corte hides it there);
//  - opts.tapAnywhere: on a phone, a tap on the picture goes in (Corte only goes in on a tap on the name).
//    The touch itself then does not cut to the shot under the finger: what you see is where you go; dragging cuts.
// The labs add their own markup and styles around the same page.
import {DOORS,ORDER,WORDS,still,photo,mar,catalog,img,cover,kept,light,write,reduced} from '../entrance/doors.js';
import {ES} from '/labs/downtown/lang.js';
export {DOORS,ORDER,reduced};

export const STYLE=`
:root{--m:max(18px,2.2vw);--ink:#fff}
*{box-sizing:border-box}
html,body{margin:0;height:100%;overflow:hidden;background:#000;color:#fff;overscroll-behavior:none}
body{font:400 13px/1.4 Syne,sans-serif;-webkit-font-smoothing:antialiased;touch-action:none;cursor:pointer;user-select:none;-webkit-user-select:none}
a{color:inherit;text-decoration:none}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.shot{position:fixed;inset:0;overflow:hidden;visibility:hidden;background:#000}
.shot.on{visibility:visible}
.shot img{display:block;pointer-events:none}
.card{display:flex;flex-direction:column;justify-content:center;padding:0 var(--m) 14vh}
.card.night{background:#000;color:#fff}.card.day{background:#fdfdfb;color:#111}
.card .big{font:italic 400 clamp(72px,19vw,330px)/.86 'Libre Caslon Text',Georgia,serif;letter-spacing:-.03em;margin-left:-.04em}
.card .line{font:400 clamp(26px,4.3vw,72px)/1.12 'Libre Caslon Text',Georgia,serif;max-width:15em;letter-spacing:-.01em}
.card .mail{font:italic 400 100px/1 'Libre Caslon Text',Georgia,serif;letter-spacing:-.02em;margin-left:-.03em;white-space:nowrap}
.card small{display:block;font:400 13px/1.5 Syne,sans-serif;color:#8b8b86;margin-top:2.2em}
.card .reps{display:grid;grid-template-columns:auto auto;justify-content:start;gap:.2em 2.4em;font:800 clamp(30px,6vw,104px)/1 Syne,sans-serif;letter-spacing:-.02em}
.card .reps span{font:400 13px/1 Syne,sans-serif;color:#8b8b86;align-self:end;padding-bottom:.6em}
.ui{position:fixed;z-index:5;color:var(--ink);pointer-events:none}
.sign{top:var(--m);left:var(--m);width:clamp(150px,17vw,250px);pointer-events:auto}
.sign .sig{display:flex;align-items:center;gap:2%}
.sign img,.sign svg{width:49%;height:auto;display:block}
body.light .sign{filter:none}body:not(.light) .sign img,body:not(.light) .sign svg{filter:invert(1)}
.cap{top:var(--m);right:var(--m);text-align:right;font-size:12px;line-height:1.45;max-width:46vw}
.cap i{font:italic 400 15px/1.3 'Libre Caslon Text',Georgia,serif}
.cap span{display:block;opacity:.62}
.word{left:calc(var(--m) - .05em);bottom:calc(var(--m) + 30px);font:800 clamp(54px,13.4vw,236px)/.8 Syne,sans-serif;letter-spacing:-.045em;white-space:nowrap}
.edit{position:fixed;z-index:6;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat(5,1fr);padding:0 var(--m) calc(var(--m) - 6px);color:var(--ink)}
.edit a{position:relative;padding:12px 0 8px;font:400 12px/1 Syne,sans-serif;opacity:.62;white-space:nowrap}
.edit a::after{content:'';position:absolute;left:0;right:6px;bottom:0;height:1px;background:currentColor;opacity:.5}
.edit a[aria-current]{opacity:1;font-weight:800}
.edit a[aria-current]::after{opacity:1}
.edit a:focus-visible{outline:1px solid currentColor;outline-offset:3px}
.head{position:absolute;bottom:-2px;width:1px;height:5px;background:currentColor}
.cut{position:fixed;z-index:4;top:0;bottom:0;width:1px;background:var(--ink);opacity:0;pointer-events:none}
body.hand .cut{opacity:.45}
.count{position:fixed;z-index:5;right:var(--m);bottom:calc(var(--m) + 34px);font:400 12px/1 Syne,sans-serif;color:var(--ink);opacity:.62;font-variant-numeric:tabular-nums;pointer-events:none}
@media (max-width:760px){
 :root{--m:16px}
 .edit{grid-template-columns:repeat(5,auto);justify-content:space-between;gap:6px}
 .edit a{font-size:11px}
 .word{white-space:normal;bottom:calc(var(--m) + 38px);line-height:.84}
 .cap{max-width:52vw}
 .card{padding-bottom:22vh}
 .card .big{font-size:27vw}.card .line{font-size:8.2vw}
 .card .reps{font-size:10.5vw;grid-template-columns:1fr;gap:.1em}.card .reps span{padding:0 0 .9em}
}
@media (hover:none){body{cursor:auto}}`;

export const MARKUP=`<h1 class="sr">Mar del Corral, director and writer</h1>
<a class="ui sign" href="/" aria-label="Mar del Corral, home"><span class="sig"></span></a>
<div class="ui cap" aria-live="polite"></div>
<a class="ui word" tabindex="-1" aria-hidden="true"></a>
<div class="count" aria-hidden="true"></div>
<div class="cut" aria-hidden="true"></div>
<nav class="edit" aria-label="Site"></nav>`;

export async function corte(opts={}){
 const go=opts.go||((href)=>{location.href=href});
 const shown=opts.shown||(()=>{});
 const hand=opts.hand||(()=>{});
 const root=opts.root||document.body;
 await catalog();
 const F=(slug,n,d,focus,o={})=>({...still(slug,n,{...o,focus}),d,...(o.ink&&{ink:o.ink}),...(o.mf&&{mf:o.mf})});
 const P=(id,d,focus,mf)=>({...photo(id),d,focus,...(mf&&{mf})});
 const M=(k,d,focus)=>({...mar(k),d,focus});
 // On a phone, some films show another frame of their own, one that holds a narrow screen (see frame()).
 const phone=innerWidth<=760;
 const S=[
  // Close-ups take turns with wider frames, so no two faces of the same scale come one after another.
  F('no-es-un-lugar','frame-29',1500,[.6,.4],{mf:[.36,.4]}),F('altius','frame-17',800,[.62,.38],{ink:'w',mf:[.62,.4]}),
  (phone?F('for-hemma','frame-54',420,[.7,.4],{size:[1920,816],mf:[.7,.4]}):F('for-hemma','frame-68',420,[.5,.45],{size:[1920,816]})),F('meet-cycle','frame-72',700,[.5,.45],{cut:{l:.115,t:0},mf:[.68,.45]}),
  (phone?F('just-ball','4',900,[.63,.4],{mf:[.63,.4]}):F('just-ball','frame-112',900,[.5,.5])),F('the-del-pieros','frame-146',600,[.62,.45],{mf:[.5,.45]}),
  F('for-hemma','frame-51',1400,[.5,.4],{size:[1920,816],ink:'w',mf:[.63,.4]}),F('no-es-un-lugar','frame-21',1300,[.55,.4],{mf:[.62,.5]}),
  (phone?F('the-del-pieros','frame-151',800,[.56,.45],{mf:[.56,.45]}):F('the-del-pieros','frame-139',800,[.7,.45])),F('altius','frame-13',800,[.5,.45],{mf:[.48,.5]}),
  F('just-ball','frame-111',650,[.4,.5],{mf:[.55,.45]}),F('for-hemma','dance',380,[.5,.4],{size:[2048,873],mf:[.73,.4]}),
  F('meet-cycle','frame-77',1100,[.5,.42],{cut:{l:.241,t:.04},mf:[.5,.45]}),F('where-dreams-find-their-way','frame-32',800,[.55,.45],{mf:[.53,.5]}),
  // About: Mar, then Mar shooting, in turns.
  M('img_8613',1500,[.45,.34]),M('a05',1100,[.6,.38]),M('a01',1100,[.45,.22]),M('a06',1000,[.45,.35]),
  M('a02',900,[.45,.42]),M('a09',1000,[.58,.45]),M('a03',900,[.5,.42]),M('a07',900,[.78,.4]),
  // Photo: the strongest of the wall, in Photo's current files (on a phone, each cut to its subject: mf).
  P('a041',1300,[.4,.5],[.45,.5]),P(4,600,[.45,.5],[.32,.5]),P(6,700,[.5,.4],[.3,.4]),P(16,900,[.5,.45],[.74,.4]),P('a023',700,[.5,.4],[.38,.4]),P('a054',700,[.5,.5],[.43,.5]),
  P(28,260,[.5,.55],[.48,.55]),P(29,260,[.5,.55],[.55,.55]),P(30,700,[.5,.55],[.56,.4]),P('a032',800,[.5,.4],[.48,.4]),P('a043',700,[.5,.4],[.52,.4]),
  P('a044',800,[.5,.5],[.56,.4]),P(43,700,[.5,.4],[.54,.5]),P('a055',800,[.55,.4],[.71,.4]),P('a072',700,[.5,.5],[.72,.5]),
  {door:'fragiles',kind:'card',d:2600,html:`<p class="big"${ES?' style="font-size:min(clamp(72px,19vw,330px),24vw)"':''}>${ES?'Frágiles':'Fragile'}</p><small>${WORDS.stage}</small>`,tone:'night',named:true},
  {door:'fragiles',kind:'card',d:3400,html:`<p class="line">${WORDS.logline}</p>`,tone:'night'},
  {door:'fragiles',kind:'card',d:2400,html:`<p class="line">${WORDS.byline}</p><small>${WORDS.cima}</small>`,tone:'night'},
  {door:'contact',kind:'card',d:2600,html:`<p class="mail">${WORDS.email}</p><small>${WORDS.place}</small>`,tone:'day'},
  {door:'contact',kind:'card',d:2400,html:`<p class="reps">${WORDS.reps.map(([a,b])=>`${a}<span>${b}</span>`).join('')}</p>`,tone:'day'},
 ];
 S.sort((a,b)=>ORDER.indexOf(a.door)-ORDER.indexOf(b.door));
 const credit={a01:ES?'foto de Nuria Rius':'photo by Nuria Rius'};
 // A frame of a film leads to View Films with that film chosen in front (not into the film: that is the visitor's choice there).
 // opts.enter: one door for the picture, whatever shot is on screen (the Home, Dec 2026: View Films, so a first visit
 // never falls into Fragile, About or Photo by a click on a photograph). A frame of a film still puts that film in
 // front. The edit's own links keep their doors.
 const to=i=>S[i].kind==='film'?`${DOORS.work.href}?film=${S[i].slug}`:DOORS[opts.enter||S[i].door].href;
 const zones=ORDER.map(d=>S.map((s,i)=>s.door===d?i:-1).filter(i=>i>=0));

 const els=S.map(s=>{
  const el=document.createElement('div');el.className='shot';
  if(s.kind==='card'){el.classList.add('card',s.tone);el.innerHTML=s.html}
  root.prepend(el);return el;
 });
 // Loading (Dec 2026). The pictures are not all asked for at once any more: the Home used to ask for the small file of
 // every shot (37 at a time) before the first could be seen, so on a phone network the first shot shared the line with
 // all the others. Now the shot that opens the Home is asked for alone and first; then the shots that come next in the
 // edit, a few at a time, in the order they will be seen; a shot the visitor reaches before its turn (the hand, a
 // link) is asked for at once. When the visitor goes through a door, what has not arrived is dropped (hush), so the
 // section has the line to itself. What is seen does not change: the same files, the same order, the same timing.
 const lowSrc=s=>s.srcset.split(', ')[0].split(' ')[0];
 let inflight=0,hushed=false;
 const busyNet=new Set();
 function need(i,pri='auto'){
  const s=S[i];if(!s||s.kind==='card')return null;
  if(s.low){if(pri==='high'&&!s.low.complete)s.low.fetchPriority='high';return s.low}
  if(hushed)return null;
  const im=s.low=new Image();im.alt=s.alt;im.decoding='async';im.draggable=false;im.fetchPriority=pri;
  const done=()=>{if(busyNet.delete(im)){inflight--;feed()}};
  busyNet.add(im);inflight++;im.addEventListener('load',done,{once:true});im.addEventListener('error',done,{once:true});
  im.src=lowSrc(s);els[i].prepend(im);frame(i);return im;
 }
 // The queue follows the edit from the shot on screen. A desktop (a fine pointer can sweep the whole edit in a second)
 // keeps four on the way, a phone two.
 const lanes=matchMedia('(hover:hover) and (pointer:fine)').matches?4:2;
 let feeding=false;
 function feed(){
  if(!feeding||hushed)return;
  for(let k=1;k<=S.length&&inflight<lanes;k++){const i=(Math.max(cur,0)+k)%S.length;if(S[i].kind!=='card'&&!S[i].low)need(i,'low')}
 }
 const W=()=>innerWidth,H=()=>innerHeight;
 function frame(i){const s=S[i];if(s.kind==='card')return;
  // On a phone: Just Ball, For Hemma and The del Piero's (whose girl in the car has her line burnt in) show other frames.
  // Every picture fills the screen. On a computer a photograph that would lose too much is shown whole; on a phone
  // nothing is: a frame of a film is cut to its strongest part (mf, the point kept in the middle on a narrow screen),
  // a photograph to its focus.
  const phone=W()<=760,whole=!phone&&s.kind!=='film'&&kept(s,W(),H())<.55;
  for(const im of [s.low,s.high])if(im){cover(im,s,W(),H(),phone&&s.mf||s.focus,whole);
   // The file is chosen by the width the picture is drawn at, not the screen's: cut to fill a phone, it is far wider.
   if(im.srcset)im.sizes=Math.round(parseFloat(im.style.width))+'px'}
 }
 const word=document.querySelector('.word'),cap=document.querySelector('.cap'),count=document.querySelector('.count'),cut=document.querySelector('.cut'),nav=document.querySelector('.edit');
 let cur=-1;
 function fitWord(){word.style.fontSize='100px';let w=0;const narrow=W()<=760;
  for(const d of ORDER)for(const part of narrow?DOORS[d].label.split(' '):[DOORS[d].label]){word.textContent=part;w=Math.max(w,word.getBoundingClientRect().width)}
  word.style.fontSize=Math.min(100*(W()-2*(W()>760?Math.max(18,W()*.022):16)-(W()>760?60:4))/w,H()*.3)+'px';if(cur>=0)word.textContent=DOORS[S[cur].door].label;
  const m=W()>760?Math.max(18,W()*.022):16;for(const p of document.querySelectorAll('.mail')){p.style.fontSize='100px';p.style.fontSize=Math.min(160,100*(W()-2*m-8)/p.scrollWidth)+'px'}
  opts.fitted?.()}
 addEventListener('resize',()=>{S.forEach((_,i)=>frame(i));fitWord();if(cur>=0)place()});
 S.forEach((_,i)=>frame(i));

 const ink=S.map(()=>null);
 function inkOf(i){
  const s=S[i];if(s.kind==='card')return s.tone==='day';
  if(ink[i]==null&&s.low?.complete&&s.low.naturalWidth){
   const b=s.low.getBoundingClientRect(),u=x=>(x-b.left)/b.width,v=y=>(y-b.top)/b.height;
   const top=light(s.low,[u(0),v(0),u(W()),v(H()*.12)]),low=light(s.low,[u(0),v(H()*.62),u(W()*.7),v(H())]);
   ink[i]=(top+low)/2>.56;
  }
  return !!ink[i];
 }

 nav.innerHTML=ORDER.map(d=>`<a href="${DOORS[d].href}" data-door="${d}">${DOORS[d].label}<i class="head"></i></a>`).join('');
 const links=[...nav.querySelectorAll('a')];
 // The doors' own links go through the lab's way in, too.
 nav.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();
  const z=ORDER.indexOf(a.dataset.door);if(S[cur]?.door!==a.dataset.door)show(zones[z][0]);go(DOORS[a.dataset.door].href,cur)});

 let hold=0;
 function show(i){
  i=(i+S.length)%S.length;if(i===cur)return;
  need(i,'high');
  if(cur>=0)els[cur].classList.remove('on');cur=i;els[i].classList.add('on');
  const s=S[i],d=s.door,z=ORDER.indexOf(d);
  document.body.classList.toggle('light',inkOf(i));
  document.documentElement.style.setProperty('--ink',inkOf(i)?'#111':'#fff');
  word.textContent=DOORS[d].label;word.href=to(i);
  // A card whose own words are the door's name (Fragile in Caslon) says it alone: the name in Syne would only repeat it.
  word.style.visibility=s.kind==='card'&&(opts.cards!==false||s.named)?'hidden':'';
  links.forEach((a,k)=>a.toggleAttribute('aria-current',k===z));
  cap.innerHTML=s.kind==='film'?`<i>${s.title}</i>`:s.kind==='mar'?`Mar del Corral${credit[s.k]?`<span>${credit[s.k]}</span>`:''}`:s.kind==='photo'?`<span>${ES?'Fotografía de Mar':'Photograph by Mar'}</span>`:'';
  count.textContent=String(i+1).padStart(2,'0')+' / '+S.length;
  place();
  clearTimeout(hold);hold=setTimeout(()=>sharpen(i),220);
  shown(i);
 }
 function sharpen(i){
  const s=S[i];if(s.kind==='card'||s.high||!s.low)return;
  if(hushed)return;
  s.high=img(s,'100vw');s.high.style.opacity=0;els[i].append(s.high);frame(i);
  // The sharp file of the shot on screen counts as one of the lanes: it comes before the next shots' small files.
  const h=s.high;busyNet.add(h);inflight++;const done=()=>{if(busyNet.delete(h)){inflight--;feed()}};
  h.addEventListener('load',done,{once:true});h.addEventListener('error',done,{once:true});
  h.decode().then(()=>{h.style.opacity=1}).catch(()=>{});
 }
 function place(){
  const s=S[cur],z=ORDER.indexOf(s.door),list=zones[z],k=list.indexOf(cur);
  const a=links[z],h=a.querySelector('.head'),w=a.getBoundingClientRect().width-6;
  h.style.left=((k+.5)/list.length*w)+'px';
 }
 function at(x){
  const f=Math.min(.9999,Math.max(0,x/W())),z=Math.floor(f*5),g=f*5-z,list=zones[z];
  return list[Math.min(list.length-1,Math.floor(g*list.length))];
 }

 let auto=true,timer=0,idle=0,locked=false;
 function play(){clearTimeout(timer);if(!auto||locked||document.hidden||cur<0)return;
  timer=setTimeout(()=>{show(cur+1);play()},S[cur].d)}
 function takeOver(){auto=false;clearTimeout(timer);clearTimeout(idle);document.body.classList.add('hand');hand(true)}
 function letGo(ms=3500){clearTimeout(idle);idle=setTimeout(()=>{auto=true;document.body.classList.remove('hand');hand(false);play()},ms)}
 document.addEventListener('visibilitychange',play);

 let down=null;
 const busy=()=>locked||opts.busy?.();
 addEventListener('pointermove',e=>{if(busy())return;
  if(e.pointerType==='mouse'){takeOver();show(at(e.clientX));cut.style.transform=`translateX(${e.clientX}px)`;letGo()}
  else if(down){if(down.axis==='y')return;const dx=Math.abs(e.clientX-down.x),dy=Math.abs(e.clientY-down.y);
   if(!down.axis&&(dx>8||dy>8))down.axis=opts.vertical&&dy>dx?'y':'x';
   if(down.axis==='x'){down.moved=true;takeOver();show(at(e.clientX))}}
 });
 addEventListener('pointerdown',e=>{if(busy())return;if(e.pointerType!=='mouse'){down={x:e.clientX,y:e.clientY,t:performance.now(),moved:false,axis:null};takeOver();if(!e.target.closest('a')&&!opts.vertical&&!opts.tapAnywhere)show(at(e.clientX))}});
 addEventListener('pointerup',e=>{if(busy())return;
  if(e.pointerType==='mouse'){if(e.button===0&&!e.target.closest('a')&&!opts.clickHere?.(e))go(to(cur),cur);return}
  if(!down)return;const tap=!down.moved&&!down.axis&&performance.now()-down.t<400;down=null;
  if(tap&&!e.target.closest('a')){
   const onWord=word.contains(document.elementFromPoint(e.clientX,e.clientY))||opts.tapHere?.(e);
   if(onWord||opts.tapAnywhere)go(to(cur),cur);else if(!opts.vertical)show(at(e.clientX))}
  letGo(2600);
 });
 document.body.addEventListener('mouseleave',()=>{document.body.classList.remove('hand');hand(false);letGo(600)});
 addEventListener('keydown',e=>{if(busy())return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){takeOver();show(cur+(e.key==='ArrowRight'?1:-1));letGo(6000)}
  else if(e.key==='Enter'&&document.activeElement===document.body)go(to(cur),cur);
 });
 nav.addEventListener('focusin',e=>{const a=e.target.closest('a');if(!a)return;takeOver();show(zones[ORDER.indexOf(a.dataset.door)][0])});
 nav.addEventListener('focusout',()=>letGo());
 word.style.pointerEvents='auto';

 // The first shot alone, first; the Home waits for it as it waited for its first three.
 const start=opts.start?.()??0,first=need((start+S.length)%S.length,'high');
 await (first?first.decode().catch(()=>{}):Promise.resolve());
 // The name is measured in Syne: on a first visit Safari may not have it yet, and the name would be fitted (and cut
 // out) at the size of the fallback face.
 await Promise.race([document.fonts.load('800 100px Syne'),new Promise(r=>setTimeout(r,2500))]).catch(()=>{});
 fitWord();
 document.fonts.ready.then(()=>{fitWord();if(cur>=0)place()});
 show(start);if(!reduced)play();else auto=false;
 feeding=true;feed();
 write(document.querySelector('.sign .sig'),{speed:1.1});
 // Going through a door: nothing more is asked for, and what is still on its way is let go (an image whose file is
 // taken away is no longer fetched), so the section is not kept waiting behind the Home's pictures.
 // The shot on screen is kept if it is still coming (it rises with the gate); its sharp file is let go if it has not
 // arrived, as it is not shown until it has: the gate rises with the picture as it is on screen.
 function hush(){hushed=true;feeding=false;const keep=[S[cur]?.low];
  for(const im of busyNet)if(!im.complete&&!keep.includes(im)){busyNet.delete(im);inflight--;im.removeAttribute('srcset');im.src='data:,';
   const s=S.find(x=>x.low===im||x.high===im);if(s){if(s.low===im)s.low=null;else s.high=null}im.remove()}}
 // Back on the Home (the browser's own Back keeps the page as it was): the queue goes on.
 function wake(){if(!hushed)return;hushed=false;feeding=true;feed()}
 return {S,els,to,zones,show,play,hush,wake,need,get cur(){return cur},word,nav,
  lock(on){locked=on;if(on){clearTimeout(timer);clearTimeout(idle)}else{auto=true;play()}},
  takeOver,letGo,door:i=>S[i].door,W,H};
}

// What is behind each door: the section itself, loaded quietly in a frame that cannot be touched, so a lab can show
// it before you go in. A film's door shows View Films, one room for all the films (see choose()).
const frames=new Map();
export function behind(host,href){
 const url=href.split(/[?#]/)[0];
 let f=frames.get(url);
 if(!f){f=document.createElement('iframe');f.src=url;f.className='behind';f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.setAttribute('inert','');f.title='';
  f.ready=new Promise(r=>f.addEventListener('load',()=>setTimeout(r,250),{once:true}));
  host.append(f);frames.set(url,f);
  // No more than three rooms are kept loaded at once.
  if(frames.size>3){const [k,old]=frames.entries().next().value;if(old!==f){old.remove();frames.delete(k)}}}
 for(const [,g] of frames)g.classList.toggle('here',g===f);
 return f;
}

// Going through a door and coming back. Before leaving, the lab notes which shot it left from; when the visitor
// comes back with Back, the lab plays its way out from that shot.
const KEY='enter-lab';
export function leaving(i){sessionStorage.setItem(KEY,JSON.stringify({path:location.pathname,i,at:Date.now()}))}
// The shot the visitor left the Home on (0 if none), and the shot a Home that came down over a page was showing (drop.js).
export function lastShot(){try{const v=JSON.parse(sessionStorage.getItem(KEY)||'null');return v&&v.path===location.pathname?v.i:0}catch(e){return 0}}
export function dropped(){try{const v=JSON.parse(sessionStorage.getItem('mdc-drop')||'null');sessionStorage.removeItem('mdc-drop');if(v&&Date.now()-v.at<8000)return v}catch(e){}return null}
export function returning(){
 try{const v=JSON.parse(sessionStorage.getItem(KEY)||'null');
  const nav=performance.getEntriesByType('navigation')[0];
  const mine=v&&v.path===location.pathname;
  if(mine&&nav?.type==='back_forward')return v;
  // Back by a link too (the name Mar del Corral, the menu): the gate comes down over the page just left (from).
  const r=document.referrer?new URL(document.referrer):null;
  if(r&&r.origin===location.origin&&r.pathname!==location.pathname&&nav?.type==='navigate')return {...(mine?v:{i:0}),from:r.href};
 }catch(e){}
 return null;
}
// In the room behind a frame of a film, that film is put in front, as it will be on arriving.
export function choose(frame,href){
 // Without a film named, View Films opens on its first film: so is the room under the gate.
 const slug=new URLSearchParams((href.split('?')[1]||'').split('#')[0]).get('film')||null;
 // View Films gets ready a moment after its page has loaded: try again until it answers (for up to 4 s).
 const put=(n=0)=>{let done=false;try{const d=frame.contentWindow.door;if(d?.select){d.select(slug);done=true}}catch(e){}
  if(!done&&n<20)setTimeout(()=>put(n+1),200)};
 frame.ready.then(()=>put());
}
export const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export function tween(ms,fn){return new Promise(done=>{const t0=performance.now();
 (function f(t){const u=reduced?1:clamp((t-t0)/ms);fn(u);u<1?requestAnimationFrame(f):done()})(t0)})}
