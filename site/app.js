const nav = document.querySelector('#nav');
const menu = document.querySelector('#menu');
const setMenu = (open) => {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
};
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// Mark the section being read in the side list.
const links = new Map([...nav.querySelectorAll('ul ul a')].map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
const heads = [...document.querySelectorAll('article h2')];
const mark = () => {
  const now = heads.findLast((h) => h.getBoundingClientRect().top < 140);
  for (const [id, a] of links) a.classList.toggle('on', id === now?.id);
};
addEventListener('scroll', mark, { passive: true });
mark();
