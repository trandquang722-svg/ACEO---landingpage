/* ==========================================================================
   ACEO v10.0 Core Shell & Progress-Locked Scroll Choreography
   - Dual header elevation (.is-scrolled > 12px, .nav-scrolled > 80px)
   - Smooth rAF lerp scroll-depth interpolation for [data-scroll-depth]
   - Instant viewport reveal observer (zero stuck opacity: 0 sections)
   ========================================================================== */

(function () {
  "use strict";

  const reducedMotionQuery = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  const isReducedMotion = () => Boolean(reducedMotionQuery && reducedMotionQuery.matches);

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function initScrollChrome() {
    const header = document.querySelector(".site-header");
    const heroStage = document.querySelector("[data-hero-stage]");

    let progressBar = document.querySelector(".scroll-progress");
    if (!progressBar && !isReducedMotion()) {
      progressBar = document.createElement("div");
      progressBar.className = "scroll-progress";
      progressBar.setAttribute("aria-hidden", "true");
      document.body.prepend(progressBar);
    }

    let ticking = false;

    const update = () => {
      ticking = false;
      const y = window.scrollY || window.pageYOffset || 0;

      if (header) {
        header.classList.toggle("is-scrolled", y > 12);
        header.classList.toggle("nav-scrolled", y > 80);
      }

      if (progressBar) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = docHeight > 0 ? clamp(y / docHeight, 0, 1) : 0;
        progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      if (heroStage && !isReducedMotion()) {
        const progress = clamp(y / 420, 0, 1);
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

  function initScrollDepth() {
    const elements = Array.from(document.querySelectorAll("[data-scroll-depth], [data-hero-orbit]"));
    if (!elements.length) return;

    const applyVars = (el, yPx, scaleVal) => {
      const yStr = `${yPx.toFixed(2)}px`;
      const sStr = scaleVal.toFixed(4);
      el.style.setProperty("--depth-y", yStr);
      el.style.setProperty("--depth-scale", sStr);
      el.style.setProperty("--scroll-y", yStr);
      el.style.setProperty("--scroll-scale", sStr);
    };

    if (isReducedMotion()) {
      elements.forEach((el) => applyVars(el, 0, 1));
      return;
    }

    const LERP = 0.14;
    const states = elements.map((el) => ({
      el,
      isHero: el.dataset.scrollDepth === "hero" || el.hasAttribute("data-hero-orbit"),
      curY: 0,
      curScale: 1,
      targetY: 0,
      targetScale: 1
    }));

    let rafId = 0;

    const computeTargets = () => {
      const vh = window.innerHeight || 900;
      const scrollY = window.scrollY || window.pageYOffset || 0;

      states.forEach((st) => {
        if (st.isHero) {
          const p = clamp(scrollY / 680, 0, 1);
          st.targetY = -12 * p;
          st.targetScale = 1 - 0.015 * p;
        } else {
          const rect = st.el.getBoundingClientRect();
          const center = rect.top + rect.height * 0.5;
          const norm = clamp((center - vh * 0.5) / (vh * 0.72), -1, 1);
          st.targetY = norm * 14;
          st.targetScale = 1 - Math.abs(norm) * 0.015;
        }
      });
    };

    const tick = () => {
      let needsMore = false;

      states.forEach((st) => {
        st.curY += (st.targetY - st.curY) * LERP;
        st.curScale += (st.targetScale - st.curScale) * LERP;

        if (Math.abs(st.targetY - st.curY) < 0.04) {
          st.curY = st.targetY;
        } else {
          needsMore = true;
        }

        if (Math.abs(st.targetScale - st.curScale) < 0.0002) {
          st.curScale = st.targetScale;
        } else {
          needsMore = true;
        }

        applyVars(st.el, st.curY, st.curScale);
      });

      if (needsMore) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const scheduleDepth = () => {
      if (isReducedMotion()) {
        states.forEach((st) => applyVars(st.el, 0, 1));
        return;
      }
      computeTargets();
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    // Initial grounded paint
    computeTargets();
    states.forEach((st) => {
      st.curY = st.targetY;
      st.curScale = st.targetScale;
      applyVars(st.el, st.curY, st.curScale);
    });

    window.addEventListener("scroll", scheduleDepth, { passive: true });
    window.addEventListener("resize", scheduleDepth, { passive: true });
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

    if (isReducedMotion() || !("IntersectionObserver" in window)) {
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
    initScrollDepth();
    initMobileMenu();
    observeRevealTargets(document);
    initYear();
  });
})();
