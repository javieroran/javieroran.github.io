// Back to the Home by a link (the name Mar del Corral, a Home link anywhere): the Home comes down over this very page,
// as Persiana's blind, before the page is left; then the visitor is taken to it, where it already is on screen. So
// what the blind covers is the page itself, never a blank screen while a copy of it loads.
//  - The Home is loaded first, unseen above the screen (/?drop: no blind of its own, no rooms under it), on the shot
//    the visitor left it on; the page stays as it is while it loads.
//  - It falls as Persiana's does (slowing near the ground), with the same shadow under its edge.
//  - Arriving, the Home starts on the shot the falling one was showing, with nothing more to come down (persiana.js).
//  - But when the visitor came to this page straight from the Home, the name takes them back exactly as the browser's
//    back does: to the Home as it was left, on its shot, its blind coming down over this page (persiana.js). Every
//    entry this page adds to the history (a film opened in View Films) records how far it is from the page's first.
const ID='mdc-drop';
let busy=false;
if(window.top===window&&location.pathname!=='/'){
 const r=document.referrer?new URL(document.referrer):null,s=history.state||{};
 if(s.mdcI===undefined)history.replaceState({...s,mdcI:0,mdcHome:!!(r&&r.origin===location.origin&&r.pathname==='/')},'');
 const mine=()=>({mdcI:history.state?.mdcI??0,mdcHome:!!history.state?.mdcHome});
 const push=history.pushState.bind(history),rep=history.replaceState.bind(history);
 history.pushState=(st,...a)=>{const m=mine();return push({...(st||{}),mdcI:m.mdcI+1,mdcHome:m.mdcHome},...a)};
 history.replaceState=(st,...a)=>rep({...(st||{}),...mine()},...a);
}
addEventListener('click',e=>{
 if(busy||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 if(window.top!==window||location.pathname==='/')return;
 const a=e.target.closest?.('a[href]');if(!a||(a.target&&a.target!=='_self'))return;
 const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname!=='/')return;
 e.preventDefault();busy=true;
 if(history.state?.mdcHome)history.go(-((history.state.mdcI||0)+1));else fall(u);
});
async function fall(u){
 const to=innerHeight+60;
 const box=document.createElement('div');box.dataset.drop='';
 box.style.cssText=`position:fixed;inset:0;z-index:2147483647;pointer-events:none;will-change:transform;transform:translate3d(0,${-to}px,0)`;
 box.innerHTML='<iframe src="/?drop" tabindex="-1" aria-hidden="true" title="" style="position:absolute;inset:0;width:100%;height:100%;border:0;background:#000"></iframe>'
  +'<i style="position:absolute;left:0;right:0;top:100%;height:48px;background:linear-gradient(rgba(0,0,0,.42),rgba(0,0,0,0))"></i>';
 document.body.append(box);
 const f=box.querySelector('iframe'),t0=performance.now();
 // Until the Home has drawn its shot (or, at the worst, a moment).
 await new Promise(r=>{const k=()=>{let ok=false;try{ok=f.contentDocument?.documentElement?.dataset.ready==='1'}catch(e){}
  if(ok||performance.now()-t0>3000)return r();setTimeout(k,40)};k()});
 const t1=performance.now();
 await new Promise(r=>{const k=now=>{const p=Math.min(1,(now-t1)/1000);box.style.transform=`translate3d(0,${(-to*Math.pow(1-p,3)).toFixed(1)}px,0)`;p<1?requestAnimationFrame(k):r()};requestAnimationFrame(k)});
 let i=0;try{i=f.contentWindow.__home?.C?.cur??0}catch(e){}
 try{sessionStorage.setItem(ID,JSON.stringify({i,at:Date.now()}))}catch(e){}
 location.href=u.pathname+u.search+u.hash;
}
// Back to this page from the Home by the browser: the page as it was, without the blind over it.
addEventListener('pageshow',e=>{if(e.persisted){busy=false;document.querySelectorAll('[data-drop]').forEach(b=>b.remove())}});
