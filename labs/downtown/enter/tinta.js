// Tinta: the ink of every word of the Home, read from the picture right under that word.
// The Home used one ink per shot, judged from the light of two broad bands of the picture. That cannot see that a
// name in white sits on a black coat and on a white wall at once, or that the signature is on a sky while the name
// is on a shirt. Here each element reads the pixels it actually sits on, on screen, as the shot is laid out:
//  - the name of the door, line by line; where one ink cannot hold a whole line (a coat and a wall under it), word
//    by word; and a word lying across a hard edge of the picture, cut once at that edge (see name());
//  - the signature, the film's name in the corner, the counter, and every link of the edit, each in its own box;
//  - the ENTER label and its point, by what is around them, wherever the hand takes them.
// Ink is only white or black, solid: no shadow, no outline, no gradient, no veil over the picture, no blend.
// Contrast is judged as the eye does, on the weak part of a zone (its lower tenth) and not on its average, with the
// usual thresholds: 3:1 for the name, 4.5:1 for the small type. Where both inks can hold a zone, the one the name
// has is kept, so a shot reads as one. The links of the edit share one ink when one ink holds all five; their
// half-tone (.62) is kept where it still holds, and where it does not, they are set in full ink for that shot.
const WHITE=[255,255,255],BLACK=[17,17,17];
const LUT=new Float32Array(256).map((_,i)=>{const c=i/255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)});
const lum=(r,g,b)=>.2126*LUT[r]+.7152*LUT[g]+.0722*LUT[b];
const ratio=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
// The picture is read from its small version, which softens fine texture (lace, grain): the half tone is kept only
// with a margin over 4.5:1.
const HALF=5.5/4.5;
// A cut inside a word is made only where both sides hold at this ratio: a hard edge, such as a polaroid's border.
const EDGE=7;
const q=(v,f)=>v.length?v.sort((a,b)=>a-b)[Math.min(v.length-1,Math.floor(f*v.length))]:0;

export function tinta({C,word}){
 const cv=document.createElement('canvas'),g=cv.getContext('2d',{willReadFrequently:true});
 let map=null,key='',f=1;
 const sign=document.querySelector('.sign'),cap=document.querySelector('.cap'),count=document.querySelector('.count');
 const links=[...document.querySelectorAll('.edit a')],tag=document.querySelector('.tag'),dot=document.querySelector('.dot');
 const root=document.documentElement;

 // The picture as it is on screen, at half size on a desktop (each cell is 2 px), whole on a phone.
 function read(i){
  const s=C.S[i],W=innerWidth,H=innerHeight;
  if(s.kind==='card'||!s.low?.complete||!s.low.naturalWidth)return null;
  const k=`${i}:${W}x${H}`;if(k===key)return map;
  f=Math.min(1,720/W);cv.width=Math.round(W*f);cv.height=Math.round(H*f);
  g.fillStyle='#000';g.fillRect(0,0,cv.width,cv.height);
  const b=s.low.getBoundingClientRect();
  try{g.drawImage(s.low,b.left*f,b.top*f,b.width*f,b.height*f);map=g.getImageData(0,0,cv.width,cv.height)}catch{map=null}
  key=k;return map;
 }
 // Contrast of an ink (at an opacity) over a box of the screen: the lower tenth and the middle.
 function hold(r,ink,a=1){
  const {data:d,width:w,height:h}=map;const x0=Math.max(0,Math.floor(r.left*f)),x1=Math.min(w,Math.ceil(r.right*f)),y0=Math.max(0,Math.floor(r.top*f)),y1=Math.min(h,Math.ceil(r.bottom*f));
  const v=[];for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*w+x)*4,R=d[i],G=d[i+1],B=d[i+2];
   const l0=lum(R,G,B),l1=a===1?lum(ink[0],ink[1],ink[2]):lum(Math.round(R+a*(ink[0]-R)),Math.round(G+a*(ink[1]-G)),Math.round(B+a*(ink[2]-B)));v.push(ratio(l0,l1))}
  return v.length?{p10:q(v,.1),med:q(v,.5)}:{p10:21,med:21};
 }
 const INK={w:WHITE,k:BLACK};
 // Which ink holds a set of boxes. pref is kept when it holds; otherwise the other, if it holds; otherwise the one
 // that holds most of them.
 function pick(rs,T,pref,a=1){
  if(a<1)T*=HALF;
  const m={};for(const x of ['w','k']){const s=rs.map(r=>hold(r,INK[x],a));m[x]={p10:Math.min(...s.map(z=>z.p10)),med:Math.min(...s.map(z=>z.med))}}
  const o=pref==='w'?'k':'w';
  if(m[pref].p10>=T)return {ink:pref,ok:true,...m[pref]};
  if(m[o].p10>=T)return {ink:o,ok:true,...m[o]};
  // Neither holds the whole zone (it is part light, part dark): the one that holds most of it.
  const best=m[o].med>m[pref].med*1.1?o:pref;
  return {ink:best,ok:false,...m[best]};
 }
 const boxes=el=>{const r=document.createRange();r.selectNodeContents(el);return [...r.getClientRects()].filter(b=>b.width>1&&b.height>1)};
 const paint=(el,ink)=>{const c=ink==='w'?'#fff':'#111';el.style.setProperty('--ink',c);el.style.color=c;el.dataset.ink=ink};

 // The name: a line keeps one ink when one ink holds it. Where it cannot (a coat and a wall under the same line),
 // each word takes the ink that holds it: View in one, Films in the other. And a word that neither ink can hold
 // because it lies across a hard edge of the picture (a black ground and the white border of a polaroid) is cut once,
 // at that edge, into two runs, each in the ink that holds it; only when both runs then hold. Never more than once.
 function name(base){
  const out=[];const esc=x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const run=(t,ink,own)=>ink===own?esc(t):`<span class="run" style="color:${ink==='w'?'#fff':'#111'}">${esc(t)}</span>`;
  for(const ln of word.querySelectorAll('.ln')){
   const t=ln.textContent;ln.textContent=t;const node=ln.firstChild;
   const line=pick(boxes(ln),3,base);paint(ln,line.ink);out.push(line.ink);
   if(line.ok||!node)continue;
   const box=(a,b)=>{const r=document.createRange();r.setStart(node,a);r.setEnd(node,b);return r.getBoundingClientRect()};
   let at=0;const parts=t.split(' ').map(w=>{const a=at;at+=w.length+1;const p=pick([box(a,a+w.length)],3,line.ink);
    if(p.ok||w.length<3)return run(w,p.ink,line.ink);
    // One cut, where both sides hold best; only at a hard edge (both sides held with a wide margin), never in a soft
    // blur, where a cut reads as a mistake and the whole word in one ink reads better.
    let best=null;for(let k=1;k<w.length;k++){const l=pick([box(a,a+k)],3,line.ink),r=pick([box(a+k,a+w.length)],3,l.ink==='w'?'k':'w');
     if(l.ok&&r.ok&&l.ink!==r.ink){const sc=Math.min(l.p10,r.p10);if(sc>=EDGE&&(!best||sc>best.sc))best={k,l,r,sc}}}
    return best?run(w.slice(0,best.k),best.l.ink,line.ink)+run(w.slice(best.k),best.r.ink,line.ink):run(w,p.ink,line.ink)});
   ln.innerHTML=parts.join(' ');
  }
  return out;
 }
 function clear(){
  for(const el of [sign,cap,count,tag,dot,...links,...word.querySelectorAll('.ln')])if(el){el.style.removeProperty('--ink');el.style.removeProperty('color');el.style.removeProperty('opacity');delete el.dataset.ink}
  for(const s of cap.querySelectorAll('span'))s.style.removeProperty('opacity');
  sign.classList.remove('ink-w','ink-k');tag?.classList.remove('ink-w','ink-k');
 }

 function apply(i){
  if(C.cur!==i)return;
  clear();const s=C.S[i];
  if(s.kind==='card')return;
  if(!read(i)){s.low?.addEventListener('load',()=>apply(i),{once:true});return}
  // The name first: its ink is the shot's ink, kept wherever another element could take either.
  // A shot may set the ink of its name itself (ink:'w' or 'k' in the edit): then the whole name is in that one ink.
  const lines=s.ink?[...word.querySelectorAll('.ln')].map(ln=>{ln.textContent=ln.textContent;paint(ln,s.ink);return s.ink}):name((root.style.getPropertyValue('--ink').trim()==='#111'?'k':'w'));
  const base=lines[0];
  root.style.setProperty('--ink',base==='w'?'#fff':'#111');document.body.classList.toggle('light',base==='k');
  // The signature.
  const sg=sign.querySelector('svg,img');
  if(sg){const r=pick([sg.getBoundingClientRect()],4.5,base);sign.classList.add('ink-'+r.ink)}
  // The film's name in the corner, or Mar's name and its credit, or the line under a photograph (in half tone,
  // set in full ink where the half tone does not hold).
  if(cap.textContent){const solo=!!cap.querySelector(':scope>span:only-child');
   let r=pick(boxes(cap),4.5,base,solo?.62:1);
   if(solo&&!r.ok){r=pick(boxes(cap),4.5,r.ink,1);cap.querySelector('span').style.opacity=1}
   paint(cap,r.ink);
   if(!solo)for(const sp of cap.querySelectorAll('span')){const b=boxes(sp);if(b.length&&b.some(x=>hold(x,INK[r.ink],.62).p10<5.5))sp.style.opacity=1}}
  // The counter.
  {const r=pick(boxes(count),4.5,base,.62);if(r.ok)paint(count,r.ink);else{const o=pick(boxes(count),4.5,r.ink,1);paint(count,o.ink);count.style.opacity=1}}
  // The edit: one ink for the five when one holds them all; the half tone where it holds.
  {const L=links.map(a=>({a,b:boxes(a),cur:a.hasAttribute('aria-current')}));
   const all=(ink,opaque)=>L.every(l=>pick(l.b,4.5,ink,l.cur||opaque?1:.62).ink===ink&&pick(l.b,4.5,ink,l.cur||opaque?1:.62).ok);
   const pref=base,o=pref==='w'?'k':'w';
   let plan=null;
   for(const [ink,opaque] of [[pref,false],[o,false],[pref,true],[o,true]])if(all(ink,opaque)){plan={ink,opaque};break}
   if(plan)for(const l of L){paint(l.a,plan.ink);if(plan.opaque&&!l.cur)l.a.style.opacity=1}
   else{const opaque=!L.every(l=>pick(l.b,4.5,pref,l.cur?1:.62).ok);
    for(const l of L){const r=pick(l.b,4.5,pref,l.cur||opaque?1:.62);paint(l.a,r.ink);if(opaque&&!l.cur)l.a.style.opacity=1}}}
  label();requestAnimationFrame(()=>requestAnimationFrame(label));setTimeout(label,700);
 }
 // ENTER and its point: by what is around the label, where it is now (it travels with the hand).
 let labelInk=null,raf=0;
 function label(){
  raf=0;if(!tag||!map||C.S[C.cur]?.kind==='card'||document.body.classList.contains('going')){if(C.S[C.cur]?.kind==='card'){tag?.classList.remove('ink-w','ink-k');tag?.style.removeProperty('--ink');dot?.style.removeProperty('--ink')}return}
  const b=tag.getBoundingClientRect(),m=6,ring=[{left:b.left-m,right:b.right+m,top:b.top-m,bottom:b.top},{left:b.left-m,right:b.right+m,top:b.bottom,bottom:b.bottom+m},{left:b.left-m,right:b.left,top:b.top,bottom:b.bottom},{left:b.right,right:b.right+m,top:b.top,bottom:b.bottom}];
  const med=x=>Math.min(...ring.map(r=>hold(r,INK[x]).med));
  const w=med('w'),k=med('k');
  // It changes ink only when the other is clearly better, so it does not flicker along an edge.
  const want=labelInk&&labelInk!==(w>k?'w':'k')&&Math.max(w,k)<Math.min(w,k)*1.4?labelInk:(w>k?'w':'k');
  labelInk=want;tag.classList.remove('ink-w','ink-k');tag.classList.add('ink-'+want);const c=want==='w'?'#fff':'#111';tag.style.setProperty('--ink',c);dot?.style.setProperty('--ink',c);
 }
 addEventListener('pointermove',()=>{if(!raf)raf=requestAnimationFrame(()=>requestAnimationFrame(label))},{passive:true});
 document.documentElement.addEventListener('mouseleave',()=>setTimeout(label,700));
 addEventListener('resize',()=>{key=''});
 return {apply,label};
}
