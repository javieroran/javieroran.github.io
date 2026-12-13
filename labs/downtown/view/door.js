// View Films, three labs. This is inside/film.js (the approved way into a film and the Treatment journey), copied
// so that any composition of View Films can open a film: the page supplies a view (its frames, the active film's title,
// client and format, and whatever else it wants pushed aside) instead of the approved wheel. The way in, the film, the
// journey and the way back are the approved ones, line for line; only the lines marked VIEW differ.
// Original header:
// Inside the Film, three labs. Each page is the approved Selected Work (Purple Cinema V02 with Into the masking),
// untouched up to the moment the film fills the room. From there the scroll keeps going: the film goes on playing
// while Behind the Film, the credits and the way back are composed around it, then it shrinks back into its place
// on the wheel, and Selected Work is there again. Each lab only composes the journey (see build() in each page).
//
// One number, p, carries the whole visit: 0…1 is the way in (the approved move, drawn by entry()), 1…1+S the
// journey (drawn by the lab), 1+S…2+S the way back (the way in, reversed). A spring drives p towards a target that
// the wheel, the finger, the keys and the links move, so every move can be reversed half-way.
import {MASTER} from '../purple/purple.js';
import {clamp,lerp,step,lerpRect,inset,screen} from '../purple/open.js';
import {links,arrive} from '../purple-pages/site.js';
import {ROUTES,switcher,L as LL} from '../routes.js';
import {es} from '../inside/es.js';
export {clamp,lerp,step,lerpRect};

const VIMEO={'altius':'1018918518?h=d8c56c32c3','for-hemma':'337510595','just-ball':'901855925','meet-cycle':'541007132','no-es-un-lugar':'1108198960','the-del-pieros':'832596988','where-dreams-find-their-way':'1018915740'};
export const FILM={'no-es-un-lugar':{w:1920,dur:68.82},'just-ball':{w:1920,dur:95.06},'for-hemma':{w:1920,dur:280.8},'altius':{w:1920,dur:45.05},
 'meet-cycle':{w:1920,dur:114.17},'the-del-pieros':{w:1920,dur:66.64},'where-dreams-find-their-way':{w:1550,dur:93.05}};
const seekTo=async(p,t)=>{if(Math.abs((await p.getCurrentTime())-t)>.05)await p.setCurrentTime(t)};
const clock=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
export const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

// The film's own page on the site holds Mar's words, the moments, the stills beside them and the credits.
// They are read from there, so every word in the labs is the site's.
const cache={};
const content=slug=>cache[slug]||=read(slug);
async function read(slug){
 // Loading (Dec 2026): on a film's own address its words are already in the page (film-source): read there, not
 // asked for again.
 const src=location.pathname==='/films/'+slug+'/'&&document.querySelector('.film-source'),here=src&&src.querySelector('.beat');
 const doc=here?src:new DOMParser().parseFromString(await fetch('/films/'+slug+'/').then(r=>r.text()),'text/html');
 const beats=[...doc.querySelectorAll('.beat')].map(b=>{const m=b.querySelector('.beat-copy > .moment');
  // A beat may also carry a line under Mar's words (.by), a quote from the film with who says it, and several stills,
  // each with its caption (Altius) or its own moment (For Hemma); the opening beat is the film's presentation. Films without them read as before.
  const q=b.querySelector('.quote');
  return {text:es(b.querySelector('.beat-copy > p:not(.by)')?.textContent.trim()||b.querySelector('p')?.textContent.trim()||''),moment:m?{at:+m.dataset.seconds,label:es(m.textContent.trim())}:null,echo:b.querySelector('.film-echo img')?.getAttribute('src')||null,
   opening:b.classList.contains('opening'),by:es(b.querySelector('.by')?.textContent.trim()||null),
   quote:q?{text:q.querySelector('p').textContent.trim(),by:q.querySelector('cite')?.textContent.trim()||''}:null,
   echoes:[...b.querySelectorAll('.film-echo')].map(f=>{const fm=f.querySelector('.moment');return {src:f.querySelector('img').getAttribute('src'),caption:es(f.querySelector('figcaption')?.textContent.trim()||null),moment:fm?{at:+fm.dataset.seconds,label:es(fm.textContent.trim())}:null}})}});
 const credits=[...doc.querySelectorAll('.credit-scene')].map(sc=>[...sc.querySelectorAll('.credit')].map(c=>({role:c.querySelector('span').textContent.trim(),names:c.querySelector('p').textContent.split('\n').map(s=>s.trim()).filter(Boolean)})));
 return {beats,credits};
}
// The film's stills, with the black bars some of them carry (left, top, right, bottom, as fractions of the file).
const BARS={'1920x1080':[0,.1222,1,.8778],'review-3':[0,.121,1,.879],'review-4':[0,.121,1,.879]};
// The other films' stills: size, and the picture inside the file where it has bars (left, top, right, bottom, in pixels).
const FRAMES={
 'no-es-un-lugar':{_:[1920,1080,192,0,1727,1080],'10':[1920,1080,218,0,1726,1080],'frame-23':[1920,1080,214,0,1727,1080],'frame-28':[1920,1080],poster:[1536,1080],'selected-sin-bordes':[1595,1126]},
 'the-del-pieros':{_:[1920,1080,177,0,1736,1080],'frame-135':[1920,1080],'19':[1920,1080],car:[1440,997],champion:[1440,997],embrace:[1440,997],poster:[1440,997]},
 'just-ball':{_:[1576,1080],whistle:[2048,1369]},
 'altius':{_:[1920,1080],slate:[2530,1320],frame:[1920,1012]},
 'meet-cycle':{_:[1920,1080],'p2':[1920,1080,220,0,1700,1080],'p7':[1920,1080,463,43,1457,1037],'p8':[1920,1080,463,43,1457,1037],'23':[1920,1080,463,43,1457,1037],
  '36':[1920,1080,510,90,1410,990],'p10':[1920,1080,510,90,1410,990],'42':[1920,1080,461,41,1459,1039],
  'frame-72':[1920,1080,220,0,1700,1080],'frame-75':[1920,1080,463,43,1457,1037],'frame-76':[1920,1080,463,43,1457,1037],
  'frame-77':[1920,1080,463,43,1457,1037],'frame-85':[1920,1080,463,43,1457,1037]},
 'where-dreams-find-their-way':{_:[1550,1080],'28':[1550,1080,247,0,1306,1080],poster:[2344,1622]}};
const SIZE={'8':[1920,1080],'19':[1920,1080],'28':[1920,1080],'43':[1920,1080],'47':[1920,1080],'50':[1920,1080],'53':[1920,1080],
 'dance':[2048,873],'gesture40':[1920,816],'outside':[2048,873],'poster':[1920,816],'review-0':[1440,614],'review-1':[1440,614],'review-2':[1440,612],'review-3':[1440,810],'review-4':[1440,824]};

const MARKUP=`<div class="mask"></div>
 <div class="j under"></div>
 <div class="screen" aria-hidden="true"><div class="pic"><video class="loop" muted playsinline loop preload="none"></video><div class="dip"></div></div></div>
 <div class="j over"></div>
 <div class="cw" aria-hidden="true"><p class="client"></p></div>
 <button class="hit" type="button" tabindex="-1" aria-label="${LL('Play or pause the film','Reproducir o pausar la película')}"></button>
 <div class="ctl"><div class="row"><button class="play" type="button" tabindex="-1">${LL('Play film','Ver la película')}</button><span class="time"></span><button class="again" type="button" tabindex="-1" hidden>${LL('From the beginning','Desde el principio')}</button><button class="sound" type="button" tabindex="-1" hidden>${LL('Sound on','Con sonido')}</button><span class="nofilm">${LL('The film can’t play here just now','Ahora mismo la película no puede verse aquí')}</span><a class="elsewhere" target="_blank" rel="noopener noreferrer">${LL('Watch on Vimeo','Verla en Vimeo')}</a></div></div>
 <div class="bar" role="slider" aria-label="${LL('Position in the film','Posición en la película')}" aria-valuemin="0" tabindex="-1"><span class="done"></span></div>
 <nav class="fnav" aria-label="Film"><a href="#note" data-to="note">Behind the Film<i class="arrow" aria-hidden="true"></i></a></nav>
 <button class="note-back" type="button" hidden>${LL('Return to note','Volver al texto')}</button>`;

// Measuring (Dec 2026): View Films only says what happened, as an event on the window; /labs/downtown/analytics.js
// decides whether anything is sent (only on mardelcorral.com, only with the visitor's consent). Nothing here changes
// what anyone sees.
const tell=(type,detail={})=>dispatchEvent(new CustomEvent('mdc:measure',{detail:{type,...detail}}));

// VIEW: where an open film lives. On the site (/work/ and /films/) it is the film's own page; in a lab, #<slug>.
const SITE_PAGE=/^\/(work|films)\//.test(location.pathname);
const own=slug=>SITE_PAGE?'/films/'+slug+'/':'#'+slug;
const TITLE=SITE_PAGE?'View Films — Mar del Corral':document.title;

// VIEW: the site in its final order.
export async function viewFilms(root,{view:makeView,build}){
 const only='for-hemma',all=true;
 const nav=document.createElement('nav');nav.className='switch';nav.setAttribute('aria-label','Site');
 nav.innerHTML=switcher(ROUTES.work);
 root.append(nav);
 // VIEW: the first time, a word and an arrow say that the films go on with the wheel or a finger. It leaves at the
 // first move and does not come back.
 const more=document.createElement('div');more.className='more';more.setAttribute('aria-hidden','true');
 more.innerHTML='Scroll<i class="arrow"></i>';root.append(more);
 const gone=()=>{more.classList.add('gone');for(const k of ['wheel','touchmove','keydown','pointerdown'])removeEventListener(k,gone)};
 for(const k of ['wheel','touchmove','keydown','pointerdown'])addEventListener(k,gone,{passive:true});
 root.insertAdjacentHTML('afterbegin',MARKUP);
 const $=s=>root.querySelector(s);
 const mask=$('.mask'),under=$('.j.under'),over=$('.j.over'),scr=$('.screen'),pic=$('.pic'),loop=$('.loop'),cw=$('.cw .client');
 const hit=$('.hit'),ctl=$('.ctl'),bar=$('.bar'),done=bar.querySelector('.done'),fnav=$('.fnav'),noteBack=$('.note-back');
 const playBtn=ctl.querySelector('.play'),time=ctl.querySelector('.time'),again=ctl.querySelector('.again'),sound=ctl.querySelector('.sound'),elsewhere=ctl.querySelector('.elsewhere');
 const set=(cls,on)=>root.classList.toggle(cls,on);
 let read=false,p=0,v=0,target=0,raf=0,last=0,dir=1,timer=0,film=-1,geo=null,P,others=[],ui=[],J=null,S=0,jmode=false,ignorePop=false,touch=null;
 const open=()=>p>0||target>0;
 const view=await makeView(root,{onOpen:j=>go(j),blocked:open});// VIEW
 const L=view.L;
 const back=document.createElement('a');back.className='back';back.href='#';back.textContent='View Films';back.tabIndex=-1;root.append(back);
 const home=document.createElement('a');home.className='sign';home.href=ROUTES.home;home.setAttribute('aria-label','Mar del Corral, home');// VIEW
 home.innerHTML='<img alt="" src="/assets/MAR-DEL.png"><img alt="" src="/assets/CORRAL.png">';root.append(home);
 const hero=()=>root.querySelector('.frame.active');
 links(hero);arrive(hero());
 const texts=content(only).catch(()=>null);
 // Loading (Dec 2026): every film's own page (Mar's words, the moments, the credits) used to be asked for at once on
 // arriving, all seven beside the seven stills. Now the film in front is asked for at once (it is the one that opens),
 // and the others one after another once the page has loaded and is idle, so each is there before it can be opened.
 if(all){const want=new URLSearchParams(location.search).get('film')||(location.pathname.match(/^\/films\/([^/]+)/)||[])[1]||decodeURIComponent(location.hash.slice(1));
  const first=L.films.find(f=>f.slug===want)?.slug||L.films[Math.max(0,L.active)]?.slug;if(first)content(first).catch(()=>null);
  const rest=()=>{const k=L.films.find(f=>!cache[f.slug]);if(!k)return;content(k.slug).catch(()=>null).finally(()=>later(rest))};
  const later=f=>(window.requestIdleCallback||(g=>setTimeout(g,300)))(f,{timeout:2000});
  (document.readyState==='complete'?Promise.resolve():new Promise(r=>addEventListener('load',r,{once:true}))).then(()=>later(rest))}

 // ---------- The film (Vimeo, the whole film with its sound) ----------
 let api=null,player=null,iframe=null,slug=null,state='clip',playing=false,sec=0,stamp=0,from=0,downAt=0,give=0,titles=0,wake=0,begun=false,failed=false,limit=0;
 const loadApi=()=>api||=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://player.vimeo.com/api/player.js';s.onload=ok;s.onerror=no;document.head.append(s)});
 function prepare(g){
  if(slug===g.film.slug)return;
  drop();slug=g.film.slug;
  const id=VIMEO[slug],sep=id.includes('?')?'&':'?';
  iframe=document.createElement('iframe');iframe.className='film';iframe.title=g.film.title;iframe.tabIndex=-1;
  iframe.allow='autoplay; fullscreen; picture-in-picture';
  iframe.src=`https://player.vimeo.com/video/${id}${sep}controls=0&title=0&byline=0&portrait=0&dnt=1&playsinline=1&autopause=0&keyboard=0`;
  pic.append(iframe);place();
  loop.src=g.film.video;
  const mine=iframe;
  // The film's page on Vimeo, for when it cannot play here.
  const [vid,q]=id.split('?'),h=new URLSearchParams(q||'').get('h');elsewhere.href=`https://vimeo.com/${vid}${h?'/'+h:''}`;
  player=loadApi().then(()=>{if(mine!==iframe)return null;const p=new Vimeo.Player(mine);
   // Measuring: the first play of this film, how far it is watched (10, 25, 50, 75, 90 %, each once), its end.
   const film={film_slug:g.film.slug,video_title:g.film.title,video_provider:'vimeo',video_duration:Math.round(FILM[g.film.slug].dur)},marks=new Set();let started=false;
   p.on('timeupdate',d=>{sec=d.seconds;stamp=performance.now();if(state==='cue'&&playing&&sec>from+.04)show();
    for(const m of [10,25,50,75,90])if(started&&d.percent*100>=m&&!marks.has(m)){marks.add(m);tell('video_progress',{...film,video_percent:m,video_current_time:Math.round(d.seconds)})}});
   p.on('play',()=>{playing=true;label();if(!started){started=true;tell('video_start',film)}});p.on('playing',()=>{playing=true;stamp=performance.now()});
   p.on('pause',()=>{playing=false;titlesBack();label()});p.on('ended',()=>{playing=false;if(started&&!marks.has(100)){marks.add(100);tell('video_complete',{...film,video_percent:100})}stop(false)});
   return p.ready().then(()=>{ok=true;if(failed&&mine===iframe){failed=false;set('failed',false);label()}p.setCurrentTime(0).catch(()=>{});return p})}).catch(()=>null);
  // When Vimeo will not play a film here (a film kept to other sites answers nothing at all), the player never gets
  // ready. After 9 s it is taken as unable to play: Play film gives way to a quiet line and the film's page on Vimeo.
  // If it does get ready later, Play film comes back.
  let ok=false;clearTimeout(limit);
  limit=setTimeout(()=>{if(!ok&&mine===iframe){failed=true;if(state==='cue')fail();else label()}},9000);
  player.then(p=>{if(!p&&mine===iframe){failed=true;if(state==='cue')fail();else label()}});
 }
 function fail(){
  clearTimeout(give);clearTimeout(titles);state='clip';playing=false;failed=true;
  for(const k of ['cue','onfilm','rolling'])set(k,false);set('failed',true);sound.hidden=true;
  if(jmode)loop.play().catch(()=>{});else clip()?.play().catch(()=>{});label();
 }
 // The iframe is the master's whole frame, at the size of the picture filling the room; the screen crops its bars.
 function place(){
  if(!iframe||!geo)return;const {F}=geo,s=F.w/MASTER[slug][0],w=FILM[slug].w*s,h=1080*s;
  Object.assign(pic.style,{width:F.w+'px',height:F.h+'px'});
  Object.assign(iframe.style,{width:w+'px',height:h+'px',left:(F.w-w)/2+'px',top:(F.h-h)/2+'px'});
 }
 function drop(){stop(true);clearTimeout(limit);failed=false;set('failed',false);if(iframe){iframe.remove();iframe=null}player=null;slug=null;loop.removeAttribute('src');loop.load()}
 const clip=()=>geo?.frame.querySelector('video');
 async function begin(at=0){
  if(failed){fail();return}
  from=at;state='cue';downAt=performance.now();set('cue',true);label();
  clearTimeout(give);give=setTimeout(()=>{if(state==='cue')stop(false)},10000);
  const p=await player;if(!p||state!=='cue'){if(state==='cue')stop(false);return}
  try{await seekTo(p,at);await p.setMuted(false);await p.play();sound.hidden=true}
  catch{try{await p.setMuted(true);await p.play();sound.hidden=false}catch{fail()}}
 }
 function show(){
  const wait=550-(performance.now()-downAt);if(wait>0){setTimeout(show,wait);return}
  if(state!=='cue')return;
  clearTimeout(give);state='film';set('cue',false);set('onfilm',true);label();
  // the clip goes on under the film while the film fades in over it, then rests
  setTimeout(()=>{if(state==='film'){clip()?.pause();loop.pause()}},750);
  clearTimeout(titles);titles=setTimeout(()=>{if(state==='film'&&playing)set('rolling',true)},1600);
 }
 function titlesBack(){clearTimeout(titles);set('rolling',false)}
 function stop(hard){
  clearTimeout(give);clearTimeout(titles);
  if(state==='clip')return;state='clip';playing=false;
  player?.then(p=>p&&p.pause()).catch(()=>{});
  if(hard){set('hard',true);setTimeout(()=>set('hard',false),60)}
  for(const k of ['cue','onfilm','rolling'])set(k,false);
  sound.hidden=true;if(jmode)loop.play().catch(()=>{});else clip()?.play().catch(()=>{});label();
 }
 function toggle(){
  if(state==='clip')begin(0);
  else if(state==='film')player.then(p=>{if(!p)return;if(playing)p.pause();else{p.play();clearTimeout(titles);titles=setTimeout(()=>{if(playing)set('rolling',true)},1500)}});
 }
 const now=()=>state==='film'?Math.min(FILM[slug].dur,sec+(playing?(performance.now()-stamp)/1000:0)):0;
 function label(){
  if(!slug)return;const d=FILM[slug].dur;set('failed',failed);
  playBtn.textContent=state==='film'?(playing?LL('Pause','Pausa'):LL('Play','Seguir')):LL('Play film','Ver la película');
  time.textContent=state==='film'?clock(now())+' / '+clock(d):clock(d);
  again.hidden=state!=='film';
 }
 function layoutCtl(){
  const {end}=geo,keep=[playBtn.textContent,time.textContent,again.hidden];
  playBtn.textContent=LL('Pause','Pausa');time.textContent=clock(FILM[slug].dur)+' / '+clock(FILM[slug].dur);again.hidden=false;
  const w=ctl.querySelector('.row').offsetWidth;
  [playBtn.textContent,time.textContent,again.hidden]=keep;
  const fits=end.right-w>=end.clientRight+28;
  geo.ctlAt=fits?{x:end.right-w,y:end.client.y}:{x:end.client.x,y:end.fmt.y+end.line};
 }
 (function tick(){
  if(state==='film'&&slug){const t=now();done.style.width=(t/FILM[slug].dur*100)+'%';time.textContent=clock(t)+' / '+clock(FILM[slug].dur);bar.setAttribute('aria-valuenow',Math.round(t))}
  requestAnimationFrame(tick);
 })();
 bar.addEventListener('click',e=>{const b=bar.getBoundingClientRect(),t=Math.max(0,Math.min(1,(e.clientX-b.left)/b.width))*FILM[slug].dur;
  if(state==='clip')begin(t);else player.then(p=>p&&seekTo(p,t).then(()=>p.play()))});
 playBtn.addEventListener('click',toggle);hit.addEventListener('click',toggle);
 again.addEventListener('click',()=>player.then(p=>p&&seekTo(p,0).then(()=>p.play())));
 sound.addEventListener('click',()=>player.then(p=>p&&p.setMuted(false).then(()=>{sound.hidden=true})));
 function awake(){if(state!=='film')return;set('awake',true);clearTimeout(wake);wake=setTimeout(()=>set('awake',false),2400)}
 for(const t of ['pointermove','touchstart'])addEventListener(t,awake,{passive:true});

 // A moment: the film goes to that second, wherever it is on the page; "Return to note" puts it back.
 let saved=null;
 async function moment(at){
  tell('behind_the_film',{action:'moment',film_slug:slug,moment_seconds:Math.round(at)});
  if(state==='clip'){saved={time:0,paused:true,target};begin(at)}
  else{const pl=await player;if(!pl)return;saved={time:now(),paused:!playing,target};await seekTo(pl,at);pl.play()}
  noteBack.hidden=false;
 }
 noteBack.addEventListener('click',async()=>{tell('behind_the_film',{action:'return_to_note',film_slug:slug});const s=saved;saved=null;noteBack.hidden=true;if(!s)return;
  const pl=await player;if(pl){if(s.time<.5&&s.paused)stop(false);else{await seekTo(pl,s.time);s.paused?pl.pause():pl.play()}}
  target=s.target;run()});

 // ---------- Geometry of the way in (from the approved move) ----------
 function measure(){
  const W=innerWidth,H=innerHeight,narrow=W<=760,f=L.films[film],ratio=view.ratios[f.slug];
  const A={...L.rects[film]},F=screen(ratio,W,H),t=view.title;
  const m=narrow?16:Math.max(20,W*.03),s1=narrow?Math.min(W*.15,70):Math.min(W*.1,H*.17);
  const tw=t.right-t.left,th=t.bottom-t.top,k=Math.min(s1/t.size,(W-2*m)/tw);
  const x1=narrow?m:Math.max(m,F.x+W*.04);
  const room=F.y+F.h-th*k*(narrow?.4:.55);
  const line=parseFloat(getComputedStyle(view.fmts[0]).lineHeight);
  const y1=Math.min(room,H-m-th*k-s1*.3-3*line);
  const end={x:x1,y:y1,k,right:x1+tw*k,bottom:y1+th*k};
  end.client={x:x1,y:end.bottom+s1*.3};
  const cwd=view.client.offsetWidth,fw=view.fmts[0].offsetWidth;
  end.fmt={x:Math.max(x1,x1+cwd-fw),y:end.client.y+line};end.clientRight=x1+cwd;end.line=line;
  const pos=el=>{const m=/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(el.style.transform);return m?{x:+m[1],y:+m[2]}:{x:0,y:0}};
  geo={W,H,narrow,A,F,t,start:{fmt:pos(view.fmts[0]),client:pos(view.client)},end,film:f,frame:L.frames[film],ratio};
 }
 view.move=e=>{
  // VIEW: the title is placed by its transform alone (translate, then scale from a base size), so any page can move it.
  const {t,end,start}=geo,k=lerp(1,end.k,e),s=t.size/(view.base||100)*k;
  for(const el of [view.ink,view.light])el.style.transform=`translate(${lerp(t.left,end.x,e)}px,${lerp(t.top,end.y,e)}px) scale(${s})`;
  const fx=lerp(start.fmt.x,end.fmt.x,e),fy=lerp(start.fmt.y,end.fmt.y,e);
  for(const el of view.fmts)el.style.transform=`translate(${fx}px,${fy}px)`;
  view.client.style.transform=`translate(${lerp(start.client.x,end.client.x,e)}px,${lerp(start.client.y,end.client.y,e)}px)`;
 };
 function enter(){
  const g=geo;P={x:g.A.x+g.A.w/2,y:g.A.y+g.A.h/2};
  others=L.frames.map((el,j)=>({el,j,r:{...L.rects[j]},o:parseFloat(el.style.opacity)||0})).filter(o=>o.el!==g.frame);
  // VIEW: the page's own furniture, besides the signature and the switcher
  ui=[...(view.ui||[]),root.querySelector('.sign'),root.querySelector('.switch')].filter(Boolean).map(el=>{el.style.transform='';return {el,b:el.getBoundingClientRect()}});
  // The white copy of the client stays hidden until the way in places it (its first frame would be in the corner).
  cw.textContent=view.client.textContent;cw.parentNode.style.clipPath='inset(100%)';
  prepare(g);label();place();layoutCtl();
  bar.setAttribute('aria-valuemax',Math.round(FILM[slug].dur));
 }
 const box=(el,r)=>{el.style.width=Math.max(0,r.w)+'px';el.style.height=Math.max(0,r.h)+'px';el.style.transform=`translate3d(${r.x}px,${r.y}px,0)`};
 // The screen: the picture shown in any rectangle, filling it (cropped, never stretched), f = the point kept in view.
 let screenAt=null;
 function placeScreen(R,f=[.5,.5]){
  const {F}=geo,k=Math.max(R.w/F.w,R.h/F.h),aw=F.w*k,ah=F.h*k;
  const l=Math.min(0,Math.max(R.w-aw,R.w/2-f[0]*aw)),t=Math.min(0,Math.max(R.h-ah,R.h/2-f[1]*ah));
  box(scr,R);pic.style.transform=`translate3d(${l}px,${t}px,0) scale(${k})`;
  Object.assign(hit.style,{left:R.x+'px',top:R.y+'px',width:R.w+'px',height:R.h+'px'});
  Object.assign(bar.style,{left:R.x+'px',width:R.w+'px',top:(R.y+R.h-15)+'px'});
  screenAt=R;
 }
 // The way in: the approved move, untouched.
 // room: on the way out of a journey that ends with the film filling the room (the credits roll over it), the film
 // goes straight from the whole room back to its place among the films, with no black: no masking is born round it.
 function entry(q,room=false){
  const {A,F,W,H,frame}=geo,e=step(0,1,q),T=room?{x:0,y:0,w:W,h:H}:F;
  if(q>.97&&!begun){begun=true;begin(0)}
  if(q<.95&&state!=='clip')stop(true);
  const R=lerpRect(A,T,e),rot=(A.rot||0)*(1-e);
  frame.style.cssText=`left:0;top:0;width:${R.w}px;height:${R.h}px;transform:translate3d(${R.x}px,${R.y}px,0) rotate(${rot}deg);opacity:1;z-index:300`;
  const k=1+e*1.9;
  for(const o of others){const r=o.r,cx=P.x+(r.x+r.w/2-P.x)*k,cy=P.y+(r.y+r.h/2-P.y)*k,w=r.w*k,h=r.h*k;
   o.el.style.cssText=`left:0;top:0;width:${w}px;height:${h}px;transform:translate3d(${cx-w/2}px,${cy-h/2}px,0) rotate(${r.rot||0}deg);opacity:${o.o};z-index:${o.el.style.zIndex||50}`}
  for(const u of ui){u.el.style.transformOrigin=`${P.x-u.b.left}px ${P.y-u.b.top}px`;u.el.style.transform=`scale(${k})`;u.el.style.zIndex=u.el.matches('.switch')?245:''}
  view.away?.(e,k,P);// VIEW: what the page itself pushes aside
  const D=Math.max(0,R.x,R.y,W-R.x-R.w,H-R.y-R.h),M=room?0:D*step(0,.8,q)+1;
  const O={x:R.x-M,y:R.y-M,w:R.w+2*M,h:R.h+2*M};
  room?box(mask,{x:0,y:0,w:0,h:0}):box(mask,O);
  view.move(e);
  view.lightBox.style.zIndex=320;view.lightBox.style.clipPath=inset(O,W,H);
  cw.style.transform=view.client.style.transform;cw.parentNode.style.clipPath=inset(O,W,H);
  placeScreen(room?R:F);
  ctl.style.transform=`translate(${geo.ctlAt.x}px,${geo.ctlAt.y}px)`;ctl.classList.remove('ink');
  const there=q>.9;
  ctl.style.opacity=room?0:step(.82,1,q);ctl.style.pointerEvents=there&&!room?'auto':'none';
  fnav.style.opacity=room?0:step(.82,1,q);
  set('there',there);chrome(there);
 }
 // In the journey the links read black on the paper and white wherever the film or the black is behind them.
 const within=(x,y,R)=>R&&x>=R.x&&x<=R.x+R.w&&y>=R.y&&y<=R.y+R.h;
 function maskBox(){if(mask.style.width==='0px'||!mask.style.width)return null;const m=/translate3d\(([-\d.]+)px,\s*([-\d.]+)px/.exec(mask.style.transform);return m?{x:+m[1],y:+m[2],w:parseFloat(mask.style.width),h:parseFloat(mask.style.height)}:null}
 function ink(){const M=maskBox();for(const el of [back,fnav,noteBack]){const r=el.getBoundingClientRect();if(!r.width)continue;const x=r.left+r.width/2,y=r.top+r.height/2;el.classList.toggle('lite',within(x,y,screenAt)||within(x,y,M))}}
 function chrome(on){for(const el of [playBtn,again,sound,elsewhere,bar,hit,...fnav.querySelectorAll('a')])el.tabIndex=on?0:-1;fnav.style.pointerEvents=on?'auto':'none'}

 // ---------- The journey (drawn by the lab) ----------
 const titleEls=()=>[view.ink.parentNode,view.lightBox,view.client,cw.parentNode];// VIEW
 function intoJourney(){
  under.style.display=over.style.display='';
  entry(1);jmode=true;set('journey',true);
  if(state==='clip'){const c=clip();if(c&&loop.readyState)loop.currentTime=c.currentTime%(loop.duration||1e9);loop.play().catch(()=>{})}
 }
 function outOfJourney(){
  // The journey's layers leave with it, whole: a block of a lab that sets its own visibility (a spread, a credit) would
  // otherwise stay on View Films, over the wheel.
  under.style.display=over.style.display='none';
  jmode=false;set('journey',false);set('paper',false);loop.pause();
  for(const el of titleEls())el.style.opacity='';
  if(state==='clip')clip()?.play().catch(()=>{});
 }
 // What a lab may use.
 const ctx={
  under,over,root,ease,clamp,lerp,step,lerpRect,
  get W(){return geo.W},get H(){return geo.H},get narrow(){return geo.narrow},get F(){return geo.F},get ratio(){return geo.ratio},
  screen:placeScreen,
  mask(O){if(!O){mask.style.width=mask.style.height='0px';return}if(O==='room')O={x:-2,y:-2,w:geo.W+4,h:geo.H+4};box(mask,O)},
  // A black margin of the same width on every side of a rectangle: m=0 nothing, m=1 the whole room.
  masking(R,m){const {W,H}=geo,D=Math.max(0,R.x,R.y,W-R.x-R.w,H-R.y-R.h)+2,M=D*m;m<=0?ctx.mask(null):box(mask,{x:R.x-M,y:R.y-M,w:R.w+2*M,h:R.h+2*M})},
  controls(x,y,ink){const g=geo.narrow?16:Math.max(20,geo.W*.02);x=Math.max(g,Math.min(x,geo.W-g-ctl.offsetWidth));ctl.style.transform=`translate(${x}px,${y}px)`;ctl.classList.toggle('ink',ink==='black')},
  el(tag,cls,parent=under,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;parent.append(e);return e},
  // A still of the film, cropped to its picture.
  still(name,parent=under){
   const d=ctx.el('div','still',parent),im=new Image();im.alt='';im.decoding='async';
   const src=name.startsWith('/')?name:`/media/films/${slug}/${name}.webp`,key=src.split('/').pop().replace('.webp','');
   const own=src.split('/').slice(-2)[0],T=own!=='for-hemma'&&FRAMES[own],q=T&&(T[key]||T._);
   im.src=src;d.append(im);const [w,h]=q||SIZE[key]||[1920,816],c=q?(q.length>2?[q[2]/w,q[3]/h,q[4]/w,q[5]/h]:[0,0,1,1]):BARS[key]||BARS[w+'x'+h]||[0,0,1,1],ra=w*(c[2]-c[0])/(h*(c[3]-c[1]));
   d.ratio=ra;d.place=(R,f=[.5,.5])=>{const ah=Math.max(R.h,R.w/ra),aw=ah*ra,iw=aw/(c[2]-c[0]),ih=ah/(c[3]-c[1]);
    const l=Math.min(0,Math.max(R.w-aw,R.w/2-f[0]*aw)),t=Math.min(0,Math.max(R.h-ah,R.h/2-f[1]*ah));
    Object.assign(d.style,{left:R.x+'px',top:R.y+'px',width:R.w+'px',height:R.h+'px'});
    Object.assign(im.style,{left:l-c[0]*iw+'px',top:t-c[1]*ih+'px',width:iw+'px',height:ih+'px'})};
   return d;
  },
  moment(b,parent){const btn=ctx.el('button','moment',parent,b.label);btn.type='button';btn.addEventListener('click',()=>moment(b.at));return btn},
  goTo(s){target=1+clamp(s,0,S);run()},
  get playing(){return state!=='clip'},
 };
 async function journey(){
  under.replaceChildren();over.replaceChildren();
  const f=geo.film,c=all||f.slug===only?await content(f.slug).catch(()=>null):null;
  if(geo?.film!==f)return;
  J=c&&build?build({...ctx,slug:f.slug,content:{...c,title:f.title,client:f.client}}):{length:0,draw(){}};
  S=J.length||0;
  fnav.hidden=!S;
 }
 function draw(){
  if(!geo)return;
  if(p<=1||p>=1+S||!S){
   if(jmode)outOfJourney();
   entry(p<=1?p:1-(p-1-S),p>1&&J?.out==='room');
  }else{
   if(!jmode)intoJourney();
   const s=p-1;
   if(s>.25&&!read){read=true;tell('behind_the_film',{action:'read',film_slug:L.films[film]?.slug})}
   J.draw(s,ctx);
   const o=1-step(0,.12,s);for(const el of titleEls())el.style.opacity=o;
   // VIEW: Behind the Film says where the film goes on (down); once you are on your way it steps aside.
   const fo=1-step(0,.1,s);fnav.style.opacity=fo;chrome(true);fnav.style.pointerEvents=fo>.5?'auto':'none';ink();
  }
 }

 // ---------- Driving p ----------
 function tick(t){
  const dt=Math.min(.1,last?(t-last)/1000:1/60);last=t;
  if(still){p=target;v=0}else{const k=36,a=(target-p)*k-v*2*Math.sqrt(k);v+=a*dt;p+=v*dt;
   if(Math.abs(target-p)<.0005&&Math.abs(v)<.002){p=target;v=0}}
  p=clamp(p,0,2+S);draw();
  if(p===target){raf=0;last=0;if(p===0)reset();else if(S&&p===2+S||!S&&p===2)reset(true);return}
  raf=requestAnimationFrame(tick);
 }
 function run(){if(!raf){last=0;raf=requestAnimationFrame(tick)}}
 function reset(full){
  // Back on Selected Work: the way back has drawn the frame into its place on the wheel.
  if(film<0)return;
  drop();begun=false;if(jmode)outOfJourney();
  const vid=L.frames[film].querySelector('video');vid.classList.remove('on');vid.pause();
  for(const el of [view.ink,view.light,...view.fmts,view.client,view.lightBox,...titleEls(),...ui.map(u=>u.el)])if(el){el.style.transform=el.style.opacity=el.style.color=el.style.zIndex=el.style.clipPath='';}
  cw.parentNode.style.clipPath='';mask.style.transform=mask.style.width=mask.style.height='';
  for(const u of ui)u.el.style.transformOrigin='';
  view.away?.(0,1,P);// VIEW
  under.replaceChildren();over.replaceChildren();under.style.display=over.style.display='';
  root.classList.remove('inside','there','awake','paper');film=-1;geo=null;p=target=v=0;L.redraw();
  if(history.state?.film){ignorePop=true;history.back()}
  document.title=TITLE;tell('film_close');
  view.focus?.();// VIEW
 }
 async function go(j,wait=false,push=true){
  if(open())return;
  film=j;measure();
  // A film's own address opens its room and waits there, at Play film: playing is the visitor's choice.
  begun=wait;
  const vid=L.frames[j].querySelector('video');if(!vid.getAttribute('src')){vid.src=L.films[j].video;vid.preload='auto'}
  vid.play().then(()=>{const on=()=>vid.classList.add('on');vid.readyState>=3?on():vid.addEventListener('canplay',on,{once:true})},()=>{});
  root.classList.add('inside');enter();journey();
  // VIEW: an open film is at its own address, /films/<slug>/ (Dec 2026), with its own title; the labs keep #<slug>.
  // Arriving from a link (wait), the film's address keeps what the link carried (?utm_… of a mail), so that a visit is
  // known by where it came from (analytics.js).
  if(push)history.pushState({film:L.films[j].slug},'',own(L.films[j].slug)+(wait&&SITE_PAGE?location.search:''));
  document.title=L.films[j].title+' — Mar del Corral';
  read=false;tell('film_open',{film_slug:L.films[j].slug,film_title:L.films[j].title,how:push?(wait?'link':'view_films'):'history'});
  target=1;run();
  setTimeout(()=>{if(target>=1)back.focus({preventScroll:true})},700);
 }
 // Leaving from anywhere: within the way in, it reverses; further in, the film cuts to the whole room and goes home.
 function close(){
  if(!open())return;
  if(p<=1){target=0}else{if(p<1+S){p=1+S;v=0}target=2+S}
  run();
 }
 addEventListener('popstate',()=>{if(ignorePop){ignorePop=false;return}if(open()&&!history.state?.film)close();
  // VIEW: Forward (or Back) onto a film's address opens that film again, waiting at Play film, as on arrival.
  else if(!open()&&history.state?.film){const j=L.films.findIndex(f=>f.slug===history.state.film);if(j>=0){if(L.active!==j)L.jump(j);setTimeout(()=>go(j,true,false),L.active===j?250:560)}}});
 back.addEventListener('click',e=>{e.preventDefault();close()});
 fnav.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();tell('behind_the_film',{action:'open',film_slug:L.films[film]?.slug});ctx.goTo(J.marks?.[a.dataset.to]??0)});
 addEventListener('keydown',e=>{
  if(!open())return;
  if(e.key==='Escape'){close();return}
  if(e.key===' '&&root.classList.contains('there')&&!e.target.closest?.('a,button,[role=slider]')){e.preventDefault();toggle();return}
  const k={ArrowDown:.3,ArrowUp:-.3,PageDown:1,PageUp:-1}[e.key];
  if(k&&p>=1){e.preventDefault();dir=Math.sign(k);target=clamp(target+k,0,2+S);run();clearTimeout(timer);timer=setTimeout(settle,300)}
 });
 // The two thresholds are never left half-way: a released move finishes whichever way it was going.
 // Inside the journey, a lab may give resting points (stops) the page settles on when it comes near.
 function settle(){
  if(target<1)target=dir<0?(target<.82?0:1):(target>.18?1:0);
  else if(target>1+S)target=dir>0?(target>1+S+.18?2+S:1+S):(target<2+S-.18?1+S:2+S);
  else if(J?.stops){const s=target-1,n=J.stops.reduce((a,b)=>Math.abs(b-s)<Math.abs(a-s)?b:a,1e9);if(Math.abs(n-s)<(J.pull??.22))target=1+n}
  run();
 }
 addEventListener('wheel',e=>{if(!open()||e.ctrlKey)return;e.preventDefault();
  const d=(e.deltaY||e.deltaX)*(e.deltaMode===1?16:1);dir=Math.sign(d)||dir;
  // The way in keeps the approved pace; the journey and the way back go at the lab's own.
  const unit=innerHeight*(target<1?1.4:target>1+S?Math.max(1.4,J?.speed||1):(J?.speed||1));
  target=clamp(target+d/unit,0,2+S);run();awake();
  clearTimeout(timer);timer=setTimeout(settle,160)},{passive:false});
 // A finger: inside the journey half a screen of finger is a screen of page (a phone is short), and a flick carries on.
 addEventListener('touchstart',e=>{if(open())touch={y:e.touches[0].clientY,t:target,ly:e.touches[0].clientY,at:performance.now(),v:0}},{passive:true});
 const tunit=t=>innerHeight*(t<1||t>1+S?.9:(J?.speed||1)*.45);
 addEventListener('touchmove',e=>{if(!touch)return;const yy=e.touches[0].clientY,d=touch.y-yy;if(Math.abs(d)>6){e.preventDefault();dir=Math.sign(d)||dir;
  const now=performance.now();touch.v=(touch.ly-yy)/Math.max(1,now-touch.at);touch.ly=yy;touch.at=now;
  target=clamp(touch.t+d/tunit(touch.t),0,2+S);run()}},{passive:false});
 addEventListener('touchend',()=>{if(touch){if(target>=1&&target<=1+S&&performance.now()-touch.at<80)target=clamp(target+clamp(touch.v*260/tunit(target),-1.2,1.2),1,1+S);settle()}touch=null});
 addEventListener('resize',async()=>{if(!open()||film<0)return;L.redraw();const keep=p;measure();enter();await journey();p=Math.min(keep,2+S);target=Math.min(target,2+S);if(jmode){jmode=false;intoJourney()}draw()});
 // Arriving from a frame of a film on the Home (/work/?film=for-hemma): that film is already in front, chosen, with
 // its title and client, and nothing opens; going in is the visitor's choice. The address keeps the film, so a reload
 // or Forward comes back to it.
 const pick=new URLSearchParams(location.search).get('film'),pj=L.films.findIndex(f=>f.slug===pick);
 if(pj>=0&&L.active!==pj)L.set(pj);
 // Arriving with a film's name after # (/work/#for-hemma, as the films were shared before they had their own pages): the wheel
 // comes to that film and it opens, as if it had been clicked, but it waits at Play film. The name is taken off first, so
 // Back closes it.
 // VIEW: a film's own address (/films/<slug>/, Dec 2026) arrives the same way. A reload of an open film finds its
 // entry already there and opens it in place, so Back still goes to View Films once.
 const path=location.pathname.match(/^\/films\/([^/]+)\/?$/),want=path?path[1]:decodeURIComponent(location.hash.slice(1)),wj=L.films.findIndex(f=>f.slug===want);
 const reopen=path&&history.state?.film===want;
 if(wj>=0){if(!reopen)history.replaceState(null,'',path?'/work/'+location.search:location.pathname+location.search);
  if(path&&!reopen)document.title=TITLE;
  // It opens at the same moment as before (560 ms), but never before the wheel has really turned to it: a slower
  // browser (Safari) can take longer than that, and the film would open with the previous film's client.
  const at=L.active===wj;if(!at)L.jump(wj);const t0=performance.now();
  const when=()=>L.active===wj||performance.now()-t0>3000?go(wj,true,!reopen):setTimeout(when,40);setTimeout(when,at?250:560)}
 // For checking any moment of a visit: inside.go(), then inside.seek(p).
 window.door={go:()=>go(L.active),
  // The Home shows View Films behind a frame of a film with that film already in front (a cut, as the Home cuts).
  select(slug){const j=slug?L.films.findIndex(f=>f.slug===slug):0;if(j>=0&&!open()&&L.active!==j)L.set(j)},
 seek(x){cancelAnimationFrame(raf);raf=0;p=target=clamp(x,0,2+S);v=0;draw();if(p===0)reset()},get p(){return p},get S(){return S},get state(){return state},moment};
}

// The film's path through a journey: resting rectangles at given points of s, eased from one to the next.
// R is a rectangle, f the point of the picture kept in view. hold: the share of each step the film rests.
export function track(keys,hold=.2){
 return s=>{let i=0;while(i<keys.length-2&&s>=keys[i+1].s)i++;const a=keys[i],b=keys[i+1];
  const t=ease(clamp(((s-a.s)/(b.s-a.s)-hold/2)/(1-hold)));
  const fa=a.f||[.5,.5],fb=b.f||[.5,.5];
  return {R:lerpRect(a.R,b.R,t),f:[lerp(fa[0],fb[0],t),lerp(fa[1],fb[1],t)],t,i}};
}

// VIEW: the approved Treatment, read from its own page (inside/1) and run as it is there: its styles, its seven
// sequences and its credits. Nothing of it is copied, so it can never drift from the approved one.
// Its credits are the approved roll (inside/1 ?roll): at the credits the film grows to fill the room and the names
// roll up over it, as at the end of a screening, instead of the page of credits at its side.
export async function treatment(){
 const html=await fetch('/labs/downtown/inside/1/').then(r=>r.text());
 const st=document.createElement('style');st.textContent=html.slice(html.indexOf('<style>')+7,html.indexOf('</style>'));document.head.append(st);
 document.documentElement.classList.add('cr-syne');
 let js=html.slice(html.indexOf('<script type="module">')+22,html.lastIndexOf('</script>'));
 js=js.replace(/^import \{[^}]*\} from '..\/film.js';/m,`import {track,step,ease,lerpRect} from '${location.origin}/labs/downtown/inside/film.js';`);
 js=js.slice(0,js.indexOf("const root=document.getElementById('lab');"))+'\nexport {forHemma,FILMS,rolling};';
 const url=URL.createObjectURL(new Blob([js],{type:'text/javascript'})),m=await import(url);
 const make=c=>c.slug==='for-hemma'?m.forHemma(c):m.FILMS[c.slug]?.(c)||{length:0,draw(){}};
 return c=>m.rolling(c,make);
}
