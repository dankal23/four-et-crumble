"use strict";

/* =========================================================
   POST /api/sumup-checkout
   Crée un checkout hébergé SumUp à partir du panier.
   Le montant est TOUJOURS recalculé ici depuis catalog.js :
   le prix envoyé par le navigateur n'est jamais utilisé.
   ========================================================= */

const {
  CURRENCY,
  HttpError,
  computeOrder,
  isRateLimited,
  isSumUpConfigured,
  readBody,
  sendJSON,
  siteBaseUrl,
  sumupFetch,
} = require("./_sumup.js");

function newReference() {
  const stamp = Date.now().toString(36).toUpperCase().slice(-6);
  const random = Math.floor(100 + Math.random() * 900);
  return `DK-${stamp}${random}`;
}

function cleanCustomer(raw) {
  const customer = raw && typeof raw === "object" ? raw : {};
  const name = String(customer.name || "").trim().slice(0, 80);
  const email = String(customer.email || "").trim().slice(0, 160);

  if (name.length < 2) {
    throw new HttpError(400, "Le nom du client est requis.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw new HttpError(400, "L’adresse e-mail du client est invalide.");
  }

  return { name, email };
}

module.exports = async function handler(req, res) {
  try {
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return sendJSON(res, 405, { error: "Méthode non autorisée." });
    }

    if (!isSumUpConfigured()) {
      return sendJSON(res, 503, {
        error: "Le paiement SumUp n’est pas configuré sur cet environnement.",
      });
    }

    if (isRateLimited(req)) {
      return sendJSON(res, 429, { error: "Trop de tentatives. Réessayez dans une minute." });
    }

    const body = readBody(req);
    const customer = cleanCustomer(body.customer);
    const order = computeOrder(body.items);

    const reference = newReference();
    const baseUrl = siteBaseUrl(req);

    const checkout = await sumupFetch("/v0.1/checkouts", {
      method: "POST",
      body: JSON.stringify({
        checkout_reference: reference,
        amount: order.totalCents / 100,
        currency: CURRENCY,
        merchant_code: process.env.SUMUP_MERCHANT_CODE,
        description: `DANCOOKIES — ${order.quantity} cookie${order.quantity > 1 ? "s" : ""}`,
        redirect_url: `${baseUrl}/?payment=success&ref=${encodeURIComponent(reference)}`,
        hosted_checkout: { enabled: true },
        personal_details: { first_name: customer.name.split(" ")[0], email: customer.email },
      }),
    });

    const hosted = checkout && (checkout.hosted_checkout || {});
    const checkoutUrl =
      checkout && (checkout.hosted_checkout_url || hosted.checkout_url || checkout.checkout_url);

    if (!checkoutUrl) {
      console.error("SumUp : réponse sans URL de paiement", checkout);
      return sendJSON(res, 502, { error: "SumUp n’a pas renvoyé de lien de paiement." });
    }

    return sendJSON(res, 200, {
      reference,
      checkoutId: checkout.id || "",
      checkoutUrl,
      amountCents: order.totalCents,
      currency: CURRENCY,
    });
  } catch (err) {
    if (err instanceof HttpError) {
      return sendJSON(res, err.status, { error: err.message });
    }
    console.error("sumup-checkout :", err);
    return sendJSON(res, 500, { error: "Erreur interne lors de la création du paiement." });
  }
};
