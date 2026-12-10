# AGENTS.md

Instructions pour tout agent (humain ou IA) qui travaille sur ce projet.

## Contexte du projet

Site vitrine d'une boutique de cookies artisanaux, codé en **HTML, CSS et JavaScript vanilla** (aucune dépendance, aucun build).

| Fichier | Rôle |
| --- | --- |
| `index.html` | Structure et contenu de la page |
| `styles.css` | Styles, palette, responsive, animations |
| `catalog.js` | Catalogue et prix partagés (source de vérité) |
| `config.js` | Mode de paiement et endpoints SumUp |
| `script.js` | Panier, tunnel de paiement, formulaires, interactions |
| `api/` | Fonctions serverless SumUp (checkout, statut) |
| `images/` | Photos produits et ambiance (`images/CREDITS.md`) |

Pour lancer le site en local : ouvrir `index.html`, ou `python -m http.server 8000` puis <http://localhost:8000>.

## Règles du projet

### 1. Nom du site : DANCOOKIES

Le site s'appelle **DANCOOKIES**. Ce nom doit être utilisé partout où la marque apparaît :
titre de la page, logo, en-tête, pied de page, métadonnées SEO, favicon/aria-labels, mentions
de commande et de contact. Aucune trace de l'ancien nom (« Four & Crumble ») ne doit subsister.

### 2. Vraies photos de cookies

La carte ne doit pas reposer sur des illustrations SVG génériques : le site utilise de
**vraies photographies de cookies**, rangées dans `images/` et référencées depuis
`catalog.js`.

- Photos produits : `images/products/<id>.webp` (ou `.jpg`), une par cookie de la carte.
- Visuels d'ambiance : `images/hero.jpg`, `images/story-1.jpg`, `images/story-2.jpg`.
- Formats optimisés, dimensionnés, attributs `width`/`height`, `loading="lazy"` et `alt` descriptif.
- Toute nouvelle photo doit être ajoutée à `images/CREDITS.md` (source + licence).
- Avant une mise en production commerciale, remplacer les photos de démonstration par
  les visuels officiels de la boutique.

### 3. Paiement avec SumUp

Le tunnel de commande intègre **SumUp** via un checkout hébergé, au lieu d'une validation
simulée (le mode démo n'existe que pour les aperçus sans backend).

- `api/sumup-checkout.js` crée le paiement, `api/sumup-status.js` vérifie son statut.
- **Aucune clé secrète dans le front** : elles vivent dans `SUMUP_API_KEY` /
  `SUMUP_MERCHANT_CODE` côté serveur. `config.js` ne contient que le mode et les endpoints.
- Les prix viennent de `catalog.js` : le serveur **recalcule toujours** sous-total,
  livraison et total avant de créer le paiement. Ne jamais faire confiance au client.
- Ne jamais stocker ni transmettre de données de carte côté site.
- Prévoir les états : paiement réussi, échoué, annulé, en attente, et le retour
  `?payment=success&ref=...`.
- Le repli démo doit rester explicite dans l'interface (« aucun paiement réel »).

### 4. Direction artistique

Le site assume une esthétique **streetwear gourmand inspirée des cookie shops de
New York** (référence : Chip City) : crème chaude, orange-corail, jaune beurre, ciel et
rose, formes très arrondies, contours chocolat, ombres dures « sticker », typographies
Fredoka (titres), Outfit (texte) et Shrikhand (logo).

- Les tokens de couleur et d'ombre vivent en tête de `styles.css` (`:root`). Toute
  nouvelle nuance doit passer par un token, pas par une valeur en dur.
- L'agent **style** (`.opencode/agents/style.md`) porte cette direction : le solliciter
  pour toute évolution de mise en page, de couleur ou de typographie.
- L'accessibilité prime sur l'effet : contraste AA, `:focus-visible` visible,
  `prefers-reduced-motion` respecté, responsive de 380 px au desktop.
