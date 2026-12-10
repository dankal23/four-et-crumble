/* =========================================================
   DANCOOKIES — logique du site
   Catalogue : catalog.js · Paiement : SumUp (api/) + repli démo
   ========================================================= */

(() => {
  "use strict";

  document.documentElement.classList.add("js");

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ---------- Catalogue ---------- */

  const CATALOG = window.DANCOOKIES_CATALOG;
  if (!CATALOG) {
    console.error("DANCOOKIES : catalog.js est introuvable.");
    return;
  }

  const { SHOP, PRODUCTS } = CATALOG;
  const byId = (id) => PRODUCTS.find((p) => p.id === id);

  /* ---------- Format ---------- */

  const euro = (cents) =>
    `${(cents / 100).toFixed(2).replace(".", ",")} €`;

  const escapeHTML = (value) =>
    String(value).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c]));

  /* ---------- Configuration paiement ---------- */

  const SUMUP = (window.DANCOOKIES_CONFIG && window.DANCOOKIES_CONFIG.sumup) || {};
  const PAYMENT_MODE = SUMUP.mode || "auto";
  const CART_KEY = "dancookies-cart";
  const PENDING_KEY = "dancookies-pending-order";

  /* ---------- Mise en page de la carte ---------- */

  const PRODUCT_TINTS = ["#FFD8C9", "#FFE9A8", "#CFEBFF", "#FFD6E3", "#DCF2C9", "#FFE1B8"];

  const grid = $("#productGrid");

  if (grid) {
    grid.insertAdjacentHTML(
      "beforeend",
      PRODUCTS.map(
        (p, i) => `
        <article class="product reveal">
          <div class="product-visual" style="--tint: ${PRODUCT_TINTS[i % PRODUCT_TINTS.length]}">
            ${p.tag ? `<span class="product-tag">${p.tag}</span>` : ""}
            <img src="${p.image}" alt="${p.alt}" width="1024" height="683"
                 loading="${i < 3 ? "eager" : "lazy"}" decoding="async" />
          </div>
          <div class="product-body">
            <div class="product-head">
              <h3>${p.name}</h3>
              <span class="product-price">${euro(p.priceCents)}</span>
            </div>
            <p class="product-desc">${p.desc}</p>
            <button class="add-btn" type="button" data-add="${p.id}">
              <span>Ajouter au panier</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14"/>
              </svg>
            </button>
          </div>
        </article>`
      ).join("")
    );

    $$(".product", grid).forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i * 70, 280)}ms`;
    });
  }

  /* ---------- Panier ---------- */

  let cart = {};
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY) || "{}");
    Object.entries(raw || {}).forEach(([id, qty]) => {
      const n = Number(qty);
      if (byId(id) && Number.isFinite(n) && n > 0) {
        cart[id] = Math.min(SHOP.maxQtyPerItem, Math.floor(n));
      }
    });
  } catch {
    cart = {};
  }

  const saveCart = () => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* stockage indisponible : le panier reste en mémoire */
    }
  };

  const cartEl = $("#cart");
  const overlay = $("#overlay");
  const cartItems = $("#cartItems");
  const cartFoot = $("#cartFoot");
  const shipping = $("#shipping");
  const shippingText = $("#shippingText");
  const shippingBar = $("#shippingBar");
  const cartSubtotalEl = $("#cartSubtotal");
  const cartShippingEl = $("#cartShipping");
  const cartTotal = $("#cartTotal");
  const cartCount = $("#cartCount");
  const cartSub = $("#cartSub");
  const cartSuccess = $("#cartSuccess");
  const successTitle = $("#successTitle");
  const successText = $("#successText");
  const successDemo = $("#successDemo");
  const checkoutBtn = $("#checkoutBtn");
  const checkoutLabel = $("#checkoutLabel");
  const checkoutError = $("#checkoutError");
  const checkoutName = $("#checkoutName");
  const checkoutEmail = $("#checkoutEmail");

  const entries = () =>
    Object.entries(cart)
      .map(([id, qty]) => ({ p: byId(id), qty }))
      .filter((e) => e.p && e.qty > 0);

  const subtotalCents = () =>
    entries().reduce((s, e) => s + e.p.priceCents * e.qty, 0);

  const shippingCents = () => {
    const sub = subtotalCents();
    if (!sub) return 0;
    return sub >= SHOP.freeShippingThresholdCents ? 0 : SHOP.shippingFeeCents;
  };

  const totalCents = () => subtotalCents() + shippingCents();
  const cartCountValue = () => entries().reduce((s, e) => s + e.qty, 0);

  const FREE_SHIPPING = SHOP.freeShippingThresholdCents;

  function renderCart() {
    const list = entries();
    const count = cartCountValue();
    const subtotal = subtotalCents();
    const shippingFee = shippingCents();
    const total = subtotal + shippingFee;

    if (cartCount) {
      cartCount.textContent = count;
      cartCount.style.display = count ? "grid" : "none";
    }

    if (cartSub) cartSub.textContent = `${count} article${count > 1 ? "s" : ""}`;
    if (cartSubtotalEl) cartSubtotalEl.textContent = euro(subtotal);
    if (cartShippingEl) {
      cartShippingEl.textContent = !subtotal
        ? "—"
        : shippingFee
        ? euro(shippingFee)
        : "Offerte";
    }
    if (cartTotal) cartTotal.textContent = euro(total);
    if (checkoutLabel && total) {
      checkoutLabel.textContent = `Payer ${euro(total)} avec SumUp`;
    }

    if (!list.length) {
      cartItems.innerHTML = `
        <div class="cart-empty">
          <img src="images/hero.jpg" alt="" width="96" height="96" loading="lazy" />
          <strong>Votre panier est vide</strong>
          <p>Ça sent bon le beurre chaud… Ajoutez quelques cookies pour commencer.</p>
          <button class="btn btn--ghost" type="button" data-empty-cta>Voir la carte</button>
        </div>`;
      if (cartFoot) cartFoot.hidden = true;
      if (shipping) shipping.hidden = true;
      return;
    }

    if (shipping) shipping.hidden = false;
    if (cartFoot) cartFoot.hidden = false;

    cartItems.innerHTML = list
      .map(
        ({ p, qty }) => `
        <div class="cart-item" data-id="${p.id}">
          <div class="cart-thumb">
            <img src="${p.image}" alt="${p.alt}" width="64" height="64" loading="lazy" />
          </div>
          <div class="cart-info">
            <strong>${p.name}</strong>
            <span>${euro(p.priceCents)} · l’unité</span>
            <div class="qty">
              <button type="button" data-dec="${p.id}" aria-label="Retirer un ${p.name}">−</button>
              <span aria-live="polite">${qty}</span>
              <button type="button" data-inc="${p.id}" aria-label="Ajouter un ${p.name}">+</button>
            </div>
          </div>
          <div class="cart-side">
            <button class="remove-btn" type="button" data-remove="${p.id}" aria-label="Supprimer ${p.name}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M4 7h16M9 7V5h6v2M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>
              </svg>
            </button>
            <span class="cart-price">${euro(p.priceCents * qty)}</span>
          </div>
        </div>`
      )
      .join("");

    /* Livraison offerte */
    if (shipping && shippingText && shippingBar) {
      const missing = Math.max(0, FREE_SHIPPING - subtotal);
      const progress = Math.min(100, (subtotal / FREE_SHIPPING) * 100);
      shippingBar.style.width = `${progress}%`;
      shipping.classList.toggle("done", missing === 0);
      shippingText.textContent =
        missing === 0
          ? "Livraison offerte, profitez-en !"
          : `Plus que ${euro(missing)} pour la livraison offerte`;
    }
  }

  /* ---------- Ouverture / fermeture du panier ---------- */

  let lastFocus = null;

  function showCartView() {
    if (!cartSuccess) return;
    cartSuccess.hidden = true;
    if (cartItems) cartItems.hidden = false;
    if (shipping) shipping.hidden = false;
    if (cartFoot) cartFoot.hidden = false;
  }

  function openCart() {
    if (!cartEl || !overlay) return;
    showCartView();
    renderCart();
    lastFocus = document.activeElement;
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add("show"));
    cartEl.classList.add("open");
    cartEl.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    $("#closeCart")?.focus({ preventScroll: true });
  }

  function closeCart() {
    if (!cartEl || !overlay) return;
    cartEl.classList.remove("open");
    cartEl.setAttribute("aria-hidden", "true");
    overlay.classList.remove("show");
    document.body.classList.remove("no-scroll");
    window.setTimeout(() => {
      overlay.hidden = true;
    }, 400);
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus({ preventScroll: true });
    }
  }

  $("#cartBtn")?.addEventListener("click", openCart);
  $("#closeCart")?.addEventListener("click", closeCart);
  $("#continueShopping")?.addEventListener("click", () => {
    showCartView();
    renderCart();
    closeCart();
  });
  overlay?.addEventListener("click", closeCart);

  /* ---------- Toast ---------- */

  const toastEl = $("#toast");
  let toastTimer;

  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("show"), 3600);
  }

  /* ---------- Actions panier ---------- */

  function bump() {
    const btn = $("#cartBtn");
    if (!btn) return;
    btn.classList.remove("bump");
    void btn.offsetWidth;
    btn.classList.add("bump");
  }

  function addToCart(id, { open = true } = {}) {
    const p = byId(id);
    if (!p) return;
    cart[id] = Math.min(SHOP.maxQtyPerItem, (cart[id] || 0) + 1);
    saveCart();
    renderCart();
    bump();
    toast(`${p.name} ajouté au panier`);
    if (open) openCart();
  }

  function changeQty(id, delta) {
    const p = byId(id);
    if (!p || !cart[id]) return;
    cart[id] += delta;
    if (cart[id] <= 0) delete cart[id];
    saveCart();
    renderCart();
  }

  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) {
      addToCart(add.dataset.add);
      return;
    }

    const inc = e.target.closest("[data-inc]");
    if (inc) {
      changeQty(inc.dataset.inc, 1);
      return;
    }

    const dec = e.target.closest("[data-dec]");
    if (dec) {
      changeQty(dec.dataset.dec, -1);
      return;
    }

    const remove = e.target.closest("[data-remove]");
    if (remove) {
      delete cart[remove.dataset.remove];
      saveCart();
      renderCart();
      return;
    }

    const emptyCta = e.target.closest("[data-empty-cta]");
    if (emptyCta) {
      closeCart();
      $("#carte")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
  });

  /* ---------- Paiement SumUp ---------- */

  function newReference(prefix) {
    const stamp = Date.now().toString(36).toUpperCase().slice(-5);
    return `${prefix}-${stamp}${Math.floor(10 + Math.random() * 90)}`;
  }

  function showCheckoutError(message) {
    if (!checkoutError) return;
    checkoutError.textContent = message;
    checkoutError.hidden = false;
  }

  function clearCheckoutError() {
    if (!checkoutError) return;
    checkoutError.hidden = true;
    checkoutError.textContent = "";
  }

  function setCheckoutLoading(loading) {
    if (!checkoutBtn) return;
    checkoutBtn.disabled = loading;
    checkoutBtn.classList.toggle("is-loading", loading);
    checkoutBtn.setAttribute("aria-busy", String(loading));
  }

  function showSuccess({ reference, demo, title, text }) {
    if (!cartSuccess) return;
    if (successTitle && title) successTitle.textContent = title;
    if (successText && text) {
      successText.innerHTML = text.replace("{ref}", `<strong>${escapeHTML(reference)}</strong>`);
    }
    if (successDemo) successDemo.hidden = !demo;

    if (cartItems) cartItems.hidden = true;
    if (shipping) shipping.hidden = true;
    if (cartFoot) cartFoot.hidden = true;
    if (cartSub) cartSub.textContent = "Commande confirmée";
    cartSuccess.hidden = false;
    $("#continueShopping")?.focus({ preventScroll: true });
  }

  function emptyCart() {
    cart = {};
    saveCart();
    renderCart();
    if (cartCount) {
      cartCount.textContent = "0";
      cartCount.style.display = "none";
    }
  }

  function validateCheckoutFields() {
    const name = (checkoutName?.value || "").trim();
    const email = (checkoutEmail?.value || "").trim();

    [checkoutName, checkoutEmail].forEach((f) => f?.classList.remove("invalid"));

    if (name.length < 2) {
      checkoutName?.classList.add("invalid");
      showCheckoutError("Indiquez votre nom pour la commande.");
      checkoutName?.focus();
      return null;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      checkoutEmail?.classList.add("invalid");
      showCheckoutError("Entrez une adresse e-mail valide.");
      checkoutEmail?.focus();
      return null;
    }

    return { name, email };
  }

  function simulatePayment(customer) {
    const reference = newReference("DK-DEMO");
    const total = euro(totalCents());
    emptyCart();
    showSuccess({
      reference,
      demo: true,
      title: "Commande enregistrée (démo)",
      text: `Merci ${escapeHTML(customer.name.split(" ")[0])} ! Votre commande {ref} d’un montant de ${total} est simulée : aucun débit n’a été effectué.`,
    });
  }

  async function startCheckout() {
    if (!totalCents()) return;
    clearCheckoutError();

    const customer = validateCheckoutFields();
    if (!customer) return;

    const payload = {
      items: entries().map(({ p, qty }) => ({ id: p.id, qty })),
      customer,
    };

    if (PAYMENT_MODE === "demo") {
      simulatePayment(customer);
      return;
    }

    setCheckoutLoading(true);
    try {
      const res = await fetch(SUMUP.checkoutEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        const unavailable = [404, 405, 501, 503].includes(res.status);
        if (PAYMENT_MODE === "auto" && unavailable) {
          simulatePayment(customer);
          return;
        }
        throw new Error(
          (data && data.error) ||
            "Le paiement SumUp n’est pas disponible pour le moment. Réessayez dans un instant."
        );
      }

      const data = await res.json();
      if (!data.checkoutUrl) {
        throw new Error("Réponse SumUp incomplète : aucun lien de paiement reçu.");
      }

      try {
        localStorage.setItem(
          PENDING_KEY,
          JSON.stringify({
            reference: data.reference,
            checkoutId: data.checkoutId,
            totalCents: totalCents(),
            at: Date.now(),
          })
        );
      } catch {
        /* sans stockage, le retour de paiement reste affichable via l'URL */
      }

      /* Le panier est conservé jusqu'au retour : si le client annule son
         paiement sur la page SumUp, il retrouve ses cookies. */
      window.location.assign(data.checkoutUrl);
    } catch (err) {
      if (PAYMENT_MODE === "auto" && err instanceof TypeError) {
        /* API injoignable (fichier local, aperçu statique) → démo */
        simulatePayment(customer);
        return;
      }
      showCheckoutError(err.message || "Paiement impossible. Réessayez.");
    } finally {
      setCheckoutLoading(false);
    }
  }

  checkoutBtn?.addEventListener("click", startCheckout);

  [checkoutName, checkoutEmail].forEach((f) => {
    f?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        startCheckout();
      }
    });
  });

  [checkoutName, checkoutEmail].forEach((f) => {
    f?.addEventListener("input", () => {
      f.classList.remove("invalid");
      clearCheckoutError();
    });
  });

  /* ---------- Retour de paiement SumUp ---------- */

  async function verifyPaymentStatus(checkoutId, reference) {
    if (!SUMUP.statusEndpoint) return;
    if (!checkoutId && !reference) return;

    try {
      const query = checkoutId
        ? `checkout_id=${encodeURIComponent(checkoutId)}`
        : `ref=${encodeURIComponent(reference)}`;
      const url = `${SUMUP.statusEndpoint}?${query}`;
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) return;
      const data = await res.json();

      if (data.status === "PAID") {
        showSuccess({
          reference,
          demo: false,
          title: "Paiement confirmé !",
          text: `Merci ! Votre commande {ref} est payée et part au four. Un e-mail de confirmation vous attend.`,
        });
      } else if (data.status === "FAILED" || data.status === "EXPIRED") {
        toast("Le paiement n’a pas abouti. Vous n’avez pas été débité.");
      }
    } catch {
      /* la vérification est un bonus : le retour SumUp reste affiché */
    }
  }

  function handlePaymentReturn() {
    const params = new URLSearchParams(window.location.search);
    const payment = params.get("payment");
    if (!payment) return;

    let pending = null;
    try {
      pending = JSON.parse(localStorage.getItem(PENDING_KEY) || "null");
    } catch {
      pending = null;
    }

    const reference =
      params.get("ref") || (pending && pending.reference) || newReference("DK");
    const checkoutId =
      params.get("checkout_id") || (pending && pending.checkoutId) || "";

    window.history.replaceState({}, "", window.location.pathname + window.location.hash);

    try {
      localStorage.removeItem(PENDING_KEY);
    } catch {
      /* rien à nettoyer */
    }

    if (payment === "success") {
      emptyCart();
      openCart();
      showSuccess({
        reference,
        demo: false,
        title: "Paiement reçu, merci !",
        text: `Votre commande {ref} est en préparation. Le statut définitif est confirmé avec SumUp dans quelques secondes.`,
      });
      verifyPaymentStatus(checkoutId, reference);
      return;
    }

    if (payment === "cancelled") {
      toast("Paiement annulé. Votre panier est conservé.");
    } else {
      toast("Le paiement n’a pas abouti. Votre panier est conservé.");
    }
    openCart();
  }

  /* ---------- Formulaire de commande ---------- */

  const orderForm = $("#orderForm");

  orderForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fields = $$("input, select, textarea", orderForm);
    fields.forEach((f) => f.classList.remove("invalid"));

    if (!orderForm.checkValidity()) {
      const invalid = fields.filter((f) => !f.checkValidity());
      invalid.forEach((f) => f.classList.add("invalid"));
      invalid[0]?.focus();
      toast("Il manque juste une ou deux informations.");
      return;
    }

    const name = ($("#name")?.value || "").trim();
    const first = name.split(" ")[0];
    orderForm.reset();
    toast(`Merci ${first} ! Votre demande est bien partie 🍪`);
  });

  $$("#orderForm input, #orderForm select, #orderForm textarea").forEach((f) => {
    f.addEventListener("input", () => f.classList.remove("invalid"));
  });

  /* ---------- Newsletter ---------- */

  const newsForm = $("#newsForm");

  newsForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("input", newsForm);
    if (!input || !input.checkValidity() || !input.value.trim()) {
      toast("Entrez une adresse e-mail valide pour vous inscrire.");
      input?.focus();
      return;
    }
    newsForm.reset();
    toast("Inscription confirmée ! On se retrouve vendredi.");
  });

  /* ---------- Navigation mobile ---------- */

  const burger = $("#burger");
  const nav = $("#nav");

  function setNav(open) {
    if (!nav || !burger) return;
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  }

  burger?.addEventListener("click", () => setNav(!nav?.classList.contains("open")));

  $$("#nav a").forEach((a) => a.addEventListener("click", () => setNav(false)));

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (cartEl?.classList.contains("open")) closeCart();
    setNav(false);
  });

  document.addEventListener("click", (e) => {
    if (!nav?.classList.contains("open")) return;
    if (nav.contains(e.target) || burger?.contains(e.target)) return;
    setNav(false);
  });

  /* ---------- Header au scroll ---------- */

  const header = $("#siteHeader");

  const onScroll = () => header?.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Apparitions ---------- */

  const reveals = () => $$(".reveal");

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (items) => {
        items.forEach((item) => {
          if (item.isIntersecting) {
            item.target.classList.add("is-visible");
            io.unobserve(item.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );
    reveals().forEach((el) => io.observe(el));
  } else {
    reveals().forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Divers ---------- */

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  if (cartCount) {
    cartCount.style.display = cartCountValue() ? "grid" : "none";
  }

  renderCart();
  handlePaymentReturn();
})();
