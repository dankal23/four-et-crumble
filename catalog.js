/* =========================================================
   DANCOOKIES — catalogue partagé (navigateur + API)
   Les prix sont la seule source de vérité : le serveur les
   recalcule avant de créer un paiement SumUp.
   ========================================================= */

(function (root) {
  "use strict";

  const PRODUCTS = [
    {
      id: "choco-noisette",
      name: "Choco-noisette",
      priceCents: 260,
      tag: "Best-seller",
      desc: "Gros chunks de chocolat au lait, noisettes torréfiées et une pincée de fleur de sel de Guérande.",
      image: "images/products/choco-noisette.webp",
      alt: "Cookie choco-noisette aux éclats de chocolat et noisettes torréfiées",
    },
    {
      id: "triple-chocolat",
      name: "Triple chocolat",
      priceCents: 280,
      tag: "Coup de cœur",
      desc: "Noir 70 %, lait et chocolat blanc : un trio intense et fondant pour les vrais mordus.",
      image: "images/products/triple-chocolat.webp",
      alt: "Cookie triple chocolat aux éclats de chocolat noir, lait et blanc",
    },
    {
      id: "avoine-raisins",
      name: "Avoine & raisins",
      priceCents: 250,
      tag: "",
      desc: "Flocons d’avoine complets, raisins moelleux et une pointe de cannelle. La recette rustique.",
      image: "images/products/avoine-raisins.webp",
      alt: "Cookie avoine et raisins aux flocons d’avoine et bords dorés",
    },
    {
      id: "citron-meringue",
      name: "Citron meringué",
      priceCents: 290,
      tag: "De saison",
      desc: "Cœur de citron jaune acidulé, éclats de meringue et pépites de chocolat blanc.",
      image: "images/products/citron-meringue.webp",
      alt: "Cookie citron meringué avec pépites de chocolat blanc et éclats de meringue",
    },
    {
      id: "cacahuete",
      name: "Beurre de cacahuète",
      priceCents: 270,
      tag: "",
      desc: "Cœur coulant de beurre de cacahuète, éclats de cacahuètes torréfiées et sel marin.",
      image: "images/products/cacahuete.webp",
      alt: "Cookie au beurre de cacahuète avec éclats de cacahuètes torréfiées",
    },
    {
      id: "matcha",
      name: "Matcha & chocolat blanc",
      priceCents: 300,
      tag: "Édition limitée",
      desc: "Matcha cérémonial, pépites de chocolat blanc et amandes effilées. Dépaysant à souhait.",
      image: "images/products/matcha.jpg",
      alt: "Cookie matcha et chocolat blanc aux amandes effilées",
    },
  ];

  const SHOP = {
    name: "DANCOOKIES",
    currency: "EUR",
    freeShippingThresholdCents: 2500,
    shippingFeeCents: 490,
    maxQtyPerItem: 99,
  };

  const CATALOG = { SHOP, PRODUCTS };

  root.DANCOOKIES_CATALOG = CATALOG;

  /* Compatibilité Node (fonctions serverless SumUp) */
  if (typeof module !== "undefined" && module.exports) {
    module.exports = CATALOG;
  }
})(typeof window !== "undefined" ? window : globalThis);
