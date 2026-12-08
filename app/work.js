const desktop=[[77,-23,10,.04],[69,-3,13,.25],[71,16,19,.62],[65,51,43,1],[72,87,19,.62],[69,107,13,.25],[77,127,10,.04]];
const mobile=[[50,-30,45,0],[50,-8,50,.12],[50,19,58,.38],[50,48,96,1],[50,82,58,.4],[50,110,50,.12],[50,132,45,0]];

export function work(root,on,signal,films){
 const atlas=root.querySelector('.atlas'),back=root.querySelector('.cinema-back'),poster=back.querySelector('img'),pause=root.querySelector('.motion');
 const players=[back.querySelector('video')];players.push(players[0].cloneNode(false));back.append(players[1]);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),count=films.length,mod=n=>(n%count+count)%count;
 const restored=sessionStorage.getItem('atlas-slug')||history.state?.atlasSlug;sessionStorage.removeItem('atlas-slug');
 let goal=Math.max(0,films.findIndex(f=>f.slug===restored)),pos=goal,active=-1,live=null,queued=null,settled=-1,raf=0,timer;
 let paused=reduce.matches||Boolean(navigator.connection?.saveData),touch=null,dragged=false;
 const nodes=films.map((film,i)=>{
  const a=document.createElement('a');a.className='frame';a.href='/films/'+film.slug+'/';a.ariaLabel=film.title;a.dataset.slug=film.slug;
  a.innerHTML='<img alt=""><b><span></span><strong></strong></b><small></small>';a.firstChild.src=film.poster;
  a.querySelector('b span').textContent=film.title;a.querySelector('strong').textContent=film.client;a.lastChild.textContent=String(i+1).padStart(3,'0');
  on(a,'click',e=>{if(dragged||i!==active){e.preventDefault();e.stopPropagation();if(!dragged)stepTo(Number(a.dataset.slot))}});
  atlas.append(a);return a;
 });
 function stop(v){v.classList.remove('live');v.pause();v.removeAttribute('src');v.load();delete v.dataset.movie}
 function cut(){
  if(settled<0||!queued||Number(queued.dataset.movie)!==settled||queued.readyState<2||paused||document.hidden)return;
  const incoming=queued,old=live;live=incoming;queued=null;
  poster.src=films[settled].poster;incoming.classList.add('live');if(old&&old!==incoming)stop(old);
 }
 function prepare(i){
  if(paused||document.hidden)return;
  if(live?.dataset.movie===String(i)){if(queued){stop(queued);queued=null}return}
  if(queued?.dataset.movie===String(i))return;
  const v=players.find(v=>v!==live);queued=v;v.dataset.movie=i;v.src=films[i].video;v.preload='auto';v.play().then(cut,()=>{});
 }
 players.forEach(v=>{v.muted=true;v.playsInline=true;v.loop=true;on(v,'playing',cut);on(v,'error',()=>{if(v===queued&&settled===Number(v.dataset.movie)){poster.src=films[settled].poster;if(live)stop(live);live=null;queued=null}})});
 function draw(){
  cancelAnimationFrame(raf);pos+=(goal-pos)*(reduce.matches?1:.16);if(Math.abs(pos-goal)<.003)pos=goal;
  const i=mod(Math.round(pos)),narrow=innerWidth<=740,anchors=narrow?mobile:desktop;
  if(i!==active){settled=-1;active=i;prepare(i)}
  nodes.forEach((a,j)=>{const slot=j+count*Math.round((pos-j)/count),t=slot-pos+3;a.dataset.slot=slot;a.hidden=t<0||t>6;a.tabIndex=j===i?0:-1;a.classList.toggle('active',j===i);if(a.hidden)return;
   const k=Math.min(5,Math.floor(t)),[x,y,w,alpha]=anchors[k].map((n,l)=>n+(anchors[k+1][l]-n)*(t-k));
   const width=Math.min(atlas.clientWidth*w/100,atlas.clientHeight*(narrow?.43:.83)*1.6);
   Object.assign(a.style,{left:x+'%',top:y+'%',width:width+'px',height:(width*.625)+'px',opacity:alpha,transform:'translate(-50%,-50%)',zIndex:10-Math.round(Math.abs(t-3)*3)});
  });
  if(pos!==goal)raf=requestAnimationFrame(draw);
  else if(Number.isInteger(goal)){settled=i;if(!live||paused)poster.src=films[i].poster;cut();if(history.state?.atlasSlug!==films[i].slug)history.replaceState({...history.state,atlasSlug:films[i].slug},'')}
 }
 function stepTo(n){clearTimeout(timer);goal=n;draw()}
 function shift(delta){goal+=delta;draw();clearTimeout(timer);timer=setTimeout(()=>stepTo(Math.round(goal)),145)}
 function sync(){pause.textContent=paused?'▷':'Ⅱ';pause.ariaLabel=document.documentElement.lang==='es'?(paused?'Reanudar fondo':'Pausar fondo'):(paused?'Play background':'Pause background')}
 function playback(){if(paused||document.hidden){players.forEach(v=>v.pause());if(paused){players.forEach(stop);live=queued=null;poster.src=films[active].poster}}
 else{live?.play().catch(()=>{});queued?.play().catch(()=>{});prepare(active);cut()}sync()}
 on(pause,'click',()=>{paused=!paused;playback()});on(window,'mdc-language',sync);on(reduce,'change',()=>{paused=reduce.matches;playback();draw()});
 on(document,'visibilitychange',playback);
 on(atlas,'wheel',e=>{if(e.ctrlKey)return;e.preventDefault();shift(Math.max(-1.3,Math.min(1.3,(e.deltaY||e.deltaX)*(e.deltaMode===1?16:1)/Math.max(260,innerHeight*.54))))},{passive:false});
 on(atlas,'touchstart',e=>{const t=e.touches[0];touch={x:t.clientX,y:t.clientY,start:goal};dragged=false;clearTimeout(timer)},{passive:true});
 on(atlas,'touchmove',e=>{if(!touch)return;const t=e.touches[0],x=touch.x-t.clientX,y=touch.y-t.clientY,d=Math.abs(x)>Math.abs(y)?x:y;if(Math.abs(d)>6){dragged=true;goal=touch.start+d/(innerHeight*.36);draw()}},{passive:true});
 on(atlas,'touchend',()=>{if(touch&&dragged){const d=goal-touch.start;stepTo(Math.abs(d)>.17?Math.round(touch.start)+Math.sign(d)*Math.max(1,Math.round(Math.abs(d))):Math.round(goal))}touch=null;setTimeout(()=>dragged=false,250)});
 on(atlas,'touchcancel',()=>{touch=null;dragged=false;stepTo(Math.round(goal))});
 on(window,'keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;const keys={ArrowUp:-1,PageUp:-1,ArrowLeft:-1,ArrowDown:1,PageDown:1,ArrowRight:1};if(e.key in keys){e.preventDefault();stepTo(Math.round(goal)+keys[e.key])}});
 on(window,'resize',draw);signal.addEventListener('abort',()=>{cancelAnimationFrame(raf);clearTimeout(timer);players.forEach(stop)});draw();sync();
}
