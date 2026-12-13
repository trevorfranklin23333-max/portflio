'use strict';
document.documentElement.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* Profile picture: show a "P" badge if profile.png is missing */
$$('img[data-avatar]').forEach(img => {
  const swap = () => {
    const s = document.createElement('span');
    s.className = img.className + ' fallback';
    s.textContent = 'P';
    img.replaceWith(s);
  };
  if (img.complete && img.naturalWidth === 0) swap();
  else img.addEventListener('error', swap, { once: true });
});

/* Edits carousel: counter, progress bar, arrows, autoplay on the active video */
const track = $('#track');
const slides = $$('.slide', track);
const countEl = $('#count'), fill = $('#barfill');
const pad = n => String(n).padStart(2, '0');
function activeIndex() {
  if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 6) return slides.length - 1;
  const step = slides[1].offsetLeft - slides[0].offsetLeft;
  return Math.min(slides.length - 1, Math.round(track.scrollLeft / step));
}
let ticking = false;
function updateCarousel() {
  const i = activeIndex();
  countEl.textContent = pad(i + 1) + ' / ' + pad(slides.length);
  fill.style.width = ((i + 1) / slides.length * 100) + '%';
  slides.forEach((s, n) => s.classList.toggle('on', n === i));
  ticking = false;
}
track.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(updateCarousel); } }, { passive: true });
const stepPx = () => slides[1].offsetLeft - slides[0].offsetLeft;
$('#next').addEventListener('click', () => track.scrollBy({ left: stepPx(), behavior: 'smooth' }));
$('#prev').addEventListener('click', () => track.scrollBy({ left: -stepPx(), behavior: 'smooth' }));
updateCarousel();

const vidIO = new IntersectionObserver(entries => {
  entries.forEach(en => {
    const v = en.target;
    if (en.isIntersecting) { const p = v.play(); if (p) p.catch(() => {}); }
    else v.pause();
  });
}, { root: track, threshold: 0.65 });
if (!reduce) $$('video', track).forEach(v => vidIO.observe(v));

/* Sections ease in once */
const reveals = $$('.block');
reveals.forEach(el => el.classList.add('reveal'));
const revealIO = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); } });
}, { threshold: 0.08 });
reveals.forEach(el => revealIO.observe(el));

/* Count-up numbers */
function run(el) {
  const target = +el.dataset.count, suffix = el.dataset.suffix || '';
  if (reduce) { el.textContent = target + suffix; return; }
  const dur = 1600, start = performance.now();
  (function tick(now) {
    const t = Math.min((now - start) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))) + suffix;
    if (t < 1) requestAnimationFrame(tick);
  })(start);
}
const countIO = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { run(en.target); countIO.unobserve(en.target); } });
}, { threshold: 0.6 });
$$('[data-count]').forEach(c => countIO.observe(c));

/* Top menu lights up for the section you're on */
const tabsIn = $('#tabs');
const tabLinks = $$('a', tabsIn);
function setActive(id) {
  tabLinks.forEach(a => {
    const on = a.dataset.s === id;
    a.classList.toggle('active', on);
    if (on) tabsIn.scrollTo({ left: a.offsetLeft - (tabsIn.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
  });
}
const spy = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) setActive(en.target.id); });
}, { rootMargin: '-40% 0px -55% 0px' });
['home', 'work', 'feedback', 'about', 'services', 'contact'].forEach(id => { const s = document.getElementById(id); if (s) spy.observe(s); });
setActive('home');

/* Copy Discord username */
const copyBtn = $('#copyBtn'), copyText = $('#copyText');
copyBtn.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('notzpablo'); copyText.textContent = 'Copied ✓ notzpablo'; }
  catch { copyText.textContent = 'Username: notzpablo'; }
  setTimeout(() => (copyText.textContent = 'Discord · notzpablo'), 2000);
});