/* Menu plein écran et en-tête (pages sans formulaire) */
const nav = document.getElementById('nav'), menu = document.getElementById('menu'), menuBtn = document.getElementById('menuBtn');
function setMenu(open) {
  menu.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.querySelector('.menu-btn__t').textContent = open ? 'Fermer' : 'Menu';
  document.body.classList.toggle('lock', open);
}
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });

// L'en-tête disparaît quand on descend et revient quand on remonte
let lastY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY, open = menu.classList.contains('open');
  const kbd = nav.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
  if (open || kbd || y < 80) nav.classList.remove('hide');
  else if (y > lastY + 4) nav.classList.add('hide');
  else if (y < lastY - 4) nav.classList.remove('hide');
  lastY = y;
}, { passive: true });
nav.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) nav.classList.remove('hide'); });
