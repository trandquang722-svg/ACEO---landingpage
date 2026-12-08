/* Trang Về ACEO — Kích hoạt hiệu ứng hiện dần (reveal) cho các khối riêng của trang.
   Phối hợp an toàn với assets/redesign/motion.js (không trùng observer, có fallback). */
(() => {
  'use strict';

  const initAboutReveal = () => {
    const nodes = Array.from(document.querySelectorAll('main .reveal:not(.is-in)'))
      .filter((el) => !el.closest('.section-head, .final-cta'));
    if (!nodes.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !('IntersectionObserver' in window)) {
      nodes.forEach((el) => el.classList.add('is-in'));
      return;
    }

    const parentCounts = new WeakMap();
    nodes.forEach((el) => {
      if (!el.style.getPropertyValue('--reveal-delay')) {
        const parent = el.parentElement;
        const idx = parent ? (parentCounts.get(parent) || 0) : 0;
        if (parent) parentCounts.set(parent, idx + 1);
        el.style.setProperty('--reveal-delay', `${Math.min(idx, 5) * 60}ms`);
      }
    });

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('is-in');
        io.unobserve(el);
        const delay = parseInt(el.style.getPropertyValue('--reveal-delay'), 10) || 0;
        setTimeout(() => el.style.setProperty('--reveal-delay', '0ms'), delay + 650);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

    nodes.forEach((el) => io.observe(el));
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAboutReveal, { once: true });
  } else {
    initAboutReveal();
  }
})();
