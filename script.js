const $ = (id) => document.getElementById(id);

/* ===== Menu plein écran ===== */
const menu = $('menu'), menuBtn = $('menuBtn'), nav = $('nav');
function setMenu(open) {
  menu.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.querySelector('.menu-btn__t').textContent = open ? 'Fermer' : 'Menu';
  document.body.classList.toggle('lock', open);
  nav.classList.toggle('solid', open || scrollY > 40);
}
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
// En-tête : disparaît quand on descend, revient quand on remonte
let lastY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY, open = menu.classList.contains('open');
  nav.classList.toggle('solid', y > 40 || open);
  const goingDown = y > lastY + 4, goingUp = y < lastY - 4;
  // reste visible seulement si le focus clavier est dans la barre (pas après un simple clic)
  const kbd = nav.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
  if (open || kbd || y < 80) nav.classList.remove('hide');
  else if (goingDown) nav.classList.add('hide');
  else if (goingUp) nav.classList.remove('hide');
  lastY = y;
}, { passive: true });
nav.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) nav.classList.remove('hide'); });

/* ===== Animations (GSAP + ScrollTrigger) ===== */
const animated = document.documentElement.classList.contains('js');
function stopAnimations() { // pas de GSAP ou mouvement réduit : le site reste lisible tel quel
  document.documentElement.classList.remove('js');
  const l = $('loader'); if (l) l.remove();
}

if (animated && window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);

  // Titre du hero découpé en mots pour l'entrée
  const h1 = $('h1');
  h1.innerHTML = h1.textContent.trim().split(/\s+/)
    .map(w => `<span class="w"><span>${w}</span></span>`).join(' ');

  gsap.set('.hero__bg', { scale: 1.15 });
  gsap.set('.hero__text .w>span', { yPercent: 110 });
  gsap.set(['.hero .lead', '.hero .actions'], { opacity: 0, y: 20 });
  gsap.set('.nav', { yPercent: -100 });

  const intro = () => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.to('.hero__bg', { scale: 1, duration: 2.2, ease: 'power2.out' }, 0)
      .to('.nav', { yPercent: 0, duration: .8 }, .2)
      .to('.hero__text .w>span', { yPercent: 0, duration: .9, stagger: .07 }, .4)
      .to(['.hero .lead', '.hero .actions'], { opacity: 1, y: 0, duration: .8, stagger: .12 }, .9);
  };

  // Écran de chargement : compteur 0 → 100 %, puis rideau vers le haut
  const num = $('loaderNum'), bar = $('loaderBar'), loader = $('loader');
  const counter = { v: 0 };
  const loaded = new Promise(res => {
    if (document.readyState === 'complete') res(); else addEventListener('load', res, { once: true });
    setTimeout(res, 4000); // garde-fou
  });
  gsap.to(counter, {
    v: 100, duration: 1.6, ease: 'power2.inOut',
    onUpdate: () => { num.textContent = Math.round(counter.v); gsap.set(bar, { scaleX: counter.v / 100 }); },
    onComplete: () => loaded.then(() => {
      gsap.to(loader, { yPercent: -100, duration: .8, ease: 'power3.inOut', onComplete: () => loader.remove() });
      intro();
    })
  });

  // Titres de section : une montée au passage
  gsap.utils.toArray('.reveal').forEach(el => {
    gsap.from(el, { y: 36, opacity: 0, duration: .9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });

  // Galerie : chaque photo se dévoile de bas en haut
  gsap.utils.toArray('.gallery img').forEach(img => {
    gsap.fromTo(img, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.1, ease: 'power3.out',
      scrollTrigger: { trigger: img, start: 'top 88%', once: true } });
  });

  // Flotte : défilement horizontal épinglé (ordinateur uniquement)
  const mm = gsap.matchMedia();
  mm.add('(min-width: 961px)', () => {
    const sec = document.querySelector('.fleet'), pin = $('fleetPin'), track = $('track');
    sec.classList.add('is-h');
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const tween = gsap.to(track, { x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: sec, pin: pin, start: 'top top', end: () => '+=' + dist(), scrub: .6, invalidateOnRefresh: true, anticipatePin: 1 } });
    // Clavier : amener la carte focalisée à l'écran
    const onFocus = e => {
      const card = e.target.closest('.card'); if (!card) return;
      const st = tween.scrollTrigger, left = card.offsetLeft;
      const p = Math.min(1, Math.max(0, (left - 80) / dist()));
      scrollTo({ top: st.start + p * (st.end - st.start), behavior: 'auto' });
    };
    track.addEventListener('focusin', onFocus);
    return () => { track.removeEventListener('focusin', onFocus); sec.classList.remove('is-h'); gsap.set(track, { clearProps: 'transform' }); };
  });

  // Les images lazy changent la hauteur : on recalcule une fois tout chargé
  addEventListener('load', () => ScrollTrigger.refresh());
} else {
  stopAnimations();
}
