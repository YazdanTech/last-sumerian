const toggle = document.querySelector('.menu-toggle');
const sideNav = document.querySelector('.side-nav');
const overlay = document.querySelector('.overlay');
const topNav = document.querySelector('.top-nav');

function setMenu(open) {
  document.body.classList.toggle('menu-open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  sideNav.inert = !open;
  topNav.inert = open;
}

toggle.addEventListener('click', () => {
  setMenu(!document.body.classList.contains('menu-open'));
});

overlay.addEventListener('click', () => setMenu(false));

sideNav.addEventListener('click', (e) => {
  if (e.target.closest('a')) setMenu(false);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
    setMenu(false);
    toggle.focus();
  }
});


window.matchMedia('(min-width: 900px)').addEventListener('change', (e) => {
  if (e.matches) setMenu(false);
});

function updateTopNav() {
  topNav.classList.toggle('scrolled', window.scrollY > 10);
}

window.addEventListener('scroll', updateTopNav, { passive: true });
updateTopNav();