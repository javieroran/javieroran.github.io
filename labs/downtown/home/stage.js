// The page around the score, the same for Lab D and Lab E: Selected Work's switcher, the signature written over the
// opening photograph and then settled where Selected Work keeps it, Director & Writer legible from the first frame,
// and a pause.
import {data,write,nav,still} from './manifesto.js';
import {score,warmClips} from './score.js';
export async function stage(shots,{clips=[]}={}){
 nav();
 warmClips(clips);
 const {cat}=await data();
 const screen=document.getElementById('screen'),sig=document.querySelector('.sig'),pause=document.getElementById('pause');
 const s=window.score=score(screen,{cat,shots,still});
 pause.onclick=()=>{pause.textContent=s.toggle()?'Play':'Pause'};
 if(still)pause.textContent='Play';
 await s.show(0);
 await write(sig);
 await new Promise(r=>setTimeout(r,still?0:350));
 const b=sig.getBoundingClientRect(),W=innerWidth,H=innerHeight,narrow=W<=760,g=narrow?16:Math.max(20,W*.02);
 const w=narrow?150:Math.min(280,Math.max(170,W*.17)),h=w*b.height/b.width;
 Object.assign(sig.style,{left:b.left+'px',top:b.top+'px',width:b.width+'px',transform:'none',transformOrigin:'0 0'});
 void sig.offsetWidth;
 sig.style.transition=still?'none':'transform 1.25s cubic-bezier(.65,0,.35,1)';
 sig.style.transform=`translate(${g-b.left}px,${H-g-h-b.top}px) scale(${w/b.width})`;
 await new Promise(r=>setTimeout(r,still?0:1250));
 sig.style.cssText='';sig.classList.add('docked');
}
