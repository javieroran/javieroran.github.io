// Coordinates describe the painted photograph, including a contained image's margins.
function fraction(value){
 if(value==='left'||value==='top')return 0;
 if(value==='right'||value==='bottom')return 1;
 return value?.endsWith('%')?parseFloat(value)/100:.5;
}
export function photograph(el){
 if(!(el instanceof HTMLImageElement)||!el.complete||!el.naturalWidth)return null;
 const r=el.getBoundingClientRect(),style=getComputedStyle(el);
 if(r.width<2||r.height<2||r.bottom<=0||r.top>=innerHeight)return null;
 let {left,top,width,height}=r;
 if(style.objectFit==='contain'||style.objectFit==='scale-down'){
  const scale=Math.min(width/el.naturalWidth,height/el.naturalHeight,style.objectFit==='scale-down'?1:Infinity);
  const w=el.naturalWidth*scale,h=el.naturalHeight*scale,[px,py]=style.objectPosition.split(' ');
  left+=(width-w)*fraction(px);top+=(height-h)*fraction(py);width=w;height=h;
 }
 return {left,top,width,height,box:r,fit:style.objectFit,src:el.currentSrc||el.src,position:style.objectPosition,filter:style.filter};
}
export function editorialAnchor(root){
 switch(root.dataset.view){
  case 'home':return root.querySelector('.home-screen img');
  case 'work':return root.querySelector('.frame.active img');
  case 'about':return root.querySelector('.scene:not([inert]) .photo')||root.querySelector('.portrait');
  case 'contact':return root.querySelector('.picture img');
  default:return null;
 }
}
export function blackCut(source,img){
 const dest=photograph(img);if(!source||!dest)return ()=>{};
 const host=img.parentElement,oldPosition=host.style.position,oldOverflow=host.style.overflow;
 if(getComputedStyle(host).position==='static')host.style.position='relative';
 if(host.matches('.picture'))host.style.overflow='visible';
 const rect=host.getBoundingClientRect(),overlay=document.createElement('div'),image=new Image();
 overlay.className='black-cut';overlay.ariaHidden='true';overlay.style.zIndex=getComputedStyle(img).zIndex;overlay.append(image);img.after(overlay);
 const oldVisibility=img.style.visibility;
 function texture(p){image.src=p.src;image.style.objectPosition=p.position;image.style.filter=p.filter}
 texture(source);
 function exposeDestination(w,h){
  // Recreate the original element box around the visible pixels. This also retains
  // the subpixel origin of About's contained portrait on a narrow screen.
  const scale=Math.max(w/dest.width,h/dest.height);
  const x=(w-dest.width*scale)*fraction(dest.position.split(' ')[0])+(dest.box.left-dest.left)*scale;
  const y=(h-dest.height*scale)*fraction(dest.position.split(' ')[1])+(dest.box.top-dest.top)*scale;
  Object.assign(image.style,{position:'absolute',left:x+'px',top:y+'px',width:dest.box.width*scale+'px',height:dest.box.height*scale+'px',objectFit:dest.fit});
 }
 function place(t){
  // Cubic ease-out shared by size and origin. Each exposure retains its aspect.
  const k=1-Math.pow(1-t,3),mix=n=>source[n]+(dest[n]-source[n])*k;
  if(t>0&&swapped)exposeDestination(mix('width'),mix('height'));
  Object.assign(overlay.style,{left:(mix('left')-rect.left-host.clientLeft+host.scrollLeft)+'px',top:(mix('top')-rect.top-host.clientTop+host.scrollTop)+'px',width:mix('width')+'px',height:mix('height')+'px'});
 }
 place(0);img.style.visibility='hidden';
 let raf=0,stopped=false,swapped=false;
 function stop(){if(stopped)return;stopped=true;cancelAnimationFrame(raf);img.style.visibility=oldVisibility;overlay.remove();host.style.position=oldPosition;host.style.overflow=oldOverflow;window.removeEventListener('resize',stop);window.removeEventListener('wheel',stop,true);window.removeEventListener('touchstart',stop,true)}
 const start=performance.now();let darkFrame=false;
 function frame(now){
  if(stopped)return;const ms=Math.min(now-start,400);
  if(!img.isConnected||ms>=392){stop();return}
  place(ms/400);
  if(ms>=163&&!swapped){
   image.style.opacity='0';
   if(darkFrame){texture(dest);swapped=true;place(ms/400)}
   darkFrame=true;
  }else image.style.opacity=String(swapped?Math.max(0,Math.min(1,(ms-196)/102)):Math.max(0,Math.min(1,(163-ms)/94)));
  raf=requestAnimationFrame(frame)
 }
 window.addEventListener('resize',stop,{once:true});window.addEventListener('wheel',stop,{once:true,capture:true,passive:true});window.addEventListener('touchstart',stop,{once:true,capture:true,passive:true});
 raf=requestAnimationFrame(frame);return stop
}
