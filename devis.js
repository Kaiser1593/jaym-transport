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
// Flotte : capacités et tarifs d'exemple Paris > CDG (mêmes valeurs que la page d'accueil)
// VTC : prix défini ; autocar : sur devis (price null)
const FLEET = [
  { id: 'Standard', pax: 3,  bags: 4,  price: 80 },
  { id: 'Berline',  pax: 3,  bags: 4,  price: 100 },
  { id: 'Van',      pax: 6,  bags: 10, price: 120 },
  { id: 'Autocar',  pax: 49, bags: 60, price: null }
];
const $ = id => document.getElementById(id);
const f = $('devisForm');
const eur = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

function recommend() {
  const p = +$('pax').value || 1, b = +$('bags').value || 0;
  const v = FLEET.find(x => p <= x.pax && b <= x.bags) || FLEET[FLEET.length - 1];
  $('recoName').textContent = v.price ? `VTC · ${v.id}` : 'Autocar';
  $('recoPrice').textContent = v.price
    ? `Exemple Paris → CDG : ${eur.format(v.price)}. Le prix de votre trajet est indiqué dans le devis.`
    : 'Prix communiqué dans votre devis';
  return v;
}
['pax', 'bags'].forEach(id => $(id).addEventListener('input', recommend));

// Lien depuis une carte de l'accueil (devis.html?vehicule=Van) : présélectionne le véhicule
const wanted = new URLSearchParams(location.search).get('vehicule');
if (wanted && [...$('veh').options].some(o => o.value === wanted)) $('veh').value = wanted;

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

// Envoi direct par Web3Forms. Coller ici la clé reçue sur web3forms.com (elle est publique).
// Tant qu'elle est vide, le formulaire ouvre la messagerie du visiteur.
const WEB3FORMS_KEY = '';
const EMAIL = 'adtransport93@gmail.com';
const button = f.querySelector('button[type=submit]');

const mailtoURL = lines => `mailto:${EMAIL}?subject=` + encodeURIComponent('Demande de devis') + '&body=' + encodeURIComponent(lines);

f.addEventListener('submit', async e => {
  e.preventDefault();
  if (button.disabled) return;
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

  if (!WEB3FORMS_KEY) {
    location.href = mailtoURL(lines);
    $('note').textContent = 'Votre messagerie s’ouvre avec la demande prête à envoyer.';
    return;
  }

  button.disabled = true;
  button.textContent = 'Envoi en cours…';
  $('note').textContent = '';
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        subject: `Demande de devis : ${d.get('depart')} → ${d.get('arrivee')}, ${d.get('date')}`,
        from_name: 'Site JAYM Transport',
        email: d.get('email'),
        botcheck: f.botcheck.checked,
        message: lines
      }),
      signal: AbortSignal.timeout(15000)
    });
    const out = await res.json();
    if (!res.ok || !out.success) throw new Error('envoi refusé');
    f.reset(); sync(); recommend();
    $('note').textContent = 'Votre demande est envoyée. Nous vous répondons par e-mail.';
  } catch {
    const a = document.createElement('a');
    a.href = mailtoURL(lines);
    a.textContent = 'envoyez-la depuis votre messagerie';
    $('note').replaceChildren('L’envoi a échoué. Vos réponses sont conservées : réessayez, ', a, ' ou appelez le 06 03 86 60 92.');
  } finally {
    button.disabled = false;
    button.textContent = 'Obtenir un devis';
  }
});

sync(); recommend();
