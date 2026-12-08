/* Trang Câu chuyện triển khai & Truyền thông — Bộ lọc danh mục + Reveal an toàn
   HTML cả 12 bài viết được dựng tĩnh sẵn; JS chỉ phụ trách lọc và hiện dần khi cuộn. */
(() => {
  'use strict';

  const onReady = (fn) => {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, { once: true });
    } else {
      fn();
    }
  };

  function initRevealFallback() {
    const items = Array.from(document.querySelectorAll('.reveal:not(.is-in)'));
    if (!items.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-in'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    items.forEach((el) => io.observe(el));
  }

  function initStoryFilter() {
    const filterButtons = Array.from(document.querySelectorAll('[data-filter]'));
    const cards = Array.from(document.querySelectorAll('.story-card[data-category]'));
    const countNode = document.querySelector('[data-visible-count]');
    const headingNode = document.querySelector('[data-filter-heading]');
    const featuredSection = document.querySelector('[data-featured-section]');

    if (!filterButtons.length || !cards.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const headingByFilter = {
      all: 'Tất cả bài viết',
      'trien-khai': 'Triển khai thực tế',
      'su-kien': 'Sự kiện & truyền thông',
      'kien-thuc': 'Kiến thức quản trị',
    };

    function applyFilter(category, animate) {
      const activeCat = headingByFilter[category] ? category : 'all';

      filterButtons.forEach((btn) => {
        const isCurrent = btn.getAttribute('data-filter') === activeCat;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-pressed', String(isCurrent));
      });

      if (featuredSection) {
        featuredSection.hidden = activeCat !== 'all';
      }

      let matchedCount = 0;
      let visibleIndex = 0;

      cards.forEach((card) => {
        const cardCat = card.getAttribute('data-category');
        const matches = activeCat === 'all' || cardCat === activeCat;
        const shownInFeatured = activeCat === 'all' && featuredSection && card.hasAttribute('data-featured-card');
        const showInGrid = matches && !shownInFeatured;
        if (matches) matchedCount += 1;

        card.classList.remove('is-entering');
        card.hidden = !showInGrid;

        if (showInGrid) {
          card.classList.add('is-in');
          if (animate && !reducedMotion) {
            card.style.setProperty('--enter-delay', `${Math.min(visibleIndex, 5) * 35}ms`);
            void card.offsetWidth;
            card.classList.add('is-entering');
          }
          visibleIndex += 1;
        }
      });

      if (countNode) {
        countNode.textContent = String(matchedCount);
      }

      if (headingNode) {
        headingNode.textContent = headingByFilter[activeCat] || headingByFilter.all;
      }
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextCat = btn.getAttribute('data-filter') || 'all';
        if (btn.getAttribute('aria-pressed') === 'true') return;
        applyFilter(nextCat, true);
      });
    });

    const params = new URLSearchParams(window.location.search);
    const initialParam = params.get('nhom');
    applyFilter(initialParam, false);
  }

  onReady(() => {
    initRevealFallback();
    initStoryFilter();
  });
})();
