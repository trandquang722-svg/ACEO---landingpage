/* ==========================================================================
   ACEO v10.0 Motion & Interactive Engine:
   - Hero 15-Module Dual-Orbit Interactive System (All 15 modules orbiting ACEO)
   - 360° Radial Circle Hub (ACEO core center with 15 animated spokes radiating out)
   - Floating Right-Side Story Chapter Progress Rail
   - Interactive 7-Step Animated Data Flow
   - Single Dedicated Ecosystem Replacement Strip & Clean 15-Module Directory
   ========================================================================== */

(function () {
  "use strict";

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CHECK_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;

  const SHORT_LABELS = {
    "email-aceo": "Email ACEO",
    "lich-lam-viec": "Lịch làm việc",
    "tu-tai-lieu": "Tủ tài liệu",
    "van-ban-den-di": "Xử lý văn bản",
    "trien-khai-cong-viec": "Công việc",
    "quan-ly-bao-cao-cong-viec": "Báo cáo việc",
    "cham-soc-khach-hang": "Chăm sóc KH",
    "quan-ly-bao-gia": "Báo giá",
    "quan-ly-don-dat-hang": "Đơn đặt hàng",
    "quan-ly-hop-dong": "Hợp đồng",
    "quan-ly-kho-hang": "Kho hàng",
    "so-thu-chi": "Sổ thu chi",
    "quan-ly-nguoi-ra-vao": "Người ra vào",
    "quan-ly-cham-cong": "Chấm công",
    "quan-ly-mua-sam": "Mua sắm"
  };

  function getIcon(name) {
    return (window.ACEO_ICONS && window.ACEO_ICONS[name]) || "";
  }

  function shortName(mod) {
    return mod.shortLabel || SHORT_LABELS[mod.id] || mod.name;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatVnd(amount) {
    return new Intl.NumberFormat("vi-VN").format(Math.round(amount)) + " đồng";
  }

  function statusTagHtml(mod) {
    if (mod.status === "wip") {
      return `<span class="status-note status-note--wip" style="white-space:nowrap">${escapeHtml(mod.statusLabel || "Đang hoàn thiện")}</span>`;
    }
    if (mod.status === "analysis") {
      return `<span class="status-note status-note--analysis" style="white-space:nowrap">${escapeHtml(mod.statusLabel || "Đang phân tích nghiệp vụ")}</span>`;
    }
    return "";
  }

  /* 1. Story Chapter Progress Rail */
  function initStoryRail() {
    const rail = document.querySelector("[data-story-rail]");
    if (!rail) return;
    const links = Array.from(rail.querySelectorAll("a[href^='#']"));
    const sections = links
      .map((a) => ({ link: a, el: document.querySelector(a.getAttribute("href")) }))
      .filter((x) => x.el);
    if (!sections.length) return;

    const update = () => {
      const y = window.scrollY + window.innerHeight * 0.34;
      let active = sections[0];
      for (const s of sections) {
        if (s.el.offsetTop <= y) active = s;
      }
      links.forEach((l) => l.classList.toggle("is-active", l === active.link));
      rail.classList.toggle("is-visible", window.scrollY > 280);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
  }

  /* 2. Partner Marquee */
  function initPartnerMarquee() {
    const tracks = document.querySelectorAll("[data-partners-marquee]");
    if (!tracks.length || !window.ACEO_PARTNERS) return;
    const single = window.ACEO_PARTNERS.map(
      (p) => `<div class="marquee__item"><img src="${p.logo}" alt="${escapeHtml(p.name)}" class="marquee__logo" width="32" height="32" loading="lazy" /><span class="marquee__name">${escapeHtml(p.name)}</span></div>`
    ).join("");
    tracks.forEach((t) => { t.innerHTML = single + single; });
  }

  /* 3. HERO 15-MODULE DUAL-ORBIT INTERACTIVE SYSTEM (ALL 15 MODULES ORBITING ACEO) */
  function initHero15Orbit() {
    const root = document.querySelector("[data-hero-orbit]");
    if (!root || !window.ACEO_MODULES) return;

    const innerRing = root.querySelector("[data-orbit-inner]");
    const outerRing = root.querySelector("[data-orbit-outer]");
    const mobileGrid = root.querySelector("[data-orbit-mobile]");
    const mods = window.ACEO_MODULES;
    const innerMods = mods.slice(0, 6);   // 6 core office & work modules on inner orbit
    const outerMods = mods.slice(6, 15);  // 9 business & admin modules on outer orbit

    const buildOrbitItems = (list, ringClass) =>
      list
        .map((m, idx) => {
          const deg = (idx * 360) / list.length;
          return `
            <div class="orbit-arm" style="--deg:${deg.toFixed(2)}deg">
              <div class="orbit-counter ${ringClass}">
                <button type="button" class="orbit-node icon-tile--${m.tone}" data-select-mod="${m.id}" data-jump-hub="true" aria-label="${escapeHtml(m.name)}">
                  <span class="orbit-node__icon">${getIcon(m.icon)}</span>
                  <span class="orbit-node__lbl">${escapeHtml(shortName(m))}</span>
                </button>
              </div>
            </div>`;
        })
        .join("");

    if (innerRing) innerRing.innerHTML = buildOrbitItems(innerMods, "orbit-counter--inner");
    if (outerRing) outerRing.innerHTML = buildOrbitItems(outerMods, "orbit-counter--outer");

    if (mobileGrid) {
      mobileGrid.innerHTML = mods
        .map(
          (m) => `
          <button type="button" class="orbit-mchip icon-tile--${m.tone}" data-select-mod="${m.id}" data-jump-hub="true">
            ${getIcon(m.icon)}
            <span>${escapeHtml(shortName(m))}</span>
          </button>`
        )
        .join("");
    }
  }

  /* 3b. HERO 4-BEAT B2B COLLABORATION STORYBOARD ([data-b2b-story]) */
  function initHeroB2BStory() {
    const root = document.querySelector("[data-b2b-story]");
    if (!root) return;
    const stepBtns = Array.from(root.querySelectorAll("[data-story-step]"));
    const progressEl = root.querySelector("[data-story-progress]");
    const packetEl = root.querySelector("[data-story-packet]");
    if (!stepBtns.length) return;

    const total = stepBtns.length;
    let activeIdx = 0;
    let paused = false;
    let timerId = 0;

    const activate = (idx, manual) => {
      activeIdx = ((idx % total) + total) % total;
      root.setAttribute("data-active-step", String(activeIdx));
      stepBtns.forEach((btn, i) => {
        const isActive = i === activeIdx;
        btn.classList.toggle("is-active", isActive);
        btn.classList.toggle("is-passed", i < activeIdx);
        btn.setAttribute("aria-selected", String(isActive));
      });
      if (progressEl) {
        const pct = ((activeIdx + 1) / total) * 100;
        progressEl.style.width = `${pct.toFixed(1)}%`;
      }
      if (packetEl) {
        const activeBtn = stepBtns[activeIdx];
        const packetLabel = (activeBtn && activeBtn.dataset.packet) || "";
        if (packetLabel) packetEl.textContent = packetLabel;
        if (!reducedMotion) {
          packetEl.classList.remove("is-gliding");
          void packetEl.offsetWidth;
          packetEl.classList.add("is-gliding");
        }
      }
      if (manual) paused = true;
    };

    stepBtns.forEach((btn, idx) => {
      btn.addEventListener("click", () => activate(idx, true));
    });

    root.addEventListener("mouseenter", () => { paused = true; });
    root.addEventListener("mouseleave", () => { paused = false; });
    root.addEventListener("focusin", () => { paused = true; });
    root.addEventListener("focusout", (e) => {
      if (!root.contains(e.relatedTarget)) paused = false;
    });

    activate(0, false);
    if (!reducedMotion) {
      timerId = window.setInterval(() => {
        if (!paused) activate(activeIdx + 1, false);
      }, 3600);
      window.addEventListener("beforeunload", () => window.clearInterval(timerId));
    }
  }

  /* 3c. VALUE-FIRST 4-TAB ACCORDION + SWAPPING MOTION STAGE ([data-value-showcase]) */
  function initValueShowcase() {
    const root = document.querySelector("[data-value-showcase]");
    if (!root) return;
    const tabs = Array.from(root.querySelectorAll("[data-value-tab]"));
    const panels = Array.from(root.querySelectorAll("[data-value-panel]"));
    if (!tabs.length || !panels.length) return;

    let activeIdx = 0;
    let paused = false;
    let timerId = 0;

    const activate = (idx, manual) => {
      activeIdx = ((idx % tabs.length) + tabs.length) % tabs.length;
      tabs.forEach((tab, i) => {
        const open = i === activeIdx;
        tab.classList.toggle("is-active", open);
        const btn = tab.querySelector("[data-value-trigger]") || tab;
        btn.setAttribute("aria-expanded", String(open));
      });
      panels.forEach((panel, i) => {
        const open = i === activeIdx;
        panel.classList.toggle("is-active", open);
        panel.setAttribute("aria-hidden", String(!open));
      });
      if (manual) paused = true;
    };

    tabs.forEach((tab, idx) => {
      const trigger = tab.querySelector("[data-value-trigger]") || tab;
      trigger.addEventListener("click", () => activate(idx, true));
    });

    root.addEventListener("mouseenter", () => { paused = true; });
    root.addEventListener("mouseleave", () => { paused = false; });

    activate(0, false);
    if (!reducedMotion) {
      timerId = window.setInterval(() => {
        if (!paused) activate(activeIdx + 1, false);
      }, 5500);
      window.addEventListener("beforeunload", () => window.clearInterval(timerId));
    }
  }

  /* 3d. SCROLL COUNT-UP ANIMATION ([data-count-up]) */
  function initCountUps() {
    const els = Array.from(document.querySelectorAll("[data-count-up]"));
    if (!els.length) return;

    const renderFinal = (el) => {
      const target = Number(el.dataset.countUp || "0");
      const decimals = Number(el.dataset.decimals || "0");
      const prefix = el.dataset.prefix || "";
      const suffix = el.dataset.suffix || "";
      const numText = decimals > 0 ? target.toFixed(decimals).replace(".", ",") : String(Math.round(target));
      el.textContent = `${prefix}${numText}${suffix}`;
    };

    if (reducedMotion || !("IntersectionObserver" in window)) {
      els.forEach(renderFinal);
      return;
    }

    const animateEl = (el) => {
      if (el.dataset.counted === "1") return;
      el.dataset.counted = "1";
      const target = Number(el.dataset.countUp || "0");
      const decimals = Number(el.dataset.decimals || "0");
      const prefix = el.dataset.prefix || "";
      const suffix = el.dataset.suffix || "";
      const duration = 1200;
      const start = performance.now();

      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = target * eased;
        const formatted = decimals > 0 ? current.toFixed(decimals).replace(".", ",") : String(Math.round(current));
        el.textContent = `${prefix}${formatted}${suffix}`;
        if (t < 1) window.requestAnimationFrame(step);
        else renderFinal(el);
      };
      window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateEl(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    els.forEach((el) => observer.observe(el));
  }

  /* 4. Interactive Animated 7-Step Management Data Flow */
  function initDataFlowShowcase() {
    const root = document.querySelector("[data-flow-showcase]");
    if (!root) return;
    const steps = Array.from(root.querySelectorAll("[data-flow-step]"));
    const panelTitle = root.querySelector("[data-flow-title]");
    const panelDesc = root.querySelector("[data-flow-desc]");
    const panelOutcome = root.querySelector("[data-flow-outcome]");
    const progressBar = root.querySelector("[data-flow-progress]");
    if (!steps.length) return;

    let activeIdx = 0;
    let paused = false;
    let timerId = 0;

    const activate = (idx) => {
      activeIdx = idx;
      steps.forEach((el, i) => {
        el.classList.toggle("is-active", i === idx);
        el.classList.toggle("is-passed", i < idx);
      });
      const cur = steps[idx];
      if (panelTitle) panelTitle.textContent = cur.dataset.title || "";
      if (panelDesc) panelDesc.textContent = cur.dataset.desc || "";
      if (panelOutcome) panelOutcome.textContent = cur.dataset.outcome || "";
      if (progressBar) {
        const pct = steps.length > 1 ? (idx / (steps.length - 1)) * 100 : 100;
        progressBar.style.width = `${pct}%`;
      }
    };

    steps.forEach((btn, idx) => {
      btn.addEventListener("click", () => { paused = true; activate(idx); });
      btn.addEventListener("mouseenter", () => { paused = true; activate(idx); });
    });
    root.addEventListener("mouseleave", () => { paused = false; });

    activate(0);
    if (!reducedMotion) {
      timerId = window.setInterval(() => {
        if (!paused) activate((activeIdx + 1) % steps.length);
      }, 3200);
      window.addEventListener("beforeunload", () => window.clearInterval(timerId));
    }
  }

  /* 5. Single Dedicated Replacement Strip + 360° RADIAL CIRCLE HUB (ACEO CENTER -> 15 SPOKES) + Grid */
  function initRadial15Suite() {
    const replaceStrip = document.querySelector("[data-replace-1to1]");
    const radialHub = document.querySelector("[data-radial-hub]");
    const spotlightEl = document.querySelector("[data-module-spotlight]");
    const filterWrap = document.querySelector("[data-modules-filter]");
    const grid = document.querySelector("[data-modules-15]");

    // 5a. Single Dedicated 1-to-1 Visual Replacement Strip (ONLY place highlighting legacy tool consolidation)
    const replaceItems = window.ACEO_REPLACE_MAP || window.ACEO_ONE_TO_ONE_REPLACE;
    if (replaceStrip && replaceItems) {
      const compactMode = replaceStrip.hasAttribute("data-compact");
      replaceStrip.innerHTML = replaceItems
        .map(
          (r) => `
          <div class="map-pair${compactMode ? " map-pair--compact" : ""}" style="align-items:flex-start">
            <span class="icon-tile icon-tile--sm icon-tile--${r.tone}">${getIcon(r.icon)}</span>
            <div class="map-pair__body">
              <strong>${escapeHtml(r.aceo)}</strong>
              <span class="map-pair__eq"><span class="map-pair__tag" style="white-space:nowrap">Thay</span> ${escapeHtml(r.legacy)}</span>
              ${!compactMode && r.summary ? `<p class="map-pair__desc" style="margin:0.32rem 0 0;font-size:0.8rem;color:var(--text-secondary);line-height:1.48">${escapeHtml(r.summary)}</p>` : ""}
            </div>
          </div>`
        )
        .join("");
    }

    let activeModId = (window.ACEO_MODULES && window.ACEO_MODULES[0] && window.ACEO_MODULES[0].id) || "email-aceo";

    const renderSpotlight = (modId, scrollTarget) => {
      if (!window.ACEO_MODULES) return;
      const mod = window.ACEO_MODULES.find((m) => m.id === modId) || window.ACEO_MODULES[0];
      activeModId = mod.id;

      document.querySelectorAll(".radial-node").forEach((n) => {
        n.classList.toggle("is-active", n.dataset.selectMod === mod.id);
      });
      document.querySelectorAll(".radial-spoke").forEach((l) => {
        l.classList.toggle("is-active", l.dataset.spokeMod === mod.id);
      });
      document.querySelectorAll(".mod-card").forEach((c) => {
        c.classList.toggle("is-selected", c.dataset.selectMod === mod.id);
      });

      if (spotlightEl) {
        spotlightEl.innerHTML = `
          <div class="spotlight-card">
            <div class="spotlight-card__left">
              <div class="spotlight-card__head">
                <span class="icon-tile icon-tile--${mod.tone}">${getIcon(mod.icon)}</span>
                <div>
                  <div class="spotlight-card__meta">
                    <span class="spotlight-kicker" style="white-space:nowrap">${escapeHtml(mod.groupLabel || "Phân hệ ACEO")}</span>
                    ${statusTagHtml(mod)}
                  </div>
                  <h3 class="spotlight-card__title">${escapeHtml(mod.name)}</h3>
                </div>
              </div>
              <p class="spotlight-card__lead">${escapeHtml(mod.lead)}</p>
              <div class="spotlight-value">
                <strong>Giá trị quản trị:</strong> ${escapeHtml(mod.managementValue || "")}
              </div>
            </div>

            <div class="spotlight-card__right">
              <div class="spotlight-flow__title">Quy trình vận hành 4 bước</div>
              <div class="spotlight-flow">
                ${(mod.workflowSteps || [])
                  .map(
                    (s) => `
                    <div class="spotlight-step">
                      <span class="spotlight-step__num num">${escapeHtml(s.step)}</span>
                      <div>
                        <strong>${escapeHtml(s.title)}</strong>
                        <span>${escapeHtml(s.desc)}</span>
                      </div>
                    </div>`
                  )
                  .join("")}
              </div>
              <div class="spotlight-card__foot">
                <a href="${document.querySelector("[data-modules-detail]") ? `#${mod.id}` : `tinh-nang.html#${mod.id}`}" class="btn btn--secondary btn--sm" data-spotlight-detail="${mod.id}">Xem chi tiết phân hệ ${document.querySelector("[data-modules-detail]") ? "↓" : "→"}</a>
                <a href="${document.querySelector("[data-aceo-form]") ? "#dang-ky" : "lien-he.html#form-lien-he"}" class="btn btn--primary btn--sm">Tư vấn triển khai</a>
              </div>
            </div>
          </div>
        `;
      }

      if (scrollTarget === "hub" && radialHub) {
        radialHub.scrollIntoView({ behavior: "smooth", block: "center" });
      } else if (scrollTarget === "spot" && spotlightEl) {
        spotlightEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    };

    // 5b. TRUE 360° RADIAL CIRCLE HUB (ACEO Logo in dead-center circle, 15 spokes radiating out)
    if (radialHub && window.ACEO_MODULES) {
      const mods = window.ACEO_MODULES;
      const W = 900;
      const H = 640;
      const cx = W / 2;
      const cy = H / 2;
      const rx = 358;
      const ry = 248;

      const coords = mods.map((m, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / mods.length;
        const x = cx + rx * Math.cos(angle);
        const y = cy + ry * Math.sin(angle);
        return { m, x, y, pctX: (x / W) * 100, pctY: (y / H) * 100, i };
      });

      const spokesSvg = coords
        .map(
          ({ m, x, y, i }) => `
          <line class="radial-spoke${m.id === activeModId ? " is-active" : ""}" data-spoke-mod="${m.id}" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" />
          <line class="radial-pulse" style="animation-delay:${-(i * 0.28).toFixed(2)}s" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" />`
        )
        .join("");

      const nodesHtml = coords
        .map(
          ({ m, pctX, pctY, i }) => `
          <button type="button" class="radial-node icon-tile--${m.tone}${m.id === activeModId ? " is-active" : ""}"
            data-select-mod="${m.id}"
            style="left:${pctX.toFixed(2)}%;top:${pctY.toFixed(2)}%;--rdelay:${(i * 0.25).toFixed(2)}s"
            aria-label="${escapeHtml(m.name)}">
            <span class="radial-node__circle">${getIcon(m.icon)}</span>
            <span class="radial-node__name">${escapeHtml(shortName(m))}</span>
          </button>`
        )
        .join("");

      radialHub.innerHTML = `
        <div class="radial-canvas">
          <svg class="radial-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
            <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="rgba(125, 211, 252, 0.26)" stroke-width="1.6" stroke-dasharray="6 8" />
            <ellipse cx="${cx}" cy="${cy}" rx="${(rx * 0.56).toFixed(0)}" ry="${(ry * 0.56).toFixed(0)}" fill="none" stroke="rgba(125, 211, 252, 0.2)" stroke-width="1.2" />
            ${spokesSvg}
          </svg>
          <div class="radial-core" aria-label="Trung tâm nền tảng ACEO">
            <img src="assets/images/brand/logo-aceo.png" alt="Logo ACEO" width="76" height="65" />
            <span>15 Phân hệ</span>
          </div>
          ${nodesHtml}
        </div>
        <div class="radial-mobile-note">Nhấn vào từng phân hệ bên dưới để xem chi tiết luồng vận hành.</div>
      `;

      renderSpotlight(activeModId, null);
    }

    // 5c. Airy 15-Module Directory Grid
    if (grid && window.ACEO_MODULES && window.ACEO_MODULE_GROUPS) {
      let activeGroup = "all";
      if (filterWrap) {
        filterWrap.innerHTML = window.ACEO_MODULE_GROUPS.map(
          (g) => `<button type="button" class="filter-btn${g.id === "all" ? " is-active" : ""}" data-group="${g.id}" style="white-space:nowrap">${escapeHtml(g.label)}</button>`
        ).join("");
      }

      const renderGrid = () => {
        const list = activeGroup === "all" ? window.ACEO_MODULES : window.ACEO_MODULES.filter((m) => m.group === activeGroup);
        grid.innerHTML = list
          .map(
            (m) => `
            <button type="button" class="mod-card${m.id === activeModId ? " is-selected" : ""}" data-select-mod="${m.id}" data-scroll-spot="true">
              <div class="mod-card__top">
                <span class="icon-tile icon-tile--sm icon-tile--${m.tone}">${getIcon(m.icon)}</span>
                ${statusTagHtml(m)}
              </div>
              <div class="mod-card__name">${escapeHtml(m.name)}</div>
              <div class="mod-card__desc">${escapeHtml(m.shortDesc)}</div>
              <div class="mod-card__foot">
                <span>Xem quy trình</span>
                <span aria-hidden="true">→</span>
              </div>
            </button>`
          )
          .join("");
      };

      if (filterWrap) {
        filterWrap.addEventListener("click", (e) => {
          const btn = e.target.closest("[data-group]");
          if (!btn) return;
          activeGroup = btn.dataset.group;
          filterWrap.querySelectorAll("[data-group]").forEach((b) => b.classList.toggle("is-active", b === btn));
          renderGrid();
        });
      }
      renderGrid();
    }

    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-select-mod]");
      if (!trigger) return;
      const modId = trigger.dataset.selectMod;
      const scrollTarget = trigger.dataset.jumpHub === "true" ? "hub" : trigger.dataset.scrollSpot === "true" ? "spot" : null;
      renderSpotlight(modId, scrollTarget);
    });
  }

  /* 6. Verified Press & Articles */
  function initPressArticles() {
    const grid = document.querySelector("[data-press-grid]");
    if (!grid || !window.ACEO_PRESS_ARTICLES) return;
    grid.innerHTML = window.ACEO_PRESS_ARTICLES.map(
      (a) => `
      <a href="${a.url}" target="_blank" rel="noopener noreferrer" class="press-card reveal">
        <div class="press-card__media">
          <img src="${a.image}" alt="${escapeHtml(a.title)}" loading="lazy" />
        </div>
        <div class="press-card__body">
          <span class="press-card__source">${escapeHtml(a.source)}</span>
          <h3 class="press-card__title">${escapeHtml(a.title)}</h3>
          <p class="press-card__excerpt">${escapeHtml(a.excerpt)}</p>
          <span class="press-card__link">Đọc bài viết gốc <span aria-hidden="true">↗</span></span>
        </div>
      </a>`
    ).join("");
    if (typeof window.ACEO_OBSERVE_REVEALS === "function") window.ACEO_OBSERVE_REVEALS(grid);
  }

  /* 7. Subpage tinh-nang.html Illustrated Module Blueprints */
  function initModulesDetailList() {
    const container = document.querySelector("[data-modules-detail]");
    const filterWrap = document.querySelector("[data-detail-filter]");
    if (!container || !window.ACEO_MODULES) return;

    let activeGroup = "all";
    if (filterWrap && window.ACEO_MODULE_GROUPS) {
      filterWrap.innerHTML = window.ACEO_MODULE_GROUPS.map(
        (g) => `<button type="button" class="filter-btn${g.id === "all" ? " is-active" : ""}" data-dgroup="${g.id}" style="white-space:nowrap">${escapeHtml(g.label)}</button>`
      ).join("");
    }

    const renderList = () => {
      const list = activeGroup === "all" ? window.ACEO_MODULES : window.ACEO_MODULES.filter((m) => m.group === activeGroup);
      container.innerHTML = list
        .map(
          (m) => `
          <article class="detail-row reveal" id="${m.id}">
            <div>
              <div class="detail-row__head">
                <span class="icon-tile icon-tile--${m.tone}">${getIcon(m.icon)}</span>
                <span class="spotlight-kicker" style="white-space:nowrap">${escapeHtml(m.groupLabel || "Phân hệ ACEO")}</span>
                ${statusTagHtml(m)}
              </div>
              <h2 class="detail-row__title">${escapeHtml(m.title)}</h2>
              <p class="detail-row__desc">${escapeHtml(m.lead)}</p>
              <ul class="detail-row__list">
                ${m.bullets.map((b) => `<li>${CHECK_ICON}<span>${escapeHtml(b)}</span></li>`).join("")}
              </ul>
              <a href="lien-he.html?intent=khoi-dau" class="btn btn--secondary btn--sm">Nhận tư vấn phân hệ này →</a>
            </div>
            <div>
              <div class="blueprint-card">
                <div class="blueprint-card__head">
                  <span class="blueprint-card__badge">Giá trị quản trị &amp; Quy trình 4 bước</span>
                </div>
                <div class="blueprint-new" style="margin:0">
                  <span class="blueprint-new__k">✓ Giá trị quản trị mang lại</span>
                  <p>${escapeHtml(m.managementValue)}</p>
                </div>
                <div class="blueprint-steps">
                  ${(m.workflowSteps || [])
                    .map(
                      (s) => `
                      <div class="blueprint-step">
                        <span class="blueprint-step__num num">${escapeHtml(s.step)}</span>
                        <strong>${escapeHtml(s.title)}</strong>
                        <span>${escapeHtml(s.desc)}</span>
                      </div>`
                    )
                    .join("")}
                </div>
              </div>
            </div>
          </article>`
        )
        .join("");

      if (typeof window.ACEO_OBSERVE_REVEALS === "function") window.ACEO_OBSERVE_REVEALS(container);
    };

    // Support group anchor shortcuts (e.g. tinh-nang.html#van-phong / #cong-viec / #kinh-doanh / #hanh-chinh)
    const GROUP_HASH_MAP = {
      "van-phong": "office",
      "cong-viec": "work",
      "kinh-doanh": "business",
      "hanh-chinh": "admin"
    };

    const applyHashRoute = () => {
      const hash = (window.location.hash || "").replace(/^#/, "");
      if (!hash) return;
      if (GROUP_HASH_MAP[hash]) {
        activeGroup = GROUP_HASH_MAP[hash];
        if (filterWrap) {
          filterWrap.querySelectorAll("[data-dgroup]").forEach((b) => b.classList.toggle("is-active", b.dataset.dgroup === activeGroup));
        }
        renderList();
        const anchorEl = document.getElementById("danh-muc-chi-tiet") || filterWrap || container;
        if (anchorEl) {
          window.requestAnimationFrame(() => anchorEl.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" }));
        }
        return;
      }
      let targetEl = document.getElementById(hash);
      if (!targetEl && activeGroup !== "all") {
        activeGroup = "all";
        if (filterWrap) {
          filterWrap.querySelectorAll("[data-dgroup]").forEach((b) => b.classList.toggle("is-active", b.dataset.dgroup === "all"));
        }
        renderList();
        targetEl = document.getElementById(hash);
      }
      if (targetEl) {
        window.requestAnimationFrame(() => {
          targetEl.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
        });
      }
    };

    if (filterWrap) {
      filterWrap.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-dgroup]");
        if (!btn) return;
        activeGroup = btn.dataset.dgroup;
        filterWrap.querySelectorAll("[data-dgroup]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderList();
      });
    }
    renderList();
    applyHashRoute();
    window.addEventListener("hashchange", applyHashRoute);

    // Ensure Spotlight "Xem chi tiết phân hệ" switches filter to "all" if needed before scrolling
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-spotlight-detail]");
      if (!btn) return;
      const modId = btn.dataset.spotlightDetail;
      if (activeGroup !== "all") {
        activeGroup = "all";
        if (filterWrap) {
          filterWrap.querySelectorAll("[data-dgroup]").forEach((b) => b.classList.toggle("is-active", b.dataset.dgroup === "all"));
        }
        renderList();
      }
      const targetEl = document.getElementById(modId);
      if (targetEl) {
        e.preventDefault();
        window.history.replaceState(null, "", "#" + modId);
        targetEl.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      }
    });
  }

  /* 8. Cost Estimator */
  function initPricingEstimator() {
    const range = document.querySelector("[data-user-range]");
    const countEl = document.querySelector("[data-user-count]");
    const totalEl = document.querySelector("[data-user-total]");
    const subEl = document.querySelector("[data-user-sub]");
    const periodBtns = document.querySelectorAll("[data-billing-period]");
    if (!range || !countEl || !totalEl) return;

    const unit = (window.ACEO_CONFIG && window.ACEO_CONFIG.unitPriceVnd) || 70000;
    const gbPerUser = (window.ACEO_CONFIG && window.ACEO_CONFIG.storagePerUserGb) || 10;
    let months = 1;
    let currentVal = Number(range.value) * unit;
    let targetVal = currentVal;
    let animId = 0;

    const tick = () => {
      if (reducedMotion || Math.abs(targetVal - currentVal) < 800) {
        currentVal = targetVal;
        totalEl.textContent = formatVnd(currentVal);
        animId = 0;
        return;
      }
      currentVal += (targetVal - currentVal) * 0.25;
      totalEl.textContent = formatVnd(currentVal);
      animId = window.requestAnimationFrame(tick);
    };

    const update = () => {
      const users = Number(range.value) || 20;
      const totalGb = users * gbPerUser;
      targetVal = users * unit * months;
      countEl.textContent = `${users} người dùng · Tổng ${totalGb} GB lưu trữ (${gbPerUser} GB/user)`;
      if (subEl) {
        subEl.textContent =
          months === 1
            ? `Gói Tiêu chuẩn: 70.000 đồng/user/tháng × ${users} user · Trọn bộ 15 phân hệ.`
            : `Dự toán 12 tháng (${users} user × 70.000 đồng × 12 tháng) · Kèm ${totalGb} GB dung lượng.`;
      }
      if (!animId) animId = window.requestAnimationFrame(tick);
    };

    periodBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        months = Number(btn.dataset.billingPeriod) || 1;
        periodBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        update();
      });
    });

    range.addEventListener("input", update);
    totalEl.textContent = formatVnd(currentVal);
    update();
  }

  /* 9. FAQ, Policy Tabs & Forms */
  function initFaq() {
    const list = document.querySelector("[data-faq-list]");
    if (!list || !window.ACEO_FAQS) return;
    const searchInput = document.querySelector("[data-faq-search]");

    const render = (query) => {
      const q = (query || "").trim().toLowerCase();
      const items = window.ACEO_FAQS.filter((f) => !q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q));
      if (!items.length) {
        list.innerHTML = `<p style="padding:1.5rem 0;color:var(--text-muted)">Không tìm thấy câu hỏi phù hợp. Vui lòng gọi 0981 610 303 để được chuyên gia ACEO giải đáp trực tiếp.</p>`;
        return;
      }
      list.innerHTML = items
        .map(
          (f, i) => `
          <div class="faq-item${i === 0 ? " is-open" : ""}">
            <button type="button" class="faq-trigger" aria-expanded="${i === 0}">
              <span>${escapeHtml(f.question)}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
            <div class="faq-panel">${escapeHtml(f.answer)}</div>
          </div>`
        )
        .join("");

      list.querySelectorAll(".faq-trigger").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = btn.closest(".faq-item");
          btn.setAttribute("aria-expanded", String(item.classList.toggle("is-open")));
        });
      });
    };

    if (searchInput) searchInput.addEventListener("input", () => render(searchInput.value));
    render("");
  }

  function initPolicyTabs() {
    const tabs = document.querySelectorAll("[data-policy-tab]");
    const panels = document.querySelectorAll("[data-policy-panel]");
    if (!tabs.length || !panels.length) return;

    const activate = (id) => {
      const valid = Array.from(panels).some((p) => p.dataset.policyPanel === id);
      const target = valid ? id : tabs[0].dataset.policyTab;
      tabs.forEach((t) => t.classList.toggle("is-active", t.dataset.policyTab === target));
      panels.forEach((p) => p.classList.toggle("is-active", p.dataset.policyPanel === target));
    };

    tabs.forEach((t) => t.addEventListener("click", () => {
      activate(t.dataset.policyTab);
      window.history.replaceState(null, "", "#" + t.dataset.policyTab);
    }));
    activate(window.location.hash.replace("#", "") || tabs[0].dataset.policyTab);
    window.addEventListener("hashchange", () => activate(window.location.hash.replace("#", "")));
  }

  function initIntentSelect() {
    const params = new URLSearchParams(window.location.search);
    const select = document.querySelector('select[name="nhu_cau"]');
    const intent = params.get("intent");
    if (select && intent && Array.from(select.options).some((o) => o.value === intent)) {
      select.value = intent;
    }
    document.addEventListener("click", (e) => {
      const picker = e.target.closest("[data-pick-intent]");
      if (!picker || !select) return;
      const val = picker.dataset.pickIntent;
      if (val && Array.from(select.options).some((o) => o.value === val)) {
        select.value = val;
      }
    });
    const refCode = params.get("ref") || params.get("partner") || "";
    const utmSource = params.get("utm_source") || "";
    if (refCode) {
      document.querySelectorAll('input[name="ma_doi_tac"]').forEach((el) => {
        if (!el.value) el.value = refCode;
      });
    }
    if (utmSource) {
      document.querySelectorAll('input[name="nguon_khach_hang"]').forEach((el) => {
        el.value = utmSource;
      });
    }
  }

  function initForms() {
    document.querySelectorAll("[data-aceo-form]").forEach((form, index) => {
      const feedback = form.querySelector("[data-form-feedback]");
      const submitBtn = form.querySelector('button[type="submit"]');
      const config = window.ACEO_CONFIG || {};
      const usesLegacyForm = config.formAdapter === "aspnet-mvc";
      const setFeedback = (ok, msg) => {
        if (!feedback) return;
        feedback.className = `form-feedback ${ok ? "is-success" : "is-error"}`;
        feedback.textContent = msg;
      };
      let captchaInput = null;
      let refreshCaptcha = async () => {};

      if (usesLegacyForm) {
        const field = document.createElement("div");
        const captchaId = `aceo-captcha-${index}`;
        field.className = "form-field form-captcha";
        field.innerHTML = `
          <label class="form-label" for="${captchaId}">Mã xác nhận <span class="req">*</span></label>
          <div class="form-captcha__controls">
            <input id="${captchaId}" name="ma_xac_nhan" class="form-input" type="text" autocomplete="off" required />
            <img alt="Mã xác nhận đăng ký" width="150" height="35" />
            <button type="button" class="btn btn--secondary btn--sm">Lấy mã mới</button>
          </div>`;
        const grid = form.querySelector(".form-grid");
        if (grid) grid.after(field);
        else form.prepend(field);
        captchaInput = field.querySelector("input");
        const image = field.querySelector("img");
        const refreshButton = field.querySelector("button");
        let refreshing = false;
        refreshCaptcha = async () => {
          if (refreshing) return;
          refreshing = true;
          refreshButton.disabled = true;
          if (submitBtn) submitBtn.disabled = true;
          captchaInput.value = "";
          try {
            const response = await fetch(config.captchaEndpoint || "/Captcha/generateCaptchaLienHe", {
              credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" }
            });
            if (!response.ok) throw new Error("Captcha request failed");
            const filename = await response.json();
            if (typeof filename !== "string" || !filename || filename.length > 200) throw new Error("Invalid captcha image");
            image.src = "/Images_Data/SanPham/" + encodeURIComponent(filename);
          } catch (_err) {
            image.removeAttribute("src");
            setFeedback(false, "Chưa tải được mã xác nhận. Vui lòng chọn Lấy mã mới hoặc gọi Hotline 0981 610 303.");
          } finally {
            refreshing = false;
            refreshButton.disabled = false;
            if (submitBtn) submitBtn.disabled = false;
          }
        };
        refreshButton.addEventListener("click", () => refreshCaptcha());
        refreshCaptcha();
      }

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(form).entries());
        const name = (data.ho_ten || "").trim();
        const phone = (data.dien_thoai || "").trim();
        const email = (data.email || "").trim();

        if (name.length < 2) return setFeedback(false, "Vui lòng nhập họ và tên người liên hệ.");
        if (!/^(\+?84|0)[0-9\s.-]{8,14}$/.test(phone)) return setFeedback(false, "Số điện thoại chưa đúng định dạng.");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setFeedback(false, "Vui lòng nhập địa chỉ email hợp lệ.");
        if (usesLegacyForm && !captchaInput.value.trim()) return setFeedback(false, "Vui lòng nhập mã xác nhận trong hình.");

        const original = submitBtn ? submitBtn.textContent : "";
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Đang gửi yêu cầu..."; }

        try {
          const endpoint = config.formEndpoint;
          if (!endpoint) throw new Error("No form endpoint configured");
          if (usesLegacyForm) {
            const details = Object.entries(data)
              .filter(([key, value]) => !["ho_ten", "dien_thoai", "email", "ten_don_vi", "ma_xac_nhan"].includes(key) && value)
              .map(([key, value]) => `${key}: ${value}`).join("\n");
            const postData = [{
              ho_ten: name, email, dien_thoai: phone, dia_chi: data.ten_don_vi || "",
              noi_dung: details, website: data.website || "",
              so_tien: data.nhu_cau === "hop-tac" ? 1 : 0
            }];
            const body = new URLSearchParams({ PostData: JSON.stringify(postData), cap: captchaInput.value.trim() });
            const res = await fetch(endpoint, {
              method: "POST", credentials: "same-origin",
              headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8", Accept: "application/json" }, body
            });
            if (!res.ok) throw new Error("Registration request failed");
            const result = await res.json();
            if (Number(result) === -1) {
              setFeedback(false, "Mã xác nhận chưa đúng. Vui lòng nhập mã mới trong hình.");
              await refreshCaptcha();
              captchaInput.focus();
              return;
            }
            if (Number(result) !== 1) throw new Error("Registration was not accepted");
          } else {
            const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
            if (!res.ok) throw new Error("Failed");
          }
          const partnerCode = (data.ma_doi_tac || "").trim();
          const partnerMsg = partnerCode ? ` (Ghi nhận mã giới thiệu Sales Partner: ${partnerCode})` : "";
          setFeedback(true, `Cảm ơn ${name}. ACEO đã tiếp nhận thông tin${partnerMsg} và sẽ liên hệ tư vấn trực tiếp qua số ${phone} trong giờ hành chính.`);
          form.reset();
          if (usesLegacyForm) await refreshCaptcha();
        } catch (_err) {
          setFeedback(false, "Không thể gửi trực tuyến lúc này. Vui lòng gọi Hotline 0981 610 303 để được hỗ trợ ngay.");
        } finally {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = original; }
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initStoryRail();
    initPartnerMarquee();
    initHero15Orbit();
    initHeroB2BStory();
    initValueShowcase();
    initCountUps();
    initDataFlowShowcase();
    initRadial15Suite();
    initPressArticles();
    initModulesDetailList();
    initPricingEstimator();
    initFaq();
    initPolicyTabs();
    initIntentSelect();
    initForms();
  });
})();
