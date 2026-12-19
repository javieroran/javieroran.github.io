// A — Editorial Cohesion: the only thing CSS cannot do alone. About's corner link "Mar del Corral" (Syne) becomes
// the handwritten signature, the same two images every other page uses. Its link, its label and its showing and
// hiding (.on) are About's own and stay as they are.
const h = document.documentElement;
function about() {
  const a = document.querySelector('a.home');
  if (!a || a.classList.contains('exp-sig')) return !!a;
  a.setAttribute('aria-label', 'Mar del Corral, home');
  a.innerHTML = '<img alt="" src="/assets/MAR-DEL.png"><img alt="" src="/assets/CORRAL.png">';
  a.classList.add('exp-sig');
  return true;
}
if (h.dataset.expPage === 'about') {
  if (!about()) new MutationObserver((_, o) => { if (about()) o.disconnect() }).observe(document.documentElement, { childList: true, subtree: true });
}
