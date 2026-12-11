// The site's own credit, as Contact sets it beside its last picture: a magazine's photo credit, small and sideways in
// the right margin, rising from the lower margin. Every page but the Home carries it in the same place; a page that
// needs the corner for itself moves it with a class (h: across, on the lower margin).
const CSS=`.orvn{position:fixed;z-index:499;right:max(0px,calc(var(--m,20px)*.68 - 9px));bottom:var(--m,20px);margin:0;
 writing-mode:vertical-rl;transform:rotate(180deg);font:400 9px/1 Syne,sans-serif;letter-spacing:.06em;color:#8a8883;
 white-space:nowrap;pointer-events:none;user-select:none}
.orvn.h{writing-mode:horizontal-tb;transform:none}`;
export function credit(root=document.body,cls=''){
 if(!document.getElementById('orvn-css')){const s=document.createElement('style');s.id='orvn-css';s.textContent=CSS;document.head.append(s)}
 const p=document.createElement('p');p.className='orvn'+(cls?' '+cls:'');p.textContent='Designed at Studio ORVN';root.append(p);return p;
}
