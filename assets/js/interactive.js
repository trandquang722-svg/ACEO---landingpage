/* ==========================================================================
   ACEO v7.0 Motion & Interactive Engine:
   - Hero Illustrated Stage Parallax & Living Orbit Badges
   - Interactive 7-Stage Animated Management Data Flow
   - Lark AnyCross 15-Module Circuit Hub + Live Replacement Spotlight Card
   - Ecosystem Replacement Comparison Matrix (Google Workspace / Zalo / Excel -> ACEO)
   - Filterable 15-Module Directory with Explicit "Thay thế" Mapping
   - Illustrated Workflow Blueprints for tinh-nang.html (Zero real screenshots!)
   - Transparent Cost Calculator (70.000đ/user/tháng · 10 GB/user) & Forms
   ========================================================================== */

(function () {
  "use strict";

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CHECK_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;
  const SWAP_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>`;

  function getIcon(name) {
    return (window.ACEO_ICONS && window.ACEO_ICONS[name]) || "";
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
    if (mod.status === "wip") return `<span class="status-note status-note--wip">${mod.statusLabel || "Đang hoàn thiện"}</span>`;
    if (mod.status === "analysis") return `<span class="status-note status-note--analysis">${mod.statusLabel || "Đang phân tích nghiệp vụ"}</span>`;
    return "";
  }

  /* 1. Partner Marquee */
  function initPartnerMarquee() {
    const tracks = document.querySelectorAll("[data-partners-marquee]");
    if (!tracks.length || !window.ACEO_PARTNERS) return;
    const single = window.ACEO_PARTNERS.map(
      (p) => `<div class="marquee__item"><img src="${p.logo}" alt="${escapeHtml(p.name)}" class="marquee__logo" width="32" height="32" loading="lazy" /><span class="marquee__name">${escapeHtml(p.name)}</span></div>`
    ).join("");
    tracks.forEach((t) => { t.innerHTML = single + single; });
  }

  /* 2. Hero Illustrated Stage — Smooth Mouse Depth Parallax */
  function initHeroParallax() {
    if (reducedMotion) return;
    const stage = document.querySelector("[data-hero-stage]");
    if (!stage) return;
    const art = stage.querySelector(".hero-art__img");
    const badges = stage.querySelectorAll(".hero-float");
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;

    const animate = () => {
      curX += (targetX - curX) * 0.1;
      curY += (targetY - curY) * 0.1;
      if (art) {
        art.style.transform = `translate3d(${curX * -8}px, ${curY * -6}px, 0) scale(1.02)`;
      }
      badges.forEach((b, i) => {
        const depth = (i % 2 === 0 ? 1 : -1) * (10 + i * 3);
        b.style.setProperty("--px", `${(curX * depth).toFixed(2)}px`);
        b.style.setProperty("--py", `${(curY * depth * 0.7).toFixed(2)}px`);
      });
      if (Math.abs(targetX - curX) > 0.002 || Math.abs(targetY - curY) > 0.002) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        rafId = 0;
      }
    };

    stage.addEventListener("pointermove", (e) => {
      const rect = stage.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!rafId) rafId = window.requestAnimationFrame(animate);
    });

    stage.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) rafId = window.requestAnimationFrame(animate);
    });
  }

  /* 3. Interactive Animated 7-Step Management Data Flow */
  function initDataFlowShowcase() {
    const root = document.querySelector("[data-flow-showcase]");
    if (!root) return;
    const steps = Array.from(root.querySelectorAll("[data-flow-step]"));
    const panelTitle = root.querySelector("[data-flow-title]");
    const panelDesc = root.querySelector("[data-flow-desc]");
    const panelReplace = root.querySelector("[data-flow-replace]");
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
      const current = steps[idx];
      if (panelTitle) panelTitle.textContent = current.dataset.title || "";
      if (panelDesc) panelDesc.textContent = current.dataset.desc || "";
      if (panelReplace) panelReplace.textContent = current.dataset.replace || "";
      if (progressBar) {
        const pct = steps.length > 1 ? (idx / (steps.length - 1)) * 100 : 100;
        progressBar.style.width = `${pct}%`;
      }
    };

    steps.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        paused = true;
        activate(idx);
      });
      btn.addEventListener("mouseenter", () => {
        paused = true;
        activate(idx);
      });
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

  /* 4. Ecosystem Replacement Matrix + Lark AnyCross 15-Module Hub + Spotlight + Grid */
  function initAnyCrossAnd15Suite() {
    const replaceWrap = document.querySelector("[data-ecosystem-replaces]");
    const leftWing = document.querySelector("[data-anycross-left]");
    const rightWing = document.querySelector("[data-anycross-right]");
    const spotlightEl = document.querySelector("[data-module-spotlight]");
    const filterWrap = document.querySelector("[data-modules-filter]");
    const grid = document.querySelector("[data-modules-15]");

    // 4a. Render Ecosystem Replacement Comparison Cards
    if (replaceWrap && window.ACEO_ECOSYSTEM_REPLACES) {
      replaceWrap.innerHTML = window.ACEO_ECOSYSTEM_REPLACES.map(
        (item, idx) => `
        <article class="replace-card reveal" style="--stagger:${idx}">
          <div class="replace-card__top">
            <span class="replace-card__badge">${escapeHtml(item.category)}</span>
            <div class="replace-pills">
              ${item.legacyTools.map((t) => `<span class="legacy-pill"><span class="legacy-pill__x" aria-hidden="true">×</span>${escapeHtml(t)}</span>`).join("")}
            </div>
          </div>
          <div class="replace-card__arrow" aria-hidden="true">
            <span class="replace-beam"></span>
            <span class="replace-arrow-chip">Hợp nhất trên ACEO</span>
            <span class="replace-beam"></span>
          </div>
          <div class="replace-card__bottom">
            <strong>${escapeHtml(item.aceoModules)}</strong>
            <p>${escapeHtml(item.benefit)}</p>
          </div>
        </article>`
      ).join("");
      if (typeof window.ACEO_OBSERVE_REVEALS === "function") window.ACEO_OBSERVE_REVEALS(replaceWrap);
    }

    // 4b. Module Spotlight Renderer (Replaces Product Simulator on Hub/Card click)
    let activeModId = (window.ACEO_MODULES && window.ACEO_MODULES[0] && window.ACEO_MODULES[0].id) || "email-aceo";

    const renderSpotlight = (modId, shouldScroll) => {
      if (!window.ACEO_MODULES) return;
      const mod = window.ACEO_MODULES.find((m) => m.id === modId) || window.ACEO_MODULES[0];
      activeModId = mod.id;

      document.querySelectorAll(".hub-node").forEach((n) => {
        n.classList.toggle("is-active", n.dataset.selectMod === mod.id);
      });

      if (!spotlightEl) return;
      spotlightEl.innerHTML = `
        <div class="spotlight-card is-entering">
          <div class="spotlight-card__left">
            <div class="spotlight-card__head">
              <span class="icon-tile icon-tile--${mod.tone}">${getIcon(mod.icon)}</span>
              <div>
                <div class="spotlight-card__meta">
                  <span class="spotlight-kicker">${escapeHtml(mod.replacesCategory || "Phân hệ ACEO")}</span>
                  ${statusTagHtml(mod)}
                </div>
                <h3 class="spotlight-card__title">${escapeHtml(mod.name)}</h3>
              </div>
            </div>
            <div class="spotlight-replace-banner">
              ${SWAP_ICON}
              <div>
                <span class="spotlight-replace-banner__lbl">Thay thế trực tiếp cho công cụ cũ:</span>
                <strong>${escapeHtml(mod.replacesFull || mod.replaces)}</strong>
              </div>
            </div>
            <p class="spotlight-card__lead">${escapeHtml(mod.lead)}</p>
            <div class="spotlight-value">
              <strong>Giá trị quản trị:</strong> ${escapeHtml(mod.managementValue || "")}
            </div>
          </div>

          <div class="spotlight-card__right">
            <div class="spotlight-flow__title">Luồng vận hành trên ACEO</div>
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
              <a href="tinh-nang.html#${mod.id}" class="btn btn--secondary btn--sm">Xem phân tích chi tiết →</a>
              <a href="#dang-ky" class="btn btn--primary btn--sm">Tư vấn triển khai phân hệ này</a>
            </div>
          </div>
        </div>
      `;

      if (shouldScroll) {
        spotlightEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    };

    // 4c. Lark AnyCross Circuit Hub (15 Modules around Glowing Core)
    if (leftWing && rightWing && window.ACEO_MODULES) {
      const leftMods = window.ACEO_MODULES.slice(0, 7);
      const rightMods = window.ACEO_MODULES.slice(7, 15);

      const nodeHtml = (m, idx) => `
        <button type="button" class="hub-node icon-tile--${m.tone}${m.id === activeModId ? " is-active" : ""}" data-select-mod="${m.id}" aria-label="${escapeHtml(m.name)} — Thay thế ${escapeHtml(m.replaces)}" style="background:#ffffff;--float-delay:${(idx * 0.35).toFixed(2)}s">
          ${getIcon(m.icon)}
          <span class="hub-node__tip"><strong>${escapeHtml(m.name)}</strong><br/>Thay: ${escapeHtml(m.replaces)}</span>
        </button>`;

      leftWing.innerHTML = `
        <div class="anycross-row">${leftMods.slice(0, 2).map((m, i) => nodeHtml(m, i)).join("")}</div>
        <div class="anycross-row anycross-row--offset">${leftMods.slice(2, 5).map((m, i) => nodeHtml(m, i + 2)).join("")}</div>
        <div class="anycross-row">${leftMods.slice(5, 7).map((m, i) => nodeHtml(m, i + 5)).join("")}</div>
      `;

      rightWing.innerHTML = `
        <div class="anycross-row">${rightMods.slice(0, 3).map((m, i) => nodeHtml(m, i + 1)).join("")}</div>
        <div class="anycross-row anycross-row--offset">${rightMods.slice(3, 6).map((m, i) => nodeHtml(m, i + 4)).join("")}</div>
        <div class="anycross-row">${rightMods.slice(6, 8).map((m, i) => nodeHtml(m, i + 7)).join("")}</div>
      `;

      renderSpotlight(activeModId, false);
    }

    // 4d. Filterable 15-Module Directory with Prominent "Thay thế:" Tags
    if (grid && window.ACEO_MODULES && window.ACEO_MODULE_GROUPS) {
      let activeGroup = "all";
      if (filterWrap) {
        filterWrap.innerHTML = window.ACEO_MODULE_GROUPS.map(
          (g) => `<button type="button" class="filter-btn${g.id === "all" ? " is-active" : ""}" data-group="${g.id}">${g.label}</button>`
        ).join("");
      }

      const renderGrid = () => {
        const list = activeGroup === "all" ? window.ACEO_MODULES : window.ACEO_MODULES.filter((m) => m.group === activeGroup);
        grid.innerHTML = list
          .map(
            (m) => `
            <button type="button" class="mod-card${m.id === activeModId ? " is-selected" : ""}" data-select-mod="${m.id}" data-scroll-spot="true">
              <div class="mod-card__top">
                <span class="icon-tile icon-tile--${m.tone}">${getIcon(m.icon)}</span>
                ${statusTagHtml(m)}
              </div>
              <div class="mod-card__name">${escapeHtml(m.name)}</div>
              <div class="mod-card__replaces">
                <span class="mod-card__replaces-k">Thay thế:</span>
                <span>${escapeHtml(m.replaces)}</span>
              </div>
              <div class="mod-card__desc">${escapeHtml(m.shortDesc)}</div>
              <div class="mod-card__foot">
                <span>Xem luồng giải pháp</span>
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

    // Delegate click on ANY [data-select-mod]
    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-select-mod]");
      if (!trigger) return;
      const modId = trigger.dataset.selectMod;
      const shouldScroll = trigger.dataset.scrollSpot === "true";
      renderSpotlight(modId, shouldScroll);
      document.querySelectorAll(".mod-card").forEach((c) => {
        c.classList.toggle("is-selected", c.dataset.selectMod === modId);
      });
    });
  }

  /* 5. Verified Press & Articles Renderer */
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

  /* 6. Subpage tinh-nang.html Full 15-Module Illustrated Blueprint List (ZERO real screenshots!) */
  function initModulesDetailList() {
    const container = document.querySelector("[data-modules-detail]");
    const filterWrap = document.querySelector("[data-detail-filter]");
    if (!container || !window.ACEO_MODULES) return;

    let activeGroup = "all";
    if (filterWrap && window.ACEO_MODULE_GROUPS) {
      filterWrap.innerHTML = window.ACEO_MODULE_GROUPS.map(
        (g) => `<button type="button" class="filter-btn${g.id === "all" ? " is-active" : ""}" data-dgroup="${g.id}">${g.label}</button>`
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
                <span class="mod-replace-chip">Thay thế: ${escapeHtml(m.replaces)}</span>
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
                  <span class="blueprint-card__badge">Chuyển đổi từ công cụ rời rạc</span>
                  <span class="blueprint-card__dot" aria-hidden="true"></span>
                </div>
                <div class="blueprint-compare">
                  <div class="blueprint-old">
                    <span class="blueprint-old__k">× Trước đây</span>
                    <p>${escapeHtml(m.replacesFull)}</p>
                  </div>
                  <div class="blueprint-new">
                    <span class="blueprint-new__k">✓ Trên nền tảng ACEO</span>
                    <p>${escapeHtml(m.managementValue)}</p>
                  </div>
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
  }

  /* 7. Transparent Cost Calculator (70.000đ/user/tháng · 10 GB/user) */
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

  /* 8. FAQ, Policy Tabs & Forms */
  function initFaq() {
    const list = document.querySelector("[data-faq-list]");
    if (!list || !window.ACEO_FAQS) return;
    const searchInput = document.querySelector("[data-faq-search]");

    const render = (query) => {
      const q = (query || "").trim().toLowerCase();
      const items = window.ACEO_FAQS.filter((f) => !q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q));
      if (!items.length) {
        list.innerHTML = `<p style="padding:1.5rem 0;color:var(--text-muted)">Không tìm thấy câu hỏi phù hợp. Vui lòng gọi 0981 610 303.</p>`;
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
    document.querySelectorAll("[data-aceo-form]").forEach((form) => {
      const feedback = form.querySelector("[data-form-feedback]");
      const submitBtn = form.querySelector('button[type="submit"]');

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(form).entries());
        const name = (data.ho_ten || "").trim();
        const phone = (data.dien_thoai || "").trim();
        const email = (data.email || "").trim();

        const setFeedback = (ok, msg) => {
          if (!feedback) return;
          feedback.className = `form-feedback ${ok ? "is-success" : "is-error"}`;
          feedback.textContent = msg;
        };

        if (name.length < 2) return setFeedback(false, "Vui lòng nhập họ và tên người liên hệ.");
        if (!/^(\+?84|0)[0-9\s.-]{8,14}$/.test(phone)) return setFeedback(false, "Số điện thoại chưa đúng định dạng.");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setFeedback(false, "Vui lòng nhập địa chỉ email hợp lệ.");

        const original = submitBtn ? submitBtn.textContent : "";
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Đang gửi yêu cầu..."; }

        try {
          const endpoint = window.ACEO_CONFIG && window.ACEO_CONFIG.formEndpoint;
          if (endpoint) {
            const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
            if (!res.ok) throw new Error("Failed");
          }
          const partnerCode = (data.ma_doi_tac || "").trim();
          const partnerMsg = partnerCode ? ` (Ghi nhận mã giới thiệu Sales Partner: ${partnerCode})` : "";
          setFeedback(true, `Cảm ơn ${name}. ACEO đã tiếp nhận thông tin${partnerMsg} và sẽ liên hệ tư vấn qua số ${phone}.`);
          form.reset();
        } catch (_err) {
          setFeedback(false, "Không thể gửi trực tuyến lúc này. Vui lòng gọi Hotline 0981 610 303.");
        } finally {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = original; }
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initPartnerMarquee();
    initHeroParallax();
    initDataFlowShowcase();
    initAnyCrossAnd15Suite();
    initPressArticles();
    initModulesDetailList();
    initPricingEstimator();
    initFaq();
    initPolicyTabs();
    initIntentSelect();
    initForms();
  });
})();
