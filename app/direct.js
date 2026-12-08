// V012 · 03 — Continuous, reversible passage between the Selected Work frame and the film.
// The frame grows into the film screen; the film title stays the protagonist and the client
// remains secondary. Every line travels from its painted position to its painted position:
// no fade to nothing, no pass through the centre of the screen, no jump at the end.
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=n=>Math.max(0,Math.min(1,n));
let flight=null;

// What is painted now: the picture box and each line of the caption (title first, client second).
export function shot(root){
 const work=root.dataset.view==='work';
 const frame=root.querySelector(work?'.frame.active .frame-window':'.moving-screen');
 if(!frame)return null;
 const image=frame.querySelector(work?'img':'.screen-poster');
 const box=frame.getBoundingClientRect();
 if(box.width<2||box.height<2)return null;
 const lines=work
  ?[root.querySelector('.index-item.is-active strong'),root.querySelector('.index-item.is-active .index-client')]
  :[root.querySelector('.inside-title h1'),root.querySelector('.inside-title p')];
 const video=work?frame.querySelector('video.playing'):null;
 const zoom=work?image.getBoundingClientRect().width/box.width:1;
 const fade=work?1:Number(getComputedStyle(root.querySelector('.inside-title')).opacity);
 return {work,box,src:image?.currentSrc||image?.src,zoom,video,fade,lines:lines.map(el=>capture(el))};
}
function capture(el){
 if(!el||!el.textContent.trim())return null;
 const r=el.getBoundingClientRect();if(r.width<1||r.height<1)return null;
 const ghost=el.cloneNode(true),cs=getComputedStyle(el);
 for(const k of ['fontFamily','fontSize','fontWeight','fontStyle','letterSpacing','lineHeight','textTransform','textAlign','color','textShadow','mixBlendMode','wordSpacing','fontFeatureSettings','textWrap'])ghost.style[k]=cs[k];
 Object.assign(ghost.style,{position:'absolute',left:'0',top:'0',margin:'0',padding:'0',width:r.width+'px',maxWidth:'none',transformOrigin:'0 0',whiteSpace:cs.whiteSpace,display:'block'});
 ghost.removeAttribute('id');ghost.removeAttribute('data-es');
 return {box:{left:r.left,top:r.top,width:r.width,height:r.height},ghost};
}
export function running(){return flight}
export function cancelFlight(){
 if(!flight)return;
 const f=flight;flight=null;cancelAnimationFrame(f.raf);f.layer.remove();f.backdrop?.remove();
 document.documentElement.classList.remove('in-direct');
}
// from/to are shots; t runs 0→1 from "from" to "to".
export function fly(from,to,backdrop){
 cancelFlight();
 if(reduce()||!from||!to){backdrop?.remove();return}
 const layer=document.createElement('div');layer.className='direct-layer';layer.ariaHidden='true';
 const picture=document.createElement('div');picture.className='direct-picture';
 const still=new Image();still.decoding='sync';still.src=(to.work?to:from).src||from.src;picture.append(still);
 let frameCanvas=null;const source=from.video||to.video;
 if(source?.videoWidth){
  frameCanvas=document.createElement('canvas');frameCanvas.width=source.videoWidth;frameCanvas.height=source.videoHeight;
  try{frameCanvas.getContext('2d').drawImage(source,0,0);picture.append(frameCanvas)}catch{frameCanvas=null}
 }
 layer.append(picture);
 const pairs=[0,1].map(i=>{
  const a=from.lines[i],b=to.lines[i];
  if(!a&&!b)return null;
  const ga=a?.ghost,gb=b?.ghost;if(ga)layer.append(ga);if(gb)layer.append(gb);
  return {a,b,ga,gb};
 }).filter(Boolean);
 document.body.append(layer);document.documentElement.classList.add('in-direct');
 const state=flight={layer,backdrop,raf:0};
 function render(t){
  const a=from.box,b=to.box;
  Object.assign(picture.style,{left:mix(a.left,b.left,t)+'px',top:mix(a.top,b.top,t)+'px',width:mix(a.width,b.width,t)+'px',height:mix(a.height,b.height,t)+'px'});
  still.style.transform='scale('+mix(from.zoom,to.zoom,t)+')';
  if(frameCanvas){frameCanvas.style.transform=still.style.transform;frameCanvas.style.opacity=String(from.video?1-clamp(t/.6):clamp((t-.4)/.6))}
  if(backdrop)backdrop.style.opacity=String(to.work?clamp(t/.5):1-clamp((t-.5)/.5));
  const blend=clamp((t-.34)/.32);
  for(const {a:la,b:lb,ga,gb} of pairs){
   // Both faces share one moving box, anchored at its top-left corner and scaled by height.
   const A=la?.box||lb.box,B=lb?.box||la.box;
   const x=mix(A.left,B.left,t),y=mix(A.top,B.top,t),hgt=mix(A.height,B.height,t);
   const opacityA=(la?1-blend:0)*mix(from.fade,to.fade,t),opacityB=(lb?blend:0)*mix(from.fade,to.fade,t);
   if(ga){ga.style.transform='translate('+x+'px,'+y+'px) scale('+hgt/A.height+')';ga.style.opacity=String(lb?opacityA:(1-t)*from.fade)}
   if(gb){gb.style.transform='translate('+x+'px,'+y+'px) scale('+hgt/B.height+')';gb.style.opacity=String(la?opacityB:t*to.fade)}
  }
 }
 render(0);
 const epoch=performance.now(),duration=900;
 function tick(now){
  if(flight!==state)return;
  const p=Math.min(1,(now-epoch)/duration),ease=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
  render(ease);
  if(p<1)state.raf=requestAnimationFrame(tick);else cancelFlight();
 }
 state.raf=requestAnimationFrame(tick);
}
addEventListener('resize',cancelFlight);
