export function fragiles(root,on,signal){
 const leaves=[...root.querySelectorAll('.u-leaf')], rail=root.querySelector('.u-pages');
 const driver=document.createElement('div');driver.className='scroll-track';driver.ariaHidden='true';root.append(driver);
 const parts=leaves.map(s=>[...s.querySelectorAll('.u-inner > :not(.u-people), .u-people > div')]);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 // PROPUESTA 03 — the texts build themselves as in About: each line rises out of its own mask and settles
 // into place as its chapter arrives. Wrappers live inside the text, so they are rebuilt after a language change.
 let lines=[],born=performance.now();
 function wrap(){
  lines=leaves.map(s=>[...s.querySelectorAll('.u-inner :is(p,h1,h2,a.contact)')].filter(el=>el.querySelector(':scope>.fx-mask')||!el.querySelector('*:not(br,em,i,strong,b)')).map(el=>{
   const kept=el.querySelector(':scope>.fx-mask>.fx-line');if(kept)return kept;
   const mask=document.createElement('span'),line=document.createElement('span');mask.className='fx-mask';line.className='fx-line';
   line.append(...el.childNodes);mask.append(line);el.append(mask);return line}));
 }
 wrap();
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 let width=innerWidth, target=0,current=0,raf=0,index=-1;
 const buttons=leaves.map((s,i)=>{const b=document.createElement('button');b.textContent=String(i+1).padStart(2,'0');on(b,'click',()=>go(i));rail.append(b);return b});
 function go(i){driver.scrollLeft=clamp(i,0,leaves.length-1)*width;queue()}
 function language(){
  const es=document.documentElement.lang==='es';
  leaves.forEach((s,i)=>{const label=es?s.dataset.labelEs:s.dataset.label;s.ariaLabel=label;buttons[i].ariaLabel=label});
  root.querySelector('#chapter').textContent=leaves[index]?.ariaLabel||'';
  document.title=es?'Frágiles — Mar del Corral':'Fragile — Mar del Corral';
 }
 function render(){
  const pos=current/width;
  leaves.forEach((s,i)=>{const d=i-pos,visible=Math.abs(d)<1.02;s.style.visibility=visible?'visible':'hidden';s.inert=Math.abs(d)>.5;
   if(visible)parts[i].forEach(el=>{el.style.transform='translate3d('+d*width*.93+'px,0,0)';const anchor=el.matches('.u-title,.u-anchor,.u-meeting,.u-enquiries');
    const start=el.matches('.u-kicker,.u-author')?.12:.42;
    const fade=d<0?(anchor?1:clamp((.92+d)/(.92-start),0,1)):clamp((.98-d)/.28,0,1);
    el.style.opacity=reduce.matches?1:fade});
  });
  const since=performance.now()-born,smooth=t=>t*t*(3-2*t);
  leaves.forEach((s,i)=>{if(Math.abs(i-pos)>=1.02)return;lines[i].forEach((el,j)=>{
   const r=reduce.matches?1:Math.min(smooth(clamp((pos-i+.88-j*.035)/.56,0,1)),smooth(clamp((since-120-j*85)/760,0,1)));
   el.style.transform='translate3d('+(1-r)*12+'%,'+(1-r)*105+'%,0)';el.style.opacity=r})});
  const active=clamp(Math.round(pos),0,leaves.length-1);
  if(active!==index){index=active;buttons.forEach((b,j)=>b.setAttribute('aria-current',String(j===index)));language();history.replaceState({...history.state,fragileChapter:index},'')}
 }
 function tick(){current+=(target-current)*(reduce.matches?1:.115);if(Math.abs(target-current)<.4)current=target;render();raf=current===target&&performance.now()-born>2200?0:requestAnimationFrame(tick)}
 function queue(){target=driver.scrollLeft;if(!raf)raf=requestAnimationFrame(tick)}
 on(driver,'scroll',queue,{passive:true});
 on(root,'wheel',e=>{if(e.ctrlKey)return;const s=leaves[index];if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&(e.deltaY>0?s.scrollTop+s.clientHeight<s.scrollHeight-3:s.scrollTop>1))return;e.preventDefault();driver.scrollLeft+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode===1?16:e.deltaMode===2?width:1);},{passive:false});
 let x,y,last,axis;on(root,'touchstart',e=>{x=last=e.touches[0].clientX;y=e.touches[0].clientY;axis=null},{passive:true});
 on(root,'touchmove',e=>{if(e.touches.length!==1)return;const t=e.touches[0];if(!axis&&Math.max(Math.abs(t.clientX-x),Math.abs(t.clientY-y))>7)axis=Math.abs(t.clientX-x)>Math.abs(t.clientY-y)?'x':'y';if(axis==='x'){e.preventDefault();driver.scrollLeft+=last-t.clientX}last=t.clientX},{passive:false});
 on(root,'touchend',()=>{if(axis==='x')go(x-last>32?Math.ceil(driver.scrollLeft/width):x-last<-32?Math.floor(driver.scrollLeft/width):Math.round(driver.scrollLeft/width))});
 on(window,'keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;const delta={ArrowLeft:-1,ArrowRight:1,PageUp:-1,PageDown:1};if(e.key in delta){e.preventDefault();go(Math.round(target/width)+delta[e.key])}else if(['End','Home'].includes(e.key)){e.preventDefault();go(e.key==='Home'?0:leaves.length-1)}});
 function size(i){width=innerWidth;driver.style.setProperty('--travel',width*leaves.length+'px');driver.scrollLeft=i*width;current=target=driver.scrollLeft;render()}
 on(window,'resize',()=>size(index));on(window,'mdc-language',()=>{wrap();language();render()});signal.addEventListener('abort',()=>cancelAnimationFrame(raf));size(clamp(history.state?.fragileChapter||0,0,leaves.length-1));born=performance.now();queue();
}
