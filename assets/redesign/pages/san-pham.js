(() => {
  'use strict';
  const bar = document.querySelector('.product-filters');
  if (!bar) return;
  const buttons = Array.from(bar.querySelectorAll('[data-product-filter]'));
  const modules = Array.from(document.querySelectorAll('[data-product-group]'));
  const count = document.getElementById('product-count');
  function show(group) {
    let total = 0;
    modules.forEach((module) => {
      module.hidden = group !== 'all' && module.dataset.productGroup !== group;
      if (!module.hidden && module.dataset.productGroup !== 'b2b') total += 1;
    });
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.productFilter === group)));
    count.textContent = group === 'b2b' ? 'Kết nối B2B — năng lực nền tảng' : `${total} phân hệ${group === 'all' ? ' và năng lực kết nối B2B' : ''}`;
  }
  function revealAnchor() {
    const target = modules.find((module) => `#${module.id}` === window.location.hash);
    if (!target) return;
    const wasHidden = target.hidden;
    show(target.dataset.productGroup);
    if (wasHidden) target.scrollIntoView({ block: 'start' });
  }
  bar.hidden = false;
  buttons.forEach((button) => button.addEventListener('click', () => show(button.dataset.productFilter)));
  // Reveal before native anchor navigation, including a repeated click on the same hash.
  document.querySelectorAll('main a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => {
      const target = modules.find((module) => `#${module.id}` === link.getAttribute('href'));
      if (target) show(target.dataset.productGroup);
    });
  });
  window.addEventListener('hashchange', revealAnchor);
  revealAnchor();
})();
