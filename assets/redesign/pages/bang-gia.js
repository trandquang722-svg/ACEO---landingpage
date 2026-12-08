(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const numberFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });
  const money = (value) => `${numberFormat.format(Math.round(value))}đ`;
  const byId = (id) => document.getElementById(id);
  const unitPrice = 70000;

  // motion.js observes homepage components; observe additional page panels here.
  const panels = document.querySelectorAll('[data-page-reveal]');
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08 });
    panels.forEach((panel) => observer.observe(panel));
  } else {
    panels.forEach((panel) => panel.classList.add('is-in'));
  }

  const usersInput = byId('estimate-users');
  const usersRange = byId('estimate-users-range');
  const monthsInput = byId('estimate-months');
  const trialInput = byId('estimate-trial');
  const form = byId('consult-form');
  const quoteLink = byId('estimate-quote');
  let estimate = { users: 30, months: 12, trial: true };
  let displayed = { monthly: 2100000, total: 23100000, average: 64167 };
  let animationFrame = 0;
  let announceTimer = 0;

  function renderMoney(values) {
    ['monthly', 'total', 'average'].forEach((key) => {
      byId(`estimate-${key}`).textContent = money(values[key]);
    });
    displayed = values;
  }

  function updateEstimate(animate = true) {
    const { users, months, trial } = estimate;
    const chargedMonths = Math.max(0, months - (trial ? 1 : 0));
    const monthly = users * unitPrice;
    const total = monthly * chargedMonths;
    const target = { monthly, total, average: total / users / months };
    cancelAnimationFrame(animationFrame);
    if (animate && !reducedMotion.matches) {
      const from = { ...displayed };
      const started = performance.now();
      const tick = (now) => {
        const progress = Math.min(1, (now - started) / 360);
        const eased = 1 - Math.pow(1 - progress, 3);
        const values = {};
        Object.keys(target).forEach((key) => {
          values[key] = from[key] + (target[key] - from[key]) * eased;
        });
        renderMoney(values);
        if (progress < 1) animationFrame = requestAnimationFrame(tick);
        else renderMoney(target);
      };
      animationFrame = requestAnimationFrame(tick);
    } else renderMoney(target);

    byId('estimate-breakdown').textContent = `${numberFormat.format(users)} người dùng × ${money(unitPrice)} × ${chargedMonths} tháng tính phí`;
    byId('estimate-saving').hidden = !trial;
    byId('estimate-saving').textContent = `Đã trừ 01 tháng dùng thử: ${money(monthly)}`;
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => {
      byId('estimate-announcement').textContent = `${users} người dùng, ${months} tháng sử dụng, ${chargedMonths} tháng tính phí. Chi phí tháng tiêu chuẩn ${money(monthly)}. Tổng giai đoạn ${money(total)}. Bình quân ${money(target.average)} mỗi người dùng mỗi tháng. Chưa gồm VAT; khảo sát và đào tạo báo giá riêng.`;
    }, 450);
  }

  function validateEstimateInput(input, minimum, maximum) {
    const value = input.valueAsNumber;
    const valid = Number.isInteger(value) && value >= minimum && value <= maximum;
    input.setAttribute('aria-invalid', String(!valid));
    byId(`${input.id}-error`).hidden = valid;
    return valid;
  }

  function syncNumber(input, key, maximum) {
    // Leave incomplete input editable and preserve the last valid calculation.
    if (!validateEstimateInput(input, 1, maximum)) return;
    estimate[key] = input.valueAsNumber;
    if (key === 'users') usersRange.value = input.value;
    updateEstimate();
  }

  usersInput.addEventListener('input', () => syncNumber(usersInput, 'users', 500));
  monthsInput.addEventListener('input', () => syncNumber(monthsInput, 'months', 36));
  usersRange.addEventListener('input', () => {
    usersInput.value = usersRange.value;
    syncNumber(usersInput, 'users', 500);
  });
  trialInput.addEventListener('change', () => {
    estimate.trial = trialInput.checked;
    updateEstimate();
  });
  updateEstimate(false);

  quoteLink.addEventListener('click', (event) => {
    const validUsers = validateEstimateInput(usersInput, 1, 500);
    const validMonths = validateEstimateInput(monthsInput, 1, 36);
    if (!validUsers || !validMonths) {
      event.preventDefault();
      (validUsers ? monthsInput : usersInput).focus();
      return;
    }
    clearStatus();
    byId('consult-users').value = String(estimate.users);
    byId('consult-plan').value = 'standard';
    validateField(byId('consult-users'));
    validateField(byId('consult-plan'));
    // Keep the native hash navigation and move keyboard focus without a second scroll.
    requestAnimationFrame(() => byId('consult-title').focus({ preventScroll: true }));
  });
  document.querySelectorAll('[data-select-plan]').forEach((link) => {
    link.addEventListener('click', () => {
      clearStatus();
      byId('consult-plan').value = link.dataset.selectPlan;
      validateField(byId('consult-plan'));
    });
  });

  const fields = Array.from(form.querySelectorAll('input, select, textarea'));
  function fieldError(field) {
    const value = field.value.trim();
    if (field.required && !value) {
      return {
        name: 'Vui lòng nhập họ tên người liên hệ.',
        email: 'Vui lòng nhập email công việc.',
        phone: 'Vui lòng nhập số điện thoại liên hệ.',
        company: 'Vui lòng nhập tên doanh nghiệp.',
        plan: 'Vui lòng chọn gói bạn quan tâm.',
        users: 'Vui lòng nhập số người dùng dự kiến.'
      }[field.name];
    }
    if (field.validity.tooLong) return 'Thông tin vượt quá độ dài cho phép. Vui lòng rút gọn.';
    if (field.name === 'email' && (field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
      return 'Vui lòng nhập email hợp lệ, ví dụ: ban@congty.vn.';
    }
    if (field.name === 'phone') {
      const digits = value.replace(/[\s().-]/g, '');
      if (!/^\+?[0-9]{9,15}$/.test(digits)) return 'Vui lòng nhập số điện thoại hợp lệ gồm 9–15 chữ số.';
    }
    if (field.name === 'users' && (!Number.isSafeInteger(field.valueAsNumber) || field.valueAsNumber < 1)) {
      return 'Vui lòng nhập số nguyên từ 1 người dùng trở lên.';
    }
    if (field.name === 'plan' && !['starter', 'standard', 'custom'].includes(value)) return 'Vui lòng chọn một gói trong danh sách.';
    return '';
  }

  function validateField(field) {
    const error = fieldError(field);
    const message = byId(`${field.id}-error`);
    field.setAttribute('aria-invalid', String(Boolean(error)));
    message.textContent = error;
    message.hidden = !error;
    return !error;
  }

  function clearStatus() {
    byId('consult-status').textContent = '';
    byId('consult-email-fallback').hidden = true;
  }
  fields.forEach((field) => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      clearStatus();
      if (field.hasAttribute('aria-invalid')) validateField(field);
    });
    field.addEventListener('change', () => {
      clearStatus();
      validateField(field);
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearStatus();
    const invalid = fields.filter((field) => !validateField(field));
    if (invalid.length) {
      byId('consult-status').textContent = 'Vui lòng kiểm tra các trường được đánh dấu trong biểu mẫu.';
      invalid[0].focus();
      return;
    }
    const values = Object.fromEntries(fields.map((field) => [field.name, field.value.trim()]));
    const planLabel = byId('consult-plan').selectedOptions[0].textContent;
    const subject = `Yêu cầu tư vấn ACEO — ${values.company.replace(/[\r\n]/g, ' ')}`;
    const lines = [
      'Kính gửi đội ngũ ACEO,', '',
      'Tôi muốn được tư vấn và đăng ký dùng thử ACEO.', '',
      `Họ tên: ${values.name}`, `Email công việc: ${values.email}`,
      `Số điện thoại: ${values.phone}`, `Tên doanh nghiệp: ${values.company}`,
      `Gói quan tâm: ${planLabel}`, `Số người dùng dự kiến: ${values.users}`,
      `Nhu cầu: ${values.needs || 'Chưa cung cấp'}`
    ];
    if (values.plan === 'standard' && Number(values.users) === estimate.users) {
      const chargedMonths = Math.max(0, estimate.months - (estimate.trial ? 1 : 0));
      lines.push('', 'Cấu hình ước tính tham khảo:',
        `Thời gian sử dụng: ${estimate.months} tháng`,
        `Tính 01 tháng dùng thử miễn phí: ${estimate.trial ? 'Có' : 'Không'}`,
        `Số tháng tính phí: ${chargedMonths}`,
        `Tổng phí dự kiến: ${money(estimate.users * unitPrice * chargedMonths)}`);
    }
    lines.push('', 'Mức giá chưa gồm VAT; khảo sát – đào tạo báo giá riêng.');
    const mailto = `mailto:contact@aceo.com.vn?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\r\n'))}`;
    const fallback = byId('consult-email-fallback');
    fallback.href = mailto;
    fallback.hidden = false;
    // Static site: hand off to the email application; no delivery claim or form reset.
    window.location.href = mailto;
    byId('consult-status').textContent = 'Đã mở email để gửi thông tin. Vui lòng kiểm tra nội dung và nhấn gửi trong ứng dụng email. Nếu email chưa mở, hãy dùng liên kết bên dưới hoặc liên hệ contact@aceo.com.vn.';
  });
})();
