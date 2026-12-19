// Photo's single-picture viewer, Montage (C of the viewer comparator), bound to the published wall.
// The wall's own viewer (the stand) keeps the state: which picture is open, the arrow keys, Escape, closing back to the
// wall with the picture in view and the ink of the menu restored. The Montage only draws that picture, and asks the wall
// to move: muro.open(i), muro.close().
//  - The picture fills its room as fully as it can and stays whole; the room is its own colour, the ink white or black
//    by its light (the published system).
//  - From one picture to the next, a hard cut.
//  - The hand carries a tag in the Home's ENTER type: NEXT on the right of the room, PREVIOUS on the left.
//  - At the foot, the series as a timeline: one mark per picture, the one on screen marked, any mark a way to it.
import { pick, SETS } from '/labs/downtown/archive/photos.js';

export async function montage() {
  const muro = await new Promise(r => { const k = () => window.muro ? r(window.muro) : setTimeout(k, 60); k() });
  const stand = document.querySelector('.stand'), items = muro.items;
  const two = n => String(n).padStart(2, '0');
  const mv = document.createElement('div');
  mv.className = 'mv'; mv.setAttribute('role', 'dialog'); mv.setAttribute('aria-modal', 'true'); mv.setAttribute('aria-label', 'Photograph');
  mv.innerHTML = '<img class="pic" alt=""><button class="close">Close</button><span class="tag" aria-hidden="true"></span>'
    + '<div class="line"><b class="s"></b><div class="marks"></div><span class="n"></span></div>'
    + '<div class="sr"><button data-k="-1">Previous</button><button data-k="1">Next</button></div>';
  document.body.append(mv);
  const pic = mv.querySelector('.pic'), tag = mv.querySelector('.tag');
  let at = -1;
  const current = () => { const m = /,\s*(\d+)\s*$/.exec(stand.querySelector('img')?.alt || ''); return m ? +m[1] - 1 : -1 };

  function draw() {
    const on = stand.classList.contains('on');
    if (!on) { if (mv.classList.contains('on')) { const back = mv.contains(document.activeElement); mv.classList.remove('on'); if (back) items[at]?.b.focus({ preventScroll: true }); at = -1 } return }
    const i = current(); if (i < 0) return;
    const first = !mv.classList.contains('on');
    at = i; const t = items[i], p = t.p, set = items.filter(x => x.p.set === p.set), n = set.indexOf(t) + 1;
    const W = innerWidth, H = innerHeight, narrow = W <= 760, M = narrow ? 16 : Math.max(20, W * .02);
    const top = narrow ? M * 3.4 : M * 2.2, foot = narrow ? 64 : 54;
    let w = W - 2 * M, hh = w / p.r; const bh = H - top - foot - M * .6; if (hh > bh) { hh = bh; w = hh * p.r }
    // The hard cut: picture, colour and ink in the same frame (the picture is shown once it is decoded).
    const src = pick(p, w), next = new Image(); next.src = src;
    const cut = () => {
      mv.style.setProperty('--bg', `rgb(${p.c.join(',')})`); mv.style.setProperty('--ink', p.l < .42 ? '#fff' : '#000');
      pic.src = src; pic.alt = `${SETS[p.set]}, ${n}`;
      Object.assign(pic.style, { left: (W - w) / 2 + 'px', top: top + (bh - hh) / 2 + 'px', width: w + 'px', height: hh + 'px' });
      mv.querySelector('.s').textContent = SETS[p.set];
      mv.querySelector('.n').textContent = `${two(n)} / ${two(set.length)}`;
      const mk = mv.querySelector('.marks');
      if (mk.dataset.set !== p.set) { mk.dataset.set = p.set; mk.innerHTML = set.map(x => `<button data-at="${x.i}" aria-label="${SETS[x.p.set]} ${set.indexOf(x) + 1}"></button>`).join('') }
      mk.querySelectorAll('button').forEach(b => b.toggleAttribute('aria-current', +b.dataset.at === i));
      if (first) { mv.classList.add('on'); mv.querySelector('.sr [data-k="1"]').focus({ preventScroll: true }) }
    };
    next.decode ? next.decode().then(cut, cut) : cut();
    [i + 1, i - 1].forEach(k => { const q = items[(k + items.length) % items.length].p; new Image().src = pick(q, Math.min(W, H * q.r)) });
  }
  new MutationObserver(draw).observe(stand, { attributes: true, subtree: true, attributeFilter: ['class', 'src', 'alt'] });
  addEventListener('resize', () => { if (at >= 0) { mv.classList.remove('on'); draw() } });

  const go = k => muro.open((k + items.length) % items.length);
  mv.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const over = e.target.closest('button,.line');
    tag.textContent = e.clientX < innerWidth * .4 ? 'Previous' : 'Next'; tag.style.opacity = over ? 0 : 1;
    tag.style.transform = `translate(${e.clientX + 12}px,${e.clientY + 12}px)`;
  });
  mv.addEventListener('pointerleave', () => tag.style.opacity = 0);
  let x0 = null, y0 = 0, t0 = 0, swiped = false;
  mv.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; t0 = performance.now(); swiped = false });
  mv.addEventListener('pointerup', e => {
    if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2 && performance.now() - t0 < 900) { swiped = true; go(at + (dx < 0 ? 1 : -1)) }
  });
  mv.addEventListener('click', e => {
    if (swiped) { swiped = false; return }
    if (e.target.closest('.close')) return muro.close();
    const m = e.target.closest('[data-at]'); if (m) return go(+m.dataset.at);
    const k = e.target.closest('[data-k]'); if (k) return go(at + +k.dataset.k);
    if (e.target.closest('.line')) return;
    go(at + (e.clientX < innerWidth * .4 ? -1 : 1));
  });
}
