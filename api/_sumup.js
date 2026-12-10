"use strict";

/* =========================================================
   DANCOOKIES — utilitaires partagés SumUp (fonctions serverless)
   La clé API SumUp reste côté serveur, dans SUMUP_API_KEY.
   ========================================================= */

const { SHOP, PRODUCTS } = require("../catalog.js");

const API_BASE = "https://api.sumup.com";
const CURRENCY = "EUR";
const MIN_AMOUNT_CENTS = 50;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function sendJSON(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.end(JSON.stringify(body));
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body) {
    try {
      return JSON.parse(req.body);
    } catch {
      throw new HttpError(400, "Corps de requête JSON invalide.");
    }
  }
  return {};
}

function isSumUpConfigured() {
  return Boolean(process.env.SUMUP_API_KEY && process.env.SUMUP_MERCHANT_CODE);
}

function siteBaseUrl(req) {
  const configured = process.env.SITE_URL;
  if (configured) return configured.replace(/\/+$/, "");

  const host = req.headers["x-forwarded-host"] || req.headers.host || "localhost:3000";
  const proto =
    req.headers["x-forwarded-proto"] ||
    (String(host).startsWith("localhost") || String(host).startsWith("127.") ? "http" : "https");

  return `${proto}://${host}`;
}

/* ---------- Validation du panier (source de vérité : catalog.js) ---------- */

function computeOrder(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new HttpError(400, "Le panier est vide.");
  }
  if (rawItems.length > PRODUCTS.length) {
    throw new HttpError(400, "Trop de lignes dans le panier.");
  }

  const catalog = new Map(PRODUCTS.map((p) => [p.id, p]));
  const merged = new Map();

  for (const item of rawItems) {
    if (!item || typeof item !== "object") {
      throw new HttpError(400, "Article invalide.");
    }
    const product = catalog.get(String(item.id || ""));
    if (!product) {
      throw new HttpError(400, "Produit inconnu dans le panier.");
    }
    const qty = Number(item.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > SHOP.maxQtyPerItem) {
      throw new HttpError(400, "Quantité invalide.");
    }
    merged.set(product.id, (merged.get(product.id) || 0) + qty);
  }

  let subtotalCents = 0;
  const lines = [];
  for (const [id, qty] of merged) {
    if (qty > SHOP.maxQtyPerItem) {
      throw new HttpError(400, "Quantité maximale dépassée.");
    }
    const product = catalog.get(id);
    subtotalCents += product.priceCents * qty;
    lines.push({ id, name: product.name, qty, unitCents: product.priceCents });
  }

  const shippingCents =
    subtotalCents >= SHOP.freeShippingThresholdCents ? 0 : SHOP.shippingFeeCents;
  const totalCents = subtotalCents + shippingCents;

  if (totalCents < MIN_AMOUNT_CENTS) {
    throw new HttpError(400, "Le montant minimum de commande est de 0,50 €.");
  }
  if (totalCents > 500000) {
    throw new HttpError(400, "Commande trop importante : contactez-nous.");
  }

  return { lines, subtotalCents, shippingCents, totalCents, quantity: lines.reduce((s, l) => s + l.qty, 0) };
}

/* ---------- Appels API SumUp ---------- */

async function sumupFetch(pathname, init = {}) {
  const apiKey = process.env.SUMUP_API_KEY;
  if (!apiKey) throw new HttpError(503, "Paiement SumUp non configuré.");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  let response;
  try {
    response = await fetch(`${API_BASE}${pathname}`, {
      ...init,
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(init.headers || {}),
      },
    });
  } catch (err) {
    if (err.name === "AbortError") {
      throw new HttpError(504, "SumUp ne répond pas. Réessayez.");
    }
    throw new HttpError(502, "Impossible de joindre SumUp.");
  } finally {
    clearTimeout(timer);
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const detail =
      (data && (data.message || data.error_message || data.error)) ||
      `Erreur SumUp (${response.status})`;
    throw new HttpError(response.status === 401 ? 502 : response.status, String(detail));
  }

  return data;
}

/* ---------- Anti-abus (au mieux, par instance) ---------- */

const hits = new Map();
const WINDOW_MS = 60_000;
const MAX_HITS = 20;

function isRateLimited(req) {
  const ip =
    String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "anonyme";
  const now = Date.now();
  const entry = hits.get(ip);

  if (!entry || now - entry.start > WINDOW_MS) {
    hits.set(ip, { start: now, count: 1 });
    return false;
  }

  entry.count += 1;
  return entry.count > MAX_HITS;
}

module.exports = {
  CURRENCY,
  HttpError,
  computeOrder,
  isRateLimited,
  isSumUpConfigured,
  readBody,
  sendJSON,
  siteBaseUrl,
  sumupFetch,
};
