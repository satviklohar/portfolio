const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);

$('#year').textContent = new Date().getFullYear();

/* ---------- mobile menu ---------- */
const nav = $('#nav'), burger = $('#burger');
function setMenu(open) {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
}
burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
$$('#menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

/* ---------- count-up + scroll reveal ---------- */
function countUp(el) {
  const target = +el.dataset.count, suffix = el.dataset.suffix || '';
  const start = performance.now(), dur = 1400;
  (function tick(now) {
    const p = clamp((now - start) / dur);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  })(start);
}
function reveal(el) {
  if (el.classList.contains('in')) return;
  el.classList.add('in');
  $$('[data-count]', el).forEach(countUp);
  io.unobserve(el);
}
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) reveal(e.target); });
}, { threshold: 0.12 });
$$('.reveal').forEach((el) => io.observe(el));

/* ---------- scroll: progress bar, nav, browser window flattens as you scroll ---------- */
const bar = $('#progress'), win = $('#brWindow');
function onScroll() {
  const h = document.documentElement;
  bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + '%';
  nav.classList.toggle('scrolled', h.scrollTop > 40);
  const p = clamp(1 - win.getBoundingClientRect().top / (innerHeight * 0.75));
  win.style.setProperty('--tilt', (1 - p) * 14 + 'deg');
  win.style.setProperty('--zoom', 0.94 + p * 0.06);
  $$('.reveal:not(.in)').forEach((el) => { if (el.getBoundingClientRect().top < innerHeight * 0.9) reveal(el); });
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

/* ---------- cursor glow (fine pointers only) ---------- */
if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
  const glow = $('#glow');
  addEventListener('mousemove', (e) => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; });
}
