# DANCOOKIES 🍪

Site vitrine et boutique d'une maison de cookies artisanaux à Paris, réalisé en
**HTML, CSS et JavaScript vanilla** (aucune dépendance côté client), avec un tunnel
de paiement **SumUp** sécurisé côté serveur.

![Aperçu du site](images/hero.jpg)

## Fonctionnalités

- **Carte de 6 cookies** avec de vraies photos produits (`images/products/`).
- **Panier persistant** (`localStorage`) : ajout, quantités, suppression, sous-total,
  frais de livraison (4,90 €, offerts dès 25 €) et total.
- **Paiement SumUp** : le panier est envoyé à une fonction serverless qui recalcule
  le montant depuis le catalogue puis crée un checkout hébergé SumUp. Le client est
  redirigé vers la page de paiement sécurisée, puis revient sur le site avec sa référence.
- **Mode démo automatique** : sans clés SumUp (ou en ouvrant `index.html` en local),
  le paiement est simulé et clairement signalé comme tel.
- **Formulaires** de demande sur mesure et newsletter validés côté client.
- **Design responsive** : grille produits, menu mobile, cartes flottantes, animations au scroll.
- Accessibilité : navigation clavier, libellés ARIA, respect de `prefers-reduced-motion`.

## Lancer en local

Ouvrir `index.html` dans un navigateur, ou servir le dossier :

```bash
python -m http.server 8000
```

puis se rendre sur <http://localhost:8000>.

> En ouverture directe, l'API `/api/*` n'existe pas : le paiement bascule en mode démo.

## Structure

| Fichier | Rôle |
| --- | --- |
| `index.html` | Structure et contenu de la page |
| `styles.css` | Styles, palette, responsive, animations |
| `catalog.js` | Catalogue et prix (source de vérité partagée client/serveur) |
| `config.js` | Mode de paiement et endpoints SumUp |
| `script.js` | Panier, tunnel de paiement, formulaires, interactions |
| `api/sumup-checkout.js` | Création du checkout SumUp (montant recalculé) |
| `api/sumup-status.js` | Vérification du statut d'un paiement |
| `api/_sumup.js` | Utilitaires serveur (validation panier, appels SumUp) |
| `images/` | Photos produits et ambiance (voir `images/CREDITS.md`) |

## Configurer SumUp

1. Créer une application sur <https://developer.sumup.com> et récupérer une **clé API**
   ainsi que le **merchant code**.
2. Définir les variables d'environnement côté hébergement :

   | Variable | Obligatoire | Rôle |
   | --- | --- | --- |
   | `SUMUP_API_KEY` | oui | Clé secrète SumUp (jamais dans le navigateur) |
   | `SUMUP_MERCHANT_CODE` | oui | Code marchand SumUp |
   | `SITE_URL` | recommandé | URL publique du site, pour le retour de paiement |

3. Régler le mode dans `config.js` :
   - `"sumup"` : paiement réel uniquement (aucun repli démo) ;
   - `"auto"` (défaut) : SumUp si l'API est configurée, sinon démo ;
   - `"demo"` : simulation forcée.

**Déploiement** : le dossier est prêt pour Vercel (statique + fonctions `api/`).
Les variables d'environnement se configurent dans le tableau de bord Vercel.

> ⚠️ La clé SumUp ne doit jamais apparaître dans `config.js`, `script.js` ou le HTML.
> Les montants envoyés à SumUp sont recalculés depuis `catalog.js` : ne jamais faire
> confiance au total calculé par le navigateur.

## Limites connues

- Le formulaire « demande sur mesure » et la newsletter restent des démos front
  (aucun envoi serveur) : à brancher sur un service type Formspree ou une petite API.
- Les photos produits sont des photos libres de droits de démonstration, à remplacer
  par les visuels officiels DANCOOKIES (voir `images/CREDITS.md`).
- Vérifier le statut final nécessite une clé SumUp ; le retour de paiement affiche
  sinon un message générique en attendant la confirmation.

## Déploiement

Publier le site sur un hébergeur statique **avec support des fonctions serverless**
(Vercel, Netlify Functions, etc.) pour activer le paiement. Sur un hébergement
purement statique (GitHub Pages), le site fonctionne en mode démo.
