/* ACEO Lark Mockup — Motion controller (motion.js)
   Vanilla JS, defer-safe, phòng thủ mọi phần tử thiếu. */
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

  /* 9. Header: thêm is-scrolled khi cuộn > 10px */
  function initHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    let ticking = false;
    const sync = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 10);
      ticking = false;
    };
    sync();
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(sync);
      }
    }, { passive: true });
  }

  /* 2. Reveal khi cuộn (stagger 60ms trong từng khối) */
  function initReveal() {
    const groupSelectors = [
      'main > section:not(.hero) .section-head',
      '.pyramid-row',
      '.value-strip',
      '.timeline-list',
      '.open-bento',
      '.case-track',
      '.implementation-grid',
      '.pricing-frame',
      '.resource-grid',
      '.final-cta .container',
    ];
    const targets = [];

    groupSelectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((group) => {
        const items = group.matches('.section-head, .final-cta .container')
          ? Array.from(group.children).filter((el) => !el.matches('script, style'))
          : Array.from(group.children);
        items.forEach((el, idx) => {
          el.classList.add('reveal');
          el.style.setProperty('--reveal-delay', `${idx * 60}ms`);
          targets.push(el);
        });
      });
    });

    document.querySelectorAll('.timeline-art, .pricing-note').forEach((el) => {
      el.classList.add('reveal');
      el.style.setProperty('--reveal-delay', '120ms');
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
        setTimeout(() => el.style.setProperty('--reveal-delay', '0ms'), delay + 650);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

    targets.forEach((el) => io.observe(el));
  }

  /* 3. Hero: bay vào spring 90ms + float 6-8s + tiến độ 0->68% + chip 1.6s + lặp 12s */
  function initHero() {
    const canvas = document.querySelector('.hero-canvas');
    if (!canvas) return;

    const rawCards = Array.from(canvas.querySelectorAll('.visual-card, .hero-icon-cluster'));
    const projectCard = canvas.querySelector('.hero-project-card');
    const cards = projectCard
      ? [projectCard, ...rawCards.filter((c) => c !== projectCard)]
      : rawCards;

    cards.forEach((card, i) => {
      const dur = (6 + ((i * 7) % 5) * 0.48).toFixed(2);
      card.style.setProperty('--float-dur', `${dur}s`);
      card.style.setProperty('--float-delay', `${i * 280}ms`);
      setTimeout(() => card.classList.add('is-in'), 120 + i * 90);
    });

    const floatStart = 120 + cards.length * 90 + 520;
    setTimeout(() => {
      cards.forEach((c) => c.classList.add('float'));
    }, floatStart);

    if (!projectCard) return;
    const progressWrap = projectCard.querySelector('.data-progress');
    const progressText = projectCard.querySelector('.progress-copy strong');
    const joinChip = projectCard.querySelector('.project-participants .chip-success, .chip-success');
    const targetPct = parseInt((progressText?.textContent || progressWrap?.style.getPropertyValue('--progress') || '68'), 10) || 68;

    let rafId = 0;
    let chipTimer = 0;
    let startTimer = 0;
    let inView = true;

    const animateProgress = (from, to, duration) => {
      cancelAnimationFrame(rafId);
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / duration);
        const val = from + (to - from) * easeOutCubic(p);
        if (progressWrap) progressWrap.style.setProperty('--progress', `${val.toFixed(1)}%`);
        if (progressText) progressText.textContent = `${Math.round(val)}%`;
        if (p < 1) rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };

    const runMiniScript = () => {
      clearTimeout(chipTimer);
      clearTimeout(startTimer);
      cancelAnimationFrame(rafId);
      if (progressWrap) progressWrap.style.setProperty('--progress', '0%');
      if (progressText) progressText.textContent = '0%';
      if (joinChip) joinChip.classList.remove('is-popped');

      startTimer = setTimeout(() => animateProgress(0, targetPct, 1150), 260);
      chipTimer = setTimeout(() => {
        if (joinChip) joinChip.classList.add('is-popped');
      }, 1600);
    };

    runMiniScript();

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting;
      }, { threshold: 0.15 }).observe(canvas);
    }

    setInterval(() => {
      if (inView && !document.hidden) runMiniScript();
    }, 12000);
  }

  /* 4. Tab phòng ban: đổi panel + gạch chân trượt + tự chuyển 6s */
  function initDepartments(noAnim) {
    const section = document.querySelector('.departments');
    const explorer = section?.querySelector('.department-explorer');
    const tabBar = explorer?.querySelector('.department-tabs');
    if (!explorer || !tabBar) return;

    const tabs = Array.from(tabBar.querySelectorAll('label, button, [role="tab"]'));
    const radios = Array.from(explorer.querySelectorAll('input.native-tab[type="radio"]'));
    const panels = Array.from(explorer.querySelectorAll('.department-panel'));
    if (!tabs.length) return;

    const indicator = document.createElement('span');
    indicator.className = 'tab-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    tabBar.appendChild(indicator);

    const fallbackCopy = [
      { title: 'Nắm toàn cảnh, không chờ tổng hợp.', bullets: ['Nắm tiến độ thực tế của từng bộ phận', 'Bút phê, phê duyệt ngay khi đang di chuyển', 'Theo dõi dòng tiền nội bộ theo hợp đồng'] },
      { title: 'Nhiều đơn vị, cùng một nhịp điều hành.', bullets: ['Chuẩn hóa luồng văn bản đến và đi', 'Điều phối lịch công tác tuần giữa các đơn vị', 'Lưu trữ hồ sơ đề tài, hợp đồng khoa học'] },
      { title: 'Rõ người, rõ hạn. Chủ động từng đầu việc.', bullets: ['Giao việc với một người chủ trì duy nhất', 'Nhận cảnh báo đầu việc sắp đến hạn', 'Báo cáo tuần kế thừa dữ liệu thực thi'] },
      { title: 'Từ cơ hội đến thu chi, liền một mạch dữ liệu.', bullets: ['Kế thừa thông tin khách hàng khi lập báo giá', 'Đối chiếu tồn khả dụng trước khi chốt đơn', 'Theo dõi hợp đồng và các mốc thanh toán'] },
      { title: 'Hồ sơ gọn gàng. Đối soát nhẹ nhàng.', bullets: ['Lưu hồ sơ tập trung, phân quyền theo vai trò', 'Tách bạch tồn thực tế và tồn khả dụng', 'Gắn thu chi nội bộ với từng mã hợp đồng'] },
    ];

    let activeIdx = Math.max(0, radios.findIndex((r) => r.checked));
    let initialized = false;
    let userStopped = false;
    let inView = false;

    const moveIndicator = (idx) => {
      const tab = tabs[idx];
      if (!tab) return;
      indicator.style.transform = `translateX(${tab.offsetLeft}px)`;
      indicator.style.width = `${tab.offsetWidth}px`;
    };

    const activate = (idx) => {
      const nextIdx = ((idx % tabs.length) + tabs.length) % tabs.length;
      if (initialized && nextIdx === activeIdx) return;
      initialized = true;
      activeIdx = nextIdx;
      if (radios[activeIdx]) radios[activeIdx].checked = true;
      tabs.forEach((t, i) => t.classList.toggle('is-active', i === activeIdx));

      if (panels.length > 1) {
        panels.forEach((p, i) => {
          p.classList.remove('is-active');
          if (i === activeIdx) {
            void p.offsetWidth;
            p.classList.add('is-active');
          }
        });
      } else if (panels.length === 1) {
        const panel = panels[0];
        const data = fallbackCopy[activeIdx] || fallbackCopy[0];
        const label = tabs[activeIdx].textContent.trim();
        const eyebrow = panel.querySelector('.eyebrow');
        const heading = panel.querySelector('h3');
        const list = panel.querySelector('.bullet-list');
        if (eyebrow) eyebrow.textContent = label.toUpperCase();
        if (heading) heading.textContent = data.title;
        if (list) list.innerHTML = data.bullets.map((b) => `<li>${b}</li>`).join('');
        panel.classList.remove('is-active');
        void panel.offsetWidth;
        panel.classList.add('is-active');
      }
      moveIndicator(activeIdx);
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => {
        userStopped = true;
        activate(i);
      });
    });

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
      }, { threshold: 0.25 }).observe(section);
    }

    setInterval(() => {
      if (inView && !userStopped && !document.hidden) activate(activeIdx + 1);
    }, 6000);
  }

  /* 5. Dòng thời gian: accordion + chấm sáng + thẻ is-focus + tự chuyển 5s */
  function initTimeline(noAnim) {
    const section = document.querySelector('.day-section, #timeline');
    const entries = Array.from(section?.querySelectorAll('.time-entry') || []);
    if (!section || !entries.length) return;

    const scene = section.querySelector('.timeline-card-scene');
    const caption = section.querySelector('.scene-caption');
    const sceneCards = Array.from(scene?.querySelectorAll('.visual-card') || []);

    const stepsMeta = [
      { focus: ['.time-mail'], caption: 'Thư, công văn thành việc' },
      { focus: ['.time-document'], caption: 'Duyệt báo giá và văn bản trực tuyến', desc: 'Lập báo giá kế thừa dữ liệu khách hàng, trình duyệt chiết khấu trực tuyến ngay trên Web hoặc App.', tag: 'Duyệt nhanh, đúng hạn mức' },
      { focus: ['.time-task'], caption: 'Chốt đơn và đối chiếu tồn kho khả dụng', desc: 'Xác nhận đơn đặt hàng liên thông kho hàng, tự động giữ tồn khả dụng theo đơn để tránh sai lệch.', tag: 'Khớp tồn kho thực tế' },
      { focus: ['.time-mail', '.time-task'], caption: 'Phối hợp dự án chung cùng đối tác', desc: 'Mời đối tác dùng ACEO vào chung luồng dự án và đầu việc; dữ liệu nội bộ của mỗi bên vẫn tách riêng.', tag: 'Kết nối doanh nghiệp mở' },
      { focus: ['.time-report'], caption: 'Báo cáo tuần tự tổng hợp từ đầu việc', desc: 'Báo cáo ngày và tuần kế thừa trực tiếp tiến độ từ đầu việc đã triển khai, sẵn sàng cho giao ban.', tag: 'Tự tổng hợp số liệu' },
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

    const select = (idx) => {
      activeIdx = ((idx % entries.length) + entries.length) % entries.length;
      entries.forEach((el, i) => {
        const isCurrent = i === activeIdx;
        el.classList.toggle('expanded', isCurrent);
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

    select(activeIdx);

    if (noAnim) return;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entriesObs) => {
        inView = entriesObs[0].isIntersecting;
      }, { threshold: 0.25 }).observe(section);
    }

    setInterval(() => {
      if (inView && !userStopped && !document.hidden) select(activeIdx + 1);
    }, 5000);
  }

  /* 6. Số đếm: 15, 10, 70.000 chạy từ 0 (vi-VN, giữ nguyên GB / đ) */
  function initCounters() {
    const strip = document.querySelector('.value-strip');
    const nodes = Array.from(strip?.querySelectorAll('.value-fact > strong') || []);
    if (!strip || !nodes.length) return;

    const counters = nodes.map((strong) => {
      const textNode = Array.from(strong.childNodes).find(
        (n) => n.nodeType === Node.TEXT_NODE && /\d/.test(n.nodeValue || '')
      );
      if (!textNode) return null;
      const raw = textNode.nodeValue;
      const target = parseInt(raw.replace(/[^\d]/g, ''), 10);
      if (Number.isNaN(target)) return null;
      const trailingSpace = /\s+$/.exec(raw)?.[0] || '';
      return { textNode, target, trailingSpace };
    }).filter(Boolean);

    if (!counters.length) return;

    const run = () => {
      const t0 = performance.now();
      const duration = 1100;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / duration);
        const eased = easeOutCubic(p);
        counters.forEach(({ textNode, target, trailingSpace }) => {
          textNode.nodeValue = `${nfVI.format(Math.round(target * eased))}${trailingSpace}`;
        });
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if (!('IntersectionObserver' in window)) {
      run();
      return;
    }

    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      run();
    }, { threshold: 0.3 });
    io.observe(strip);
  }

  /* 7. Băng chuyền câu chuyện: nút trái/phải 1 thẻ + kéo chuột/vuốt */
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

  onReady(() => {
    initDepartments(reducedMotion);
    initTimeline(reducedMotion);
    initCarousel(reducedMotion);
    if (reducedMotion) return;
    initHeader();
    initReveal();
    initHero();
    initCounters();
  });
})();
