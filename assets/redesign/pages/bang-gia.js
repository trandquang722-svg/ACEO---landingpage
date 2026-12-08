(() => {
  'use strict';
  const byId = (id) => document.getElementById(id);
  const users = byId('estimate-users');
  const range = byId('estimate-users-range');
  const months = byId('estimate-months');
  if (!users || !range || !months) return;
  const format = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });
  const money = (value) => `${format.format(value)}đ`;

  const panels = document.querySelectorAll('[data-page-reveal]');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    panels.forEach((panel) => observer.observe(panel));
  } else panels.forEach((panel) => panel.classList.add('is-in'));

  function valid(input, maximum) {
    const value = input.valueAsNumber;
    const ok = Number.isInteger(value) && value >= 1 && value <= maximum;
    input.setAttribute('aria-invalid', String(!ok));
    byId(`${input.id}-error`).hidden = ok;
    return ok;
  }
  function render() {
    const validUsers = valid(users, 500);
    const validMonths = valid(months, 36);
    if (!validUsers || !validMonths) {
      byId('estimate-announcement').textContent = 'Dự toán đang giữ kết quả hợp lệ gần nhất. Vui lòng kiểm tra số người dùng và số tháng tính phí.';
      return;
    }
    const size = users.valueAsNumber;
    const duration = months.valueAsNumber;
    const monthly = size * 70000;
    range.value = users.value;
    byId('estimate-monthly').textContent = money(monthly);
    byId('estimate-yearly').textContent = money(monthly * 12);
    byId('estimate-storage').textContent = `${format.format(size * 10)} GB`;
    byId('estimate-total').textContent = money(monthly * duration);
    byId('estimate-breakdown').textContent = `${format.format(size)} người dùng × 70.000đ × ${duration} tháng`;
    byId('estimate-announcement').textContent = `${size} người dùng: ${money(monthly)}/tháng; ${money(monthly * 12)}/năm; ${format.format(size * 10)} GB. Tổng ${duration} tháng: ${money(monthly * duration)}. Chưa gồm VAT, ưu đãi, dịch vụ triển khai và chi phí phát sinh.`;
  }
  users.addEventListener('input', render);
  months.addEventListener('input', render);
  range.addEventListener('input', () => { users.value = range.value; render(); });
  render();
})();
