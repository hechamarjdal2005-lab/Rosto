/* ==========================================================================
   ROSTO — Cart logic
   - Cart persists in localStorage (page-to-page)
   - Slide-in drawer / mobile bottom sheet
   - Builds the WhatsApp order message and redirects to wa.me
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "rosto_cart_v1";
  const WHATSAPP_NUMBER = "212600000000"; // TODO: replace with the real number
  const MAX_QTY = 99;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let cart = new Map(); // id -> quantity
  let els = {};
  let lastFocus = null;
  let toastTimer = null;
  const labelTimers = new WeakMap();

  /* ---------- helpers -------------------------------------------------- */
  const getItems = () => window.MENU_ITEMS || [];
  const findItem = (id) => getItems().find((item) => item.id === id);
  const formatPrice = (value) => `${value} DH`;
  const getCount = () =>
    [...cart.values()].reduce((total, qty) => total + qty, 0);
  const getTotal = () =>
    [...cart.entries()].reduce((total, [id, qty]) => {
      const item = findItem(id);
      return item ? total + item.price * qty : total;
    }, 0);

  function save() {
    try {
      const payload = [...cart.entries()].map(([id, qty]) => ({ id, qty }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (error) {
      /* storage unavailable — cart still works for this page */
    }
  }

  function load() {
    cart = new Map();
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(raw)) return;
      raw.forEach((entry) => {
        if (!entry || !entry.id) return;
        const item = findItem(entry.id);
        const qty = Math.floor(Number(entry.qty));
        if (item && Number.isFinite(qty) && qty > 0) {
          cart.set(entry.id, Math.min(MAX_QTY, qty));
        }
      });
    } catch (error) {
      cart = new Map();
    }
  }

  function buildWhatsAppMessage() {
    const lines = [...cart.entries()].map(([id, qty]) => {
      const item = findItem(id);
      return `- ${item.name} (x${qty}) - ${formatPrice(item.price * qty)}`;
    });

    return [
      "Hello, I would like to order:",
      "",
      ...lines,
      "",
      `Total: ${formatPrice(getTotal())}`,
      "",
      "Name:",
      "Delivery address:",
      "",
      "Thank you!",
    ].join("\n");
  }

  /* ---------- rendering ------------------------------------------------ */
  function updateBadges() {
    const count = getCount();

    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.textContent = count;
      el.hidden = count === 0;
      el.setAttribute("aria-hidden", count === 0 ? "true" : "false");
    });

    document.querySelectorAll("[data-cart-count-label]").forEach((el) => {
      el.textContent = count === 1 ? "1 item" : `${count} items`;
    });

    document.querySelectorAll("[data-cart-open]").forEach((el) => {
      el.setAttribute(
        "aria-label",
        count === 0 ? "Open cart, empty" : `Open cart, ${count} items`
      );
    });
  }

  function lineTemplate(item, qty) {
    return `
      <article class="cart-line" data-line="${item.id}">
        <div class="cart-line-media">
          <img src="${item.image}" alt="${item.name}" loading="lazy" />
        </div>
        <div class="cart-line-main">
          <div class="cart-line-top">
            <h4>${item.name}</h4>
            <button class="cart-remove" type="button" data-remove="${item.id}" aria-label="Remove ${item.name} from cart">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>
          <div class="cart-line-bottom">
            <div class="qty" role="group" aria-label="Quantity for ${item.name}">
              <button type="button" data-qty="-1" data-id="${item.id}" aria-label="Decrease quantity of ${item.name}">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>
              </button>
              <span aria-live="polite">${qty}</span>
              <button type="button" data-qty="1" data-id="${item.id}" aria-label="Increase quantity of ${item.name}">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
              </button>
            </div>
            <strong class="line-price">${formatPrice(item.price * qty)}</strong>
          </div>
        </div>
      </article>`;
  }

  function render() {
    if (!els.lines) return;

    const entries = [...cart.entries()].filter(([id]) => findItem(id));
    const count = getCount();

    els.lines.innerHTML = entries
      .map(([id, qty]) => lineTemplate(findItem(id), qty))
      .join("");

    if (els.empty) els.empty.hidden = count > 0;
    if (els.foot) els.foot.hidden = count === 0;

    if (els.subtotal) els.subtotal.textContent = formatPrice(getTotal());
    if (els.total) els.total.textContent = formatPrice(getTotal());
    if (els.whatsapp) {
      els.whatsapp.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        buildWhatsAppMessage()
      )}`;
      els.whatsapp.setAttribute(
        "aria-label",
        count === 0
          ? "Order via WhatsApp"
          : `Order ${count} item${count > 1 ? "s" : ""} via WhatsApp`
      );
    }
  }

  function refresh() {
    save();
    render();
    updateBadges();
  }

  /* ---------- micro-interactions -------------------------------------- */
  function showToast(text) {
    if (!els.toast) return;
    const textEl = els.toast.querySelector("[data-toast-text]");
    if (textEl) textEl.textContent = text;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2200);
  }

  function pulseBadge() {
    const cartBtn = document.querySelector(".cart-btn");
    if (cartBtn && !reduceMotion.matches) {
      cartBtn.classList.remove("bump");
      void cartBtn.offsetWidth;
      cartBtn.classList.add("bump");
    }

    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.classList.remove("pulse");
      void el.offsetWidth;
      el.classList.add("pulse");
    });
  }

  function flyToCart(source) {
    const target = document.querySelector(".cart-btn");
    if (!source || !target || reduceMotion.matches) return;
    if (typeof target.animate !== "function") return;

    const start = source.getBoundingClientRect();
    const end = target.getBoundingClientRect();
    const startX = start.left + start.width / 2;
    const startY = start.top + start.height / 2;
    const dx = end.left + end.width / 2 - startX;
    const dy = end.top + end.height / 2 - startY;

    const dot = document.createElement("span");
    dot.className = "fly-dot";
    dot.style.left = `${startX}px`;
    dot.style.top = `${startY}px`;
    document.body.appendChild(dot);

    const animation = dot.animate(
      [
        { transform: "translate(0, 0) scale(1)", opacity: 1 },
        {
          transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 70}px) scale(1.2)`,
          opacity: 1,
          offset: 0.55,
        },
        {
          transform: `translate(${dx}px, ${dy}px) scale(0.2)`,
          opacity: 0.25,
        },
      ],
      { duration: 650, easing: "cubic-bezier(.22,1,.36,1)" }
    );

    animation.onfinish = () => dot.remove();
  }

  function markAdded(button) {
    if (!button) return;
    const label = button.querySelector(".add-label");
    if (!label) return;
    if (!button.dataset.originalLabel) {
      button.dataset.originalLabel = label.textContent;
    }
    button.classList.add("is-added");
    label.textContent = "Added";
    clearTimeout(labelTimers.get(button));
    const timer = setTimeout(() => {
      button.classList.remove("is-added");
      label.textContent = button.dataset.originalLabel;
    }, 1300);
    labelTimers.set(button, timer);
  }

  /* ---------- cart actions -------------------------------------------- */
  function addItem(id, sourceButton) {
    const item = findItem(id);
    if (!item) return;

    const current = cart.get(id) || 0;
    if (current >= MAX_QTY) {
      showToast("Maximum quantity reached");
      return;
    }

    cart.set(id, current + 1);
    refresh();
    pulseBadge();
    flyToCart(sourceButton);
    markAdded(sourceButton);
    showToast(`${item.name} added to cart`);
  }

  function changeQty(id, delta) {
    if (!findItem(id)) return;
    const next = (cart.get(id) || 0) + delta;
    if (next <= 0) {
      cart.delete(id);
    } else {
      cart.set(id, Math.min(MAX_QTY, next));
    }
    refresh();
    if (delta > 0) pulseBadge();
  }

  function removeItem(id) {
    const item = findItem(id);
    if (!item) return;
    cart.delete(id);
    refresh();
    showToast(`${item.name} removed`);
  }

  /* ---------- drawer --------------------------------------------------- */
  function closeMobileNav() {
    document.body.classList.remove("nav-open");
    const toggle = document.querySelector(".nav-toggle");
    const menu = document.getElementById("mobileMenu");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    if (menu) menu.setAttribute("aria-hidden", "true");
  }

  function openCart(trigger) {
    if (!els.drawer || !els.overlay) return;
    lastFocus = trigger || document.activeElement;
    closeMobileNav();
    render();
    els.drawer.classList.add("open");
    els.overlay.classList.add("open");
    els.drawer.setAttribute("aria-hidden", "false");
    els.overlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("cart-open");

    requestAnimationFrame(() => {
      if (els.closeBtn) els.closeBtn.focus();
    });
  }

  function closeCart() {
    if (!els.drawer || !els.overlay) return;
    if (!els.drawer.classList.contains("open")) return;
    els.drawer.classList.remove("open");
    els.overlay.classList.remove("open");
    els.drawer.setAttribute("aria-hidden", "true");
    els.overlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("cart-open");

    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus({ preventScroll: true });
    }
  }

  function trapFocus(event) {
    if (event.key !== "Tab" || !els.drawer) return;
    const focusable = [
      ...els.drawer.querySelectorAll(
        'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])'
      ),
    ].filter((el) => el.offsetParent !== null);
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ---------- events --------------------------------------------------- */
  function onClick(event) {
    const addButton = event.target.closest("[data-add-to-cart]");
    if (addButton) {
      event.preventDefault();
      addItem(addButton.dataset.addToCart, addButton);
      return;
    }

    const openButton = event.target.closest("[data-cart-open]");
    if (openButton) {
      event.preventDefault();
      openCart(openButton);
      return;
    }

    if (event.target.closest("[data-cart-close]")) {
      event.preventDefault();
      closeCart();
      return;
    }

    const qtyButton = event.target.closest("[data-qty]");
    if (qtyButton) {
      event.preventDefault();
      changeQty(qtyButton.dataset.id, Number(qtyButton.dataset.qty));
      return;
    }

    const removeButton = event.target.closest("[data-remove]");
    if (removeButton) {
      event.preventDefault();
      removeItem(removeButton.dataset.remove);
    }
  }

  function onKeydown(event) {
    if (event.key === "Escape") closeCart();
    if (document.body.classList.contains("cart-open")) trapFocus(event);
  }

  function onStorage(event) {
    if (event.key !== STORAGE_KEY) return;
    load();
    render();
    updateBadges();
  }

  /* ---------- init ----------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    els = {
      drawer: document.getElementById("cartDrawer"),
      overlay: document.getElementById("cartOverlay"),
      closeBtn: document.querySelector("#cartDrawer [data-cart-close]"),
      lines: document.querySelector("[data-cart-lines]"),
      empty: document.querySelector("[data-cart-empty]"),
      foot: document.querySelector("[data-cart-foot]"),
      subtotal: document.querySelector("[data-cart-subtotal]"),
      total: document.querySelector("[data-cart-total]"),
      whatsapp: document.querySelector("[data-whatsapp-order]"),
      toast: document.getElementById("toast"),
    };

    load();
    render();
    updateBadges();

    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeydown);
    window.addEventListener("storage", onStorage);
  });

  window.RostoCart = {
    add: (id) => addItem(id, null),
    open: openCart,
    close: closeCart,
    getCount,
  };
})();
