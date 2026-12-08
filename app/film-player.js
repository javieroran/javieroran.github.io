import './vimeo-sdk.js';
export function filmPlayer(root,screen,on,signal){
 const hit=screen.querySelector('.film-hit'),caption=hit.querySelector('span'),status=screen.querySelector('.screen-status');
 const full=screen.querySelector('.fullscreen');
 let userStarted=false,entered=false,hideTimer,entryScroll=0;
 function revealExit(){screen.classList.remove('idle');clearTimeout(hideTimer);hideTimer=setTimeout(()=>screen.classList.add('idle'),1800)}
 on(screen,'pointermove',revealExit);on(screen,'pointerdown',revealExit);
 on(full,'click',async()=>{
  try{
   if(document.fullscreenElement===screen){await document.exitFullscreen();return}
   entryScroll=scrollY;
   if(screen.requestFullscreen)await screen.requestFullscreen();else await player.requestFullscreen();
  }catch{status.textContent=word('Fullscreen unavailable','Pantalla completa no disponible')}
 });
 on(document,'fullscreenchange',()=>{
  if(document.fullscreenElement===screen){entered=true;revealExit()}
  else if(entered){entered=false;window.scrollTo({top:entryScroll,behavior:'instant'});screen.dispatchEvent(new Event('screenchange'))}
  labels()
 });
 const url=new URL(screen.dataset.vimeo);
 for(const [key,value] of Object.entries({autoplay:0,muted:0,controls:0,badge:0,vimeo_logo:0,playsinline:1,title:0,byline:0,portrait:0,dnt:1}))url.searchParams.set(key,value);
 const es=()=>document.documentElement.lang==='es',word=(en,sp)=>es()?sp:en;
 let frame,player,ready=false,wanted=false,playing=false,ratio=16/9,timer,phase='poster',generation=0;
 function labels(){const label=playing?word('Pause','Pausa'):word('Play','Reproducir');hit.ariaLabel=label;caption.textContent=label;hit.setAttribute('aria-pressed',String(playing));
  full.ariaLabel=document.fullscreenElement===screen?word('Exit fullscreen','Salir de pantalla completa'):word('Fullscreen','Pantalla completa');
  full.hidden=!userStarted||!screen.classList.contains('activated');status.replaceChildren();
  if(phase==='loading')status.textContent=word('Loading film…','Cargando película…');
  if(phase==='failed'){status.append(word('The full film could not be loaded.','No se ha podido cargar la película completa.'));const retry=document.createElement('button');retry.textContent=word('Retry','Reintentar');on(retry,'click',()=>{reset();userStarted=true;start()});status.append(retry)}
 }
 function announce(){labels();screen.dispatchEvent(new Event('screenchange'))}
 function fail(){
  if(!wanted||signal.aborted)return;
  clearTimeout(timer);playing=false;phase='failed';screen.classList.add('failed','native');if(frame)frame.hidden=true;announce()
 }
 function manual(){clearTimeout(timer);phase='paused';playing=false;screen.classList.remove('native');announce()}
 function reset(){
  generation++;clearTimeout(timer);player?.destroy().catch(()=>{});frame?.remove();frame=null;player=null;ready=false;playing=false;wanted=false;phase='poster';
  clearTimeout(hideTimer);userStarted=false;screen.classList.remove('requested','native','failed','activated');labels()
 }
 function open(){
  const mine=++generation;frame=document.createElement('iframe');frame.title=root.querySelector('h1').textContent;frame.allow='autoplay; fullscreen; picture-in-picture; encrypted-media';frame.allowFullscreen=true;frame.tabIndex=-1;
  frame.src=url.href;screen.insertBefore(frame,hit);player=new window.Vimeo.Player(frame);
  const local=player,valid=()=>mine===generation&&!signal.aborted;
  local.on('playing',()=>{if(!valid())return;clearTimeout(timer);playing=true;if(userStarted)screen.classList.add('activated');phase='playing';screen.classList.remove('native','failed');frame.hidden=false;announce()});
  local.on('pause',()=>{if(!valid())return;playing=false;labels()});
  local.on('ended',()=>{if(!valid())return;playing=false;labels()});
  local.on('error',e=>{if(!valid())return;if(e.name==='NotAllowedError')manual();else fail()});
  local.ready().then(async()=>{
   if(!valid())return;ready=true;
   if(wanted)play();
   try{const [w,h]=await Promise.all([local.getVideoWidth(),local.getVideoHeight()]);if(w>0&&h>0&&valid()){ratio=w/h;announce()}}catch{}
  },()=>{if(valid())fail()})
 }
 function play(){
  const mine=generation;
  player.play().catch(e=>{if(mine!==generation||signal.aborted)return;if(['NotAllowedError','AbortError'].includes(e.name))manual();else fail()});
 }
 function start(){
  wanted=true;phase='loading';screen.classList.add('requested');if(!player)open();frame.tabIndex=-1;
  clearTimeout(timer);timer=setTimeout(()=>{if(phase==='loading'){if(ready)manual();else fail()}},9000);announce();if(ready)play()
 }
 on(hit,'click',()=>{userStarted=true;if(!wanted)start();else if(playing)player.pause().catch(manual);else if(ready)play()});
 let pointer=null;
 on(document,'pointermove',e=>{pointer=e.pointerType==='touch'?null:{clientX:e.clientX,clientY:e.clientY}},{passive:true});
 on(document,'pointerout',e=>{if(!e.relatedTarget)pointer=null});
 function trackPointer(){
  if(!pointer||document.elementFromPoint(pointer.clientX,pointer.clientY)!==hit){hit.classList.remove('tracking');return}
  follow(pointer)
 }
 function follow(e){if(e.pointerType==='touch')return;const r=hit.getBoundingClientRect();hit.classList.add('tracking');hit.style.setProperty('--px',Math.min(e.clientX-r.left,r.width-65)+'px');hit.style.setProperty('--py',Math.min(e.clientY-r.top,r.height-25)+'px')}
 on(hit,'pointerenter',follow);on(hit,'pointermove',follow);on(hit,'pointerleave',()=>hit.classList.remove('tracking'));on(hit,'pointercancel',()=>hit.classList.remove('tracking'));
 on(window,'mdc-language',labels);signal.addEventListener('abort',reset);labels();
 // Warm only the current film. The click handler is bound before provider readiness.
 if(!navigator.connection?.saveData)open();
 return {
  trackPointer,aspect:()=>ratio,
  async snapshot(){if(!player)open();const [time,paused]=await Promise.all([player.getCurrentTime(),player.getPaused()]);return {time,paused}},
  async seek(seconds,resume){if(!player)open();wanted=true;screen.classList.add('requested');await player.setCurrentTime(seconds);if(resume)await player.play();else await player.pause();announce()}
 }
}
