// MDC — Creative Laboratory: Downtown Identity · shared Selected Work engine.
// Each lab supplies its own layout and its own cut; the engine only keeps the
// circular carousel, the synced index, hover playback and direct selection.

// Aspect ratios measured on the 1080p masters (active picture area, bars excluded).
export const RATIO={'no-es-un-lugar':1.42,'just-ball':1.46,'for-hemma':2.35,'altius':1.78,'meet-cycle':1.78,'the-del-pieros':1.78,'where-dreams-find-their-way':1.43};

// Interpolates a layout defined at whole offsets k (…-1,0,1…) for any fractional offset d.
export function between(d,at){const k=Math.floor(d),t=d-k,a=at(k),b=at(k+1),o={};for(const key in a)o[key]=typeof a[key]==='number'?a[key]+(b[key]-a[key])*t:a[key];return o}

// onOpen (optional): called instead of following the link when the active film is chosen again.
// blocked (optional): while it returns true, the carousel ignores input and hover playback.
export async function lab({root,place,ratios=RATIO,cut='move',onActive=()=>{},onSettle=()=>{},onFrame=()=>{},onOpen=null,blocked=()=>false}){
 const films=await fetch('/data/films.json').then(r=>r.json());
 const N=films.length,mod=n=>(n%N+N)%N;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const hoverable=matchMedia('(hover:hover) and (pointer:fine)');
 const stage=root.querySelector('.stage'),list=root.querySelector('.index');
 const rects=[];
 let pos=0,goal=0,raf=0,timer=0,active=-1,settled=-1,busy=false,hot=false;

 const frames=films.map((f,j)=>{
  const a=document.createElement('a');a.className='frame';a.href='/films/'+f.slug+'/';a.tabIndex=-1;a.setAttribute('aria-hidden','true');
  a.innerHTML='<img alt="" decoding="async"><video muted playsinline loop preload="none"></video>';
  a.querySelector('img').src=f.poster;
  a.addEventListener('click',e=>{if(blocked()){e.preventDefault();return}if(j!==active){e.preventDefault();jump(j)}else if(onOpen){e.preventDefault();onOpen(j)}});
  a.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')play(j)});a.addEventListener('pointerleave',()=>stop(j));
  stage.append(a);return a;
 });
 const items=films.map((f,j)=>{
  const li=document.createElement('li'),a=document.createElement('a');
  a.href='/films/'+f.slug+'/';a.innerHTML='<span class="t"></span><span class="c"></span>';
  a.querySelector('.t').textContent=f.title;a.querySelector('.c').textContent=f.client;
  a.addEventListener('click',e=>{if(blocked()){e.preventDefault();return}if(j!==active){e.preventDefault();jump(j)}else if(onOpen){e.preventDefault();onOpen(j)}});
  a.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')play(j)});a.addEventListener('pointerleave',()=>stop(j));
  a.addEventListener('focus',()=>play(j));a.addEventListener('blur',()=>stop(j));
  li.append(a);list.append(li);return li;
 });

 function video(j){return frames[j].querySelector('video')}
 function play(j){
  if(blocked()||j!==active||!hoverable.matches||reduce.matches)return;hot=true;root.classList.add('hot');
  const v=video(j);if(!v.getAttribute('src')){v.src=films[j].video;v.preload='auto'}
  v.play().then(()=>{const show=()=>{if(hot&&j===active)v.classList.add('on')};v.readyState>=3?show():v.addEventListener('canplay',show,{once:true})},()=>{});
 }
 function stop(j){if(blocked())return;hot=false;root.classList.remove('hot');const v=video(j);v.classList.remove('on');setTimeout(()=>{if(!v.classList.contains('on'))v.pause()},400)}

 const offset=(j,p)=>{let d=mod(j-p+N/2)-N/2;return d};// signed circular distance, in [-N/2,N/2)
 function draw(){
  cancelAnimationFrame(raf);
  pos+=(goal-pos)*(reduce.matches?1:.14);if(Math.abs(goal-pos)<.002)pos=goal;
  const W=innerWidth,H=innerHeight,narrow=W<=760,i=mod(Math.round(pos));
  if(i!==active){if(active>=0)stop(active);active=i;onActive(i,films[i],busy?'jump':'move')}
  frames.forEach((a,j)=>{
   const d=offset(j,pos),f=films[j];
   const r=rects[j]=place(d,{W,H,narrow,film:f,ratio:ratios[f.slug]||1.78,index:j});
   const fade=Math.max(0,Math.min(1,(3.5-Math.abs(d))*2));
   a.style.cssText=`left:0;top:0;width:${r.w}px;height:${r.h}px;transform:translate3d(${r.x}px,${r.y}px,0)${r.rot?` rotate(${r.rot}deg)`:''};opacity:${(r.o??1)*fade};z-index:${100-Math.round(Math.abs(d)*10)}`;
   a.classList.toggle('active',j===i);
  });
  items.forEach((li,j)=>{const d=offset(j,pos);li.style.setProperty('--d',d.toFixed(3));li.style.setProperty('--ad',Math.min(3.5,Math.abs(d)).toFixed(3));li.classList.toggle('on',j===i);li.firstChild.setAttribute('aria-current',j===i?'true':'false')});
  onFrame({pos,active:i,films,W,H,narrow,offset,rects});
  if(pos!==goal)raf=requestAnimationFrame(draw);
  else if(settled!==i){settled=i;onSettle(i,films[i])}
 }
 const nearest=j=>{const g=Math.round(goal);return g+offset(j,g)};
 // Direct selection: the chosen film arrives without the others passing through the active slot.
 function jump(j){
  if(busy||j===active)return;
  const land=()=>{pos=goal=nearest(j);settled=-1;draw()};
  if(reduce.matches||cut==='cut'){busy=true;root.classList.add('cutting');land();busy=false;requestAnimationFrame(()=>root.classList.remove('cutting'));return}
  busy=true;root.classList.add(cut);
  const [mid,end]=cut==='flash'?[70,420]:[360,900];
  setTimeout(()=>{land();busy=false},mid);
  setTimeout(()=>root.classList.remove(cut),end);
 }
 function step(n){clearTimeout(timer);goal=Math.round(goal)+n;settled=-1;draw()}
 addEventListener('wheel',e=>{if(e.ctrlKey||blocked())return;e.preventDefault();goal+=Math.max(-1.2,Math.min(1.2,(e.deltaY||e.deltaX)/Math.max(260,innerHeight*.55)));settled=-1;draw();clearTimeout(timer);timer=setTimeout(()=>{goal=Math.round(goal);draw()},150)},{passive:false});
 addEventListener('keydown',e=>{if(blocked())return;const k={ArrowDown:1,ArrowRight:1,PageDown:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1}[e.key];if(k&&!e.altKey&&!e.metaKey){e.preventDefault();step(k)}});
 let touch=null;
 addEventListener('touchstart',e=>{if(blocked())return;touch={y:e.touches[0].clientY,x:e.touches[0].clientX,g:goal}},{passive:true});
 addEventListener('touchmove',e=>{if(!touch||blocked())return;const dy=touch.y-e.touches[0].clientY,dx=touch.x-e.touches[0].clientX,d=Math.abs(dy)>Math.abs(dx)?dy:dx;if(Math.abs(d)>8){e.preventDefault();goal=touch.g+d/(innerHeight*.35);settled=-1;draw()}},{passive:false});
 addEventListener('touchend',()=>{if(!touch)return;const d=goal-touch.g;goal=Math.abs(d)>.15?Math.round(touch.g)+Math.sign(d)*Math.max(1,Math.round(Math.abs(d))):Math.round(touch.g);touch=null;draw()});
 addEventListener('resize',draw);document.fonts?.addEventListener('loadingdone',()=>draw());
 await document.fonts?.ready;draw();
 return {films,frames,items,rects,redraw:draw,jump,get active(){return active}};
}
