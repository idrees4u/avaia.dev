const root = document.documentElement;
root.classList.add('js');  // enables scroll-reveal styles only when JS runs

// ---------- Dark / light mode ----------
// Saved choice wins; a tiny script in <head> already applied it before
// the page painted, so this just wires up the button and the icon.
const themeBtn = document.querySelector('#theme-toggle');
const themeIcon = themeBtn.querySelector('i');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const themeColorMeta = document.querySelector('#theme-color-meta');
  if (themeColorMeta) themeColorMeta.setAttribute('content', theme === 'dark' ? '#0B0B0F' : '#F4F7FC');
  themeIcon.className = theme === 'dark' ? 'ri-sun-line' : 'ri-moon-line';
  themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  themeBtn.setAttribute('title', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  const themeLabel = themeBtn.querySelector('.theme-label');
  if (themeLabel) themeLabel.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
}

applyTheme(localStorage.getItem('avaia-theme') === 'dark' ? 'dark' : 'light');

themeBtn.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  localStorage.setItem('avaia-theme', next);
  applyTheme(next);
  // spin the icon, then clear the class so it can spin again next time
  themeBtn.classList.remove('switching');
  void themeBtn.offsetWidth;
  themeBtn.classList.add('switching');
  themeIcon.addEventListener('animationend', () => themeBtn.classList.remove('switching'), { once: true });
  setMenu(false);  // close the mobile menu after picking a theme
});

// ---------- Nav active pill (click) ----------
const links = document.querySelectorAll('.nav-bar ul li a');

links.forEach(link => {
  link.addEventListener('click', () => {
    links.forEach(l => l.classList.remove('active'));
    link.classList.add('active');
  });
});

const nav = document.querySelector('.nav-bar');
const menuBtn = document.querySelector('#menu-toggle');


function setMenu(open) {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

menuBtn.addEventListener('click', () => { setMenu(!nav.classList.contains('open')); menuBtn.blur(); });

// close after picking a link
links.forEach(link => link.addEventListener('click', () => setMenu(false)));

// close when tapping outside, or pressing Esc
document.addEventListener('click', (e) => {
  if (!nav.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setMenu(false);
});

// ---------- Typewriter ----------
if (typeof Typed !== "undefined"){
  document.querySelector('#typed').textContent = '';
  new Typed('#typed', {
  strings: ['Website Developer', 'GIS Specialist', 'Data Scientist', 'Associate Surveyor'],
  typeSpeed: 60,
  backSpeed: 35,
  backDelay: 1500,
  loop: true
});
}

// ---------- Carousel ----------
// 1. create the variables first
const track = document.querySelector('.carousel-track');
const firstCard = track.querySelector('.card');
const gap = parseInt(getComputedStyle(track).columnGap);

// 2. then the code that uses them
const cards = track.querySelectorAll('.card');
const dotsBox = document.querySelector('#dots');
const step = () => firstCard.offsetWidth + gap;

// build one dot per card

cards.forEach((card, i) => {
  const dot = document.createElement('button');
  dot.className = 'dot';
  dot.setAttribute('aria-label', `Go to project ${i + 1}`);
  dot.addEventListener('click', () => track.scrollTo({ left: i * step(), behavior: 'smooth' }));
  dotsBox.appendChild(dot);
});

function updateDots() {
  const scrollable = track.scrollWidth > track.clientWidth + 2;
  dotsBox.hidden = !scrollable;
  if (!scrollable) return;
  let index = Math.round(track.scrollLeft / step());
  index = Math.max(0, Math.min(cards.length - 1, index));
  const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  if (atEnd) index = cards.length - 1;
  [...dotsBox.children].forEach((d, i) => {
    d.classList.toggle('active', i === index);
    if (i === index) d.setAttribute('aria-current', 'true');
    else d.removeAttribute('aria-current');
  });
}

track.addEventListener('scroll', updateDots, { passive: true });
window.addEventListener('resize', updateDots);
updateDots();


// mouse drag (touch screens already swipe natively)
let isDown = false, startX = 0, startScroll = 0;

track.addEventListener('dragstart', e => e.preventDefault());

track.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse') return;
  isDown = true;
  startX = e.clientX;
  startScroll = track.scrollLeft;
  track.classList.add('dragging');
});

window.addEventListener('pointermove', e => {
  if (!isDown) return;
  track.scrollLeft = startScroll - (e.clientX - startX);
});

window.addEventListener('pointerup', () => {
  if (!isDown) return;
  isDown = false;
  track.classList.remove('dragging');
  track.scrollTo({ left: Math.round(track.scrollLeft / step()) * step() });
});

// ---------- Active nav pill on scroll ----------
const sections = document.querySelectorAll('section[id]');

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      links.forEach(l => l.classList.remove('active'));
      const match = document.querySelector(`.nav-bar ul li a[href="#${entry.target.id}"]`);
      if (match) match.classList.add('active');
    }
  });
}, {
  rootMargin: '-40% 0px -55% 0px'
});

sections.forEach(section => observer.observe(section));




const form = document.querySelector('.contact-form');
const formModal = document.querySelector('#form-modal');
const modalIcon = document.querySelector('#form-modal-icon');
const modalTitle = document.querySelector('#form-modal-title');
const modalText = document.querySelector('#form-modal-text');

function showFormModal(ok) {
  formModal.classList.toggle('error', !ok);
  modalIcon.className = ok ? 'ri-checkbox-circle-line' : 'ri-error-warning-line';
  modalTitle.textContent = ok ? 'Message sent' : 'Something went wrong';
  modalText.textContent = ok
    ? "We'll get back to you shortly."
    : 'Your message was not sent. Please try again.';
  formModal.showModal();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = 'Sending...';

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    });

    if (response.ok) {
      form.reset();
      showFormModal(true);
    } else {
      showFormModal(false);
    }
  } catch (error) {
    showFormModal(false);
  }

  button.disabled = false;
  button.textContent = 'Send message';
});

document.querySelector('#form-modal-close').addEventListener('click', () => formModal.close());

formModal.addEventListener('click', (e) => {
  if (e.target === formModal) formModal.close();
});

document.querySelector('#year').textContent = new Date().getFullYear();

document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', () => btn.classList.add('pressed'));

  btn.addEventListener('animationend', (e) => {
    if (e.animationName === 'shine') btn.classList.remove('pressed');
  });
});


// ---------- Scroll reveal ----------
const revealEls = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target); // reveal once, then stop watching
      }
    });
  }, { threshold: 0.15 });

  revealEls.forEach((el) => revealObserver.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('visible'));
}

// ---------- Avaia Watermark window ----------
const watermarkWindow = document.querySelector('#watermark-window');
const watermarkOpen = document.querySelector('#watermark-open');
const watermarkClose = document.querySelector('#watermark-close');
if (watermarkWindow && watermarkOpen && watermarkClose) {
  watermarkOpen.addEventListener('click', () => watermarkWindow.showModal());
  watermarkClose.addEventListener('click', () => watermarkWindow.close());
  watermarkWindow.addEventListener('click', (e) => {
    if (e.target === watermarkWindow) watermarkWindow.close();
  });
  watermarkWindow.addEventListener('close', () => {
    const video = watermarkWindow.querySelector('video');
    if (video) video.pause();
  });
}

// shrink navbar on scroll
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 80);
}, { passive: true });
