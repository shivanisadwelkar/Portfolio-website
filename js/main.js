// External links (Behance, LinkedIn, Linktree): on desktop they open in a new tab.
// On phones a new tab has no "back" to the portfolio, so open them in the same tab
// instead; the phone's Back button then returns here.
if (window.matchMedia('(max-width: 760px), (pointer: coarse)').matches) {
  document.querySelectorAll('a[target="_blank"]').forEach((a) => {
    if (a.hostname && a.hostname !== location.hostname) a.removeAttribute('target');
  });
}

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

// Gallery: photos drift slowly sideways until the visitor scrolls the strip themselves
const strip = document.querySelector('.gallery__strip');
if (strip && !reduceMotion) {
  const SPEED = 22; // pixels per second
  let pos = strip.scrollLeft;
  let dir = 1;
  let last = 0;
  let visible = false;
  let stopped = false;
  let pausedUntil = 0;
  const stop = () => {
    stopped = true;
    strip.classList.remove('is-drifting');
  };
  ['pointerdown', 'touchstart', 'keydown'].forEach((ev) =>
    strip.addEventListener(ev, stop, { passive: true })
  );
  strip.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) stop();
  }, { passive: true });
  const tick = (t) => {
    if (stopped) return;
    const dt = last ? Math.min(t - last, 100) / 1000 : 0;
    last = t;
    if (visible && t > pausedUntil) {
      const max = strip.scrollWidth - strip.clientWidth;
      pos += dir * SPEED * dt;
      if (pos >= max) { pos = max; dir = -1; pausedUntil = t + 1500; }
      if (pos <= 0) { pos = 0; dir = 1; pausedUntil = t + 1500; }
      strip.scrollLeft = pos;
    }
    requestAnimationFrame(tick);
  };
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(strip);
  strip.classList.add('is-drifting');
  requestAnimationFrame(tick);
}

// Home portrait: hovering (or tapping on phones) plays the glasses shine once
const portrait = document.querySelector('.hero__portrait');
if (portrait && !reduceMotion) {
  const play = () => {
    if (portrait.classList.contains('is-glinting')) return;
    portrait.classList.add('is-glinting');
    setTimeout(() => portrait.classList.remove('is-glinting'), 1800);
  };
  portrait.addEventListener('pointerenter', play);
  portrait.addEventListener('pointerdown', play);
}

// Home name: hovering (or tapping) the name plays a shimmer once
const nameBlock = document.querySelector('.hero__text');
const nameEl = nameBlock && nameBlock.querySelector('h1');
if (nameEl && !reduceMotion) {
  const shimmer = () => {
    if (nameBlock.classList.contains('is-shimmering')) return;
    nameBlock.classList.add('is-shimmering');
    setTimeout(() => nameBlock.classList.remove('is-shimmering'), 1900);
  };
  nameEl.addEventListener('pointerenter', shimmer);
  nameEl.addEventListener('pointerdown', shimmer);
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

// Illustration page: titles show on hover; on touch screens a tap shows a title (tap again to hide)
const arts = document.querySelectorAll('.art--named');
if (arts.length && !window.matchMedia('(hover: hover)').matches) {
  arts.forEach((art) => {
    art.addEventListener('click', () => {
      const on = !art.classList.contains('is-active');
      arts.forEach((a) => a.classList.remove('is-active'));
      art.classList.toggle('is-active', on);
    });
  });
}

// Sensitive artwork: reveal on "See Now"
document.querySelectorAll('.art--sensitive').forEach((art) => {
  const btn = art.querySelector('.art__veil-btn');
  if (btn) btn.addEventListener('click', () => art.classList.add('is-revealed'));
});
