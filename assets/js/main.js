/* ==========================================================================
   ACEO v5.0 Core Shell & Scroll Motion (Zero Heavy Dependencies)
   ========================================================================== */

(function () {
  "use strict";

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initScrollChrome() {
    const header = document.querySelector(".site-header");
    const heroStage = document.querySelector("[data-hero-stage]");

    let progressBar = document.querySelector(".scroll-progress");
    if (!progressBar && !reducedMotion) {
      progressBar = document.createElement("div");
      progressBar.className = "scroll-progress";
      progressBar.setAttribute("aria-hidden", "true");
      document.body.prepend(progressBar);
    }

    let ticking = false;

    const update = () => {
      ticking = false;
      const y = window.scrollY || 0;

      if (header) {
        header.classList.toggle("is-scrolled", y > 12);
      }

      if (progressBar) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
        progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      if (heroStage && !reducedMotion) {
        const progress = Math.min(1, Math.max(0, y / 420));
        const tilt = (2.6 * (1 - progress)).toFixed(2);
        const scale = (0.988 + 0.012 * progress).toFixed(4);
        heroStage.style.setProperty("--stage-tilt", `${tilt}deg`);
        heroStage.style.setProperty("--stage-scale", scale);
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
  }

  function initMobileMenu() {
    const toggle = document.querySelector("[data-menu-toggle]");
    const drawer = document.querySelector("[data-mobile-drawer]");
    if (!toggle || !drawer) return;

    const close = () => {
      drawer.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    };

    toggle.addEventListener("click", () => {
      const open = drawer.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    });

    drawer.addEventListener("click", (e) => {
      if (e.target === drawer || e.target.closest("a")) close();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) close();
    });
  }

  let sharedObserver = null;

  function observeRevealTargets(root) {
    const scope = root || document;
    const targets = scope.querySelectorAll(".reveal:not(.is-visible), .trial-flow:not(.is-visible), .hl-card:not(.is-visible)");

    if (reducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const parentCounts = new WeakMap();
    targets.forEach((el) => {
      if (el.classList.contains("reveal")) {
        const parent = el.parentElement;
        const idx = parent ? (parentCounts.get(parent) || 0) : 0;
        if (parent) parentCounts.set(parent, idx + 1);
        if (idx > 0 && idx < 6) {
          el.style.setProperty("--stagger", `${idx * 55}ms`);
        }
      }
    });

    if (!sharedObserver) {
      sharedObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
              entry.target.classList.add("is-visible");
              sharedObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.01, rootMargin: "80px 0px 80px 0px" }
      );
    }

    const revealInViewNow = () => {
      const vh = window.innerHeight || 900;
      document.querySelectorAll(".reveal:not(.is-visible), .trial-flow:not(.is-visible), .hl-card:not(.is-visible)").forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh + 120) {
          el.classList.add("is-visible");
          if (sharedObserver) sharedObserver.unobserve(el);
        }
      });
    };

    targets.forEach((el) => sharedObserver.observe(el));
    window.requestAnimationFrame(revealInViewNow);
    window.setTimeout(revealInViewNow, 250);
    if (!window.__aceoRevealBound) {
      window.__aceoRevealBound = true;
      window.addEventListener("hashchange", () => window.setTimeout(revealInViewNow, 80));
      window.addEventListener("scroll", revealInViewNow, { passive: true });
    }
  }

  window.ACEO_OBSERVE_REVEALS = observeRevealTargets;

  function initYear() {
    const year = String(new Date().getFullYear());
    document.querySelectorAll("[data-year]").forEach((el) => {
      el.textContent = year;
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initScrollChrome();
    initMobileMenu();
    observeRevealTargets(document);
    initYear();
  });
})();
