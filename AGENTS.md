# AGENTS.md

Instructions pour tout agent (humain ou IA) qui travaille sur ce projet.

## Contexte du projet

Site vitrine d'une boutique de cookies artisanaux, codé en **HTML, CSS et JavaScript vanilla** (aucune dépendance, aucun build).

| Fichier | Rôle |
| --- | --- |
| `index.html` | Structure et contenu de la page |
| `styles.css` | Styles, palette, responsive, animations |
| `script.js` | Produits, panier, formulaires, interactions |
| `preview.png` | Capture d'écran du site |

Pour lancer le site en local : ouvrir `index.html`, ou `python -m http.server 8000` puis <http://localhost:8000>.

## Règles du projet

### 1. Nom du site : DANCOOKIES

Le site s'appelle **DANCOOKIES**. Ce nom doit être utilisé partout où la marque apparaît :
titre de la page, logo, en-tête, pied de page, métadonnées SEO, favicon/aria-labels, mentions
de commande et de contact. Aucune trace de l'ancien nom (« Four & Crumble ») ne doit subsister.

### 2. Vraies photos de cookies

La carte ne doit pas reposer sur des illustrations SVG génériques : utiliser de **vraies photos
de cookies** pour les produits et les visuels de marque.

- Photos libres de droits ou fournies par le client, stockées dans un dossier `images/`.
- Formats optimisés (WebP ou JPEG compressé), dimensions adaptées, attribut `width`/`height`,
  `loading="lazy"` et `alt` descriptif.
- Chaque cookie de la carte a sa propre photo, cohérente en cadrage et en lumière.

### 3. Paiement avec SumUp

Le tunnel de commande doit intégrer un **système de paiement SumUp** (SumUp Checkout / Payment
Links API) au lieu de la validation simulée actuelle.

- Aucune clé secrète dans le front : le paiement passe par une petite fonction serveur ou un
  SumUp Payment Link côté SumUp.
- Ne jamais stocker ni transmettre de données de carte côté site.
- Prix, total et montant envoyé à SumUp doivent toujours être recalculés/validés avant paiement.
- Prévoir les états : paiement réussi, échoué, annulé, en attente.
