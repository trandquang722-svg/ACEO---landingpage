/* ACEO Landing Page — Motion controller (motion.js)
   Vanilla JS thuần, không thư viện ngoài, defer-safe, phòng thủ phần tử thiếu. */
(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const nfVI = new Intl.NumberFormat('vi-VN');

  const onReady = (fn) => {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn, { once: true });
    else fn();
  };

  /* 1. Header: thêm is-scrolled khi cuộn > 10px & thanh tiến trình cuộn mảnh */
  function initHeader() {
    const header = document.querySelector('.site-header');
    let progressBar = null;
    if (!reducedMotion) {
      progressBar = document.createElement('div');
      progressBar.className = 'scroll-progress';
      progressBar.setAttribute('aria-hidden', 'true');
      document.body.prepend(progressBar);
    }
    if (!header && !progressBar) return;
    let ticking = false;
    const sync = () => {
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 10);
      if (progressBar) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        progressBar.style.setProperty('--scroll-progress', ratio.toFixed(4));
      }
      ticking = false;
    };
    const schedule = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(sync);
      }
    };
    sync();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
  }

  /* Mega menu: disclosure desktop và accordion trong panel mobile. */
  function initMenu() {
    const header = document.querySelector('.site-header');
    const toggle = header?.querySelector('.menu-toggle');
    const menu = header?.querySelector('.header-menu');
    if (!header || !toggle || !menu) return;

    const desktop = window.matchMedia('(min-width: 1024px)');
    const entries = Array.from(menu.querySelectorAll('.nav-trigger')).map((trigger) => ({
      trigger,
      panel: document.getElementById(trigger.getAttribute('aria-controls')),
      item: trigger.closest('.nav-item'),
    })).filter((entry) => entry.panel && entry.item);
    let active = null;
    let openTimer = 0;
    let closeTimer = 0;
    let keyboardMode = false;
    let restoringFocus = false;
    let mobileOpen = false;
    let savedScroll = 0;
    const backgroundState = new Map();

    const clearTimers = () => {
      clearTimeout(openTimer);
      clearTimeout(closeTimer);
    };
    const closePanel = (returnFocus = false) => {
      clearTimers();
      if (!active) return;
      const previous = active;
      active = null;
      previous.trigger.setAttribute('aria-expanded', 'false');
      previous.panel.hidden = true;
      header.classList.remove('has-mega-open');
      if (returnFocus) {
        restoringFocus = true;
        previous.trigger.focus({ preventScroll: true });
        restoringFocus = false;
      }
    };
    const openPanel = (entry) => {
      clearTimers();
      if (active === entry) return;
      closePanel();
      active = entry;
      entry.trigger.setAttribute('aria-expanded', 'true');
      entry.panel.hidden = false;
      header.classList.toggle('has-mega-open', desktop.matches);
    };
    const scheduleClose = (entry) => {
      clearTimers();
      closeTimer = setTimeout(() => {
        if (active !== entry) return;
        if (keyboardMode && entry.item.contains(document.activeElement)) return;
        closePanel();
      }, 220);
    };
    const closeMobile = (returnFocus = true) => {
      if (!mobileOpen) return;
      closePanel();
      mobileOpen = false;
      header.classList.remove('is-menu-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Mở menu');
      root.classList.remove('menu-scroll-lock');
      root.style.removeProperty('--menu-scroll-top');
      backgroundState.forEach((wasInert, el) => { el.inert = wasInert; });
      backgroundState.clear();
      window.scrollTo({ top: savedScroll, behavior: 'instant' });
      if (returnFocus) toggle.focus({ preventScroll: true });
    };
    const openMobile = () => {
      closePanel();
      savedScroll = window.scrollY;
      root.style.setProperty('--menu-scroll-top', `${-savedScroll}px`);
      root.classList.add('menu-scroll-lock');
      Array.from(document.body.children).forEach((el) => {
        if (!(el instanceof HTMLElement) || el.contains(header) || el.matches('script, style, link')) return;
        backgroundState.set(el, el.inert);
        el.inert = true;
      });
      mobileOpen = true;
      header.classList.add('is-menu-open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Đóng menu');
      menu.querySelector('.main-nav').scrollTop = 0;
      entries[0]?.trigger.focus({ preventScroll: true });
    };

    entries.forEach((entry) => {
      entry.trigger.addEventListener('click', () => {
        if (active === entry) closePanel();
        else openPanel(entry);
      });
      entry.item.addEventListener('pointerenter', (event) => {
        if (!desktop.matches || event.pointerType !== 'mouse') return;
        clearTimers();
        openTimer = setTimeout(() => openPanel(entry), 80);
      });
      entry.item.addEventListener('pointerleave', (event) => {
        if (desktop.matches && event.pointerType === 'mouse') scheduleClose(entry);
      });
      entry.panel.addEventListener('pointerenter', (event) => {
        if (desktop.matches && event.pointerType === 'mouse') clearTimers();
      });
      entry.trigger.addEventListener('focus', () => {
        if (desktop.matches && !restoringFocus && (keyboardMode || entry.trigger.matches(':focus-visible'))) openPanel(entry);
      });
      entry.item.addEventListener('focusout', () => {
        queueMicrotask(() => {
          if (desktop.matches && active === entry && !entry.item.contains(document.activeElement)) closePanel();
        });
      });
    });

    toggle.addEventListener('click', () => {
      if (desktop.matches) return;
      if (mobileOpen) closeMobile();
      else openMobile();
    });
    header.addEventListener('click', (event) => {
      if (!event.target.closest('a[href]')) return;
      if (mobileOpen) closeMobile();
      else closePanel(true);
    });
    document.addEventListener('pointerdown', (event) => {
      keyboardMode = false;
      // Hủy cả lịch mở đang chờ khi bấm ra ngoài.
      clearTimers();
      if (active && !active.item.contains(event.target)) closePanel();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Tab') keyboardMode = true;
      if (event.key === 'Escape') {
        clearTimers();
        if (mobileOpen) {
          event.preventDefault();
          closeMobile();
        } else if (active) {
          event.preventDefault();
          closePanel(true);
        }
      }
      if (event.key !== 'Tab' || !mobileOpen) return;
      const focusable = Array.from(header.querySelectorAll('a[href], button:not([disabled])'))
        .filter((el) => el.getClientRects().length > 0);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    });
    desktop.addEventListener('change', () => {
      const focused = document.activeElement;
      const focusInMenu = menu.contains(focused);
      closePanel();
      closeMobile(false);
      if (!desktop.matches && focusInMenu) toggle.focus({ preventScroll: true });
      else if (desktop.matches && (focused === toggle || (focusInMenu && !focused.getClientRects().length))) {
        restoringFocus = true;
        entries[0]?.trigger.focus({ preventScroll: true });
        restoringFocus = false;
      }
    });
    header.classList.add('menu-ready');
  }

  /* Deep link vai trò: dùng change để giữ đồng bộ tab và hiệu ứng hiện có. */
  function initRoleLinks() {
    const section = document.getElementById('departments');
    if (!section) return;
    const roles = {
      '#vai-tro-ceo': 'department-ceo',
      '#vai-tro-ban-dieu-hanh': 'department-ban-dieu-hanh',
      '#vai-tro-quan-ly': 'department-quan-ly',
      '#vai-tro-nhan-su': 'department-nhan-su',
      '#vai-tro-tai-chinh': 'department-tai-chinh',
      '#vai-tro-nhan-vien': 'department-nhan-vien',
      '#vai-tro-ban-giam-doc': 'department-ceo',
      '#vai-tro-lanh-dao-vien': 'department-ban-dieu-hanh',
      '#vai-tro-truong-phong': 'department-quan-ly',
      '#vai-tro-kinh-doanh': 'department-kinh-doanh',
      '#vai-tro-hanh-chinh-ke-toan-kho': 'department-tai-chinh',
    };
    const selectRole = (hash) => {
      const radio = document.getElementById(roles[hash]);
      if (!radio) return;
      radio.checked = true;
      radio.dispatchEvent(new Event('change', { bubbles: true }));
      section.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    };
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !Object.hasOwn(roles, url.hash)) return;
      event.preventDefault();
      if (location.hash !== url.hash) history.pushState(null, '', url.hash);
      selectRole(url.hash);
    });
    window.addEventListener('hashchange', () => selectRole(location.hash));
    if (Object.hasOwn(roles, location.hash)) requestAnimationFrame(() => selectRole(location.hash));
  }

  /* 2. Reveal khi cuộn (stagger 50ms trong từng khối, chạy một lần) */
  function initReveal() {
    const groupSelectors = [
      'main > section:not(.hero) .section-head',
      '.hero-pillars',
      '.pain-grid',
      '.module-card-grid',
      '.value-strip',
      '.timeline-list',
      '.open-bento',
      '.method-steps',
      '.case-track',
      '.trust-grid',
      '.pricing-frame',
      '.final-cta .container',
    ];
    const targets = [];

    groupSelectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((group) => {
        const items = group.matches('.section-head, .final-cta .container')
          ? Array.from(group.children).filter((el) => !el.matches('script, style'))
          : Array.from(group.children);
        const mod = group.matches('.module-card-grid') ? 3 : group.matches('.pain-grid, .open-bento') ? 2 : 5;
        items.forEach((el, idx) => {
          el.classList.add('reveal');
          el.style.setProperty('--reveal-delay', `${(idx % mod) * 50}ms`);
          targets.push(el);
        });
      });
    });

    document.querySelectorAll('.timeline-art, .pricing-note, .b2b-flow, .service-summary-bar').forEach((el) => {
      el.classList.add('reveal');
      el.style.setProperty('--reveal-delay', '80ms');
      targets.push(el);
    });

    if (!targets.length) return;
    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-in'));
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('is-in');
        io.unobserve(el);
        const delay = parseInt(el.style.getPropertyValue('--reveal-delay'), 10) || 0;
        setTimeout(() => el.style.setProperty('--reveal-delay', '0ms'), delay + 550);
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });

    targets.forEach((el) => io.observe(el));
  }

  /* Điện thoại: thu nhỏ nguyên sơ đồ hero (khung 1160px) theo bề ngang; chạy cả khi giảm chuyển động */
  function initHubScale() {
    const hub = document.querySelector('.hero-hub');
    if (!hub) return;
    const updateHubScale = () => {
      if (window.innerWidth <= 767) {
        const w = hub.parentElement.clientWidth;
        if (w > 0) hub.style.setProperty('--hub-scale', (w / 1160).toFixed(4));
      } else {
        hub.style.removeProperty('--hub-scale');
      }
    };
    updateHubScale();
    window.addEventListener('resize', updateHubScale, { passive: true });
  }

  /* 3. Hero hub: vòng tròn trung tâm hiện trước, nguồn & 15 ứng dụng lần lượt hiện + nghiêng rất nhẹ trên desktop */
  function initHero() {
    const hubs = Array.from(document.querySelectorAll('.hero-hub'));
    if (!hubs.length) return;

    hubs.forEach((hub) => {
    const core = hub.querySelector('.hub-core');
    const sources = Array.from(hub.querySelectorAll('.hub-source'));
    const pills = Array.from(hub.querySelectorAll('.hub-pill'));
    const curvesGroup = hub.querySelector('.hub-curves');
    const dots = Array.from(hub.querySelectorAll('.hub-dots > g'));

    if (core) setTimeout(() => core.classList.add('is-in'), 50);
    setTimeout(() => hub.classList.add('is-ready'), 140);
    sources.forEach((source, i) => {
      setTimeout(() => source.classList.add('is-in'), 140 + i * 48);
    });
    pills.forEach((pill, i) => {
      setTimeout(() => pill.classList.add('is-in'), 160 + i * 32);
    });

    // Hiệu ứng luồng sáng chạy dọc đường nối & đánh sáng từng module kiểu diagram.css
    let curves = [];
    if (curvesGroup && curvesGroup.parentNode) {
      curves = Array.from(curvesGroup.children);
      const pulseGroup = curvesGroup.cloneNode(true);
      pulseGroup.setAttribute('class', 'hub-curves-pulse');
      Array.from(pulseGroup.children).forEach((el, i) => {
        el.style.animationDelay = `${(i * 0.23).toFixed(2)}s`;
      });
      curvesGroup.parentNode.insertBefore(pulseGroup, curvesGroup.nextSibling);
    }

    let hoverLock = false;
    let pulseIdx = 0;
    const setActiveNode = (idx, isHover) => {
      pills.forEach((p, i) => p.classList.toggle('is-hit', i === idx));
      curves.forEach((c, i) => c.classList.toggle('is-focus', isHover && i === idx));
      dots.forEach((d, i) => d.classList.toggle('is-focus', isHover && i === idx));
      hub.classList.toggle('has-hover', isHover);
    };

    pills.forEach((pill, i) => {
      pill.addEventListener('pointerenter', () => {
        hoverLock = true;
        setActiveNode(i, true);
      });
      pill.addEventListener('pointerleave', () => {
        hoverLock = false;
        setActiveNode(-1, false);
      });
    });

    if (pills.length) {
      setInterval(() => {
        if (hoverLock || document.hidden) return;
        setActiveNode(pulseIdx, false);
        pulseIdx = (pulseIdx + 1) % pills.length;
      }, 1700);
    }
    });
  }

  /* 4. Tab phòng ban: gạch chân trượt + quy trình 5 bước chạy sáng 1->5 lặp */
  function initDepartments(noAnim) {
    const section = document.querySelector('.departments');
    const explorer = section?.querySelector('.department-explorer');
    const tabBar = explorer?.querySelector('.department-tabs');
    if (!explorer || !tabBar) return;

    const tabs = Array.from(tabBar.querySelectorAll('[role="tab"]'));
    const radios = Array.from(explorer.querySelectorAll('input.native-tab[type="radio"]'));
    const panels = Array.from(explorer.querySelectorAll('.department-panel'));
    if (!tabs.length || tabs.length !== panels.length || tabs.length !== radios.length) return;
    radios.forEach((radio) => {
      radio.tabIndex = -1;
      radio.setAttribute('aria-hidden', 'true');
    });

    const indicator = document.createElement('span');
    indicator.className = 'tab-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    tabBar.appendChild(indicator);

    let activeIdx = Math.max(0, radios.findIndex((r) => r.checked));
    let initialized = false;
    let userStopped = false;
    let inView = false;
    let stepTimer = 0;
    let stepPaused = false;
    let currentStep = 0;

    const moveIndicator = (idx) => {
      const tab = tabs[idx];
      if (!tab) return;
      indicator.style.transform = `translateX(${tab.offsetLeft}px)`;
      indicator.style.width = `${tab.offsetWidth}px`;
    };

    const highlightStep = (panel, stepIdx) => {
      const steps = Array.from(panel.querySelectorAll('.flow-step'));
      const arrowsTop = Array.from(panel.querySelectorAll('.flow-row-top .flow-arrow'));
      const turn = panel.querySelector('.flow-turn');
      const arrowBottom = panel.querySelector('.flow-row-bottom .flow-arrow');

      steps.forEach((el, idx) => el.classList.toggle('is-running', idx === stepIdx));
      if (arrowsTop[0]) arrowsTop[0].classList.toggle('is-lit', stepIdx === 1);
      if (arrowsTop[1]) arrowsTop[1].classList.toggle('is-lit', stepIdx === 2);
      if (turn) turn.classList.toggle('is-lit', stepIdx === 3);
      if (arrowBottom) arrowBottom.classList.toggle('is-lit', stepIdx === 4);
    };

    const startStepCycle = (panel) => {
      clearInterval(stepTimer);
      if (!panel) return;
      const steps = Array.from(panel.querySelectorAll('.flow-step'));
      if (!steps.length) return;

      currentStep = 0;
      if (noAnim) {
        steps.forEach((el) => el.classList.remove('is-running'));
        return;
      }

      highlightStep(panel, currentStep);
      stepTimer = setInterval(() => {
        if (stepPaused || document.hidden) return;
        currentStep = (currentStep + 1) % steps.length;
        highlightStep(panel, currentStep);
      }, 1500);
    };

    panels.forEach((panel) => {
      const steps = Array.from(panel.querySelectorAll('.flow-step'));
      steps.forEach((step, idx) => {
        step.addEventListener('pointerenter', () => {
          stepPaused = true;
          currentStep = idx;
          highlightStep(panel, idx);
        });
        step.addEventListener('pointerleave', () => {
          stepPaused = false;
        });
      });
    });

    const revealTab = (tab) => {
      const left = tab.offsetLeft;
      const right = left + tab.offsetWidth;
      if (left < tabBar.scrollLeft) tabBar.scrollTo({ left, behavior: noAnim ? 'auto' : 'smooth' });
      else if (right > tabBar.scrollLeft + tabBar.clientWidth) {
        tabBar.scrollTo({ left: right - tabBar.clientWidth, behavior: noAnim ? 'auto' : 'smooth' });
      }
    };

    const activate = (idx) => {
      const nextIdx = ((idx % tabs.length) + tabs.length) % tabs.length;
      if (initialized && nextIdx === activeIdx) return;
      initialized = true;
      activeIdx = nextIdx;
      if (radios[activeIdx]) radios[activeIdx].checked = true;
      tabs.forEach((t, i) => {
        const isCurrent = i === activeIdx;
        t.classList.toggle('is-active', isCurrent);
        t.setAttribute('aria-selected', String(isCurrent));
        t.tabIndex = isCurrent ? 0 : -1;
      });

      panels.forEach((p, i) => {
        p.classList.remove('is-active');
        p.hidden = i !== activeIdx;
        if (i === activeIdx) {
          void p.offsetWidth;
          p.classList.add('is-active');
          startStepCycle(p);
        }
      });
      moveIndicator(activeIdx);
      revealTab(tabs[activeIdx]);
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => {
        userStopped = true;
        activate(i);
        tab.focus({ preventScroll: true });
      });
      tab.addEventListener('keydown', (event) => {
        let nextIdx;
        if (event.key === 'ArrowRight') nextIdx = (i + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') nextIdx = (i - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') nextIdx = 0;
        else if (event.key === 'End') nextIdx = tabs.length - 1;
        else if (event.key === 'Enter' || event.key === ' ') nextIdx = i;
        else return;
        event.preventDefault();
        userStopped = true;
        activate(nextIdx);
        tabs[nextIdx].focus({ preventScroll: true });
      });
    });

    // Đọc hoặc tương tác trong panel thì giữ nguyên vai trò người dùng đang xem.
    explorer.addEventListener('focusin', () => { userStopped = true; });
    explorer.addEventListener('pointerdown', () => { userStopped = true; });
    tabBar.addEventListener('wheel', () => { userStopped = true; }, { passive: true });
    explorer.addEventListener('pointerenter', () => { stepPaused = true; });
    explorer.addEventListener('pointerleave', () => { stepPaused = false; });

    radios.forEach((radio, i) => {
      radio.addEventListener('change', () => {
        if (radio.checked) {
          userStopped = true;
          activate(i);
        }
      });
    });

    activate(activeIdx);
    window.addEventListener('resize', () => moveIndicator(activeIdx));
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => moveIndicator(activeIdx));
    }

    if (noAnim) return;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting;
      }, { threshold: 0.2 }).observe(section);
    }

    setInterval(() => {
      if (inView && !userStopped && !stepPaused && !document.hidden) activate(activeIdx + 1);
    }, 9000);
  }

  /* 6. Dòng thời gian: accordion + chấm sáng + thẻ is-focus + tự chuyển 5s */
  function initTimeline(noAnim) {
    const section = document.querySelector('.day-section, #timeline');
    const entries = Array.from(section?.querySelectorAll('.time-entry') || []);
    if (!section || !entries.length) return;

    const scene = section.querySelector('.timeline-card-scene');
    const caption = section.querySelector('.scene-caption');
    const sceneCards = Array.from(scene?.querySelectorAll('.visual-card') || []);

    const stepsMeta = [
      { focus: ['.time-mail'], caption: 'Quét QR vào làm và xem ngay lịch việc đầu ngày' },
      { focus: ['.time-task'], caption: 'Triển khai công việc, phối hợp đối tác và báo cáo theo từng việc', tag: 'Phối hợp & báo cáo tức thì' },
      { focus: ['.time-document'], caption: 'Lập báo giá chuẩn và trình quản lý duyệt ngay trên điện thoại', tag: 'Duyệt đúng hạn mức' },
      { focus: ['.time-task', '.time-mail'], caption: 'Gửi yêu cầu xuất kho cho đơn hàng trên cùng một mạch dữ liệu', tag: 'Đồng bộ kinh doanh – kho' },
      { focus: ['.time-report'], caption: 'Từng việc đã báo cáo xong trong ngày, quét QR ra về gọn nhẹ', tag: 'Khép lại gọn nhẹ' },
    ];

    entries.forEach((item, i) => {
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');
      const meta = stepsMeta[i];
      if (meta?.desc && !item.querySelector('p')) {
        const p = document.createElement('p');
        p.textContent = meta.desc;
        item.appendChild(p);
      }
      if (meta?.tag && !item.querySelector('.time-tag')) {
        const tag = document.createElement('span');
        tag.className = 'time-tag';
        tag.textContent = meta.tag;
        item.appendChild(tag);
      }
    });

    let activeIdx = Math.max(0, entries.findIndex((e) => e.classList.contains('expanded')));
    let userStopped = false;
    let inView = false;

    const list = section.querySelector('.timeline-list');
    let runner = list?.querySelector('.timeline-runner');
    if (list && !runner) {
      runner = document.createElement('span');
      runner.className = 'timeline-runner';
      runner.setAttribute('aria-hidden', 'true');
      list.appendChild(runner);
    }

    const getOffsets = () => {
      const firstDot = entries[0]?.querySelector('.time-dot');
      const useDot = firstDot && firstDot.getClientRects().length > 0;
      const baseEl = useDot ? firstDot : entries[0];
      if (!baseEl) return entries.map(() => 0);
      const baseTop = baseEl.getBoundingClientRect().top;
      return entries.map((el) => {
        const target = useDot ? el.querySelector('.time-dot') : el;
        return target ? Math.max(0, target.getBoundingClientRect().top - baseTop) : 0;
      });
    };

    let stepProgress = activeIdx;
    let targetStep = null;
    let holdUntil = 0;

    const activateStep = (idx) => {
      const next = ((idx % entries.length) + entries.length) % entries.length;
      if (next === activeIdx && entries[next]?.classList.contains('expanded')) return;
      activeIdx = next;
      entries.forEach((el, i) => {
        const isCurrent = i === activeIdx;
        el.classList.toggle('expanded', isCurrent);
        el.classList.toggle('is-passed', i <= activeIdx);
        el.setAttribute('aria-expanded', String(isCurrent));
      });

      const meta = stepsMeta[activeIdx] || stepsMeta[0];
      if (scene && sceneCards.length) {
        scene.classList.add('has-focus');
        sceneCards.forEach((card) => {
          const match = meta.focus.some((sel) => card.matches(sel));
          card.classList.toggle('is-focus', match);
        });
      }
      if (caption && meta.caption) caption.textContent = meta.caption;
    };

    const progressToPx = (prog) => {
      const offsets = getOffsets();
      const maxIdx = offsets.length - 1;
      if (maxIdx <= 0) return 0;
      const clamped = Math.max(0, Math.min(maxIdx, prog));
      const i = Math.min(maxIdx - 1, Math.floor(clamped));
      const frac = clamped - i;
      return offsets[i] + (offsets[i + 1] - offsets[i]) * frac;
    };

    const select = (idx) => {
      activateStep(idx);
      targetStep = activeIdx;
    };

    entries.forEach((el, i) => {
      el.addEventListener('click', () => {
        userStopped = true;
        select(i);
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          userStopped = true;
          select(i);
        }
      });
    });

    activateStep(activeIdx);
    if (list) list.style.setProperty('--tl-progress', `${progressToPx(stepProgress).toFixed(1)}px`);

    if (noAnim) return;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entriesObs) => {
        inView = entriesObs[0].isIntersecting;
      }, { threshold: 0.25 }).observe(section);
    }

    let lastTime = performance.now();
    const secPerStep = 3.5; // Thời gian chuyển giữa mỗi khối bằng nhau (3.5 giây/khối)

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (list) {
        const maxStep = entries.length - 1;

        if (targetStep !== null) {
          const diff = targetStep - stepProgress;
          if (Math.abs(diff) < 0.01) {
            stepProgress = targetStep;
            targetStep = null;
            activateStep(Math.round(stepProgress));
          } else {
            stepProgress += diff * Math.min(1, dt * 8);
          }
          list.style.setProperty('--tl-progress', `${progressToPx(stepProgress).toFixed(1)}px`);
        } else if (inView && !userStopped && !document.hidden && maxStep > 0) {
          if (now >= holdUntil) {
            stepProgress += dt / secPerStep;
            if (stepProgress >= maxStep) {
              stepProgress = maxStep;
              activateStep(maxStep);
              holdUntil = now + 2200;
              targetStep = 0;
            } else {
              activateStep(Math.floor(stepProgress + 0.04));
            }
            list.style.setProperty('--tl-progress', `${progressToPx(stepProgress).toFixed(1)}px`);
          }
        }
      }

      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }

  /* 7. Số đếm: chạy từ 0 tới giá trị gốc (vi-VN, giữ nguyên định dạng & hậu tố) */
  function initCounters() {
    const groups = [
      { root: document.querySelector('.hero-pillars'), nodes: Array.from(document.querySelectorAll('.hero-pillars [data-count]')) },
      { root: document.querySelector('.value-strip'), nodes: Array.from(document.querySelectorAll('.value-strip .value-fact > strong')) },
    ].filter((g) => g.root && g.nodes.length);

    if (!groups.length) return;

    const buildCounters = (nodes) => nodes.map((el) => {
      const textNode = Array.from(el.childNodes).find(
        (n) => n.nodeType === Node.TEXT_NODE && /\d/.test(n.nodeValue || '')
      );
      if (!textNode) return null;
      const original = textNode.nodeValue;
      const target = el.dataset.count ? parseInt(el.dataset.count, 10) : parseInt(original.replace(/[^\d]/g, ''), 10);
      if (Number.isNaN(target)) return null;
      const pad = parseInt(el.dataset.pad || '0', 10) || 0;
      const trailingSpace = /\s+$/.exec(original)?.[0] || '';
      return { textNode, original, target, pad, trailingSpace };
    }).filter(Boolean);

    const runGroup = (counters) => {
      const t0 = performance.now();
      const duration = 950;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / duration);
        if (p >= 1) {
          counters.forEach(({ textNode, original }) => { textNode.nodeValue = original; });
          return;
        }
        const eased = easeOutCubic(p);
        counters.forEach(({ textNode, target, pad, trailingSpace }) => {
          const val = Math.round(target * eased);
          const formatted = pad > 0 ? String(val).padStart(pad, '0') : nfVI.format(val);
          textNode.nodeValue = `${formatted}${trailingSpace}`;
        });
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    groups.forEach(({ root: groupRoot, nodes }) => {
      const counters = buildCounters(nodes);
      if (!counters.length) return;
      if (!('IntersectionObserver' in window)) {
        runGroup(counters);
        return;
      }
      const io = new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        runGroup(counters);
      }, { threshold: 0.25 });
      io.observe(groupRoot);
    });
  }

  /* 8. Băng chuyền câu chuyện: nút trái/phải + kéo chuột/vuốt */
  function initCarousel(noAnim) {
    const carousel = document.querySelector('.case-carousel');
    const track = carousel?.querySelector('.case-track');
    if (!carousel || !track) return;

    const prevBtn = carousel.querySelector('.carousel-arrow.previous');
    const nextBtn = carousel.querySelector('.carousel-arrow.next');

    const getStep = () => {
      const card = track.querySelector('.case-card');
      const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 18;
      return card ? card.offsetWidth + gap : 348;
    };

    const syncArrows = () => {
      if (prevBtn) prevBtn.classList.toggle('is-disabled', track.scrollLeft <= 2);
      if (nextBtn) nextBtn.classList.toggle('is-disabled', track.scrollLeft + track.clientWidth >= track.scrollWidth - 2);
    };

    const scrollByCard = (dir) => {
      track.scrollBy({ left: dir * getStep(), behavior: noAnim ? 'auto' : 'smooth' });
    };

    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.preventDefault(); scrollByCard(-1); });
    if (nextBtn) nextBtn.addEventListener('click', (e) => { e.preventDefault(); scrollByCard(1); });

    let dragging = false;
    let moved = false;
    let startX = 0;
    let startScroll = 0;

    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startScroll = track.scrollLeft;
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 5) {
        moved = true;
        track.classList.add('is-dragging');
      }
      if (moved) track.scrollLeft = startScroll - dx;
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      track.classList.remove('is-dragging');
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    track.addEventListener('click', (e) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    }, true);

    track.addEventListener('scroll', syncArrows, { passive: true });
    window.addEventListener('resize', syncArrows);
    syncArrows();
  }

  function initRotatingHeadline() {
    const word = document.querySelector('.rotating-word');
    if (!word || reducedMotion) return;
    const phrases = ['Quản trị toàn diện', 'Vận hành thông minh', 'Tối ưu chi phí', 'Kết nối đội ngũ', 'Tăng trưởng bền vững'];
    let index = 0;
    window.setInterval(() => {
      if (document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      word.classList.add('is-changing');
      window.setTimeout(() => {
        index = (index + 1) % phrases.length;
        word.textContent = phrases[index];
        word.classList.remove('is-changing');
      }, 250);
    }, 3000);
  }

  onReady(() => {
    initRotatingHeadline();
    initHeader();
    initMenu();
    initDepartments(reducedMotion);
    initRoleLinks();
    initTimeline(reducedMotion);
    initCarousel(reducedMotion);
    initHubScale();
    if (reducedMotion) return;
    initReveal();
    initHero();
    initCounters();
  });
})();
