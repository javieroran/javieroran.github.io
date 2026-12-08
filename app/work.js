const desktop=[[77,-23,10,.04],[69,-3,13,.25],[71,16,19,.62],[65,51,43,1],[72,87,19,.62],[69,107,13,.25],[77,127,10,.04]];
const mobile=[[50,-30,45,0],[50,-8,50,.12],[50,19,58,.38],[50,48,96,1],[50,82,58,.4],[50,110,50,.12],[50,132,45,0]];

export function work(root,on,signal,films){
 const atlas=root.querySelector('.atlas');
 root.querySelector('.cinema-back')?.querySelectorAll('video').forEach(v=>v.remove());
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),count=films.length,mod=n=>(n%count+count)%count;
 const restored=sessionStorage.getItem('atlas-slug')||history.state?.atlasSlug;sessionStorage.removeItem('atlas-slug');
 let goal=Math.max(0,films.findIndex(f=>f.slug===restored)),pos=goal,active=-1,raf=0,timer;
 let touch=null,dragged=false;
 const nodes=films.map((film,i)=>{
  const a=document.createElement('a');a.className='frame';a.href='/films/'+film.slug+'/';a.ariaLabel=film.title;a.dataset.slug=film.slug;
  a.innerHTML='<div class="frame-window"><img alt=""><video muted playsinline loop preload="none" tabindex="-1" aria-hidden="true"></video></div><b><span></span><strong></strong></b><small></small>';a.querySelector('img').src=film.poster;
  // V012: client small (span), film title prominent (strong), as in V008.
  a.querySelector('b span').textContent=film.client;a.querySelector('strong').textContent=film.title;a.lastChild.textContent=String(i+1).padStart(3,'0');
  on(a,'click',e=>{if(dragged||i!==active){e.preventDefault();e.stopPropagation();if(!dragged)stepTo(Number(a.dataset.slot))}});
  // The index below is the keyboard and screen-reader path; the frame is its picture.
  a.tabIndex=-1;a.setAttribute('aria-hidden','true');
  atlas.append(a);return a;
 });
 // Index (Mar's idea): every title on the white page, turning with the frames as one drum.
 // The active entry IS the film title; the others wait, faded, above and below it.
 const nearest=j=>{const g=Math.round(goal);let d=mod(j-g);if(d>count/2)d-=count;return g+d};
 const index=document.createElement('ol');index.className='atlas-index';index.setAttribute('aria-label','Films');
 const entries=films.map((film,j)=>{
  const li=document.createElement('li'),a=document.createElement('a');
  a.className='index-item';a.href='/films/'+film.slug+'/';a.dataset.slug=film.slug;
  a.innerHTML='<span class="index-client"></span><strong></strong>';a.firstChild.textContent=film.client;a.lastChild.textContent=film.title;
  on(a,'click',e=>{if(dragged||j!==active){e.preventDefault();e.stopPropagation();if(!dragged)stepTo(nearest(j))}});
  li.append(a);index.append(li);return li;
 });
 atlas.append(index);
 let sizes=[];
 function measure(){sizes=entries.map(li=>{const a=li.firstChild;return [a.offsetWidth,a.offsetHeight]})}
 const FADE=[1,.42,.3,.2],SMALL=.46;
 // Where entry j sits when film `act` is the active one (no rotation in progress).
 function layout(act,narrow,frame){
  const big=sizes[act]?.[1]||30,out=[];
  if(!narrow){
   const axis=frame.left-Math.max(18,innerWidth*.016),cy=frame.cy,first=big*.5+big*.9+big*SMALL*.5,step=big*SMALL*2.2;
   films.forEach((_,j)=>{let d=mod(j-act);if(d>count/2)d-=count;const n=Math.abs(d);
    out[j]={d,x:axis,y:d?cy+Math.sign(d)*(first+(n-1)*step):cy,s:d?SMALL:1,o:FADE[Math.min(n,3)]}});
  }else{
   const gap=Math.max(14,innerWidth*.045),y=frame.bottom+26+big;let right=frame.left+(sizes[act]?.[0]||0)+gap,left=frame.left-gap;
   films.forEach((_,j)=>{let d=mod(j-act);if(d>count/2)d-=count;out[j]={d,s:d?SMALL:1,y}});
   for(let n=0;n<=3;n++){for(const sign of n?[1,-1]:[0]){const j=mod(act+sign*n),w=(sizes[j]?.[0]||0)*SMALL;
    if(sign===0){out[j].x=frame.left;out[j].o=1}
    else if(sign>0){out[j].x=right;right+=w+gap;out[j].o=FADE[n]}
    else{left-=w;out[j].x=left;left-=gap;out[j].o=0}}}
  }
  return out;
 }
 function turn(narrow,frame){
  const a0=Math.floor(pos),f=pos-a0,L0=layout(mod(a0),narrow,frame),L1=layout(mod(a0+1),narrow,frame);
  entries.forEach((li,j)=>{
   const p=L0[j],q=L1[j];let x,y,s,o,near;
   if(Math.abs(p.d-q.d)<=1){x=p.x+(q.x-p.x)*f;y=p.y+(q.y-p.y)*f;s=p.s+(q.s-p.s)*f;o=p.o+(q.o-p.o)*f;near=Math.abs(p.d+(q.d-p.d)*f)}
   else if(f<.5){({x,y,s}=p);o=p.o*(1-2*f);near=3}else{({x,y,s}=q);o=q.o*(2*f-1);near=3}
   li.style.transform='translate3d('+x+'px,'+y+'px,0)';
   li.firstChild.style.transform=(narrow?'translate(0,-100%)':'translate(-100%,-50%)')+' scale('+s+')';
   li.style.setProperty('--o',o.toFixed(3));li.style.setProperty('--c',Math.max(0,1-near*2.2).toFixed(3));
  });
 }
 // V012: the film plays inside the active frame while the pointer rests on it, without sound.
 const hoverable=matchMedia('(hover:hover) and (pointer:fine)');
 let hovered=null;
 function clip(a){return a.querySelector('video')}
 // Clips are 1080p now: only devices that can hover (and so can play them) download them.
 function warm(j){const v=clip(nodes[j]);if(hoverable.matches&&!v.getAttribute('src')&&!navigator.connection?.saveData){v.src=films[j].video;v.preload='auto'}}
 function rest(a){const v=clip(a);v.classList.remove('playing');clearTimeout(v._rest);v._rest=setTimeout(()=>{if(!v.classList.contains('playing'))v.pause()},420)}
 function roll(a){
  const j=nodes.indexOf(a);if(j!==active||pos!==goal||reduce.matches||document.hidden)return;
  warm(j);const v=clip(a);clearTimeout(v._rest);
  const show=()=>{if(hovered===a&&j===active)v.classList.add('playing')};
  v.play().then(()=>{if(v.readyState>=3)show();else v.addEventListener('canplay',show,{once:true})},()=>{});
 }
 // Frame and title are one object: resting on either plays the film and moves both.
 function enter(j){if(!hoverable.matches||j!==active)return;hovered=nodes[j];atlas.classList.add('hot');roll(nodes[j])}
 function leave(j){if(hovered===nodes[j])hovered=null;atlas.classList.remove('hot');rest(nodes[j])}
 nodes.forEach((a,j)=>{
  on(a,'pointerenter',e=>{if(e.pointerType!=='touch')enter(j)});on(a,'pointerleave',()=>leave(j));
 });
 entries.forEach((li,j)=>{const a=li.firstChild;
  on(a,'pointerenter',e=>{if(e.pointerType!=='touch')enter(j)});on(a,'pointerleave',()=>leave(j));
  on(a,'focus',()=>enter(j));on(a,'blur',()=>leave(j));
 });
 function draw(){
  cancelAnimationFrame(raf);pos+=(goal-pos)*(reduce.matches?1:.16);if(Math.abs(pos-goal)<.003)pos=goal;
  const i=mod(Math.round(pos)),narrow=innerWidth<=740,anchors=narrow?mobile:desktop;
  if(i!==active){if(active>=0)rest(nodes[active]);active=i;warm(i)}
  nodes.forEach((a,j)=>{const slot=j+count*Math.round((pos-j)/count),t=slot-pos+3;a.dataset.slot=slot;a.hidden=t<0||t>6;a.classList.toggle('active',j===i);if(a.hidden)return;
   const k=Math.min(5,Math.floor(t)),[x,y,w,alpha]=anchors[k].map((n,l)=>n+(anchors[k+1][l]-n)*(t-k));
   const width=Math.min(atlas.clientWidth*w/100,atlas.clientHeight*(narrow?.43:.83)*1.6);
   Object.assign(a.style,{left:x+'%',top:y+'%',width:width+'px',height:(width*.625)+'px',opacity:alpha,transform:'translate(-50%,-50%)',zIndex:10-Math.round(Math.abs(t-3)*3)});
  });
  entries.forEach((li,j)=>li.firstChild.classList.toggle('is-active',j===i));
  // The index hangs from the active anchor, so it stays beside the frame at every size.
  const [ax,ay,aw]=anchors[3],W=atlas.clientWidth,H=atlas.clientHeight,fw=Math.min(W*aw/100,H*(narrow?.43:.83)*1.6);
  turn(narrow,{left:W*ax/100-fw/2,cy:H*ay/100,bottom:H*ay/100+fw*.625/2});
  if(pos!==goal)raf=requestAnimationFrame(draw);
  else if(Number.isInteger(goal)){if(hovered===nodes[i])roll(nodes[i]);if(history.state?.atlasSlug!==films[i].slug)history.replaceState({...history.state,atlasSlug:films[i].slug},'')}
 }
 function stepTo(n){clearTimeout(timer);goal=n;draw()}
 function shift(delta){goal+=delta;draw();clearTimeout(timer);timer=setTimeout(()=>stepTo(Math.round(goal)),145)}
 on(document,'visibilitychange',()=>{if(document.hidden)nodes.forEach(rest)});
 on(atlas,'wheel',e=>{if(e.ctrlKey)return;e.preventDefault();shift(Math.max(-1.3,Math.min(1.3,(e.deltaY||e.deltaX)*(e.deltaMode===1?16:1)/Math.max(260,innerHeight*.54))))},{passive:false});
 on(atlas,'touchstart',e=>{const t=e.touches[0];touch={x:t.clientX,y:t.clientY,start:goal};dragged=false;clearTimeout(timer)},{passive:true});
 on(atlas,'touchmove',e=>{if(!touch)return;const t=e.touches[0],x=touch.x-t.clientX,y=touch.y-t.clientY,d=Math.abs(x)>Math.abs(y)?x:y;if(Math.abs(d)>6){dragged=true;goal=touch.start+d/(innerHeight*.36);draw()}},{passive:true});
 on(atlas,'touchend',()=>{if(touch&&dragged){const d=goal-touch.start;stepTo(Math.abs(d)>.17?Math.round(touch.start)+Math.sign(d)*Math.max(1,Math.round(Math.abs(d))):Math.round(goal))}touch=null;setTimeout(()=>dragged=false,250)});
 on(atlas,'touchcancel',()=>{touch=null;dragged=false;stepTo(Math.round(goal))});
 on(window,'keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;const keys={ArrowUp:-1,PageUp:-1,ArrowLeft:-1,ArrowDown:1,PageDown:1,ArrowRight:1};if(e.key in keys){e.preventDefault();stepTo(Math.round(goal)+keys[e.key])}});
 on(window,'resize',()=>{measure();draw()});document.fonts?.ready.then(()=>{if(!signal.aborted){measure();draw()}});signal.addEventListener('abort',()=>{cancelAnimationFrame(raf);clearTimeout(timer);nodes.forEach(a=>{const v=clip(a);clearTimeout(v._rest);v.pause()})});measure();draw();
}
