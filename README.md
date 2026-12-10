# Four & Crumble 🍪

Site vitrine d'une boutique de cookies artisanaux à Paris, réalisé en **HTML, CSS et JavaScript vanilla** — aucune dépendance, aucun build.

![Aperçu du site](preview.png)

## Fonctionnalités

- **Carte de 6 cookies** avec illustrations SVG générées à la volée (couleurs et pépites propres à chaque recette).
- **Panier persistant** (`localStorage`) : ajout, quantités, suppression, total, jauge de livraison offerte dès 25 €.
- **Validation de commande** avec confirmation et numéro de référence.
- **Formulaires** de commande et newsletter validés côté client, avec notifications toast.
- **Design responsive** : grille produits, menu mobile, cartes flottantes et animations au scroll.
- Accessibilité : navigation clavier, libellés ARIA, respect de `prefers-reduced-motion`.

## Lancer en local

Ouvrir `index.html` dans un navigateur, ou servir le dossier :

```bash
python -m http.server 8000
```

puis se rendre sur <http://localhost:8000>.

## Structure

| Fichier | Rôle |
| --- | --- |
| `index.html` | Structure et contenu de la page |
| `styles.css` | Styles, palette, responsive, animations |
| `script.js` | Produits, panier, formulaires, interactions |
| `preview.png` | Capture d'écran du site |

## Limites

Démo 100 % front : les formulaires et la validation de commande sont simulés (pas de backend, pas de paiement). Pour recevoir réellement les demandes, brancher un service type Formspree, Netlify Forms ou une petite API.

## Déploiement

Le site est statique et peut être publié tel quel sur **GitHub Pages** (branche `main`, dossier racine).
