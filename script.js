const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);

$('#year').textContent = new Date().getFullYear();

/* ---------- loader (counts to 100) ---------- */
(function () {
  const n = $('#loadNum'), bar = $('#loadBar'), t0 = performance.now(), dur = 1500;
  const hide = () => $('#loader').classList.add('done');
  (function tick(t) {
    const p = clamp((t - t0) / dur);
    n.textContent = Math.round(p * 100);
    bar.style.width = p * 100 + '%';
    if (p < 1) requestAnimationFrame(tick); else setTimeout(hide, 250);
  })(t0);
  setTimeout(hide, 3500); // failsafe
})();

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

/* ---------- typing effect ---------- */
const words = ['front-end developer', 'website builder', 'UI designer'];
const typed = $('#typed');
let w = 0, c = 0, deleting = false;
(function type() {
  const word = words[w];
  typed.textContent = word.slice(0, c);
  if (!deleting && c === word.length) { deleting = true; return setTimeout(type, 1500); }
  if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; }
  c += deleting ? -1 : 1;
  setTimeout(type, deleting ? 40 : 90);
})();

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

/* ---------- gallery: duplicate each row so the slide loops seamlessly ---------- */
$$('.g-track').forEach((t) => {
  [...t.children].forEach((c) => { const d = c.cloneNode(true); d.setAttribute('aria-hidden', 'true'); t.appendChild(d); });
});

/* ---------- about: words light up as you scroll ---------- */
const stmt = $('#words');
stmt.innerHTML = stmt.textContent.trim().split(/\s+/).map((t) => `<span class="w">${t}</span>`).join(' ');
const sw = $$('.w', stmt);

/* ---------- scroll: progress bar + statement words ---------- */
const bar = $('#progress'), rail = $('#rail'), aboutWrap = $('#aboutWrap');
function onScroll() {
  const h = document.documentElement;
  const p = h.scrollTop / (h.scrollHeight - h.clientHeight);
  bar.style.width = p * 100 + '%';
  rail.style.top = p * 84 + '%';
  nav.classList.toggle('scrolled', h.scrollTop > 40);
  const r = aboutWrap.getBoundingClientRect(); // the about section is sticky, so measure its tall wrapper
  const lit = Math.round(clamp((innerHeight * 0.5 - r.top) / (innerHeight * 1.1)) * sw.length);
  sw.forEach((s, i) => s.classList.toggle('on', i < lit));
  // fallback in case the observer misses a fast jump (e.g. clicking a menu link)
  $$('.reveal:not(.in)').forEach((el) => { if (el.getBoundingClientRect().top < innerHeight * 0.9) reveal(el); });
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

/* ---------- nav highlight for the section in view ---------- */
const links = $$('#menu a[href^="#"]');
const spy = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach((s) => spy.observe(s));

/* ---------- mouse effects (fine pointers only) ---------- */
if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
  const glow = $('#glow');
  addEventListener('mousemove', (e) => { glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; });

  const avatar = $('.hero-avatar img'), title = $('#heroTitle');
  addEventListener('mousemove', (e) => {
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    avatar.style.translate = `${x * 18}px ${y * 10}px`;
    title.style.translate = `${x * -10}px ${y * -6}px`;
  });

  $$('.btn').forEach((b) => {
    b.addEventListener('mousemove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
    b.addEventListener('mouseleave', () => { b.style.transform = ''; });
  });

  const objs = $$('.obj');
  addEventListener('mousemove', (e) => {
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    objs.forEach((o) => { const d = +o.dataset.depth; o.style.translate = `${x * 40 * d}px ${y * 30 * d}px`; });
  });
}

/* ---------- button ripple ---------- */
$$('.btn').forEach((b) => b.addEventListener('click', (e) => {
  const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height);
  const s = document.createElement('span');
  s.className = 'ripple';
  s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  b.appendChild(s);
  setTimeout(() => s.remove(), 600);
}));
