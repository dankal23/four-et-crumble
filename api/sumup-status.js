"use strict";

/* =========================================================
   GET /api/sumup-status?checkout_id=...  (ou ?ref=...)
   Vérifie auprès de SumUp qu'un paiement a bien abouti.
   Ne renvoie que des informations publiques et non sensibles.
   ========================================================= */

const {
  HttpError,
  isRateLimited,
  isSumUpConfigured,
  sendJSON,
  sumupFetch,
} = require("./_sumup.js");

function pickCheckoutIdFromList(list, reference) {
  const items = Array.isArray(list)
    ? list
    : list && Array.isArray(list.items)
    ? list.items
    : list && Array.isArray(list.checkouts)
    ? list.checkouts
    : [];

  const match = items.find((item) => item && item.checkout_reference === reference);
  return match ? match.id : "";
}

module.exports = async function handler(req, res) {
  try {
    if (req.method !== "GET") {
      res.setHeader("Allow", "GET");
      return sendJSON(res, 405, { error: "Méthode non autorisée." });
    }

    if (!isSumUpConfigured()) {
      return sendJSON(res, 503, { error: "Le paiement SumUp n’est pas configuré sur cet environnement." });
    }

    if (isRateLimited(req)) {
      return sendJSON(res, 429, { error: "Trop de requêtes." });
    }

    const query = req.query || {};
    let checkoutId = String(query.checkout_id || "").trim();
    const reference = String(query.ref || "").trim();

    if (checkoutId && !/^[A-Za-z0-9_-]{1,64}$/.test(checkoutId)) {
      return sendJSON(res, 400, { error: "Identifiant de paiement invalide." });
    }

    if (!checkoutId && reference) {
      if (!/^[A-Za-z0-9_-]{1,64}$/.test(reference)) {
        return sendJSON(res, 400, { error: "Référence invalide." });
      }
      const list = await sumupFetch(
        `/v0.1/checkouts?checkout_reference=${encodeURIComponent(reference)}&merchant_code=${encodeURIComponent(
          process.env.SUMUP_MERCHANT_CODE
        )}`
      );
      checkoutId = pickCheckoutIdFromList(list, reference);
      if (!checkoutId) {
        return sendJSON(res, 404, { error: "Paiement introuvable." });
      }
    }

    if (!checkoutId) {
      return sendJSON(res, 400, { error: "Paramètre checkout_id ou ref requis." });
    }

    const checkout = await sumupFetch(`/v0.1/checkouts/${encodeURIComponent(checkoutId)}`);
    const status = String((checkout && checkout.status) || "UNKNOWN").toUpperCase();

    return sendJSON(res, 200, {
      status,
      paid: status === "PAID",
      reference: (checkout && checkout.checkout_reference) || reference || "",
      amount: checkout && typeof checkout.amount === "number" ? checkout.amount : null,
      currency: (checkout && checkout.currency) || "EUR",
      transactionCode: (checkout && checkout.transaction_code) || "",
    });
  } catch (err) {
    if (err instanceof HttpError) {
      return sendJSON(res, err.status, { error: err.message });
    }
    console.error("sumup-status :", err);
    return sendJSON(res, 500, { error: "Erreur interne lors de la vérification du paiement." });
  }
};
