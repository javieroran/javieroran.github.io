// Frágiles 01C, 01D, 01E: three treatments of the light of 01, with the source never shown.
// The page is 01's (same words, same type, same layout). Over it, two quiet layers drawn by the GPU:
//  · "shade", multiplied: how much light each word receives (the darkness of 01, now with a real falloff);
//  · "air", screened: the light itself, in the air and on the wall, in its colour.
// Each treatment writes one small fragment shader with a main() that ends in emit(shade, air).
// Everything is dithered so dark gradients never band.
import {T,EMAIL,MAILTO,chrome,fonts,reduced,clamp} from './shared.js';
export {reduced,clamp};

// The colour of a light from its temperature (after Tanner Helland's fit), in linear light.
export function kelvin(k){k/=100;let r,g,b;
 r=k<=66?255:329.7*Math.pow(k-60,-.1332);g=k<=66?99.47*Math.log(k)-161.12:288.12*Math.pow(k-60,-.0755);b=k>=66?255:k<=19?0:138.52*Math.log(k-10)-305.04;
 return [r,g,b].map(v=>Math.pow(clamp(v,0,255)/255,2.2))}
// Balanced as a film camera would be, a little above tungsten: warm reads warm, never brown.
const WB=kelvin(3800);
export const wb=c=>{const v=c.map((x,i)=>x/WB[i]),m=Math.max(...v);return v.map(x=>x/m)};
export const temp=k=>wb(kelvin(k));
export const hex=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));
export const mix=(a,b,x)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*x):a+(b-a)*x;
export const smooth=x=>x*x*(3-2*x);

const PRE=`precision highp float;
uniform vec2 uRes;uniform float uDpr,uT,uDay,uPow,uVel;uniform vec2 uF;uniform vec3 uC;
float h21(vec2 p){p=fract(p*vec2(233.34,851.73));p+=dot(p,p+23.45);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec2 px(){return vec2(gl_FragCoord.x,uRes.y*uDpr-gl_FragCoord.y)/uDpr;}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 tone(vec3 L){return 1.-exp(-L);}
vec3 gam(vec3 c){return pow(max(c,0.),vec3(1./2.2));}
void emit(vec3 shade,vec3 air){
 vec2 q=px();
 // the top of the frame stays dark at night, so words leave quietly under the signature
 float top=smoothstep(uRes.y*.03,uRes.y*.17,q.y);shade*=mix(top*top,1.,uDay);
 float d=(h21(gl_FragCoord.xy+fract(uT*13.7))-.5)/255.;
#ifdef AIR
 gl_FragColor=vec4(clamp(air,0.,1.)+d,1.);
#else
 gl_FragColor=vec4(clamp(shade,0.,1.)+d,1.);
#endif
}
`;

function layer(c,fs,air){
 const gl=c.getContext('webgl',{alpha:false,antialias:false,premultipliedAlpha:false});if(!gl)return null;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
 const pr=gl.createProgram();
 gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
 gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,(air?'#define AIR\n':'')+PRE+fs));
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw gl.getProgramInfoLog(pr);gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 const U={};
 const set=(n,v)=>{if(!(n in U))U[n]=gl.getUniformLocation(pr,n);const l=U[n];if(l==null)return;
  typeof v==='number'?gl.uniform1f(l,v):v.length===2?gl.uniform2fv(l,v):v.length===3?gl.uniform3fv(l,v):gl.uniform4fv(l,v)};
 return {c,gl,set}
}

// opts.fs: the treatment's shader; opts.frame(st): returns its own uniforms for this frame;
// opts.intro: seconds for the light to arrive.
export async function luz(opts){
 document.querySelectorAll('[data-link]').forEach(a=>a.href=T.links[+a.dataset.link][1]);
 const mail=document.querySelector('.mail');mail.href=MAILTO;mail.textContent=EMAIL;
 chrome();
 const shadeC=document.createElement('canvas'),airC=document.createElement('canvas');
 shadeC.className='shade';airC.className='air';shadeC.setAttribute('aria-hidden','true');airC.setAttribute('aria-hidden','true');
 document.querySelector('main').after(shadeC,airC);
 let S,A;
 try{S=layer(shadeC,opts.fs,false);A=layer(airC,opts.fs,true)}catch(e){console.warn(e);S=A=null}
 if(!S||!A){document.documentElement.classList.add('nogl');shadeC.remove();airC.remove()}

 let W,H,quality=1;
 const size=()=>{W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,1)*quality*(W<=760?.85:1);
  for(const l of [S,A])if(l){l.d=d;l.c.width=Math.round(W*d);l.c.height=Math.round(H*d);l.gl.viewport(0,0,l.c.width,l.c.height)}};
 size();addEventListener('resize',size);

 const root=document.documentElement.style,kel=document.querySelector('.kelvin');
 const secs=[...document.querySelectorAll('main section')],blocks=[...document.querySelectorAll('.b')];
 const NIGHT=[5,5,6],DAY=[246,244,239],IVORY=[242,239,233],INK=[22,21,20];
 const rgb=a=>`rgb(${a.map(Math.round)})`;

 // Where the night is: which section is at the reading line, and how far into the next.
 function night(){
  const ly=H*.5;let i0=0,f=0;
  for(let i=0;i<secs.length;i++){const r=secs[i].getBoundingClientRect();if(r.top<=ly||i===0){i0=i;const n=secs[i+1];f=n?clamp((ly-r.top)/(n.getBoundingClientRect().top-r.top)):0}}
  const e=smooth(f),k0=+secs[i0].dataset.k,k1=+(secs[i0+1]||secs[i0]).dataset.k;
  const end=secs[secs.length-1].getBoundingClientRect(),day=clamp((ly-end.top+H*.55)/(H*.7));
  return {i:i0,f:e,k:k0+(k1-k0)*e,day}
 }
 // What is being read: the block nearest the reading line.
 let fx=null,fy=null;
 function focus(){
  const ly=H*(W<=760?.5:.46);let best=1e9,t=[W/2,ly],rect=null;
  for(const b of blocks){const r=b.getBoundingClientRect(),d=Math.abs((r.top+r.bottom)/2-ly);
   if(d<best){best=d;t=[(r.left+Math.min(r.right,r.left+W*.6))/2,(r.top+r.bottom)/2];rect=r}
   if(!b.classList.contains('lit')&&r.top<H*.8&&r.bottom>0&&pow>.35)b.classList.add('lit')}
  return {t,rect}
 }

 let pow=reduced?1:0,last=performance.now(),t0=last,sy=scrollY,vel=0,slow=0;
 await fonts();
 const intro=opts.intro??2.5;
 function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-t0)/1000;
  slow=slow*.97+(dt>.034?1:0)*.03;if(slow>.6&&quality===1&&t>4){quality=.6;size()}
  if(!reduced)pow=clamp(t/intro);
  const y=scrollY;vel+=((y-sy)/Math.max(dt,1e-3)-vel)*.15;sy=y;
  const n=night(),fc=focus();
  if(fx==null){fx=fc.t[0];fy=fc.t[1]}
  const k=1-Math.exp(-dt*2.2);fx+=(fc.t[0]-fx)*k;fy+=(fc.t[1]-fy)*k;
  const st={t,dt,W,H,n,day:n.day,pow,focus:[fx,fy],rect:fc.rect,vel,reduced};
  root.setProperty('--bg',rgb(mix(NIGHT,DAY,n.day)));root.setProperty('--ink',rgb(mix(IVORY,INK,clamp((n.day-.36)/.16))));
  root.setProperty('--inv',(1-n.day).toFixed(3));root.setProperty('--paper',clamp((n.day-.5)/.3).toFixed(3));
  if(S&&A){
   const u=opts.frame(st)||{};
   for(const l of [S,A]){const s=l.set;s('uRes',[W,H]);s('uDpr',l.d);s('uT',t);s('uDay',n.day);s('uPow',pow);s('uVel',vel);s('uF',[fx,fy]);
    for(const key in u)s(key,u[key]);l.gl.drawArrays(l.gl.TRIANGLES,0,3)}
  }
  kel.textContent=`${Math.round((st.kel??n.k)/100)*100} K`;
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
