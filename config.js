/* =========================================================
   DANCOOKIES — configuration du paiement SumUp
   ---------------------------------------------------------
   mode :
     "sumup" → appelle l'API serverless (api/sumup-checkout.js).
     "demo"  → simule un paiement (aperçu local, aucun débit).
     "auto"  → tente SumUp, bascule en démo si l'API n'est pas
               configurée (utile pour les aperçus statiques).
   La clé secrète SumUp ne doit JAMAIS apparaître ici : elle
   vit uniquement dans les variables d'environnement du serveur.
   ========================================================= */

window.DANCOOKIES_CONFIG = {
  sumup: {
    mode: "auto",
    checkoutEndpoint: "/api/sumup-checkout",
    statusEndpoint: "/api/sumup-status",
  },
};
