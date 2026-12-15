// Mobile menu
const toggle = document.querySelector('.menu-toggle');
if (toggle) {
  toggle.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  document.querySelectorAll('.nav a').forEach((a) =>
    a.addEventListener('click', () => {
      document.body.classList.remove('menu-open');
      toggle.setAttribute('aria-expanded', 'false');
    })
  );
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Take-over: the sticky first section scrolls to its own end, then the next section slides over it
const takeovers = reduceMotion ? [] : [...document.querySelectorAll('.takeover')];
// Later sections stack above earlier ones so each slides over the one before it
document.querySelectorAll('main > section').forEach((sec, i) => { sec.style.zIndex = i + 1; });
function sizeTakeovers() {
  takeovers.forEach((el) => {
    el.style.top = Math.min(0, window.innerHeight - el.offsetHeight) + 'px';
  });
}
function coverTakeovers() {
  takeovers.forEach((el) => {
    const next = el.nextElementSibling;
    if (!next) return;
    const p = 1 - next.getBoundingClientRect().top / window.innerHeight;
    el.style.setProperty('--cover', Math.min(1, Math.max(0, p)).toFixed(3));
  });
}

// About page: light up the side line for the section in view
const dots = [...document.querySelectorAll('.scroll-indicator a')];
const dotSections = dots.map((d) => document.querySelector(d.getAttribute('href')));
function updateDots() {
  if (!dots.length) return;
  let active = 0;
  dotSections.forEach((sec, i) => {
    if (i > 0 && sec && sec.getBoundingClientRect().top <= window.innerHeight * 0.5) active = i;
  });
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  if (atEnd) active = dots.length - 1;
  dots.forEach((d, i) => d.classList.toggle('is-active', i === active));
}
dots.forEach((d, i) =>
  d.addEventListener('click', (e) => {
    // The first section is sticky, so jump to the top of the page instead of its stuck position
    if (i === 0) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  })
);

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    coverTakeovers();
    updateDots();
    document.body.classList.toggle('is-scrolled', window.scrollY > 40);
    ticking = false;
  });
}
sizeTakeovers();
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', () => { sizeTakeovers(); onScroll(); });
window.addEventListener('load', () => { sizeTakeovers(); onScroll(); });

// Menu: a red pill glides to whichever item is hovered
const nav = document.querySelector('.nav');
const pill = nav && nav.querySelector('.nav__pill');
if (pill) {
  const moveTo = (a) => {
    pill.style.width = a.offsetWidth + 'px';
    pill.style.setProperty('--pill-x', a.offsetLeft + 'px');
  };
  nav.querySelectorAll('a').forEach((a) => {
    a.addEventListener('pointerenter', () => {
      if (!nav.classList.contains('has-pill')) {
        // First hover: place the pill without sliding in from the left edge
        pill.style.transition = 'opacity .25s ease';
        moveTo(a);
        pill.getBoundingClientRect();
        pill.style.transition = '';
      } else {
        moveTo(a);
      }
      nav.classList.add('has-pill');
    });
    a.addEventListener('focus', () => { moveTo(a); nav.classList.add('has-pill'); });
  });
  nav.addEventListener('pointerleave', () => nav.classList.remove('has-pill'));
  nav.addEventListener('focusout', (e) => { if (!nav.contains(e.relatedTarget)) nav.classList.remove('has-pill'); });
}

// About photo: tilt towards the pointer with a shimmer on top
const photo = document.querySelector('.about__photo');
if (photo && !reduceMotion && window.matchMedia('(hover: hover)').matches) {
  photo.addEventListener('pointermove', (e) => {
    const r = photo.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    photo.classList.add('is-tilting');
    photo.style.setProperty('--ry', ((x - 0.5) * 12).toFixed(2) + 'deg');
    photo.style.setProperty('--rx', ((0.5 - y) * 10).toFixed(2) + 'deg');
    photo.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
    photo.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    photo.style.setProperty('--sx', (100 - x * 100).toFixed(1) + '%');
  });
  photo.addEventListener('pointerleave', () => {
    photo.classList.remove('is-tilting');
    ['--rx', '--ry'].forEach((v) => photo.style.setProperty(v, '0deg'));
  });
}

// Copy email to clipboard
document.querySelectorAll('.copy-btn').forEach((btn) => {
  const tip = btn.querySelector('.copy-btn__tip');
  let timer;
  btn.addEventListener('click', async () => {
    const text = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(text);
      tip.textContent = 'Copied!';
    } catch {
      tip.textContent = text;
    }
    btn.classList.add('is-copied');
    clearTimeout(timer);
    timer = setTimeout(() => btn.classList.remove('is-copied'), 1600);
  });
});
