(() => {
  'use strict';
  const form = document.getElementById('contact-form');
  if (!form) return;
  // Keep native validation available when this script is unavailable.
  form.noValidate = true;
  const byId = (id) => document.getElementById(id);
  const fields = ['name', 'phone', 'email', 'company', 'consent'].map((name) => byId(`contact-${name}`));
  const needs = Array.from(form.querySelectorAll('[name="needs"]'));
  const status = byId('contact-status');
  const fallback = byId('contact-email-fallback');
  const submit = byId('contact-submit');
  const selected = new URLSearchParams(window.location.search).get('yeu-cau');
  needs.forEach((field) => { field.checked = field.value === selected; });
  let sending = false;

  function normalizePhone(value) {
    return value.replace(/[\s().-]/g, '').replace(/^(?:\+84|0084)/, '0');
  }
  function errorFor(field) {
    if (field.name === 'consent') return field.checked ? '' : 'Vui lòng đồng ý xử lý dữ liệu để ACEO liên hệ tư vấn.';
    const value = field.value.trim();
    if (!value) return {
      name: 'Vui lòng nhập họ và tên.', phone: 'Vui lòng nhập số điện thoại.',
      email: 'Vui lòng nhập email công việc.', company: 'Vui lòng nhập tên doanh nghiệp.'
    }[field.name];
    if (value.length > field.maxLength) return 'Thông tin vượt quá độ dài cho phép.';
    if (field.name === 'phone' && !/^(?:0[35789]\d{8}|02\d{9})$/.test(normalizePhone(value))) {
      return 'Vui lòng nhập số điện thoại Việt Nam hợp lệ, ví dụ 0981 610 303 hoặc +84 981 610 303.';
    }
    if (field.name === 'email' && (field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
      return 'Vui lòng nhập email hợp lệ, ví dụ ban@congty.vn.';
    }
    return '';
  }
  function validate(field) {
    const error = errorFor(field);
    field.setAttribute('aria-invalid', String(Boolean(error)));
    const message = byId(`${field.id}-error`);
    message.textContent = error;
    message.hidden = !error;
    return !error;
  }
  fields.forEach((field) => {
    field.addEventListener('blur', () => validate(field));
    field.addEventListener('input', () => {
      if (field.hasAttribute('aria-invalid')) validate(field);
    });
    field.addEventListener('change', () => validate(field));
  });
  form.addEventListener('input', () => {
    if (!sending) { status.textContent = ''; fallback.hidden = true; }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;
    fallback.hidden = true;
    const invalid = fields.filter((field) => !validate(field));
    if (invalid.length) {
      status.textContent = 'Vui lòng kiểm tra các trường được đánh dấu.';
      invalid[0].focus();
      return;
    }
    const payload = {
      name: byId('contact-name').value.trim(),
      phone: normalizePhone(byId('contact-phone').value.trim()),
      email: byId('contact-email').value.trim(),
      company: byId('contact-company').value.trim(),
      users: byId('contact-users').value,
      needs: needs.filter((field) => field.checked).map((field) => field.value),
      notes: byId('contact-notes').value.trim(),
      consent: true,
      consentText: byId('contact-consent').closest('label').textContent.trim(),
      consentAt: new Date().toISOString(),
      source: window.location.pathname
    };
    const endpoint = form.dataset.endpoint.trim();
    if (!endpoint) {
      const labels = needs.filter((field) => field.checked).map((field) => field.closest('label').textContent.trim());
      const subject = `Yêu cầu tư vấn & Demo ACEO — ${payload.company.replace(/[\r\n]/g, ' ')}`;
      const body = [
        'Kính gửi đội ngũ ACEO,', '', `Họ và tên: ${payload.name}`,
        `Số điện thoại: ${payload.phone}`, `Email công việc: ${payload.email}`,
        `Tên doanh nghiệp: ${payload.company}`, `Số người dùng dự kiến: ${payload.users || 'Chưa chọn'}`,
        `Nhu cầu: ${labels.join(', ') || 'Trao đổi thêm khi tư vấn'}`, `Ghi chú: ${payload.notes || 'Không có'}`,
        '', payload.consentText, `Thời điểm đồng ý: ${payload.consentAt}`
      ].join('\r\n');
      fallback.href = `mailto:contact@aceo.com.vn?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      fallback.hidden = false;
      status.textContent = 'Đã chuẩn bị yêu cầu trong ứng dụng email. Vui lòng kiểm tra và nhấn Gửi để hoàn tất; ACEO chưa nhận được yêu cầu cho đến khi email được gửi. Nếu ứng dụng chưa mở, dùng liên kết bên dưới hoặc gọi hotline.';
      window.location.href = fallback.href;
      return;
    }
    sending = true;
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    status.textContent = 'Đang gửi yêu cầu…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload), signal: controller.signal
      });
      if (!response.ok) throw new Error('Request rejected');
      status.textContent = 'Đã gửi yêu cầu tư vấn tới ACEO. Chúng tôi sẽ phản hồi trong giờ làm việc.';
    } catch {
      status.textContent = 'Chưa gửi được yêu cầu. Vui lòng thử lại hoặc liên hệ contact@aceo.com.vn / 0981 610 303. Thông tin bạn nhập vẫn được giữ trong biểu mẫu.';
    } finally {
      clearTimeout(timeout);
      sending = false;
      submit.disabled = false;
      form.removeAttribute('aria-busy');
    }
  });
})();
