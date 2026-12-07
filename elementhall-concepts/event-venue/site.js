'use strict';

const menu = document.querySelector('.menu-toggle');
const nav = document.getElementById('site-nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.dataset.open = String(open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const filters = [...document.querySelectorAll('[data-hall-filter]')];
if (filters.length) {
  const cards = [...document.querySelectorAll('[data-hall-types]')];
  const count = document.querySelector('#hall-count');
  function selectFilter(value) {
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.hallFilter === value)));
    cards.forEach(card => {
      card.hidden = value !== 'all' && !card.dataset.hallTypes.split(' ').includes(value);
    });
    count.textContent = `Вариантов: ${cards.filter(card => !card.hidden).length}`;
  }
  filters.forEach(button => button.addEventListener('click', () => selectFilter(button.dataset.hallFilter)));
  const preset = new URLSearchParams(location.search).get('type');
  if (filters.some(button => button.dataset.hallFilter === preset)) selectFilter(preset);
}

const lightbox = document.querySelector('#photo-viewer');
if (lightbox && typeof lightbox.showModal === 'function') {
  const full = lightbox.querySelector('img');
  const caption = lightbox.querySelector('figcaption');
  document.querySelectorAll('.gallery-card').forEach(button => {
    button.addEventListener('click', () => {
      const image = button.querySelector('img');
      full.src = image.currentSrc || image.src;
      full.alt = image.alt;
      caption.textContent = button.querySelector('span').textContent;
      lightbox.showModal();
    });
  });
  lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
}
