/* موقع محمد رمضان */
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const page1 = $('#a'), page2 = $('#who'), page3 = $('#cinema'), root = document.documentElement;
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const tallMQ = matchMedia('(max-aspect-ratio:1/1)'), tall = () => tallMQ.matches;
const small = () => tall() || innerHeight <= 520;                 // موبايل بالطول أو بالعرض ← صور خفيفة
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const instant = y => { root.style.scrollBehavior = 'auto'; scrollTo(0, y); root.style.scrollBehavior = ''; };

/* ---------- الأجهزة الضعيفة: صور ثابتة بتتنفس بـ CSS بس ---------- */
const mem = navigator.deviceMemory || 8, cores = navigator.hardwareConcurrency || 8, save = navigator.connection && navigator.connection.saveData;
let lite = calm || save || mem <= 2 || cores <= 2 || (!small() && (mem <= 4 || cores <= 4)) || /[?&]lite\b/.test(location.search);
root.classList.toggle('lite', !!lite);

/* ---------- ١) الشخصيات ---------- */
const HEAD_TOP = 19.4, HEAD = 12, M_HEAD = 42, M_TOP = 4;         // ارتفاع الراس على الكمبيوتر vw، وعلى الموبايل بوحدة --m
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>', STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>';
const strip = $('.cs'), dots = $('.dots');
const people = C.map(([file, name, work, W0, h, t0, cx, z, x], i) => {
  const k = HEAD / h, m = M_HEAD / h, el = document.createElement('div');
  el.className = 'ch';
  el.style.cssText = `--l:${x - cx * W0 * k}vw;--t:${HEAD_TOP - t0 * k}vw;--w:${W0 * k}vw;--z:${z};--x:${x}vw;--mx:${35 - cx * W0 * m};--mt:${M_TOP - t0 * m};--mw:${W0 * m}`;
  el.innerHTML = `<div class="c"><img alt="${name}" decoding="async" draggable="false" style="animation-delay:${-i * .9}s"><div class="h" style="clip-path:polygon(${Q[file][1]})"></div></div>
<div class="l" role="button" tabindex="0" aria-label="اسمع صوت ${name}، ${work}"><b>${name}</b><span>${work}</span><em>«${Q[file][0]}»</em><div class="hear">${PLAY}<u>اسمع صوته</u></div></div>`;
  strip.append(el); dots.append(document.createElement('i'));
  const p = { file, el, body: $('.c', el), img: $('img', el), label: $('.l', el), audio: null, src: '' };
  let tries = 0; p.fail = () => { if (tries++ < 4) setTimeout(() => { p.img.src = p.src; }, 1200 * tries); }; p.img.onerror = p.fail;   // نت مقطّع ← نحاول تاني
  p.body.onmouseenter = () => p.label.classList.add('on');
  p.body.onmouseleave = () => p.body.classList.contains('sp') || p.label.classList.remove('on');
  el.onclick = e => { if (!tall() && !e.target.closest('.h,.l')) return; if (tall() && i !== cur) center(i); speak(p); };
  p.label.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (tall()) center(i); speak(p); } };
  return p;
});
const put = (p, moving) => {                                      // الصورة الثابتة الأول، والمتحركة لما تخلص تحميل
  const src = `assets/characters/${p.file}${small() ? '-m' : ''}${moving ? '' : '-still'}.webp`;
  if (p.src === src) return; p.src = src;
  if (!moving || !p.img.getAttribute('src')) { p.img.src = src; return; }
  const n = new Image; n.decoding = 'sync'; n.alt = p.img.alt; n.draggable = false; n.style.cssText = p.img.style.cssText; n.src = src;
  n.decode().then(() => {                                          // نبدّل العنصر نفسه بعد ما يجهز، فالشخصية ما تختفيش ولا لحظة
    if (p.src !== src) return; const was = p.img.getAnimations ? p.img.getAnimations()[0] : null, t = was && was.currentTime;
    p.img.replaceWith(n); p.img = n; n.onerror = p.fail; const now = t && n.getAnimations()[0]; if (now) now.currentTime = t;
  }).catch(() => {});
};
let cur = 2, loaded = false, onPage1 = true;                      // البداية من ناصر الدسوقي
function paint() {
  people.forEach((p, i) => {
    p.el.classList.toggle('cur', i === cur); dots.children[i].classList.toggle('on', i === cur);
    put(p, loaded && !lite && (!tall() || (i === cur && onPage1)));
  });
}
const center = (i, smooth = true) => { const e = people[i].el; strip.scrollTo({ left: strip.scrollLeft + e.getBoundingClientRect().left + e.offsetWidth / 2 - innerWidth / 2, behavior: smooth && !calm ? 'smooth' : 'auto' }); };
let settle = 0;
strip.addEventListener('scroll', () => {
  clearTimeout(settle);
  settle = setTimeout(() => {
    if (!tall()) return;
    let best = 0, d = 1e9; people.forEach((p, i) => { const r = p.el.getBoundingClientRect(), n = Math.abs(r.left + r.width / 2 - innerWidth / 2); if (n < d) { d = n; best = i; } });
    if (best !== cur) { if (talking && talking !== people[best]) hush(); cur = best; paint(); }
  }, 70);
}, { passive: true });

/* الضغط على شخصية = صوتها وبس */
let talking = null;
const hearUI = (p, on) => { $('.hear', p.el).innerHTML = on ? STOP + '<u>وقّف</u>' : PLAY + '<u>اسمع صوته</u>'; };
function hush() {
  if (!talking) return; const p = talking; talking = null;
  p.audio.pause(); p.body.classList.remove('sp'); p.label.classList.remove('on'); page1.classList.remove('tk1'); hearUI(p, false);
}
function speak(p) {
  if (talking === p) return hush();
  hush(); talking = p;
  p.audio = p.audio || new Audio(`assets/audio/${p.file}.m4a`);
  page1.classList.add('tk1'); p.body.classList.add('sp'); p.label.classList.add('on'); hearUI(p, true);
  const done = () => talking === p && hush();
  p.audio.currentTime = 0; p.audio.onended = () => setTimeout(done, 350); p.audio.play().catch(done);
}
paint(); center(cur, false);
addEventListener('load', () => setTimeout(() => {
  loaded = true; paint(); people.forEach(p => { p.audio = p.audio || new Audio(`assets/audio/${p.file}.m4a`); });
  if (!lite) setTimeout(() => {                                   // لو الجهاز بيقطّع فعلًا، نحوّل للوضع الخفيف
    let n = 0; const a = performance.now();
    (function f() { if (document.hidden) return; n++; const t = performance.now() - a; if (t < 2000) return requestAnimationFrame(f); if (n / t * 1000 < 32) { lite = true; root.classList.add('lite'); paint(); } })();
  }, 2500);
}, 200));

/* ---------- ٢) النبذة: كادر فاضي ← رمضان يقرب ← الكلام ---------- */
const canvas = $('canvas', page2), g = canvas.getContext('2d'), FRAMES = 27, FPS = 24, wait = t => new Promise(r => setTimeout(r, t));
let art = null, run = 0, drawn = -1, inside = false;
const getArt = () => art = art || (() => {
  const s = small() ? '-m' : '', k = s ? .5 : 1, pic = n => { const m = new Image; m.src = `assets/intro/${n}${s}.webp`; return m.decode().then(() => m); };
  canvas.width = 1152 * k; canvas.height = 2520 * k;
  return Promise.all([pic('body'), pic('head')]).then(([body, head]) => ({ body, head, k })).catch(() => { art = null; });
})();
function frame(A, i) {
  if (i === drawn) return; drawn = i; const w = 560 * A.k, h = 660 * A.k;
  g.clearRect(300 * A.k, 40 * A.k, w, h); g.drawImage(A.head, i % 9 * w, (i / 9 | 0) * h, w, h, 300 * A.k, 40 * A.k, w, h);
}
async function enter() {
  const id = ++run, A = await getArt(); if (id !== run || !A) return;
  g.clearRect(0, 0, canvas.width, canvas.height); g.drawImage(A.body, 0, 0); drawn = -1;
  if (calm) { frame(A, FRAMES - 1); page2.classList.add('in', 'rest', 'say'); return; }
  frame(A, 0); await wait(500); if (id !== run) return;
  page2.classList.add('in'); const t0 = performance.now();
  wait(1500).then(() => id === run && page2.classList.add('say')); wait(3000).then(() => id === run && page2.classList.add('rest'));
  (function f() { if (id !== run) return; const i = Math.min(FRAMES - 1, Math.max(0, Math.floor((performance.now() - t0 - 650) / 1000 * FPS))); frame(A, i); if (i < FRAMES - 1) requestAnimationFrame(f); })();
}
$$('.q button', page2).forEach(b => b.onclick = () => {
  const q = b.closest('.q'), open = !q.classList.contains('o');
  $$('.q', page2).forEach(x => { x.classList.remove('o'); $('button', x).setAttribute('aria-expanded', 'false'); });
  q.classList.toggle('o', open); b.setAttribute('aria-expanded', open);
});

/* ---------- ٣) السينما ---------- */
const screen2 = $$('.p', page3), text = $('.tx', page3), ticks = $('.tk', page3), playBtn = $('#pl'), year = $('.yr', page3);
const poster = i => `assets/cinema/${String(i + 1).padStart(2, '0')}${small() ? '-m' : ''}.webp`;
const fetchPoster = i => { const m = new Image; m.src = poster(i); return m.decode().catch(() => {}); };
let at = -1, side = 0, token = 0, playing = !calm, visible = false;
const words = (t, d, gap) => t.split(' ').map((w, i) => `<span class="w"><span style="--d:${d + i * gap}">${w}</span></span>`).join(' ');
const runBar = () => page3.classList.toggle('run', visible && playing);
W.forEach((w, i) => { const b = document.createElement('button'); b.title = w[0] + ' ' + AR(w[1]); b.setAttribute('aria-label', b.title); b.onclick = () => show(i); ticks.append(b); });
async function show(i) {
  i = (i + W.length) % W.length; const id = ++token, w = W[i];
  text.classList.add('bye'); page3.classList.remove('run');
  await Promise.all([fetchPoster(i), wait(at < 0 ? 0 : 300)]); if (id !== token) return;
  const old = screen2[side], now = screen2[side ^= 1];
  old.className = 'p off'; now.className = 'p'; now.src = poster(i); now.alt = 'بوستر ' + w[0]; void now.offsetWidth; now.classList.add('on');
  const flash = $('.sc i', page3); flash.className = ''; void flash.offsetWidth; if (!calm && !lite) flash.className = 'fl';
  page3.style.setProperty('--g', w[7].join());
  text.innerHTML = `<small>${words(`${w[2]} · ${AR(w[1])} · دور ${w[3]} · إخراج ${w[4]}`, 150, 35)}</small><h2>${words(w[0], 300, 110)}</h2><p>${words(w[5], 650, 55)}</p><p>${words(w[6], 900 + w[5].split(' ').length * 55, 55)}</p>`;
  text.classList.remove('bye'); year.textContent = AR(w[1]);
  [...ticks.children].forEach((t, j) => { t.className = j < i ? 'dn' : j === i ? 'on' : ''; j === i ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current'); });
  at = i; runBar(); if (!save) fetchPoster((i + 1) % W.length);
}
ticks.addEventListener('animationend', () => show(at + 1));       // الخط خلص ← العمل اللي بعده
const icon = () => { playBtn.innerHTML = playing ? '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>' : PLAY; playBtn.setAttribute('aria-label', playing ? 'وقّف العرض' : 'شغّل العرض'); };
playBtn.onclick = () => { playing = !playing; icon(); runBar(); }; icon();
/* سحب الصباع على خط السنين */
const scrub = e => { const r = ticks.getBoundingClientRect(), i = Math.min(W.length - 1, Math.max(0, Math.floor((r.right - e.clientX) / r.width * W.length))); if (i !== scrub.i) { scrub.i = i; show(i); } };
ticks.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; scrub.i = -1; ticks.setPointerCapture(e.pointerId); scrub(e); });
ticks.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' && e.buttons) scrub(e); });

/* ---------- التنقل: كل سكرول = صفحة، وجوه السينما كل سكرول = عمل ---------- */
let lock = 0, lastWheel = 0, lastDelta = 0;
const near = () => Math.abs(page3.getBoundingClientRect().top) < Math.max(3, small() ? innerHeight * .15 : 3);
const can = d => at >= 0 && near() && (d > 0 || at > 0);
const step = d => { const n = performance.now(); if (n < lock) return; lock = n + 560; if (at + d >= 0 && at + d < W.length) show(at + d); };
function turn(d) {
  const n = performance.now(); if (n < lock) return; const y = scrollY;
  const stops = [page1, page2, page3].flatMap(p => { const b = p.getBoundingClientRect(), t = b.top + y, q = b.bottom + y - innerHeight; return q - t > 40 ? [t, q] : [t]; });
  const to = d > 0 ? stops.find(t => t > y + 3) : stops.reverse().find(t => t < y - 3);
  if (to === undefined) return; lock = n + 950; calm ? instant(to) : scrollTo({ top: to, behavior: 'smooth' });
}
const go = d => can(d) ? step(d) : turn(d);
addEventListener('wheel', e => {
  if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || soc.contains(e.target)) return;
  const n = performance.now(), m = Math.abs(e.deltaY), fresh = n - lastWheel > 160 || m >= lastDelta; lastWheel = n; lastDelta = m;
  e.preventDefault(); if (fresh && m > 3) go(Math.sign(e.deltaY));
}, { passive: false });
addEventListener('keydown', e => {
  if (e.key === 'Escape') return menu(false);
  const d = { PageDown: 1, ArrowDown: 1, PageUp: -1, ArrowUp: -1 }[e.key];
  if (d) { e.preventDefault(); go(d); } else if (visible && e.key === 'ArrowLeft') show(at + 1); else if (visible && e.key === 'ArrowRight') show(at - 1);
});
/* اللمس: أي سحبة خفيفة لفوق أو لتحت = صفحة (أو عمل)، والسحب بالعرض بيقلّب الشخصيات أو الأعمال */
let tx = 0, ty = 0, swipe = 0;                                    // 0 لسه، ‎±1 رأسي، 2 أفقي في السينما، 9 سيبه للمتصفح
addEventListener('touchstart', e => {
  tx = e.touches[0].clientX; ty = e.touches[0].clientY;
  swipe = e.touches.length > 1 || e.target.closest('.tl,#soc') || (window.visualViewport && visualViewport.scale > 1.01) ? 9 : 0;
}, { passive: true });
addEventListener('touchmove', e => {
  if (swipe === 9) return; const dx = e.touches[0].clientX - tx, dy = e.touches[0].clientY - ty;
  if (!swipe) {
    if (e.touches.length > 1) { swipe = 9; return; } if (!dx && !dy) return;
    const d = dy < 0 ? 1 : -1;
    swipe = Math.abs(dx) > Math.abs(dy) ? (page3.contains(e.target) ? 2 : 9) : d < 0 && scrollY < 3 ? 9 : d;
  }
  if (swipe !== 9 && e.cancelable) e.preventDefault();
}, { passive: false });
addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
  if (swipe === 2 && Math.abs(dx) > 45) show(at + (dx > 0 ? 1 : -1)); else if (Math.abs(swipe) === 1 && -dy * swipe > 35) go(swipe); swipe = 0;
}, { passive: true });
addEventListener('touchcancel', () => { swipe = 0; }, { passive: true });

/* ---------- خانة صفحاته ---------- */
const soc = $('#soc'), menuBtns = $$('.so'), menu = o => { soc.classList.toggle('o', o); menuBtns.forEach(b => b.setAttribute('aria-expanded', o)); };
menuBtns.forEach(b => b.onclick = e => { e.stopPropagation(); const o = !soc.classList.contains('o'); menu(o); if (o && !e.detail) $('a', soc).focus(); });
addEventListener('click', e => soc.contains(e.target) || menu(false));
addEventListener('scroll', () => menu(false), { passive: true });

/* ---------- اللي مش ظاهر على الشاشة بيقف خالص ---------- */
new IntersectionObserver(([e]) => { onPage1 = e.isIntersecting; page1.classList.toggle('off', !onPage1); if (!onPage1) hush(); if (tall()) paint(); }).observe(page1);
new IntersectionObserver(([e]) => { if (e.isIntersecting) getArt(); }, { rootMargin: '60% 0px' }).observe(page2);
new IntersectionObserver(([e]) => {
  const r = e.intersectionRatio; page2.classList.toggle('off', r === 0);
  if (r >= .55 && !inside) { inside = true; enter(); } else if (r < .05 && inside) { inside = false; run++; page2.classList.remove('in', 'rest', 'say'); }
}, { threshold: [0, .05, .55] }).observe(page2);
new IntersectionObserver(([e]) => {
  visible = e.intersectionRatio >= .5; page3.classList.toggle('off', e.intersectionRatio === 0); runBar();
  if (visible) { page3.classList.add('go'); if (at < 0) setTimeout(() => at < 0 && show(0), 400); }
}, { threshold: [0, .5] }).observe(page3);
document.addEventListener('visibilitychange', () => document.hidden && hush());

/* لف الموبايل: نبدّل مقاسات الصور ونرجّع الشخصية في النص */
let mode = small() + '|' + tall();
addEventListener('resize', () => {
  const m = small() + '|' + tall(); if (m === mode) return; mode = m;
  strip.scrollLeft = 0; paint(); if (tall()) center(cur, false); if (at >= 0) show(at);
  art = null; if (inside) { page2.classList.remove('in', 'rest', 'say'); enter(); }
});
