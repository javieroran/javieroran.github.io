// Into the masking: Selected Work (Purple Cinema V02) opening into the whole film.
// Shared by the transition lab and the Purple site lab. Usage: const {view,cinema}=await intoMasking(root);
import {purple,MASTER} from './purple.js';
import {cinema,lerpRect,step,inset} from './open.js';

const MARKUP=`<div class="mask"></div>
 <div class="cw" aria-hidden="true"><p class="client"></p></div>
 <div class="dip"></div>
 <button class="hit" type="button" tabindex="-1" aria-label="Play or pause the film"></button>
 <div class="ctl"><div class="row"><button class="play" type="button" tabindex="-1">Play film</button><span class="time"></span><button class="again" type="button" tabindex="-1" hidden>From the beginning</button><button class="sound" type="button" tabindex="-1" hidden>Sound on</button></div></div>
 <div class="bar" role="slider" aria-label="Position in the film" aria-valuemin="0" tabindex="-1"><span class="done"></span></div>`;

export async function intoMasking(root){
 // Each film on Vimeo, as embedded on its page on the site.
 const VIMEO={'altius':'1018918518?h=d8c56c32c3','for-hemma':'337510595','just-ball':'901855925','meet-cycle':'541007132','no-es-un-lugar':'1108198960','the-del-pieros':'832596988','where-dreams-find-their-way':'1018915740'};
 // The masters on Vimeo: frame width at 1080 lines, and length in seconds (measured on the files; Vimeo gives the same).
 const FILM={'no-es-un-lugar':{w:1920,dur:68.82},'just-ball':{w:1920,dur:95.06},'for-hemma':{w:1920,dur:280.8},'altius':{w:1920,dur:45.05},
  'meet-cycle':{w:1920,dur:114.17},'the-del-pieros':{w:1920,dur:66.64},'where-dreams-find-their-way':{w:1550,dur:93.05}};
 // Vimeo only answers a seek when the time changes: asking for the time it is already at would wait for ever.
 const seekTo=async(p,t)=>{if(Math.abs((await p.getCurrentTime())-t)>.05)await p.setCurrentTime(t)};
 const clock=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

 root.insertAdjacentHTML('afterbegin',MARKUP);
 const mask=root.querySelector('.mask'),cw=root.querySelector('.cw .client'),dip=root.querySelector('.dip');
 const hit=root.querySelector('.hit'),ctl=root.querySelector('.ctl'),bar=root.querySelector('.bar'),done=bar.querySelector('.done');
 const playBtn=ctl.querySelector('.play'),time=ctl.querySelector('.time'),again=ctl.querySelector('.again'),sound=ctl.querySelector('.sound');
 let c,others=[],ui=[],P,geo=null;

 // ---------- The film ----------
 // state: 'clip' (the fragment loops, as on the wheel), 'cue' (the picture goes down to black while the film is cued),
 // 'film' (the film plays, or is paused).
 let api=null,player=null,iframe=null,slug=null,state='clip',playing=false,sec=0,stamp=0,from=0,downAt=0,give=0,titles=0,wake=0,begun=false;
 const loadApi=()=>api||=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://player.vimeo.com/api/player.js';s.onload=ok;s.onerror=no;document.head.append(s)});
 function prepare(g){
  if(slug===g.film.slug)return;
  drop();slug=g.film.slug;
  const id=VIMEO[slug],sep=id.includes('?')?'&':'?';
  iframe=document.createElement('iframe');iframe.className='film';iframe.title=g.film.title;iframe.tabIndex=-1;
  iframe.allow='autoplay; fullscreen; picture-in-picture';
  iframe.src=`https://player.vimeo.com/video/${id}${sep}controls=0&title=0&byline=0&portrait=0&dnt=1&playsinline=1&autopause=0&keyboard=0`;
  root.append(iframe);place();
  const mine=iframe;
  player=loadApi().then(()=>{if(mine!==iframe)return null;const p=new Vimeo.Player(mine);
   p.on('timeupdate',d=>{sec=d.seconds;stamp=performance.now();if(state==='cue'&&playing&&sec>from+.04)show()});
   p.on('play',()=>{playing=true;label()});p.on('playing',()=>{playing=true;stamp=performance.now()});
   p.on('pause',()=>{playing=false;titlesBack();label()});p.on('ended',()=>{playing=false;stop(false)});
   return p.ready().then(()=>{p.setCurrentTime(0).catch(()=>{});return p})}).catch(()=>null);
 }
 function place(){
  if(!iframe||!geo)return;const {F}=geo,s=F.w/MASTER[slug][0],w=FILM[slug].w*s,h=1080*s;
  Object.assign(iframe.style,{width:w+'px',height:h+'px',transform:`translate(${F.x+F.w/2-w/2}px,${F.y+F.h/2-h/2}px)`});
  Object.assign(hit.style,{left:F.x+'px',top:F.y+'px',width:F.w+'px',height:F.h+'px'});
  Object.assign(bar.style,{left:F.x+'px',width:F.w+'px',top:(F.y+F.h-15)+'px'});
 }
 const set=(cls,on)=>root.classList.toggle(cls,on);
 function drop(){stop(true);if(iframe){iframe.remove();iframe=null}player=null;slug=null}
 const clip=()=>geo?.frame.querySelector('video');
 // Begin: the clip goes down to black, and the film comes up from black at the start (or wherever we asked).
 async function begin(at=0){
  from=at;state='cue';downAt=performance.now();set('cue',true);label();
  clearTimeout(give);give=setTimeout(()=>{if(state==='cue')stop(false)},10000);
  const p=await player;if(!p||state!=='cue'){if(state==='cue')stop(false);return}
  try{await seekTo(p,at);await p.setMuted(false);await p.play();sound.hidden=true}
  catch{ // The browser will not start sound from here: the film starts silent and offers its sound.
   try{await p.setMuted(true);await p.play();sound.hidden=false}catch{stop(false)}}
 }
 function show(){
  const wait=550-(performance.now()-downAt);if(wait>0){setTimeout(show,wait);return}
  if(state!=='cue')return;
  clearTimeout(give);state='film';set('cue',false);set('onfilm',true);clip()?.pause();label();
  // The title stays over the opening seconds, like an opening title, then leaves the picture to the film.
  clearTimeout(titles);titles=setTimeout(()=>{if(state==='film'&&playing)set('rolling',true)},1600);
 }
 function titlesBack(){clearTimeout(titles);set('rolling',false)}
 // Back to the clip: when the film ends (softly), or when we leave it (a cut, before the picture starts to shrink).
 function stop(hard){
  clearTimeout(give);clearTimeout(titles);
  if(state==='clip')return;state='clip';playing=false;
  player?.then(p=>p&&p.pause()).catch(()=>{});
  if(hard){set('hard',true);setTimeout(()=>set('hard',false),60)}
  for(const k of ['cue','onfilm','rolling'])set(k,false);
  sound.hidden=true;clip()?.play().catch(()=>{});label();
 }
 function toggle(){
  if(state==='clip')begin(0);
  else if(state==='film')player.then(p=>{if(!p)return;if(playing)p.pause();else{p.play();clearTimeout(titles);titles=setTimeout(()=>{if(playing)set('rolling',true)},1500)}});
 }
 const now=()=>state==='film'?Math.min(FILM[slug].dur,sec+(playing?(performance.now()-stamp)/1000:0)):0;
 function label(){
  if(!slug)return;const d=FILM[slug].dur;
  playBtn.textContent=state==='film'?(playing?'Pause':'Play'):'Play film';
  time.textContent=state==='film'?clock(now())+' / '+clock(d):clock(d);
  again.hidden=state!=='film';
 }
 function layoutCtl(){
  const {end}=geo,keep=[playBtn.textContent,time.textContent,again.hidden];
  playBtn.textContent='Pause';time.textContent=clock(FILM[slug].dur)+' / '+clock(FILM[slug].dur);again.hidden=false;
  const w=ctl.querySelector('.row').offsetWidth;
  [playBtn.textContent,time.textContent,again.hidden]=keep;
  // On the client's line, flush with the title's right end; if the title is too short for both, under the format.
  const fits=end.right-w>=end.clientRight+28;
  ctl.style.transform=fits?`translate(${end.right-w}px,${end.client.y}px)`:`translate(${end.client.x}px,${end.fmt.y+end.line}px)`;
 }
 (function tick(){
  if(state==='film'&&slug){const t=now();done.style.width=(t/FILM[slug].dur*100)+'%';time.textContent=clock(t)+' / '+clock(FILM[slug].dur);bar.setAttribute('aria-valuenow',Math.round(t))}
  requestAnimationFrame(tick);
 })();
 bar.addEventListener('click',e=>{const b=bar.getBoundingClientRect(),t=Math.max(0,Math.min(1,(e.clientX-b.left)/b.width))*FILM[slug].dur;
  player.then(p=>p&&seekTo(p,t).then(()=>p.play()))});
 playBtn.addEventListener('click',toggle);hit.addEventListener('click',toggle);
 again.addEventListener('click',()=>player.then(p=>p&&seekTo(p,0).then(()=>p.play())));
 sound.addEventListener('click',()=>player.then(p=>p&&p.setMuted(false).then(()=>{sound.hidden=true})));
 addEventListener('keydown',e=>{if(e.key===' '&&root.classList.contains('there')&&!e.target.closest?.('a,button,[role=slider]')){e.preventDefault();toggle()}});
 for(const t of ['pointermove','touchstart'])addEventListener(t,()=>{if(state!=='film')return;set('awake',true);clearTimeout(wake);wake=setTimeout(()=>set('awake',false),2400)},{passive:true});
 // While the film plays, the wheel and the finger belong to the film; once paused they lead back out of it.
 for(const t of ['wheel','touchmove'])addEventListener(t,e=>{if(state!=='clip'&&playing){e.stopImmediatePropagation();if(t==='wheel')e.preventDefault()}},{passive:false});

 // ---------- The transition ----------
 const box=(el,r)=>{el.style.width=Math.max(0,r.w)+'px';el.style.height=Math.max(0,r.h)+'px';el.style.transform=`translate3d(${r.x}px,${r.y}px,0)`};
 const view=await purple(root,{onOpen:j=>c.go(j),blocked:()=>c?.open});
 const L=view.L;
 c=cinema(view,{
  lines:1,
  enter(g){
   geo=g;
   P={x:g.A.x+g.A.w/2,y:g.A.y+g.A.h/2};
   others=L.frames.map((el,j)=>({el,j,r:{...L.rects[j]},o:parseFloat(el.style.opacity)||0})).filter(o=>o.el!==g.frame);
   ui=['.index','.sign','.switch'].map(s=>root.querySelector(s)).filter(Boolean).map(el=>{el.style.transform='';return {el,b:el.getBoundingClientRect()}});
   cw.textContent=view.client.textContent;
   prepare(g);label();place();layoutCtl();
   bar.setAttribute('aria-valuemax',Math.round(FILM[slug].dur));
  },
  render(q,g){
   const {A,F,W,H,frame}=g,e=step(0,1,q);
   // Arriving, the film begins; leaving, it cuts back to the clip before the picture starts to shrink.
   if(q>.97&&!begun){begun=true;begin(0)}
   if(q<.95&&state!=='clip')stop(true);
   // The push-in of Into the picture, untouched: the film grows to the screen at its own proportions,
   // and everything else is in the same plane, growing away from the point we are pushing into.
   const R=lerpRect(A,F,e),rot=(A.rot||0)*(1-e);
   frame.style.cssText=`left:0;top:0;width:${R.w}px;height:${R.h}px;transform:translate3d(${R.x}px,${R.y}px,0) rotate(${rot}deg);opacity:1;z-index:300`;
   const k=1+e*1.9;
   for(const o of others){const r=o.r,cx=P.x+(r.x+r.w/2-P.x)*k,cy=P.y+(r.y+r.h/2-P.y)*k,w=r.w*k,h=r.h*k;
    o.el.style.cssText=`left:0;top:0;width:${w}px;height:${h}px;transform:translate3d(${cx-w/2}px,${cy-h/2}px,0) rotate(${r.rot||0}deg);opacity:${o.o};z-index:${o.el.style.zIndex||50}`}
   for(const u of ui){u.el.style.transformOrigin=`${P.x-u.b.left}px ${P.y-u.b.top}px`;u.el.style.transform=`scale(${k})`;u.el.style.zIndex=u.el.matches('.switch')?245:''}
   // The masking: a black margin of the same width on every side of the picture, from nothing to the room.
   // It leads the picture a little, so the room is dark just before the film is full size.
   const D=Math.max(0,R.x,R.y,W-R.x-R.w,H-R.y-R.h),M=D*step(0,.8,q)+1;
   const O={x:R.x-M,y:R.y-M,w:R.w+2*M,h:R.h+2*M};
   box(mask,O);
   // The title, its format and the client keep Purple's rule: white wherever the masking or the picture is behind them.
   view.move(e);
   view.lightBox.style.zIndex=320;
   view.lightBox.style.clipPath=inset(O,W,H);
   cw.style.transform=view.client.style.transform;
   cw.parentNode.style.clipPath=inset(O,W,H);
   // The controls arrive with the title block, as its last line.
   const there=q>.9;
   ctl.style.opacity=step(.82,1,q);ctl.style.pointerEvents=there?'auto':'none';
   set('there',there);
   for(const el of [playBtn,again,sound,bar,hit])el.tabIndex=there?0:-1;
  },
  leave(){drop();begun=false;geo=null;mask.style.transform=mask.style.width=mask.style.height='';cw.parentNode.style.clipPath='';set('there',false);set('awake',false);
   for(const u of ui)u.el.style.transformOrigin=''},
 });
 addEventListener('resize',()=>{if(geo){place();layoutCtl()}});
 return {view,cinema:c};
}
