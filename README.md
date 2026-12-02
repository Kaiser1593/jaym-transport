# JAYM Transport

Site vitrine d'une entreprise de **transport de voyageurs** en Île-de-France : autocar, van, berline et véhicule standard, avec transferts **Paris → aéroport CDG** à prix fixe.

## Contenu du site

| Section | Rôle |
|---|---|
| Hero | Annonce l'offre, photo du chauffeur avec van et berline |
| Véhicules | 4 cartes avec photo : capacité, bagages, prix |
| À bord | Galerie de 4 photos d'intérieur et d'autocar |
| Tarifs CDG | Tableau des prix Paris → CDG |
| Devis | Page séparée `devis.html` (les boutons « Demander un devis » y mènent) |

## Page devis

`devis.html` (+ `devis.js`) : formulaire complet (aller simple ou aller-retour, particulier ou société, trajet, date, passagers, bagages, véhicule, contact, demandes particulières), véhicule conseillé en direct, colonne latérale avec engagements et zone d'intervention. L'envoi ouvre la messagerie avec la demande prête (`mailto:`), à remplacer par un vrai service d'envoi.

Textes à confirmer : « réponse rapide » (aucun délai promis), « prix annoncé à l'avance », zone d'intervention (Île-de-France et CDG, autres destinations sur demande).

## Pied de page et pages légales

Grand pied de page (marque, navigation, véhicules, contact, liens légaux) sur toutes les pages, et quatre pages : `mentions-legales.html`, `confidentialite.html`, `cgv.html`, `cookies.html` (menu et en-tête dans `nav.js`).

**Ce sont des modèles à faire valider.** Les passages surlignés en jaune `[À compléter : …]` sont à remplir avant la mise en ligne : téléphone, hébergeur, numéro d'inscription au registre des transporteurs et licence (communautaire pour les autocars, ou de transport intérieur), assurance, médiateur de la consommation (obligatoire pour vendre à des particuliers), durées de conservation, conditions d'annulation et de paiement. L'identité de l'entreprise (SAS, capital 13 550 €, SIREN 910 765 726, RCS Bobigny, TVA, siège à Romainville, président) vient de la fiche societe.com et est déjà renseignée : à vérifier sur le Kbis. Les pages légales sont en `noindex` : à retirer une fois complétées.

## Flotte et tarifs

| Véhicule | Passagers max | Bagages max | Paris → CDG |
|---|---|---|---|
| Autocar | 49 | — | Sur devis |
| Van | 6 | 8 | 100 € |
| Berline | 3 | 3 | 90 € |
| Standard | 3 | 2 | 70 € |

Le formulaire recommande le véhicule **le moins cher** qui accepte le nombre de voyageurs et de bagages saisis. Au-delà de 6 voyageurs ou 8 bagages, il propose l'autocar (devis).

## Lancer le site

Site statique, aucune dépendance. Ouvrir `index.html` dans un navigateur, ou :

```powershell
npx serve .
```

## Structure

```
JAYM/
├── index.html   # contenu et structure
├── styles.css   # design (variables en :root)
├── script.js    # flotte, recommandation, envoi du formulaire
└── README.md
```

## Modifier le contenu

- **Prix et capacités** : tableau `FLEET` en haut de `script.js`, puis les cartes et le tableau dans `index.html`.
- **Couleurs** : variables `:root` de `styles.css` (noir `#0A0A0A`, vert du logo `#56BB6D`, fond `#F3F6F3`).
- **Photos** : dossier `images/` (versions recadrées et compressées de vos photos, plus `logo.png`).
- **Polices** : Manrope (titres) et Inter (texte), chargées via Google Fonts.

## Animations

Thème sombre animé avec **GSAP + ScrollTrigger** (chargés depuis cdnjs, donc une connexion est nécessaire).

- Écran d'ouverture avec logo et compteur 0 → 100 %, puis rideau vers le haut.
- Hero plein écran : zoom lent de la photo, titre qui se révèle mot à mot.
- Menu plein écran (bouton « Menu », fermeture avec Échap).
- Véhicules : défilement horizontal épinglé sur ordinateur (grille classique sur mobile et tablette).
- Galerie : photos dévoilées au défilement.
- Si le visiteur a activé « réduire les animations », ou si GSAP ne charge pas, le site s'affiche sans animation.

## Choix de design

Direction « service » : fonds plats, sobriété, palette reprise du logo (noir et vert) avec vos propres photos de flotte. Survols discrets (carte qui se soulève de 2 px, soulignements qui se tracent), `prefers-reduced-motion` respecté, navigation clavier avec lien d'évitement.

## À compléter avant la mise en ligne

- **Photo du Standard** : la carte réutilise un recadrage de la photo de groupe (berline à droite). Remplacer `images/standard.jpg` par une photo dédiée.
- **Plaques d'immatriculation** visibles sur plusieurs photos (van, berline, autocar) : à flouter si vous ne souhaitez pas les montrer.
- **Nom commercial, logo, e-mail, téléphone, zone d'activité** : `JAYM Transport` et `reservation@jaym.example` sont des valeurs provisoires.
- **Envoi du formulaire** : il ouvre actuellement le client mail (`mailto:`). Pour un envoi direct, brancher un service (Formspree, Netlify Forms, API maison).
- **Conditions du tarif** (bagages et attente inclus, horaires de nuit, péages) : à confirmer, le texte actuel est une hypothèse.
- **Mentions légales et CGV**.
- **Autres trajets** (Orly, gares, Disneyland) : à ajouter au tableau si proposés.
