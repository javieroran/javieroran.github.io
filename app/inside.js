import {filmPlayer} from './film-player.js';
export function inside(root,on,signal){
 const screen=root.querySelector('.moving-screen'),beats=[...root.querySelectorAll('.beat')],credits=root.querySelector('.credit-area'),title=root.querySelector('.inside-title');
 const player=filmPlayer(root,screen,on,signal);
 sessionStorage.setItem('atlas-slug',root.dataset.slug);
 const clamp=n=>Math.min(1,Math.max(0,n)),smooth=n=>n*n*(3-2*n);
 const note=root.querySelector('#note'),end=root.querySelector('.return-track'),back=root.querySelector('.return-back'),nav=root.querySelector('.film-nav');
 let raf=0,offsets=[],returning=false;
 // V012 — the circular ending lands on the white Selected Work: same caption, same hierarchy, same place.
 const label=document.createElement('div');label.className='return-label';back.append(label);
 fetch('/data/films.json').then(r=>r.json()).then(films=>{const i=films.findIndex(f=>f.slug===root.dataset.slug);if(i<0||signal.aborted)return;
  label.innerHTML='<b><span></span><strong></strong></b><small></small>';label.querySelector('span').textContent=films[i].client;label.querySelector('strong').textContent=films[i].title;label.querySelector('small').textContent=String(i+1).padStart(3,'0');
  // PROPUESTA 03 — an index line above the title: the film's place in the catalogue, set like a plate number.
  const title=root.querySelector('.inside-title');if(title&&!title.querySelector('.inside-index')){const k=document.createElement('span');k.className='inside-index';k.setAttribute('aria-hidden','true');k.innerHTML='<em></em><i></i><em></em>';const [a,b]=k.querySelectorAll('em');a.textContent=String(i+1).padStart(3,'0');b.textContent=String(films.length).padStart(3,'0');title.prepend(k)}}).catch(()=>{});
 function draw(){
  raf=0;if(signal.aborted)return;
  const w=document.documentElement.clientWidth,h=innerHeight,mobile=w<=740;
  if(document.fullscreenElement)return;
  let i=0;while(i<offsets.length-2&&scrollY>=offsets[i+1])i++;
  const fraction=clamp((scrollY-offsets[i])/Math.max(1,offsets[i+1]-offsets[i]));
  const t=matchMedia('(prefers-reduced-motion: reduce)').matches?(fraction>.5?1:0):smooth(i===0?fraction:clamp((fraction-.54)/.46));
  function pose(j){
   if(j===0||j>beats.length)return [0,0,w,h];
   const wide=mobile?w:(j%2?.49:.47)*w;
   const tall=Math.min(h*(mobile?.49:.78),wide/player.aspect());
   return [mobile?0:(j%2?.045:.48)*w,mobile?54:(j%2?.21:.20)*h,wide,tall]
  }
  const a=pose(i),b=pose(i+1);let [x,y,width,height]=a.map((v,k)=>v+(b[k]-v)*t);
  const progress=clamp(1-end.getBoundingClientRect().top/h),q=smooth(progress);
  back.hidden=!progress;
  credits.style.setProperty('--credits-top',credits.getBoundingClientRect().top+'px');
  credits.style.setProperty('--menu-edge',(document.querySelector('#global').getBoundingClientRect().bottom+10)+'px');
  // V012 — the note is cut beneath the menu exactly as the credits already were: copy never runs into the navigation.
  note.style.setProperty('--note-top',note.getBoundingClientRect().top+'px');note.style.setProperty('--menu-edge',credits.style.getPropertyValue('--menu-edge'));
  if(progress){
   const target=Math.min(w*(mobile?.96:.43),h*(mobile?.43:.83)*1.6);
   x=(w*(mobile?.5:.65)-target/2)*q;y=(h*(mobile?.48:.51)-target*.625/2)*q;
   width=w+(target-w)*q;height=h+(target*.625-h)*q;
   back.style.opacity=q;back.style.setProperty('--frame-width',target+'px');back.style.setProperty('--caption-opacity',String(smooth(clamp((progress-.35)/.6))));
  }
  nav.querySelector('[href="#note"]').hidden=scrollY>h*.55;
  nav.hidden=progress>0;
  if(progress>.998&&!returning){returning=true;root.dataset.returning='true';document.querySelector('#global a[href="/work/"]').click()}
  Object.assign(screen.style,{width:width+'px',height:height+'px',transform:'translate3d('+x+'px,'+y+'px,0)'});
  screen.style.setProperty('--control-lift',Math.max(0,Math.min(54,y+height-h+54))+'px');
  player.trackPointer();
  title.style.opacity=clamp(1-scrollY/(h*.55));if(screen.classList.contains('requested'))title.style.visibility='hidden';
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
 function measure(){offsets=[0,...beats.map(e=>e.getBoundingClientRect().top+scrollY),credits.getBoundingClientRect().top+scrollY];schedule()}
 on(window,'scroll',schedule,{passive:true});on(window,'resize',measure);on(window,'mdc-language',measure);on(screen,'screenchange',schedule);
 const observer=new ResizeObserver(measure);observer.observe(root);
 root.querySelectorAll('.film-nav a[href^="#"]').forEach(a=>on(a,'click',e=>{e.preventDefault();const el=root.querySelector(a.hash);el.scrollIntoView({behavior:'instant'});}));
 const ret=root.querySelector('.moment-return');let saved,op=0;
 root.querySelectorAll('.moment[data-seconds]').forEach(button=>on(button,'click',async()=>{
  const ticket=++op,scroll=scrollY;
  try{const state=await player.snapshot();if(ticket!==op||signal.aborted)return;saved={...state,scroll,button};await player.seek(Number(button.dataset.seconds),!state.paused);if(ticket===op)ret.hidden=false;}catch{saved=null;ret.hidden=true}
 }));
 on(ret,'click',async()=>{if(!saved)return;const s=saved;++op;try{await player.seek(s.time,!s.paused)}finally{saved=null;ret.hidden=true;window.scrollTo({top:s.scroll,behavior:'instant'});s.button.focus({preventScroll:true})}});
 signal.addEventListener('abort',()=>{cancelAnimationFrame(raf);observer.disconnect();++op});measure()
}
