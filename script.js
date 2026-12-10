/* =========================================================
   Four & Crumble — logique du site
   ========================================================= */

(() => {
  "use strict";

  document.documentElement.classList.add("js");

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ---------- Format ---------- */

  const euro = (n) => `${n.toFixed(2).replace(".", ",")} €`;

  /* ---------- Illustration cookie (SVG) ---------- */

  const COOKIE_PATH =
    "M100 14 C123 12 146 26 160 45 C174 64 178 90 169 113 C160 137 140 156 115 166 C90 176 62 173 43 157 C24 141 14 114 20 88 C26 62 42 38 64 25 C75 19 88 15 100 14 Z";

  const CHIPS = [
    [70, 60, 10, 8, -20],
    [128, 55, 8, 7, 25],
    [96, 93, 11, 9, 10],
    [58, 111, 8, 7, 0],
    [143, 100, 10, 8, -15],
    [112, 137, 9, 7, 30],
    [77, 147, 7, 6, 0],
    [150, 137, 7, 6, 20],
    [48, 84, 6, 5, 15],
    [122, 73, 6, 5, 0],
    [92, 30, 5, 4, 0],
    [160, 72, 5, 4, -10],
  ];

  let uid = 0;

  function cookieSVG(colors, label = "Cookie") {
    const [light, dark, chip] = colors;
    const id = `ck${++uid}`;
    const chips = CHIPS.map(
      ([cx, cy, rx, ry, rot]) =>
        `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${chip}" stroke="rgba(40,22,12,.18)" stroke-width="1" transform="rotate(${rot} ${cx} ${cy})"/>`
    ).join("");

    return `<svg viewBox="0 0 200 200" role="img" aria-label="${label}">
      <defs>
        <radialGradient id="g${id}" cx="34%" cy="27%" r="80%">
          <stop offset="0" stop-color="${light}"/>
          <stop offset="1" stop-color="${dark}"/>
        </radialGradient>
        <radialGradient id="s${id}" cx="30%" cy="22%" r="62%">
          <stop offset="0" stop-color="#fff" stop-opacity=".32"/>
          <stop offset=".6" stop-color="#fff" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <path d="${COOKIE_PATH}" fill="url(#g${id})"/>
      <path d="${COOKIE_PATH}" fill="url(#s${id})"/>
      <path d="${COOKIE_PATH}" fill="none" stroke="rgba(70,40,22,.16)" stroke-width="6"
            transform="translate(100 100) scale(.9) translate(-100 -100)"/>
      ${chips}
    </svg>`;
  }

  /* ---------- Produits ---------- */

  const PRODUCTS = [
    {
      id: "choco-noisette",
      name: "Choco-noisette",
      price: 2.6,
      tag: "Best-seller",
      desc: "Gros chunks de chocolat au lait, noisettes torréfiées et une pincée de fleur de sel de Guérande.",
      colors: ["#E3B472", "#C0813F", "#5A3520"],
      tint: "#F8EAD6",
    },
    {
      id: "triple-chocolat",
      name: "Triple chocolat",
      price: 2.8,
      tag: "Coup de cœur",
      desc: "Noir 70 %, lait et chocolat blanc : un trio intense et fondant pour les vrais mordus.",
      colors: ["#8A5C38", "#5A3A22", "#2E1A0E"],
      tint: "#EFE2DA",
    },
    {
      id: "avoine-raisins",
      name: "Avoine & raisins",
      price: 2.5,
      tag: "",
      desc: "Flocons d’avoine complets, raisins moelleux et une pointe de cannelle. La recette rustique.",
      colors: ["#E7C88E", "#C9A063", "#6E4226"],
      tint: "#F3EBD8",
    },
    {
      id: "citron-meringue",
      name: "Citron meringué",
      price: 2.9,
      tag: "De saison",
      desc: "Cœur de citron jaune acidulé, éclats de meringue et pépites de chocolat blanc.",
      colors: ["#F4E0AC", "#E4C97E", "#FFF7E8"],
      tint: "#FBF3D9",
    },
    {
      id: "cacahuete",
      name: "Beurre de cacahuète",
      price: 2.7,
      tag: "",
      desc: "Cœur coulant de beurre de cacahuète, éclats de cacahuètes torréfiées et sel marin.",
      colors: ["#E2B575", "#C58F4C", "#8A5A2B"],
      tint: "#F9E9D2",
    },
    {
      id: "matcha",
      name: "Matcha & chocolat blanc",
      price: 3.0,
      tag: "Édition limitée",
      desc: "Matcha cérémonial, pépites de chocolat blanc et amandes effilées. Dépaysant à souhait.",
      colors: ["#BCCE93", "#93A867", "#FFF7E8"],
      tint: "#EAF0DD",
    },
  ];

  const byId = (id) => PRODUCTS.find((p) => p.id === id);

  /* ---------- Mise en page de la carte ---------- */

  const grid = $("#productGrid");

  if (grid) {
    grid.insertAdjacentHTML(
      "beforeend",
      PRODUCTS.map(
        (p) => `
        <article class="product reveal">
          <div class="product-visual" style="--tint: ${p.tint}">
            ${p.tag ? `<span class="product-tag">${p.tag}</span>` : ""}
            ${cookieSVG(p.colors, `Cookie ${p.name}`)}
          </div>
          <div class="product-body">
            <div class="product-head">
              <h3>${p.name}</h3>
              <span class="product-price">${euro(p.price)}</span>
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

  /* ---------- Illustrations du hero et de l'histoire ---------- */

  const heroCookie = $("#heroCookie");
  if (heroCookie) heroCookie.innerHTML = cookieSVG(PRODUCTS[0].colors, "Cookie choco-noisette");

  [["#storyCookieA", 1], ["#storyCookieB", 3], ["#storyCookieC", 2]].forEach(([sel, i]) => {
    const el = $(sel);
    if (el) el.innerHTML = cookieSVG(PRODUCTS[i].colors, `Cookie ${PRODUCTS[i].name}`);
  });

  /* ---------- Panier ---------- */

  const STORE_KEY = "four-crumble-cart";

  let cart = {};
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
    Object.entries(raw || {}).forEach(([id, qty]) => {
      const n = Number(qty);
      if (byId(id) && Number.isFinite(n) && n > 0) cart[id] = Math.min(99, Math.floor(n));
    });
  } catch {
    cart = {};
  }

  const saveCart = () => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(cart));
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
  const cartTotal = $("#cartTotal");
  const cartCount = $("#cartCount");
  const cartSub = $("#cartSub");
  const cartSuccess = $("#cartSuccess");
  const orderRef = $("#orderRef");
  const FREE_SHIPPING = 25;

  const entries = () =>
    Object.entries(cart)
      .map(([id, qty]) => ({ p: byId(id), qty }))
      .filter((e) => e.p && e.qty > 0);

  const cartCountValue = () => entries().reduce((s, e) => s + e.qty, 0);
  const cartTotalValue = () => entries().reduce((s, e) => s + e.p.price * e.qty, 0);

  const emptySVG = cookieSVG(["#E3B472", "#C0813F", "#5A3520"], "Cookie");

  function renderCart() {
    const list = entries();
    const count = cartCountValue();
    const total = cartTotalValue();

    if (cartCount) {
      cartCount.textContent = count;
      cartCount.style.display = count ? "grid" : "none";
    }

    if (cartSub) cartSub.textContent = `${count} article${count > 1 ? "s" : ""}`;
    if (cartTotal) cartTotal.textContent = euro(total);

    if (!list.length) {
      cartItems.innerHTML = `
        <div class="cart-empty">
          ${emptySVG}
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
          <div class="cart-thumb" style="--tint: ${p.tint}">
            ${cookieSVG(p.colors, p.name)}
          </div>
          <div class="cart-info">
            <strong>${p.name}</strong>
            <span>${euro(p.price)} · l’unité</span>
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
            <span class="cart-price">${euro(p.price * qty)}</span>
          </div>
        </div>`
      )
      .join("");

    /* Livraison offerte */
    if (shipping && shippingText && shippingBar) {
      const missing = Math.max(0, FREE_SHIPPING - total);
      const progress = Math.min(100, (total / FREE_SHIPPING) * 100);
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
    toastTimer = window.setTimeout(() => toastEl.classList.remove("show"), 3200);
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
    cart[id] = Math.min(99, (cart[id] || 0) + 1);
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

  const incSVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`;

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

  /* ---------- Commande ---------- */

  $("#checkoutBtn")?.addEventListener("click", () => {
    if (!cartTotalValue()) return;
    const ref = `FC-${Math.floor(1000 + Math.random() * 9000)}`;
    if (orderRef) orderRef.textContent = ref;
    cart = {};
    saveCart();
    renderCart();
    if (cartCount) cartCount.textContent = "0";
    if (cartCount) cartCount.style.display = "none";

    if (cartItems) cartItems.hidden = true;
    if (shipping) shipping.hidden = true;
    if (cartFoot) cartFoot.hidden = true;
    if (cartSub) cartSub.textContent = "Commande confirmée";
    if (cartSuccess) cartSuccess.hidden = false;
    $("#continueShopping")?.focus({ preventScroll: true });
  });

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
})();
