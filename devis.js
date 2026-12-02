/* ===== Menu plein écran et en-tête (mêmes règles que la page d'accueil) ===== */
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

/* ===== Formulaire de devis ===== */
// Flotte : capacités et tarifs Paris > CDG (même source que la page d'accueil)
const FLEET = [
  { id: 'Standard', pax: 3,  bags: 2,  price: 70 },
  { id: 'Berline',  pax: 3,  bags: 3,  price: 90 },
  { id: 'Van',      pax: 6,  bags: 8,  price: 100 },
  { id: 'Autocar',  pax: 49, bags: 60, price: null }
];
const $ = id => document.getElementById(id);
const f = $('devisForm');
const eur = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const isCDG = s => /cdg|roissy|charles/i.test(s), isParis = s => /paris/i.test(s);

function recommend() {
  const p = +$('pax').value || 1, b = +$('bags').value || 0;
  const v = FLEET.find(x => p <= x.pax && b <= x.bags) || FLEET[3];
  const cdg = (isParis($('from').value) && isCDG($('to').value)) || (isCDG($('from').value) && isParis($('to').value));
  $('recoName').textContent = v.id;
  $('recoPrice').textContent = v.price && cdg ? `${eur.format(v.price)} · Paris ⇄ CDG, tarif indicatif` : 'Prix communiqué dans votre devis';
  return v;
}
['pax', 'bags', 'from', 'to'].forEach(id => $(id).addEventListener('input', recommend));

// Aller-retour : affiche les champs retour ; Société : affiche le nom de la société
function sync() {
  const ar = f.trajet.value === 'Aller-retour', soc = f.profil.value === 'Société';
  $('retourRow').hidden = !ar; $('societeRow').hidden = !soc;
  f.date_retour.required = ar; f.heure_retour.required = ar; f.societe.required = soc;
}
f.querySelectorAll('input[name=trajet],input[name=profil]').forEach(r => r.addEventListener('change', sync));

// Dates : pas de départ dans le passé, retour après le départ
const today = new Date().toLocaleDateString('sv-SE');
$('dateGo').min = today; $('dateBack').min = today;
$('dateGo').addEventListener('change', () => { $('dateBack').min = $('dateGo').value || today; });

f.addEventListener('submit', e => {
  e.preventDefault();
  if (!f.checkValidity()) { $('note').textContent = 'Merci de remplir les champs obligatoires.'; f.reportValidity(); return; }
  const d = new FormData(f), v = recommend();
  const lines = [
    `Trajet : ${d.get('trajet')} · ${d.get('profil')}${d.get('societe') ? ' (' + d.get('societe') + ')' : ''}`,
    `Nom : ${d.get('prenom')} ${d.get('nom')}`,
    `De : ${d.get('depart')} → ${d.get('arrivee')}`,
    `Départ : ${d.get('date')} à ${d.get('heure')}`,
    d.get('trajet') === 'Aller-retour' ? `Retour : ${d.get('date_retour')} à ${d.get('heure_retour')}` : null,
    `Passagers : ${d.get('passagers')} · Bagages : ${d.get('bagages') || 0}`,
    `Véhicule : ${d.get('vehicule') || 'conseillé : ' + v.id}`,
    `E-mail : ${d.get('email')}${d.get('tel') ? ' · Tél. : ' + d.get('tel') : ''}`,
    d.get('message') ? `Demandes particulières : ${d.get('message')}` : null
  ].filter(Boolean).join('\n');
  location.href = 'mailto:reservation@jaym.example?subject=' + encodeURIComponent('Demande de devis') + '&body=' + encodeURIComponent(lines);
  $('note').textContent = 'Votre messagerie s’ouvre avec la demande prête à envoyer.';
});

sync(); recommend();
