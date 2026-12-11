/* ==========================================================================
   ROSTO — General interactions
   Navbar, mobile menu, menu rendering, filters, search, scroll reveals,
   ember particles, star animations, page transitions and contact form.
   ========================================================================== */

(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const formatPrice = (value) => `${value} DH`;
  let revealObserver = null;

  /* ---------- scroll reveals ------------------------------------------ */
  function watchReveals(scope = document) {
    const targets = scope.querySelectorAll(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("in"));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
    }

    targets.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- navbar + mobile menu ------------------------------------ */
  function initNavbar() {
    const header = document.querySelector(".site-header");
    const toggle = document.querySelector(".nav-toggle");
    const mobileMenu = document.getElementById("mobileMenu");

    const setScrolled = () => {
      if (!header) return;
      header.classList.toggle("scrolled", window.scrollY > 8);
    };

    const closeNav = () => {
      document.body.classList.remove("nav-open");
      if (toggle) toggle.setAttribute("aria-expanded", "false");
      if (mobileMenu) mobileMenu.setAttribute("aria-hidden", "true");
    };

    const openNav = () => {
      if (window.RostoCart) window.RostoCart.close();
      document.body.classList.add("nav-open");
      if (toggle) toggle.setAttribute("aria-expanded", "true");
      if (mobileMenu) mobileMenu.setAttribute("aria-hidden", "false");
      const firstLink = mobileMenu && mobileMenu.querySelector("a");
      if (firstLink) requestAnimationFrame(() => firstLink.focus());
    };

    if (toggle) {
      toggle.addEventListener("click", () => {
        if (document.body.classList.contains("nav-open")) {
          closeNav();
        } else {
          openNav();
        }
      });
    }

    if (mobileMenu) {
      mobileMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeNav);
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNav();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 900) closeNav();
    });

    window.addEventListener("scroll", setScrolled, { passive: true });
    setScrolled();

    // Highlight the current page in both navs
    const current = (location.pathname.split("/").pop() || "index.html").split(
      "?"
    )[0];
    document
      .querySelectorAll(".nav-links a, .mobile-links a")
      .forEach((link) => {
        const href = (link.getAttribute("href") || "").split("?")[0];
        const isActive = href === current;
        link.classList.toggle("active", isActive);
        if (isActive) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });
  }

  /* ---------- page transitions ---------------------------------------- */
  function initPageTransitions() {
    const body = document.body;

    window.addEventListener("pageshow", () => {
      body.classList.remove("is-leaving");
      if (window.RostoCart) window.RostoCart.close();
    });

    document.addEventListener("click", (event) => {
      if (event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;

      const link = event.target.closest("a");
      if (!link) return;

      const href = link.getAttribute("href");
      if (!href) return;
      if (
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        link.target === "_blank" ||
        link.hasAttribute("download") ||
        link.dataset.noTransition !== undefined
      ) {
        return;
      }

      let url;
      try {
        url = new URL(href, location.href);
      } catch (error) {
        return;
      }

      if (url.origin !== location.origin) return;
      if (
        url.pathname === location.pathname &&
        url.search === location.search
      ) {
        return;
      }

      event.preventDefault();
      body.classList.add("is-leaving");
      const delay = reduceMotion.matches ? 0 : 240;
      setTimeout(() => {
        location.href = url.href;
      }, delay);
    });
  }

  /* ---------- menu rendering ------------------------------------------ */
  function addIcon() {
    return `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M5.5 8h13l-1.1 11.2a1.5 1.5 0 0 1-1.5 1.3H8.1a1.5 1.5 0 0 1-1.5-1.3L5.5 8Z"/>
        <path d="M9 8V6.6a3 3 0 0 1 6 0V8"/>
        <path d="M12 11.5v5M9.5 14h5"/>
      </svg>`;
  }

  function menuCardTemplate(item, index) {
    const badge = item.badge
      ? `<span class="menu-badge">${item.badge}</span>`
      : "";

    return `
      <article class="menu-card reveal" data-category="${item.category}" data-id="${item.id}" style="--d:${(index % 4) * 0.06}s">
        <div class="menu-card-media">
          <img src="${item.image}" alt="${item.name}" loading="lazy" width="900" height="563" />
          ${badge}
          <span class="price-pill">${formatPrice(item.price)}</span>
        </div>
        <div class="menu-card-body">
          <h3>${item.name}</h3>
          <p>${item.desc}</p>
          <button class="add-btn" type="button" data-add-to-cart="${item.id}" aria-label="Add ${item.name} to cart">
            ${addIcon()}
            <span class="add-label">Add to cart</span>
          </button>
        </div>
      </article>`;
  }

  function renderFeatured() {
    const grid = document.getElementById("featuredGrid");
    if (!grid) return;

    const featured = (window.MENU_ITEMS || [])
      .filter((item) => item.featured)
      .slice(0, 8);

    grid.innerHTML = featured
      .map((item, index) => menuCardTemplate(item, index))
      .join("");
    watchReveals(grid);
  }

  function initCategoryCounts() {
    const items = window.MENU_ITEMS || [];
    document.querySelectorAll("[data-cat-count]").forEach((el) => {
      const category = el.dataset.catCount;
      el.textContent = items.filter((item) => item.category === category).length;
    });
  }

  function normalize(value) {
    return value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function initMenuPage() {
    const grid = document.getElementById("menuGrid");
    if (!grid) return;

    const items = window.MENU_ITEMS || [];
    grid.innerHTML = items
      .map((item, index) => menuCardTemplate(item, index))
      .join("");

    const cards = [...grid.querySelectorAll(".menu-card")];
    const chips = [...document.querySelectorAll("[data-filter]")];
    const searchInput = document.getElementById("menuSearch");
    const countEl = document.getElementById("menuCount");
    const emptyEl = document.getElementById("menuEmpty");
    const resetButton = document.querySelector("[data-reset-filters]");
    const validCategories = ["chicken", "shawarma", "sides", "drinks"];

    let activeCategory = "all";
    const params = new URLSearchParams(location.search);
    const urlCategory = params.get("category");
    if (urlCategory && validCategories.includes(urlCategory)) {
      activeCategory = urlCategory;
    }

    const setActiveChip = () => {
      chips.forEach((chip) => {
        const isActive = chip.dataset.filter === activeCategory;
        chip.classList.toggle("active", isActive);
        chip.setAttribute("aria-pressed", isActive ? "true" : "false");
      });
    };

    const applyFilters = () => {
      const query = normalize((searchInput && searchInput.value) || "").trim();
      let visible = 0;

      cards.forEach((card) => {
        const item = items.find((entry) => entry.id === card.dataset.id);
        const matchesCategory =
          activeCategory === "all" || card.dataset.category === activeCategory;
        const haystack = item ? normalize(`${item.name} ${item.desc}`) : "";
        const matchesQuery = !query || haystack.includes(query);
        const show = matchesCategory && matchesQuery;
        card.classList.toggle("is-hidden", !show);
        if (show) visible += 1;
      });

      if (countEl) {
        countEl.innerHTML = `<strong>${visible}</strong> item${
          visible === 1 ? "" : "s"
        }`;
      }
      if (emptyEl) emptyEl.hidden = visible !== 0;

      const nextUrl =
        activeCategory === "all"
          ? location.pathname
          : `${location.pathname}?category=${activeCategory}`;
      if (location.search !== (activeCategory === "all" ? "" : `?category=${activeCategory}`)) {
        try {
          history.replaceState(null, "", nextUrl);
        } catch (error) {
          /* ignore file:// history limits */
        }
      }
    };

    const setCategory = (category) => {
      activeCategory = category;
      setActiveChip();
      applyFilters();
    };

    chips.forEach((chip) => {
      chip.addEventListener("click", () => setCategory(chip.dataset.filter));
    });

    if (searchInput) {
      searchInput.addEventListener("input", applyFilters);
    }

    if (resetButton) {
      resetButton.addEventListener("click", (event) => {
        event.preventDefault();
        if (searchInput) searchInput.value = "";
        setCategory("all");
        if (searchInput) searchInput.focus();
      });
    }

    setActiveChip();
    applyFilters();
    watchReveals(grid);
  }

  /* ---------- hero embers --------------------------------------------- */
  function initEmbers() {
    const canvas = document.querySelector(".embers");
    if (!canvas || reduceMotion.matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const hero = canvas.closest(".hero") || canvas.parentElement;
    let width = 0;
    let height = 0;
    let particles = [];
    let running = false;
    let rafId = 0;
    let lastTime = 0;
    let isVisible = true;

    function makeParticle(anywhere = false) {
      return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : height + 10 + Math.random() * 30,
        r: 0.7 + Math.random() * 2.3,
        vy: 0.25 + Math.random() * 0.85,
        vx: (Math.random() - 0.5) * 0.35,
        drift: Math.random() * Math.PI * 2,
        driftSpeed: 0.004 + Math.random() * 0.008,
        alpha: 0.25 + Math.random() * 0.6,
        life: 0,
        maxLife: 260 + Math.random() * 320,
        hue: 18 + Math.random() * 34,
      };
    }

    function sizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = Math.round(
        Math.max(20, Math.min(70, width / 16 + height / 90))
      );
      particles = Array.from({ length: target }, () => makeParticle(true));
    }

    function frame(now) {
      if (!running) return;
      if (document.hidden) {
        running = false;
        return;
      }

      const delta = Math.min(40, now - lastTime || 16.67);
      lastTime = now;
      const step = delta / 16.67;

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      for (const p of particles) {
        p.life += step;
        p.drift += p.driftSpeed * step;
        p.y -= p.vy * step;
        p.x += (Math.sin(p.drift) * 0.38 + p.vx) * step;

        const progress = p.life / p.maxLife;
        const flicker = 0.65 + Math.sin(p.drift * 3.2) * 0.35;
        const alpha = Math.max(0, p.alpha * flicker * (1 - progress));

        if (p.y < -12 || progress >= 1) {
          Object.assign(p, makeParticle(false));
          continue;
        }

        ctx.beginPath();
        ctx.fillStyle = `hsla(${p.hue}, 100%, 62%, ${alpha})`;
        ctx.shadowBlur = p.r * 5;
        ctx.shadowColor = `hsla(${p.hue}, 100%, 55%, ${alpha})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      rafId = requestAnimationFrame(frame);
    }

    function start() {
      if (running || !isVisible) return;
      running = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(rafId);
    }

    sizeCanvas();

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
          if (isVisible) start();
          else stop();
        },
        { threshold: 0 }
      );
      observer.observe(hero);
    } else {
      start();
    }

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const wasRunning = running;
        stop();
        sizeCanvas();
        if (wasRunning) start();
      }, 180);
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else start();
    });

    if (typeof reduceMotion.addEventListener === "function") {
      reduceMotion.addEventListener("change", (event) => {
        if (event.matches) stop();
        else start();
      });
    }
  }

  /* ---------- star reveals -------------------------------------------- */
  function initStars() {
    const starGroups = document.querySelectorAll(".stars");
    if (!starGroups.length) return;

    if (!("IntersectionObserver" in window)) {
      starGroups.forEach((group) => group.classList.add("lit"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("lit");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.5 }
    );

    starGroups.forEach((group) => observer.observe(group));
  }

  /* ---------- contact form -------------------------------------------- */
  function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    const success = document.getElementById("formSuccess");

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      if (success) {
        success.hidden = false;
        success.scrollIntoView({
          behavior: reduceMotion.matches ? "auto" : "smooth",
          block: "nearest",
        });
        clearTimeout(initContactForm.timer);
        initContactForm.timer = setTimeout(() => {
          success.hidden = true;
        }, 7000);
      }

      form.reset();
    });
  }

  /* ---------- init ---------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    watchReveals();
    initNavbar();
    initPageTransitions();
    renderFeatured();
    initCategoryCounts();
    initMenuPage();
    initEmbers();
    initStars();
    initContactForm();

    const year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();
  });
})();
