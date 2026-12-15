/**
 * ACEO HRM · Phân hệ Chấm công (pha 1 — giao diện).
 * Gọi động HRM.chamCong?.xxx tại thời điểm chạy; không ghi thẳng collection chấm công.
 */
(function (window) {
  'use strict';
  const H = window.HRM;
  if (!H) return;
  const { store, ui, util: u, session } = H;
  const { esc, arr, clone } = u;

  H.catalogLabels = {
    ...(H.catalogLabels || {}),
    chinh_sach_cham_cong: 'Chính sách chấm công',
    cong_trinh: 'Công trình / Dự án',
    diem_cham_cong: 'Điểm chấm công',
    ky_hieu_cong: 'Ký hiệu công',
    ca_lam_viec: 'Ca làm việc'
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const cc = () => H.chamCong;

  const DOW_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const DOW_FULL = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const FLAG_META = {
    'thieu-vao': { label: 'Thiếu giờ vào', level: 'danger' },
    'thieu-ra': { label: 'Thiếu giờ ra', level: 'danger' },
    muon: { label: 'Đi muộn', level: 'warn' },
    som: { label: 'Về sớm', level: 'warn' },
    vang: { label: 'Vắng mặt', level: 'danger' },
    'thieu-cong-trinh': { label: 'Thiếu công trình', level: 'warn' },
    'ngoai-ca': { label: 'Chấm ngoài ca', level: 'warn' }
  };
  const SOURCE_LABELS = {
    may: 'Máy chấm công',
    app: 'App GPS/WiFi',
    qr: 'Quét QR',
    tay: 'Nhập tay',
    import: 'Import CSV',
    don: 'Từ đơn từ'
  };
  const POINT_TYPES = { may: 'Máy chấm công', qr: 'Mã QR', gps: 'Vùng GPS' };
  const PROJECT_STATUS = {
    'dang-thi-cong': { label: 'Đang thi công', badge: 'da-duyet' },
    'tam-dung': { label: 'Tạm dừng', badge: 'cho-duyet' },
    'hoan-thanh': { label: 'Hoàn thành', badge: 'huy' }
  };
  const STOP_CAUSES_FALLBACK = [
    { value: 'loi-cong-ty', label: 'Lỗi của công ty', payPct: 100, hint: 'Khoản 1 Điều 99 BLLĐ: Người lao động được trả đủ tiền lương theo hợp đồng lao động.' },
    { value: 'loi-nld', label: 'Lỗi của người lao động', payPct: 0, hint: 'Khoản 2 Điều 99 BLLĐ: Người lao động không được trả lương.' },
    { value: 'khach-quan', label: 'Sự cố khách quan', payPct: null, hint: 'Khoản 3 Điều 99 BLLĐ: Tiền lương do hai bên thỏa thuận nhưng không thấp hơn lương tối thiểu vùng (14 ngày đầu).' }
  ];
  const SYMBOL_GROUP_LABELS = {
    'di-lam': 'Đi làm',
    'nghi-co-luong': 'Nghỉ có lương',
    'nghi-khong-luong': 'Nghỉ không lương',
    bhxh: 'Chế độ BHXH',
    khac: 'Khác'
  };
  const SYMBOL_SWATCHES = ['#13864F', '#0A74BB', '#0685D6', '#17B799', '#7952B3', '#BD7600', '#E53935', '#DB3543', '#64748B'];

  /* ========== HELPERS ========== */
  function defaultMonth() { return u.today().slice(0, 7); }
  function parseMonth(value) { return /^\d{4}-\d{2}$/.test(String(value || '')) ? String(value) : defaultMonth(); }
  function formatMonth(month) { const [y, m] = parseMonth(month).split('-'); return `${m}/${y}`; }
  function shiftMonth(month, delta) {
    const [y, m] = parseMonth(month).split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }
  function monthDates(month) {
    const [y, m] = parseMonth(month).split('-').map(Number);
    const last = new Date(y, m, 0).getDate();
    return Array.from({ length: last }, (_, i) => `${y}-${String(m).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`);
  }
  function weekdayShort(dateStr) { const d = u.day(dateStr); return Number.isNaN(+d) ? '' : DOW_SHORT[d.getDay()]; }
  function weekdayFull(dateStr) { const d = u.day(dateStr); return Number.isNaN(+d) ? '' : DOW_FULL[d.getDay()]; }
  function formatMinutes(min) {
    const m = Math.round(Number(min || 0));
    if (m <= 0) return '0 phút';
    const h = Math.floor(m / 60), r = m % 60;
    if (!h) return `${r} phút`;
    return r ? `${h}g ${r}p` : `${h} giờ`;
  }
  function formatHours(min) {
    const h = Math.round((Number(min || 0) / 60) * 10) / 10;
    return h > 0 ? `${u.number(h)}g` : '';
  }

  const person = id => store.get('employees', id);
  const deptName = id => store.catalog('phong_ban').find(d => d.id === id)?.name || '—';
  const workplaceName = id => store.catalog('noi_lam_viec').find(w => w.id === id)?.name || '—';
  const shiftById = id => store.catalog('ca_lam_viec').find(s => s.id === id) || null;
  const projectName = id => {
    if (!id) return '—';
    return cc()?.project?.(id)?.name || store.catalog('cong_trinh').find(p => p.id === id)?.name || '—';
  };
  const projectCode = id => {
    if (!id) return '';
    return cc()?.project?.(id)?.code || store.catalog('cong_trinh').find(p => p.id === id)?.code || '';
  };
  const pointName = id => {
    if (!id) return '—';
    return cc()?.point?.(id)?.name || store.catalog('diem_cham_cong').find(p => p.id === id)?.name || '—';
  };
  function holidayMap() {
    const map = new Map();
    arr(store.data?.calendar?.holidays).forEach(h => {
      if (typeof h === 'string') map.set(h, 'Ngày nghỉ lễ');
      else if (h?.date) map.set(h.date, h.name || 'Ngày nghỉ lễ');
    });
    return map;
  }
  function stopCauses() {
    const list = cc()?.STOP_CAUSES;
    return Array.isArray(list) && list.length ? list : STOP_CAUSES_FALLBACK;
  }
  function stopCauseLabel(value) {
    return stopCauses().find(c => c.value === value)?.label || value || '—';
  }
  function resolveSymbol(code) {
    const raw = String(code || '').trim();
    if (!raw) return { code: '', name: 'Không có công', color: 'var(--aceo-text-muted)', paidPct: 0, group: 'khac' };
    const api = cc();
    const info = api?.symbolInfo?.(raw);
    if (info && info.color && !(!raw.includes('+') && raw.endsWith('/2') && info.name === raw)) return info;
    if (!raw.includes('+') && raw.endsWith('/2')) {
      const baseInfo = api?.symbolInfo?.(raw.slice(0, -2));
      if (baseInfo && baseInfo.color) return { ...baseInfo, code: raw };
    }
    if (info && info.color) return info;
    return { code: raw, name: raw, color: 'var(--aceo-brand)', paidPct: 0, group: 'khac' };
  }
  const PLAIN_CONG_SYMBOLS = new Set(['X', 'X/2', 'V', 'V/2']);
  function daySymbolsList(day) {
    const syms = arr(day?.symbols).filter(Boolean);
    if (syms.length) return syms;
    return day?.label ? String(day.label).split('+').filter(Boolean) : [];
  }
  function hasDayCongData(day) {
    return Boolean(day && day.employed !== false && daySymbolsList(day).length > 0);
  }
  function daySymbolsDesc(day) {
    const syms = daySymbolsList(day);
    if (!syms.length) return '';
    return syms.map(s => {
      const info = resolveSymbol(s);
      return info.name && info.name !== info.code ? info.name : info.code;
    }).join(' + ');
  }
  function dayCellTooltip(day, dateStr) {
    const dow = u.day(dateStr).getDay();
    const flags = arr(day?.flags);
    const label = day?.label || '';
    const desc = label ? daySymbolsDesc(day) : '';
    const symPart = label
      ? `${label}${desc && desc !== label ? ` (${desc})` : ''} · ${u.number(day?.paid || 0)} công HL`
      : (day?.employed === false ? 'Ngoài thời gian làm việc' : day?.inProgress ? 'Đang trong ca' : day?.shift ? 'Chưa phát sinh công' : 'Không ca');
    return `${u.date(dateStr)} (${DOW_SHORT[dow]}) · ${symPart}${day?.firstIn || day?.lastOut ? ` · ${day.firstIn || '--'}–${day.lastOut || '--'}` : ''}${flags.length ? ` · ${flags.map(f => FLAG_META[f]?.label || f).join(', ')}` : ''}`;
  }
  function symbolChipHTML(code, extraClass = '') {
    const info = resolveSymbol(code);
    return `<span class="cc-sym-chip${extraClass ? ` ${extraClass}` : ''}" style="--cc-sym-c:${esc(info.color)}" title="${esc(info.code)}${info.name && info.name !== info.code ? ` — ${info.name}` : ''}">${esc(info.code)}</span>`;
  }
  function dayCellSymbolsHTML(day) {
    const syms = arr(day?.symbols).filter(Boolean);
    if (syms.length === 1) return symbolChipHTML(syms[0]);
    if (syms.length > 1) {
      return `<span class="cc-sym-wrap">${syms.slice(0, 2).map(s => symbolChipHTML(s, 'is-compact')).join('')}</span>`;
    }
    if (day?.label) return symbolChipHTML(day.label);
    return '<span class="cc-empty-dash">—</span>';
  }
  function dayCellCongHTML(day) {
    if (!hasDayCongData(day)) return '<span class="cc-empty-dash">—</span>';
    const syms = daySymbolsList(day);
    const numText = u.number(day.paid || 0);
    const isComposite = syms.length > 1;
    const showTag = isComposite || !PLAIN_CONG_SYMBOLS.has(syms[0]);
    const tagText = isComposite ? (day.label || syms.join('+')) : syms[0];
    const colorSym = syms.find(s => !PLAIN_CONG_SYMBOLS.has(s)) || syms[0];
    const info = resolveSymbol(colorSym);
    const stack = showTag && (isComposite || numText.length + tagText.length >= 5);
    return `<span class="cc-cong-chip${showTag ? ' has-tag' : ''}${stack ? ' is-stack' : ''}" style="--cc-sym-c:${esc(info.color)}"><span class="cc-cong-val">${esc(numText)}</span>${showTag ? `<span class="cc-cong-tag">${esc(tagText)}</span>` : ''}</span>`;
  }
  function dayCellContentHTML(day, mode = state.viewMode, opts = {}) {
    if (mode === 'cong') return dayCellCongHTML(day);
    if (mode === 'hours') {
      const otDay = opts.showOt === false ? 0 : (Number(day?.ot?.h150 || 0) + Number(day?.ot?.h200 || 0) + Number(day?.ot?.h300 || 0));
      return Number(day?.workedMin) > 0
        ? `<span class="cc-hours-val">${formatHours(day.workedMin)}</span>${otDay > 0 ? `<span class="cc-hours-ot">+${u.number(otDay)}g</span>` : ''}`
        : (day?.label ? symbolChipHTML(day.label, 'is-compact') : '<span class="cc-empty-dash">—</span>');
    }
    return dayCellSymbolsHTML(day);
  }
  function scopedEmployees(month) {
    const api = cc();
    if (!api?.employeesInScope) return [];
    return arr(api.employeesInScope(month));
  }
  function tryWrite(fn, successMsg) {
    try {
      const res = fn();
      if (successMsg) ui.toast(typeof successMsg === 'function' ? successMsg(res) : successMsg);
      return { ok: true, res };
    } catch (error) {
      ui.toast(error?.message || 'Thao tác không thành công.', 'error');
      return { ok: false, error };
    }
  }
  function syncHash(path, params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') qs.set(k, String(v)); });
    const next = `#/${path}${qs.toString() ? `?${qs.toString()}` : ''}`;
    if (window.location.hash !== next && window.history?.replaceState) {
      window.history.replaceState(null, '', next);
    }
  }
  function requireEngine(container, title = 'Chấm công', isSettings = false) {
    if (cc()) return true;
    if (!isSettings) ui.setHeader({ title });
    container.innerHTML = isSettings
      ? `<section class="panel panel-pad">${ui.empty('Chưa sẵn sàng dữ liệu chấm công', 'Bộ xử lý chấm công (HRM.chamCong) chưa được nạp. Vui lòng kiểm tra cấu hình hoặc tải lại trang.')}</section>`
      : `<div class="ws-content-pad"><section class="panel">${ui.empty('Chưa sẵn sàng dữ liệu chấm công', 'Bộ xử lý chấm công (HRM.chamCong) chưa được nạp. Vui lòng kiểm tra cấu hình hoặc tải lại trang.')}</section></div>`;
    return false;
  }
  function requireHR(container) {
    if (session.isHR) return true;
    container.innerHTML = `<section class="panel panel-pad">${ui.empty('Cần quyền HR / Quản trị', 'Đổi tài khoản ở góc trên phải sang vai trò HR để quản lý cài đặt chấm công.')}</section>`;
    return false;
  }

  /* ========== WORKSPACE STATE ========== */
  const state = {
    page: '',
    month: defaultMonth(),
    tab: 'tong-hop',
    search: '',
    departmentId: '',
    policyId: '',
    projectId: '',
    logSource: '',
    logPointId: '',
    missingKind: '',
    viewMode: 'cong',
    pageNum: 1,
    pageSize: 50,
    forceShowEmptyMatrix: false
  };

  function rerenderActivePage() {
    if (!window.location.hash.startsWith('#/cham-cong/')) { H.refresh(); return; }
    if (state.page === 'bang-cong') renderTimesheetPage();
    else if (state.page === 'tong-quan') renderOverviewPage();
    else if (state.page === 'canh-bao') renderAlertsPage();
    else if (state.page === 'cai-dat-chung') renderGeneralSettingsPage();
    else if (state.page === 'cai-dat-chinh-sach') renderPoliciesSettingsPage();
    else if (state.page === 'cai-dat-nghi-le') renderHolidaysSettingsPage();
    H.refresh();
  }

  /* ========== SHARED MONTH PICKER & WORKSPACE HEADER ========== */
  function openMonthPickerPopover(trigger, currentMonth, onPick) {
    let viewYear = Number(parseMonth(currentMonth).split('-')[0]);
    const nowMonth = defaultMonth();
    const pop = ui.openPopover(trigger, '', { width: 230, align: 'left', className: 'cc-month-pop' });
    function draw() {
      pop.innerHTML = `
        <div class="cc-month-pop-head">
          <button type="button" class="cc-month-btn" data-mp-yr="-1" aria-label="Năm trước">◀</button>
          <strong>Năm ${viewYear}</strong>
          <button type="button" class="cc-month-btn" data-mp-yr="1" aria-label="Năm sau">▶</button>
        </div>
        <div class="cc-month-grid">
          ${Array.from({ length: 12 }, (_, i) => {
            const val = `${viewYear}-${String(i + 1).padStart(2, '0')}`;
            return `<button type="button" class="cc-month-pick${val === currentMonth ? ' active' : ''}${val === nowMonth ? ' is-now' : ''}" data-mp-val="${val}">Thg ${i + 1}</button>`;
          }).join('')}
        </div>
        <div class="popover-foot" style="display:flex;justify-content:space-between;align-items:center">
          <button type="button" class="link-btn small" data-mp-now>Tháng hiện tại (${formatMonth(nowMonth)})</button>
        </div>
      `;
      $$('[data-mp-yr]', pop).forEach(b => { b.onclick = () => { viewYear += Number(b.dataset.mpYr); draw(); }; });
      $$('[data-mp-val]', pop).forEach(b => { b.onclick = () => { ui.closePopovers(); onPick(b.dataset.mpVal); }; });
      $('[data-mp-now]', pop).onclick = () => { ui.closePopovers(); onPick(nowMonth); };
    }
    draw();
  }

  function setupWorkspaceHeader({ title, month, onMonthChange, searchPlaceholder, searchValue, onSearch, showClosedBadge = true, rightHTML = '', bindRight }) {
    ui.setHeader({ title, searchPlaceholder: searchPlaceholder || 'Tìm theo mã, họ tên nhân sự…', searchValue, onSearch });
    const header = $('.ws-header');
    if (!header) return;
    $$('.cc-month-nav, .cc-closed-pill', header).forEach(n => n.remove());
    const titleEl = $('#ws-title', header);
    const closed = Boolean(cc()?.isClosed?.(month));
    const navHtml = `
      <div class="cc-month-nav">
        <button type="button" class="cc-month-btn" data-cc-prev-month title="Tháng trước" aria-label="Tháng trước">◀</button>
        <button type="button" class="cc-month-label" data-cc-pick-month title="Chọn tháng">${ui.icon('calendar', 'xs')}<span>${formatMonth(month)}</span>${ui.icon('down', 'xs')}</button>
        <button type="button" class="cc-month-btn" data-cc-next-month title="Tháng sau" aria-label="Tháng sau">▶</button>
      </div>
      ${showClosedBadge && closed ? '<span class="cc-closed-pill" title="Kỳ công đã chốt — dữ liệu đang được khoá">Kỳ đã chốt</span>' : ''}
    `;
    if (titleEl) titleEl.insertAdjacentHTML('afterend', navHtml);
    $('[data-cc-prev-month]', header).onclick = () => onMonthChange(shiftMonth(month, -1));
    $('[data-cc-next-month]', header).onclick = () => onMonthChange(shiftMonth(month, 1));
    $('[data-cc-pick-month]', header).onclick = e => {
      e.stopPropagation();
      openMonthPickerPopover(e.currentTarget, month, onMonthChange);
    };
    const addWrap = $('#ws-add-wrap', header);
    if (addWrap) {
      addWrap.innerHTML = rightHTML;
      bindRight?.(addWrap);
    }
  }

  function setHeaderTotal(text) {
    const totalEl = $('#ws-total');
    if (!totalEl) return;
    if (text) { totalEl.hidden = false; totalEl.textContent = text; }
    else totalEl.hidden = true;
  }

  /* ========== POPUP: XEM ↔ SỬA CHI TIẾT NGÀY ========== */
  function openDayPopup(employeeId, date, opts = {}) {
    const api = cc();
    if (!api) return ui.toast('Bộ tính công chưa sẵn sàng.', 'error');
    const month = parseMonth(opts.month || String(date || '').slice(0, 7));
    const datesList = monthDates(month);
    const empIds = arr(opts.employeeIds).length ? opts.employeeIds : scopedEmployees(month).map(e => e.id);
    if (!empIds.includes(employeeId)) empIds.unshift(employeeId);

    let curEmpId = employeeId;
    let curDate = datesList.includes(date) ? date : datesList[0];
    let isEditing = Boolean(opts.startEdit);

    const view = opts.popup || ui.recordPopup({ size: 'lg', onClose: () => opts.onClose?.() });

    function moveDate(delta) {
      const idx = datesList.indexOf(curDate) + delta;
      if (idx < 0 || idx >= datesList.length) return;
      curDate = datesList[idx];
      isEditing = false;
      render();
    }
    function movePerson(delta) {
      const idx = empIds.indexOf(curEmpId) + delta;
      if (idx < 0 || idx >= empIds.length) return;
      curEmpId = empIds[idx];
      isEditing = false;
      render();
    }

    function render() {
      const emp = person(curEmpId);
      const day = api.computeDay?.(curEmpId, curDate) || { employeeId: curEmpId, date: curDate, logs: [], flags: [], requests: [], symbols: [], label: '' };
      const closed = Boolean(day.closed || api.isClosed?.(curDate.slice(0, 7)));
      const canEdit = session.isHR && !closed;
      if (!canEdit) isEditing = false;

      const dayIdx = Math.max(0, datesList.indexOf(curDate));
      const empIdx = Math.max(0, empIds.indexOf(curEmpId));

      view.setSize('lg');
      view.setTitle(
        isEditing ? `ĐIỀU CHỈNH CÔNG NGÀY ${u.date(curDate)}` : `CHI TIẾT CÔNG NGÀY ${u.date(curDate)} (${weekdayFull(curDate)})`,
        `${emp?.code || curEmpId} · ${emp?.name || 'Nhân sự'} · ${deptName(emp?.departmentId)}`,
        `${day.label ? symbolChipHTML(day.label) : ''}${closed ? ' <span class="badge cho-duyet">Kỳ đã chốt</span>' : ''}`
      );
      view.setNav(isEditing ? null : {
        index: dayIdx,
        total: datesList.length,
        onPrev: () => moveDate(-1),
        onNext: () => moveDate(1)
      });
      view.setBack(isEditing ? { label: 'Quay lại chi tiết ngày', onClick: () => { isEditing = false; render(); } } : (opts.back || null));

      // Person switcher in header actions (only when multiple employees & not editing)
      let pNav = $('[data-cc-pnav]', view.el);
      if (!pNav) {
        pNav = document.createElement('div');
        pNav.className = 'cc-person-nav';
        pNav.dataset.ccPnav = '';
        $('[data-rp-nav]', view.el)?.before(pNav);
      }
      if (!isEditing && empIds.length > 1) {
        pNav.hidden = false;
        pNav.innerHTML = `<button type="button" class="icon-button" data-p-prev title="Nhân sự trước (↑)" aria-label="Nhân sự trước" ${empIdx <= 0 ? 'disabled' : ''}>↑</button><span class="small muted">${empIdx + 1}/${empIds.length}</span><button type="button" class="icon-button" data-p-next title="Nhân sự tiếp (↓)" aria-label="Nhân sự tiếp theo" ${empIdx >= empIds.length - 1 ? 'disabled' : ''}>↓</button>`;
        $('[data-p-prev]', pNav).onclick = () => movePerson(-1);
        $('[data-p-next]', pNav).onclick = () => movePerson(1);
      } else {
        pNav.hidden = true;
      }

      if (isEditing) {
        renderEditMode(day, emp);
      } else {
        renderViewMode(day, emp, closed, canEdit);
      }
    }

    function renderViewMode(day, emp, closed, canEdit) {
      const symInfo = resolveSymbol(day.label || arr(day.symbols)[0]);
      const ot = day.ot || {};
      const otParts = [];
      if (Number(ot.h150) > 0) otParts.push(`150%: ${u.number(ot.h150)}g`);
      if (Number(ot.h200) > 0) otParts.push(`200%: ${u.number(ot.h200)}g`);
      if (Number(ot.h300) > 0) otParts.push(`300%: ${u.number(ot.h300)}g`);
      if (Number(ot.night) > 0) otParts.push(`Đêm: ${u.number(ot.night)}g`);
      if (Number(ot.comp) > 0) otParts.push(`Đổi nghỉ bù: ${u.number(ot.comp)}g`);

      const leaveParts = [];
      if (day.leave) {
        Object.entries(day.leave).forEach(([k, v]) => {
          if (Number(v) > 0) leaveParts.push(`${k === 'O' ? 'Ô' : k}: ${u.number(v)}`);
        });
      }
      if (Number(day.ct) > 0) leaveParts.push(`CT: ${u.number(day.ct)}`);
      if (Number(day.hol) > 0) leaveParts.push(`Lễ: ${u.number(day.hol)}`);

      const logs = arr(day.logs).slice().sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')));
      const requests = arr(day.requests);
      const edits = arr(api.edits?.(curEmpId, curDate));
      const flags = arr(day.flags);

      view.setContent(`
        ${closed ? `<div class="info-banner warning">${ui.icon('info')}<span>Kỳ công tháng ${formatMonth(curDate.slice(0, 7))} đã chốt. Dữ liệu ngày công và giờ vào/ra đã bị khoá chỉnh sửa.</span></div>` : ''}
        ${day.employed === false ? `<div class="info-banner warning">${ui.icon('alert')}<span>Nhân sự không trong thời gian làm việc tại ngày ${u.date(curDate)}.</span></div>` : ''}
        <div class="cc-day-grid">
          <section class="cc-day-card">
            <div class="cc-day-card-head">
              <h3>Kết quả tính công</h3>
              ${day.label ? symbolChipHTML(day.label, 'is-lg') : '<span class="muted small">Không có ký hiệu</span>'}
            </div>
            <div class="cc-day-card-body">
              <div class="cc-kv-grid cols-3">
                <div class="cc-kv"><label>Ký hiệu</label><strong>${esc(day.label || '—')}${symInfo.name && day.label && symInfo.name !== day.label ? ` <small class="muted">(${esc(symInfo.name)})</small>` : ''}</strong></div>
                <div class="cc-kv"><label>Công thực tế</label><strong>${u.number(day.work || 0)}</strong></div>
                <div class="cc-kv"><label>Công hưởng lương</label><strong style="color:var(--aceo-brand)">${u.number(day.paid || 0)}</strong></div>
                <div class="cc-kv"><label>Giờ vào / ra</label><strong>${esc(day.firstIn || '—')} – ${esc(day.lastOut || '—')}</strong></div>
                <div class="cc-kv"><label>Giờ làm thực tế</label><span>${formatMinutes(day.workedMin)}</span></div>
                <div class="cc-kv"><label>Giờ ban đêm</label><span>${Number(day.nightMin) > 0 ? formatMinutes(day.nightMin) : '—'}</span></div>
                <div class="cc-kv"><label>Đi muộn</label><span style="${Number(day.lateMin) > 0 ? 'color:var(--aceo-warning);font-weight:600' : ''}">${Number(day.lateMin) > 0 ? `${day.lateMin} phút` : 'Không'}</span></div>
                <div class="cc-kv"><label>Về sớm</label><span style="${Number(day.earlyMin) > 0 ? 'color:var(--aceo-warning);font-weight:600' : ''}">${Number(day.earlyMin) > 0 ? `${day.earlyMin} phút` : 'Không'}</span></div>
                <div class="cc-kv"><label>Vắng trong ca</label><span>${Number(day.absentMin) > 0 ? `${day.absentMin} phút` : 'Không'}</span></div>
              </div>
              <div class="cc-kv-grid">
                <div class="cc-kv"><label>Làm thêm giờ (OT)</label><span>${otParts.length ? esc(otParts.join(' · ')) : 'Không có'}</span></div>
                <div class="cc-kv"><label>Công trình</label><span>${esc(projectName(day.projectId))}</span></div>
              </div>
              ${leaveParts.length ? `<div class="cc-kv"><label>Chi tiết nghỉ / công tác / lễ</label><span>${esc(leaveParts.join(' · '))}</span></div>` : ''}
              ${flags.length ? `<div><div class="small muted" style="margin-bottom:4px">Cảnh báo trong ngày:</div><div class="cc-flag-list">${flags.map(f => {
                const m = FLAG_META[f] || { label: f, level: 'warn' };
                return `<span class="cc-flag-pill${m.level === 'warn' ? ' is-warn' : ''}">${esc(m.label)}</span>`;
              }).join('')}</div></div>` : ''}
            </div>
          </section>

          <section class="cc-day-card">
            <div class="cc-day-card-head">
              <h3>Ca & Lịch làm việc</h3>
            </div>
            <div class="cc-day-card-body">
              <div class="cc-kv-grid">
                <div class="cc-kv"><label>Ca áp dụng</label><strong>${day.shift ? `${esc(day.shift.code)} · ${esc(day.shift.name)}` : 'Nghỉ / Không ca'}</strong></div>
                <div class="cc-kv"><label>Khung giờ ca</label><span>${day.shift ? `${esc(day.shift.start)} – ${esc(day.shift.end)}${day.shift.breakStart ? ` (nghỉ ${esc(day.shift.breakStart)}–${esc(day.shift.breakEnd)})` : ''}` : '—'}</span></div>
                <div class="cc-kv"><label>Ca dự kiến</label><span>${day.planned ? `${esc(day.planned.code)} · ${esc(day.planned.name)}` : 'Nghỉ / Không ca'}</span></div>
                <div class="cc-kv"><label>Chính sách áp dụng</label><span>${esc(day.policy?.name || '—')}</span></div>
                <div class="cc-kv"><label>Ngày nghỉ lễ</label><span>${day.holiday ? `<span class="badge cho-duyet">${esc(day.holiday.name || 'Ngày lễ')}</span>` : 'Không'}</span></div>
                <div class="cc-kv"><label>Ngừng việc</label><span>${day.stop ? `<span class="badge khong-duyet">${esc(stopCauseLabel(day.stop.cause))} · ${Number(day.stop.payPct ?? 0)}%</span>` : 'Không'}</span></div>
              </div>
            </div>
          </section>

          <section class="cc-day-card">
            <div class="cc-day-card-head">
              <h3>Giờ chấm công (${logs.length})</h3>
              ${canEdit ? `<button type="button" class="button small" data-day-add-log>${ui.icon('plus')}Thêm giờ tay</button>` : ''}
            </div>
            <div class="cc-day-card-body">
              ${logs.length ? `<div class="cc-log-list">${logs.map(l => `
                <div class="cc-log-row">
                  <span class="cc-log-time">${esc(l.time)}</span>
                  <span class="badge ${l.type === 'in' ? 'da-duyet' : 'cho-duyet'}">${l.type === 'in' ? 'Vào' : 'Ra'}</span>
                  <div class="cc-log-info">
                    <strong>${esc(SOURCE_LABELS[l.source] || l.source || 'Chấm công')}${l.pointId ? ` · ${esc(pointName(l.pointId))}` : ''}</strong>
                    <small>${l.projectId ? `Công trình: ${esc(projectName(l.projectId))}` : ''}${l.note ? `${l.projectId ? ' · ' : ''}${esc(l.note)}` : ''}</small>
                  </div>
                  ${canEdit ? `<button type="button" class="row-action tone-red" data-del-log="${esc(l.id)}" title="Xoá giờ chấm" aria-label="Xoá giờ chấm">${ui.icon('trash')}</button>` : ''}
                </div>
              `).join('')}</div>` : '<p class="muted small" style="margin:0">Chưa có dữ liệu giờ vào/ra trong ngày này.</p>'}
            </div>
          </section>

          <section class="cc-day-card">
            <div class="cc-day-card-head">
              <h3>Đơn từ ảnh hưởng (${requests.length})</h3>
              ${(session.isHR || session.isManager || curEmpId === session.employeeId) && !closed ? `<button type="button" class="button small" data-day-create-req>${ui.icon('doc')}Tạo đơn bổ sung</button>` : ''}
            </div>
            <div class="cc-day-card-body">
              ${requests.length ? `<div class="cc-log-list">${requests.map(r => `
                <a class="cc-req-link" href="#/don-tu/chi-tiet/${esc(r.id)}" data-open-req-link>
                  <div>
                    <strong style="color:var(--aceo-brand)">${esc(r.code)} · ${esc(H.donTu?.types?.[r.type]?.label || r.type)}</strong>
                    <small class="muted" style="display:block;margin-top:2px">${esc(r.description || 'Xem chi tiết đơn từ')}</small>
                  </div>
                  ${ui.badge(r.status)}
                </a>
              `).join('')}</div>` : '<p class="muted small" style="margin:0">Không có đơn từ nào ảnh hưởng tới ngày này.</p>'}
            </div>
          </section>

          <section class="cc-day-card is-full">
            <div class="cc-day-card-head">
              <h3>Lịch sử điều chỉnh công (${edits.length})</h3>
            </div>
            <div class="cc-day-card-body">
              ${edits.length ? `<div class="timeline" style="padding-top:0">${edits.map(ed => {
                const bits = [];
                if (ed.symbol) bits.push(`Ký hiệu: ${ed.symbol}`);
                if (ed.work !== undefined && ed.work !== null && ed.work !== '') bits.push(`Công: ${u.number(ed.work)}`);
                if (ed.inTime) bits.push(`Vào: ${ed.inTime}`);
                if (ed.outTime) bits.push(`Ra: ${ed.outTime}`);
                if (ed.projectId) bits.push(`Công trình: ${projectName(ed.projectId)}`);
                return `<div class="timeline-item">${ui.avatar(ed.by || ed.createdBy)}<div><p><strong>${esc(person(ed.by || ed.createdBy)?.name || 'HCNS')}</strong> · Điều chỉnh công${bits.length ? ` (${esc(bits.join(' · '))})` : ''}</p><small>${u.dateTime(ed.at || ed.createdAt)}</small>${ed.reason ? `<div class="timeline-note">Lý do: ${esc(ed.reason)}</div>` : ''}</div></div>`;
              }).join('')}</div>` : '<p class="muted small" style="margin:0">Chưa có điều chỉnh thủ công nào cho ngày này.</p>'}
            </div>
          </section>
        </div>
      `);

      view.setFooter(
        `<button type="button" class="icon-button rp-shortcuts" aria-label="Phím tắt" title="← → đổi ngày · ↑ ↓ đổi nhân sự · E điều chỉnh công · F phóng to · Esc đóng">${ui.icon('keyboard')}</button>${opts.fromMonthly ? '' : `<button type="button" class="button small" data-day-monthly>${ui.icon('calendar')}Xem cả tháng</button>`}`,
        `<button type="button" class="button" data-day-close>Đóng</button>${session.isHR ? (canEdit ? `<button type="button" class="button primary" data-day-edit>${ui.icon('edit')}Điều chỉnh công (E)</button>` : `<button type="button" class="button" disabled title="Kỳ công đã chốt">${ui.icon('edit')}Kỳ đã chốt</button>`) : ''}`
      );

      $('[data-day-close]', view.el).onclick = view.close;
      if ($('[data-day-monthly]', view.el)) $('[data-day-monthly]', view.el).onclick = () => { view.close(); openMonthlyPopup(curEmpId, curDate.slice(0, 7)); };
      if ($('[data-day-edit]', view.el)) $('[data-day-edit]', view.el).onclick = () => { isEditing = true; render(); };
      if ($('[data-day-add-log]', view.el)) $('[data-day-add-log]', view.el).onclick = () => openAddLogPopup({ employeeId: curEmpId, date: curDate, onSaved: () => { render(); opts.onChanged?.(); rerenderActivePage(); } });
      if ($('[data-day-create-req]', view.el)) $('[data-day-create-req]', view.el).onclick = () => { view.close(); H.navigate('don-tu/tao-don/checkin-out'); };
      $$('[data-open-req-link]', view.el).forEach(a => { a.onclick = () => view.close(); });
      $$('[data-del-log]', view.el).forEach(btn => {
        btn.onclick = async () => {
          const reason = await ui.confirmDialog({ title: 'Xoá bản ghi chấm công', message: 'Bản ghi sẽ bị xoá khỏi bảng công và lưu vào nhật ký hoạt động.', requireNote: true, confirmLabel: 'Xoá', danger: true });
          if (!reason) return;
          const res = tryWrite(() => api.removeLog(btn.dataset.delLog, reason), 'Đã xoá bản ghi giờ chấm.');
          if (res.ok) { render(); opts.onChanged?.(); rerenderActivePage(); }
        };
      });

      view.setShortcuts({
        e: () => { if (canEdit) { isEditing = true; render(); } },
        arrowup: () => movePerson(-1),
        arrowdown: () => movePerson(1)
      });
    }

    function renderEditMode(day) {
      const symbols = arr(api.symbols?.());
      const projects = arr(api.projects?.());
      const hasEdit = Boolean(day.edit);
      const fields = [
        {
          name: 'symbol', label: 'Ký hiệu công', type: 'select',
          options: symbols.map(s => ({ value: s.code, label: `${s.code} · ${s.name}` })),
          hint: `Để trống để tự tính lại theo giờ chấm & đơn từ (hiện tại: ${day.label || '—'}).`
        },
        { name: 'work', label: 'Số công thực tế', type: 'number', min: 0, max: 2, step: 0.25, placeholder: `Tự tính (hiện tại: ${u.number(day.work || 0)})`, hint: 'Để trống để tự tính; nhập 1, 0.5 hoặc 0 nếu muốn ấn định.' },
        { name: 'inTime', label: 'Giờ vào (điều chỉnh)', type: 'time' },
        { name: 'outTime', label: 'Giờ ra (điều chỉnh)', type: 'time' },
        { name: 'projectId', label: 'Công trình gắn với ngày công', type: 'select', full: true, options: projects.map(p => ({ value: p.id, label: `${p.code} · ${p.name}` })) },
        { name: 'reason', label: 'Lý do điều chỉnh', type: 'textarea', required: true, full: true, placeholder: 'Ghi rõ lý do điều chỉnh công (bắt buộc)…' }
      ];
      const initial = {
        symbol: hasEdit ? (day.edit.symbol || '') : '',
        work: hasEdit && day.edit.work !== undefined && day.edit.work !== null ? day.edit.work : '',
        inTime: day.edit?.inTime ?? day.firstIn ?? '',
        outTime: day.edit?.outTime ?? day.lastOut ?? '',
        projectId: day.edit?.projectId ?? day.projectId ?? '',
        reason: ''
      };
      view.setContent(`<div class="info-banner">${ui.icon('info')}<span>Điều chỉnh thủ công được ghi vào lịch sử điều chỉnh công ngày ${u.date(curDate)}. Chỉ cần nhập các trường muốn thay đổi và ghi rõ lý do.</span></div><div data-edit-form></div>`);
      const form = ui.formBuilder($('[data-edit-form]', view.el), fields, initial);
      view.setFooter(
        '',
        `<button type="button" class="button" data-edit-cancel>Huỷ</button><button type="button" class="button primary" data-edit-save>${ui.icon('check')}Lưu điều chỉnh</button>`
      );
      view.setShortcuts({});
      $('[data-edit-cancel]', view.el).onclick = () => { isEditing = false; render(); };
      $('[data-edit-save]', view.el).onclick = () => {
        const errs = form.validate();
        const v = form.values();
        if (!String(v.reason || '').trim()) errs.reason = 'Vui lòng nhập lý do điều chỉnh.';
        form.errors(errs);
        if (Object.keys(errs).length) return;
        const payload = {
          employeeId: curEmpId,
          date: curDate,
          reason: String(v.reason).trim()
        };
        if (v.symbol) payload.symbol = v.symbol;
        if (v.work !== '' && Number.isFinite(Number(v.work))) payload.work = Number(v.work);
        const timesChanged = v.inTime !== (day.firstIn || '') || v.outTime !== (day.lastOut || '') || hasEdit;
        if (timesChanged && v.inTime) payload.inTime = v.inTime;
        if (timesChanged && v.outTime) payload.outTime = v.outTime;
        if (v.projectId !== (day.projectId || '') || hasEdit) payload.projectId = v.projectId || null;

        const out = tryWrite(() => api.saveEdit(payload), 'Đã lưu điều chỉnh công.');
        if (out.ok) {
          isEditing = false;
          render();
          opts.onChanged?.();
          rerenderActivePage();
        }
      };
    }

    render();
    return view;
  }

  /* ========== POPUP: XEM CÔNG THÁNG (LỊCH + XÁC NHẬN + CHAT ACEO) ========== */
  function openMonthlyPopup(employeeId, month) {
    const api = cc();
    if (!api) return ui.toast('Bộ tính công chưa sẵn sàng.', 'error');
    let curMonth = parseMonth(month);
    const emp = person(employeeId);
    if (!emp) return ui.toast('Không tìm thấy thông tin nhân sự.', 'error');

    const view = ui.recordPopup({ size: 'xl' });
    let chatApi = null;

    function render() {
      chatApi?.destroy();
      chatApi = null;
      const rows = arr(api.computeMonth?.(curMonth, { employeeIds: [employeeId] }));
      const row = rows.find(r => r.employee?.id === employeeId) || rows[0];
      const dates = row?.dates || monthDates(curMonth);
      const totals = row?.totals || {};
      const ccInfo = totals.chuyenCan || {};
      const bal = api.balances?.(employeeId) || { leaveDays: emp.leaveQuota ?? 0, compHours: 0 };
      const confirmRec = api.timesheetRecord?.(employeeId, curMonth) || row?.confirm || null;
      const confirmedAt = confirmRec?.confirmedAt || row?.confirm?.confirmedAt || '';
      const closed = Boolean(api.isClosed?.(curMonth));
      const hols = holidayMap();
      const todayStr = u.today();

      view.setTitle(
        `BẢNG CÔNG THÁNG ${formatMonth(curMonth)} · ${emp.name.toLocaleUpperCase('vi-VN')}`,
        `${emp.code} · ${deptName(emp.departmentId)} · Chính sách: ${row?.policy?.name || api.policyFor?.(employeeId, dates[0])?.name || '—'}`,
        `${confirmedAt ? '<span class="badge da-duyet">Đã xác nhận</span>' : '<span class="badge cho-duyet">Chưa xác nhận</span>'}${closed ? ' <span class="badge huy">Kỳ đã chốt</span>' : ''}`
      );

      // Build Mon-Sun calendar grid
      const firstDow = u.day(dates[0]).getDay(); // 0=Sun..6=Sat
      const padStart = firstDow === 0 ? 6 : firstDow - 1;
      const calCells = [];
      for (let i = 0; i < padStart; i++) calCells.push('<div class="cc-cal-cell is-pad"></div>');
      dates.forEach(d => {
        const day = row?.days?.[d] || api.computeDay?.(employeeId, d) || {};
        const dow = u.day(d).getDay();
        const isHol = Boolean(day.holiday || hols.has(d));
        const isOff = dow === 0;
        const isToday = d === todayStr;
        const otDay = Number(day.ot?.h150 || 0) + Number(day.ot?.h200 || 0) + Number(day.ot?.h300 || 0);
        const cls = ['cc-cal-cell', isOff ? 'is-off' : '', isHol ? 'is-hol' : '', isToday ? 'is-today' : ''].filter(Boolean).join(' ');
        const projShort = day.projectId ? projectCode(day.projectId) : '';
        calCells.push(`
          <button type="button" class="${cls}" data-cal-date="${d}" title="${esc(dayCellTooltip(day, d))} · Bấm xem chi tiết">
            <div class="cc-cal-head">
              <span>${Number(d.slice(8))}</span>
              ${isHol ? '<span class="small" style="color:var(--aceo-warning)">Lễ</span>' : ''}
            </div>
            <div>${dayCellContentHTML(day, state.viewMode, { showOt: false })}</div>
            ${day.firstIn || day.lastOut ? `<div class="cc-cal-times">${esc(day.firstIn || '--:--')}–${esc(day.lastOut || '--:--')}</div>` : ''}
            ${otDay > 0 ? `<div class="cc-cal-meta">+${u.number(otDay)}g OT</div>` : ''}
            ${projShort ? `<div class="small muted" style="font-size:10px">${esc(projShort)}</div>` : ''}
            ${arr(day.flags).length ? '<span class="cc-dot-flag"></span>' : ''}
            ${arr(day.requests).length ? '<span class="cc-dot-req"></span>' : ''}
          </button>
        `);
      });
      const padEnd = (7 - (calCells.length % 7)) % 7;
      for (let i = 0; i < padEnd; i++) calCells.push('<div class="cc-cal-cell is-pad"></div>');

      const otDetail = [
        Number(totals.h150) > 0 ? `150%: ${u.number(totals.h150)}g` : '',
        Number(totals.h200) > 0 ? `200%: ${u.number(totals.h200)}g` : '',
        Number(totals.h300) > 0 ? `300%: ${u.number(totals.h300)}g` : '',
        Number(totals.night) > 0 ? `Đêm: ${u.number(totals.night)}g` : '',
        Number(totals.comp) > 0 ? `Nghỉ bù: ${u.number(totals.comp)}g` : ''
      ].filter(Boolean).join(' · ');

      const mainHTML = `
        <div class="cc-monthly-top">
          <div class="cell-person">
            ${ui.avatar(emp, true)}
            <div>
              <strong>${esc(emp.name)} (${esc(emp.code)})</strong>
              <small>${esc(deptName(emp.departmentId))} · ${confirmedAt ? `Đã xác nhận bảng công lúc ${u.dateTime(confirmedAt)}` : 'Nhân sự chưa xác nhận bảng công tháng này'}</small>
            </div>
          </div>
          <div class="cc-month-nav">
            <button type="button" class="cc-month-btn" data-m-prev aria-label="Tháng trước">◀</button>
            <span class="cc-month-label" style="cursor:default">${formatMonth(curMonth)}</span>
            <button type="button" class="cc-month-btn" data-m-next aria-label="Tháng sau">▶</button>
          </div>
        </div>

        <div class="cc-kpi-strip">
          <div class="cc-kpi-box">
            <label>Công hưởng lương / Chuẩn</label>
            <strong style="color:var(--aceo-brand)">${u.number(totals.paid || 0)} / ${u.number(totals.standard || 0)}</strong>
            <small>Đi làm thực tế: ${u.number(totals.work || 0)} công</small>
          </div>
          <div class="cc-kpi-box">
            <label>Nghỉ phép · Nghỉ bù · KL</label>
            <strong>${u.number(totals.P || 0)} · ${u.number(totals.NB || 0)} · ${u.number(totals.KL || 0)}</strong>
            <small>CT: ${u.number(totals.CT || 0)} · Lễ: ${u.number(totals.L || 0)} · NV: ${u.number(totals.NV || 0)}</small>
          </div>
          <div class="cc-kpi-box">
            <label>Tổng giờ làm thêm (OT)</label>
            <strong>${u.number(totals.otHours || 0)} giờ</strong>
            <small>${esc(otDetail || 'Không phát sinh OT')}</small>
          </div>
          <div class="cc-kpi-box">
            <label>Chuyên cần & Đi muộn</label>
            <strong style="color:${!ccInfo.enabled ? 'var(--aceo-text-muted)' : ccInfo.ok ? 'var(--aceo-success)' : 'var(--aceo-danger)'}">${!ccInfo.enabled ? 'Không áp dụng' : ccInfo.ok ? '✓ Đạt' : '✗ Chưa đạt'}</strong>
            <small>Muộn: ${totals.lateTimes || 0}l (${totals.lateMin || 0}p) · Sớm: ${totals.earlyTimes || 0}l (${totals.earlyMin || 0}p)${ccInfo.reason ? ` · ${esc(ccInfo.reason)}` : ''}</small>
          </div>
        </div>

        <div class="cc-balance-bar">
          <span>Quỹ phép năm còn lại: <strong>${u.number(bal.leaveDays)} ngày</strong></span>
          <span>Quỹ giờ nghỉ bù còn lại: <strong>${u.number(bal.compHours)} giờ</strong></span>
          ${Number(totals.missing) > 0 ? `<span style="color:var(--aceo-danger)">Thiếu chấm trong tháng: <strong>${totals.missing} ngày</strong></span>` : ''}
        </div>

        <div class="cc-cal-grid">
          ${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => `<div class="cc-cal-dow">${d}</div>`).join('')}
          ${calCells.join('')}
        </div>
        <p class="small muted" style="margin:8px 0 0">Bấm vào từng ngày trên lịch để xem chi tiết giờ chấm, đơn từ hoặc điều chỉnh công.</p>
      `;

      view.setContent(`<div class="rp-split"><div class="rp-main">${mainHTML}</div><aside class="rp-side" data-cc-chat></aside></div>`);

      const chatEl = $('[data-cc-chat]', view.el);
      const liveRec = confirmRec?.id ? store.get('timesheetConfirms', confirmRec.id) : null;
      if (liveRec) {
        chatApi = ui.chatPanel(chatEl, {
          entity: 'timesheetConfirms',
          id: liveRec.id,
          title: `Trao đổi bảng công ${formatMonth(curMonth)} · ${emp.name}`
        });
      } else {
        chatEl.innerHTML = `<div style="padding:16px">${ui.empty('Chưa khởi tạo luồng trao đổi', 'Bản ghi xác nhận bảng công (timesheetConfirms) chưa tồn tại cho tháng này.')}</div>`;
      }

      const canConfirm = !confirmedAt && (employeeId === session.employeeId || session.isHR);
      view.setFooter(
        `<span class="small muted">Bảng công hiển thị ngày công & giờ làm (không hiển thị tiền lương).</span>`,
        `<button type="button" class="button" data-m-close>Đóng</button>${canConfirm ? `<button type="button" class="button success" data-m-confirm>${ui.icon('approve')}Xác nhận bảng công</button>` : (confirmedAt ? `<span class="badge da-duyet">✓ Đã xác nhận ${u.dateTime(confirmedAt)}</span>` : '')}`
      );

      $('[data-m-close]', view.el).onclick = view.close;
      $('[data-m-prev]', view.el).onclick = () => { curMonth = shiftMonth(curMonth, -1); render(); };
      $('[data-m-next]', view.el).onclick = () => { curMonth = shiftMonth(curMonth, 1); render(); };
      if ($('[data-m-confirm]', view.el)) {
        $('[data-m-confirm]', view.el).onclick = () => {
          const res = tryWrite(() => api.confirmTimesheet(employeeId, curMonth), `Đã xác nhận bảng công tháng ${formatMonth(curMonth)}.`);
          if (res.ok) { render(); rerenderActivePage(); }
        };
      }
      $$('[data-cal-date]', view.el).forEach(btn => {
        btn.onclick = () => openDayPopup(employeeId, btn.dataset.calDate, { month: curMonth, employeeIds: [employeeId], fromMonthly: true, onChanged: () => { if (view.el.isConnected) render(); } });
      });
    }

    render();
    return view;
  }

  /* ========== POPUP: CHI TIẾT CÔNG TRÌNH TRONG THÁNG ========== */
  function openProjectDetailPopup(summaryItem, month) {
    const api = cc();
    if (!api || !summaryItem?.project) return;
    const proj = summaryItem.project;
    const st = PROJECT_STATUS[proj.status] || { label: proj.status || '—', badge: 'huy' };
    const closed = Boolean(api.isClosed?.(month));
    const view = ui.recordPopup({ size: 'lg' });

    function render() {
      const fresh = arr(api.projectSummary?.(month)).find(x => x.project?.id === proj.id) || summaryItem;
      const scopeIds = new Set(scopedEmployees(month).map(e => e.id));
      const people = arr(fresh.people).filter(p => session.isHR || scopeIds.has(p.employee?.id));
      const stops = arr(api.stopWorks?.(month)).filter(s => s.projectId === proj.id);

      view.setTitle(`CÔNG TRÌNH ${proj.code} · ${proj.name.toLocaleUpperCase('vi-VN')}`, `Tháng ${formatMonth(month)} · Chỉ huy trưởng: ${person(proj.managerId)?.name || '—'}`, ui.badge(st.badge, st.label));
      view.setContent(`
        <div class="cc-kv-grid cols-3" style="margin-bottom:14px">
          <div class="cc-kv"><label>Địa điểm</label><span>${esc(proj.address || '—')}</span></div>
          <div class="cc-kv"><label>Số nhân sự tham gia</label><strong>${people.length} người</strong></div>
          <div class="cc-kv"><label>Tổng ngày công trong tháng</label><strong style="color:var(--aceo-brand)">${u.number(fresh.totalWork || 0)} công</strong></div>
        </div>
        <h3 style="margin:0 0 8px;text-transform:uppercase;font-size:12px;color:var(--aceo-brand)">Nhân sự chấm công tại công trình (${people.length})</h3>
        <div class="panel" style="margin-bottom:16px">
          <div class="table-scroll">
            <table class="dense-table">
              <thead><tr><th class="stt-cell">STT</th><th>Mã NV</th><th>Nhân sự</th><th>Phòng ban</th><th>Ngày có mặt</th><th>Tổng công</th><th class="row-actions-cell">THAO TÁC</th></tr></thead>
              <tbody>
                ${people.map((p, i) => `
                  <tr>
                    <td class="stt-cell">${i + 1}</td>
                    <td>${esc(p.employee?.code || '')}</td>
                    <td><div class="cell-person">${ui.avatar(p.employee)}<span><strong>${esc(p.employee?.name || '')}</strong></span></div></td>
                    <td>${esc(deptName(p.employee?.departmentId))}</td>
                    <td>${u.number(p.days || 0)} ngày</td>
                    <td><strong style="color:var(--aceo-brand)">${u.number(p.work || 0)}</strong></td>
                    <td class="row-actions-cell"><div class="row-actions"><button type="button" class="row-action tone-blue" data-p-monthly="${esc(p.employee?.id)}" title="Xem công tháng">${ui.icon('eye')}</button></div></td>
                  </tr>
                `).join('') || `<tr><td colspan="7">${ui.emptyInline('Chưa có nhân sự chấm công tại công trình này')}</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>

        <div class="cc-sub-panel-head">
          <h3>Ngừng việc của công trình trong tháng (${stops.length})</h3>
          ${session.isHR && !closed ? `<button type="button" class="button small" data-p-add-stop>${ui.icon('pause')}Khai báo ngừng việc</button>` : ''}
        </div>
        <div class="panel">
          <div class="table-scroll">
            <table class="dense-table">
              <thead><tr><th>Thời gian</th><th>Nhân sự</th><th>Nguyên nhân (Điều 99)</th><th>Mức hưởng</th><th>Ghi chú</th>${session.isHR ? '<th class="row-actions-cell">THAO TÁC</th>' : ''}</tr></thead>
              <tbody>
                ${stops.map(s => `
                  <tr>
                    <td>${u.date(s.from)} – ${u.date(s.to)}</td>
                    <td>${arr(s.employeeIds).length} người</td>
                    <td>${esc(stopCauseLabel(s.cause))}</td>
                    <td><strong>${Number(s.payPct ?? 0)}%</strong></td>
                    <td><div class="cell-ellipsis">${esc(s.note || '—')}</div></td>
                    ${session.isHR ? `<td class="row-actions-cell"><div class="row-actions"><button type="button" class="row-action tone-blue" data-edit-stop="${esc(s.id)}" title="Sửa" ${closed ? 'disabled' : ''}>${ui.icon('edit')}</button><button type="button" class="row-action tone-red" data-del-stop="${esc(s.id)}" title="Xoá" ${closed ? 'disabled' : ''}>${ui.icon('trash')}</button></div></td>` : ''}
                  </tr>
                `).join('') || `<tr><td colspan="${session.isHR ? 6 : 5}">${ui.emptyInline('Không có đợt ngừng việc nào trong tháng')}</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      `);
      view.setFooter('', '<button type="button" class="button" data-pd-close>Đóng</button>');
      $('[data-pd-close]', view.el).onclick = view.close;
      $$('[data-p-monthly]', view.el).forEach(b => { b.onclick = () => openMonthlyPopup(b.dataset.pMonthly, month); });
      if ($('[data-p-add-stop]', view.el)) $('[data-p-add-stop]', view.el).onclick = () => openStopWorkPopup(null, { projectId: proj.id, month, onSaved: () => { render(); rerenderActivePage(); } });
      $$('[data-edit-stop]', view.el).forEach(b => {
        b.onclick = () => {
          const rec = stops.find(x => x.id === b.dataset.editStop);
          if (rec) openStopWorkPopup(rec, { month, onSaved: () => { render(); rerenderActivePage(); } });
        };
      });
      $$('[data-del-stop]', view.el).forEach(b => {
        b.onclick = async () => {
          const reason = await ui.confirmDialog({ title: 'Xoá khai báo ngừng việc', message: 'Khai báo ngừng việc sẽ bị gỡ bỏ khỏi bảng công.', requireNote: true, confirmLabel: 'Xoá', danger: true });
          if (!reason) return;
          const res = tryWrite(() => api.removeStopWork(b.dataset.delStop, reason), 'Đã xoá khai báo ngừng việc.');
          if (res.ok) { render(); rerenderActivePage(); }
        };
      });
    }

    render();
    return view;
  }

  /* ========== POPUP: KHAI BÁO NGỪNG VIỆC (ĐIỀU 99) ========== */
  function openStopWorkPopup(existing = null, preset = {}) {
    const api = cc();
    if (!api) return ui.toast('Bộ tính công chưa sẵn sàng.', 'error');
    if (!session.isHR) return ui.toast('Cần quyền HR để khai báo ngừng việc.', 'error');
    const month = parseMonth(preset.month || existing?.from?.slice(0, 7) || state.month);
    const dates = monthDates(month);
    const projects = arr(api.projects?.());
    const depts = store.catalog('phong_ban').filter(d => d.active !== false);
    const allEmps = scopedEmployees(month);
    const causes = stopCauses();

    let scopeType = existing?.departmentId && !existing?.projectId ? 'department' : 'project';
    let projectId = existing?.projectId || preset.projectId || projects[0]?.id || '';
    let departmentId = existing?.departmentId || preset.departmentId || depts[0]?.id || '';
    let selectedEmpIds = new Set(arr(existing?.employeeIds));
    let from = existing?.from || u.today();
    if (from.slice(0, 7) !== month) from = dates[0];
    let to = existing?.to || from;
    let cause = existing?.cause || causes[0]?.value || 'loi-cong-ty';
    let payPct = existing?.payPct ?? causes.find(c => c.value === cause)?.payPct ?? 100;
    let note = existing?.note || '';

    function suggestedForScope() {
      if (scopeType === 'project' && projectId) {
        const sum = arr(api.projectSummary?.(month)).find(x => x.project?.id === projectId);
        const ids = arr(sum?.people).map(p => p.employee?.id).filter(Boolean);
        if (ids.length) return ids;
        // Fallback: employees whose policy requires project
        return allEmps.filter(e => api.policyFor?.(e.id, from)?.requireProject).map(e => e.id);
      }
      if (scopeType === 'department' && departmentId) {
        return allEmps.filter(e => e.departmentId === departmentId).map(e => e.id);
      }
      return [];
    }

    if (!existing && !selectedEmpIds.size) {
      suggestedForScope().forEach(id => selectedEmpIds.add(id));
    }

    const view = ui.recordPopup({
      size: 'lg',
      title: existing ? 'SỬA KHAI BÁO NGỪNG VIỆC' : 'KHAI BÁO NGỪNG VIỆC (KÝ HIỆU NV)',
      subtitle: 'Áp dụng Điều 99 Bộ luật Lao động cho nhóm nhân sự theo công trình hoặc phòng ban'
    });

    function renderBody() {
      const curCause = causes.find(c => c.value === cause) || causes[0];
      const isCustomPct = curCause?.payPct === null || curCause?.payPct === undefined || cause === 'khach-quan';
      const suggested = new Set(suggestedForScope());

      view.setContent(`
        <div class="form-grid">
          <div class="field">
            <label class="field-label">Phạm vi áp dụng</label>
            <div class="radio-options">
              <label><input type="radio" name="sw-scope" value="project" ${scopeType === 'project' ? 'checked' : ''}>Theo công trình</label>
              <label><input type="radio" name="sw-scope" value="department" ${scopeType === 'department' ? 'checked' : ''}>Theo phòng ban</label>
            </div>
          </div>
          <div class="field">
            <label class="field-label">${scopeType === 'project' ? 'Công trình' : 'Phòng ban'}</label>
            ${scopeType === 'project'
              ? `<select data-sw-project><option value="">Chọn công trình…</option>${projects.map(p => `<option value="${esc(p.id)}" ${p.id === projectId ? 'selected' : ''}>${esc(p.code)} · ${esc(p.name)}</option>`).join('')}</select>`
              : `<select data-sw-dept><option value="">Chọn phòng ban…</option>${depts.map(d => `<option value="${esc(d.id)}" ${d.id === departmentId ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select>`}
          </div>
          <div class="field">
            <label class="field-label">Từ ngày <span class="required">*</span></label>
            <input type="date" data-sw-from value="${esc(from)}">
          </div>
          <div class="field">
            <label class="field-label">Đến ngày <span class="required">*</span></label>
            <input type="date" data-sw-to value="${esc(to)}">
          </div>
          <div class="field full">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <label class="field-label" style="margin:0">Nhân sự áp dụng (${selectedEmpIds.size} người) <span class="required">*</span></label>
              <div class="actions">
                <button type="button" class="link-btn small" data-sw-pick-sug>Chọn theo gợi ý (${suggested.size})</button>
                <button type="button" class="link-btn small" data-sw-clear-emp>Bỏ chọn</button>
              </div>
            </div>
            <div class="chip-select">
              <input type="search" class="chip-search" data-sw-emp-q placeholder="Tìm tên hoặc mã nhân sự…">
              <div class="chip-list" data-sw-emp-list>
                ${allEmps.map(e => `<button type="button" class="chip-opt${selectedEmpIds.has(e.id) ? ' on' : ''}" data-sw-emp="${esc(e.id)}">${esc(e.code)} · ${esc(e.name)}${suggested.has(e.id) ? ' ★' : ''}</button>`).join('')}
              </div>
            </div>
          </div>
          <div class="field full">
            <label class="field-label">Nguyên nhân ngừng việc (Điều 99 Bộ luật Lao động) <span class="required">*</span></label>
            <div class="cc-cause-cards">
              ${causes.map(c => `
                <button type="button" class="cc-cause-card${c.value === cause ? ' active' : ''}" data-sw-cause="${esc(c.value)}">
                  <div class="cc-cause-top">
                    <strong>${esc(c.label)}</strong>
                    <span class="cc-cause-pct">${c.payPct === null || c.payPct === undefined ? 'Tự nhập %' : `${c.payPct}%`}</span>
                  </div>
                  <div class="cc-cause-hint">${esc(c.hint || '')}</div>
                </button>
              `).join('')}
            </div>
          </div>
          <div class="field">
            <label class="field-label">Tỷ lệ hưởng lương ngừng việc (%) <span class="required">*</span></label>
            <input type="number" min="0" max="100" step="1" data-sw-pct value="${esc(payPct)}" ${isCustomPct ? '' : 'disabled'}>
            <div class="field-hint">${isCustomPct ? 'Sự cố khách quan: hai bên thỏa thuận, lưu ý không thấp hơn mức lương tối thiểu vùng (14 ngày đầu).' : 'Mức mặc định theo quy định Điều 99 BLLĐ.'}</div>
          </div>
          <div class="field">
            <label class="field-label">Ghi chú / Biên bản sự cố</label>
            <textarea rows="2" data-sw-note placeholder="VD: Mất điện lưới khu vực công trường, mưa bão kéo dài…">${esc(note)}</textarea>
          </div>
        </div>
        <div class="field-error" data-sw-err role="alert" style="margin-top:8px"></div>
      `);

      view.setFooter(
        existing ? `<button type="button" class="button danger" data-sw-del>${ui.icon('trash')}Xoá khai báo</button>` : '',
        `<button type="button" class="button" data-sw-cancel>Đóng</button><button type="button" class="button primary" data-sw-save>${ui.icon('check')}Lưu khai báo ngừng việc</button>`
      );

      $$('input[name="sw-scope"]', view.el).forEach(r => {
        r.onchange = () => {
          scopeType = r.value;
          selectedEmpIds = new Set(suggestedForScope());
          renderBody();
        };
      });
      if ($('[data-sw-project]', view.el)) $('[data-sw-project]', view.el).onchange = e => { projectId = e.target.value; selectedEmpIds = new Set(suggestedForScope()); renderBody(); };
      if ($('[data-sw-dept]', view.el)) $('[data-sw-dept]', view.el).onchange = e => { departmentId = e.target.value; selectedEmpIds = new Set(suggestedForScope()); renderBody(); };
      $('[data-sw-from]', view.el).onchange = e => { from = e.target.value; if (to < from) { to = from; $('[data-sw-to]', view.el).value = to; } };
      $('[data-sw-to]', view.el).onchange = e => { to = e.target.value; };
      $('[data-sw-pct]', view.el).oninput = e => { payPct = e.target.value === '' ? '' : Number(e.target.value); };
      $('[data-sw-note]', view.el).oninput = e => { note = e.target.value; };

      $('[data-sw-emp-q]', view.el).oninput = e => {
        const q = u.fold(e.target.value);
        $$('[data-sw-emp]', view.el).forEach(b => {
          b.hidden = Boolean(q) && !u.fold(b.textContent).includes(q) && !b.classList.contains('on');
        });
      };
      $('[data-sw-emp-list]', view.el).onclick = e => {
        const b = e.target.closest('[data-sw-emp]');
        if (!b) return;
        const id = b.dataset.swEmp;
        if (selectedEmpIds.has(id)) selectedEmpIds.delete(id); else selectedEmpIds.add(id);
        b.classList.toggle('on', selectedEmpIds.has(id));
        const lbl = b.closest('.field')?.querySelector('.field-label');
        if (lbl) lbl.innerHTML = `Nhân sự áp dụng (${selectedEmpIds.size} người) <span class="required">*</span>`;
      };
      $('[data-sw-pick-sug]', view.el).onclick = () => { selectedEmpIds = new Set(suggestedForScope()); renderBody(); };
      $('[data-sw-clear-emp]', view.el).onclick = () => { selectedEmpIds.clear(); renderBody(); };
      $$('[data-sw-cause]', view.el).forEach(b => {
        b.onclick = () => {
          cause = b.dataset.swCause;
          const found = causes.find(c => c.value === cause);
          payPct = found?.payPct === null || found?.payPct === undefined ? 70 : found.payPct;
          renderBody();
        };
      });

      $('[data-sw-cancel]', view.el).onclick = view.close;
      if ($('[data-sw-del]', view.el)) {
        $('[data-sw-del]', view.el).onclick = async () => {
          const reason = await ui.confirmDialog({ title: 'Xoá khai báo ngừng việc', message: 'Xoá khai báo ngừng việc này khỏi bảng công?', requireNote: true, confirmLabel: 'Xoá', danger: true });
          if (!reason) return;
          const res = tryWrite(() => api.removeStopWork(existing.id, reason), 'Đã xoá khai báo ngừng việc.');
          if (res.ok) { view.close(); preset.onSaved?.(); rerenderActivePage(); }
        };
      }
      $('[data-sw-save]', view.el).onclick = () => {
        const errEl = $('[data-sw-err]', view.el);
        const empArr = [...selectedEmpIds];
        if (!from || !to || to < from) { errEl.textContent = 'Vui lòng chọn khoảng ngày hợp lệ (đến ngày ≥ từ ngày).'; return; }
        if (!empArr.length) { errEl.textContent = 'Vui lòng chọn ít nhất một nhân sự áp dụng.'; return; }
        const pctNum = Number(payPct);
        if (!Number.isFinite(pctNum) || pctNum < 0 || pctNum > 100) { errEl.textContent = 'Tỷ lệ hưởng ngừng việc phải nằm trong khoảng 0–100%.'; return; }
        errEl.textContent = '';
        const payload = {
          ...(existing?.id ? { id: existing.id } : {}),
          projectId: scopeType === 'project' ? (projectId || null) : null,
          departmentId: scopeType === 'department' ? (departmentId || null) : null,
          employeeIds: empArr,
          from,
          to,
          cause,
          payPct: pctNum,
          note: String(note || '').trim()
        };
        const out = tryWrite(() => api.saveStopWork(payload), existing ? 'Đã cập nhật khai báo ngừng việc.' : 'Đã lưu khai báo ngừng việc.');
        if (out.ok) { view.close(); preset.onSaved?.(); rerenderActivePage(); }
      };
    }

    renderBody();
    return view;
  }

  /* ========== POPUP: PHÂN CA HÀNG LOẠT ========== */
  function openBulkShiftPopup(preset = {}) {
    const api = cc();
    if (!api) return ui.toast('Bộ tính công chưa sẵn sàng.', 'error');
    if (!session.isHR && !session.isManager) return ui.toast('Bạn không có quyền phân ca.', 'error');
    const month = parseMonth(preset.month || state.month);
    const dates = monthDates(month);
    const closed = Boolean(api.isClosed?.(month));
    const emps = scopedEmployees(month);
    const allDepts = store.catalog('phong_ban').filter(d => d.active !== false);
    const depts = session.isHR ? allDepts : allDepts.filter(d => emps.some(e => e.departmentId === d.id));
    const shifts = store.catalog('ca_lam_viec').filter(s => s.active !== false);

    const view = ui.recordPopup({
      size: 'md',
      title: 'PHÂN CA HÀNG LOẠT',
      subtitle: `Kỳ công tháng ${formatMonth(month)} · ${session.isHR ? 'Phạm vi toàn công ty' : 'Phạm vi phòng ban phụ trách'}`
    });

    view.setContent(`
      ${closed ? `<div class="info-banner warning">${ui.icon('info')}<span>Kỳ công tháng ${formatMonth(month)} đã chốt. Không thể thay đổi phân ca.</span></div>` : ''}
      <div class="field" style="margin-bottom:12px">
        <label class="field-label">Chọn nhanh nhân sự theo phòng ban</label>
        <div style="display:flex;gap:8px;align-items:center">
          <select class="filter-select" data-bs-dept style="max-width:none;flex:1">
            <option value="">— Chọn phòng ban để chọn nhanh —</option>
            ${depts.map(d => `<option value="${esc(d.id)}">${esc(d.name)}</option>`).join('')}
          </select>
          <button type="button" class="button small" data-bs-all>Chọn tất cả (${emps.length})</button>
        </div>
      </div>
      <div data-bs-form></div>
    `);

    const fields = [
      {
        name: 'employeeIds', label: 'Nhân sự áp dụng', type: 'multiselect', required: true, full: true,
        options: emps.map(e => ({ value: e.id, label: `${e.code} · ${e.name}` }))
      },
      { name: 'from', label: 'Từ ngày', type: 'date', required: true },
      { name: 'to', label: 'Đến ngày', type: 'date', required: true },
      {
        name: 'weekdays', label: 'Các thứ áp dụng', type: 'multiselect', required: true, full: true,
        options: [1, 2, 3, 4, 5, 6, 0].map(n => ({ value: String(n), label: DOW_FULL[n] }))
      },
      {
        name: 'shiftId', label: 'Ca làm việc', type: 'select', full: true,
        options: [{ value: '__OFF__', label: 'Nghỉ (Không phân ca)' }, ...shifts.map(s => ({ value: s.id, label: `${s.code} · ${s.name} (${s.start}–${s.end})` }))],
        required: true
      }
    ];
    const form = ui.formBuilder($('[data-bs-form]', view.el), fields, {
      employeeIds: arr(preset.employeeIds),
      from: preset.from || dates[0],
      to: preset.to || dates[dates.length - 1],
      weekdays: ['1', '2', '3', '4', '5'],
      shiftId: shifts[0]?.id || '__OFF__'
    });

    function selectEmployees(ids) {
      const sel = form.el.elements.employeeIds;
      const set = new Set(ids);
      Array.from(sel.options).forEach((o, i) => {
        o.selected = set.has(o.value);
        const btn = form.field('employeeIds')?.querySelector(`.chip-opt[data-i="${i}"]`);
        if (btn) btn.classList.toggle('on', o.selected);
      });
    }

    $('[data-bs-dept]', view.el).onchange = e => {
      if (!e.target.value) return;
      selectEmployees(emps.filter(x => x.departmentId === e.target.value).map(x => x.id));
    };
    $('[data-bs-all]', view.el).onclick = () => selectEmployees(emps.map(x => x.id));

    view.setFooter('', `<button type="button" class="button" data-bs-cancel>Đóng</button><button type="button" class="button primary" data-bs-save ${closed ? 'disabled' : ''}>${ui.icon('check')}Áp dụng phân ca</button>`);
    $('[data-bs-cancel]', view.el).onclick = view.close;
    $('[data-bs-save]', view.el).onclick = () => {
      const errs = form.validate();
      const v = form.values();
      if (v.from && v.to && v.to < v.from) errs.to = 'Đến ngày phải từ ngày bắt đầu trở đi.';
      form.errors(errs);
      if (Object.keys(errs).length) return;
      const out = tryWrite(() => api.setShiftBulk({
        employeeIds: v.employeeIds,
        from: v.from,
        to: v.to,
        weekdays: arr(v.weekdays).map(Number),
        shiftId: v.shiftId === '__OFF__' ? null : v.shiftId
      }), count => `Đã phân ca cho ${count ?? 0} ô ngày.`);
      if (out.ok) { view.close(); rerenderActivePage(); }
    };
    return view;
  }

  /* ========== POPUP: THÊM GIỜ TAY ========== */
  function openAddLogPopup(preset = {}) {
    const api = cc();
    if (!api) return ui.toast('Bộ tính công chưa sẵn sàng.', 'error');
    if (!session.isHR) return ui.toast('Cần quyền HR để nhập giờ chấm tay.', 'error');
    const points = arr(api.points?.());
    const view = ui.recordPopup({ size: 'md', title: 'THÊM GIỜ VÀO / RA THỦ CÔNG', subtitle: 'Ghi nhận giờ chấm tay (bắt buộc nêu lý do)' });
    const fields = [
      { name: 'employeeId', label: 'Nhân sự', type: 'employee', required: true },
      { name: 'date', label: 'Ngày chấm công', type: 'date', required: true },
      { name: 'time', label: 'Giờ chấm', type: 'time', required: true },
      { name: 'type', label: 'Loại chấm', type: 'radio', required: true, options: [{ value: 'in', label: 'Chấm vào (In)' }, { value: 'out', label: 'Chấm ra (Out)' }] },
      { name: 'pointId', label: 'Điểm chấm công', type: 'select', full: true, options: points.map(p => ({ value: p.id, label: `${p.code} · ${p.name}${p.projectId ? ` (${projectName(p.projectId)})` : ''}` })), hint: 'Chọn điểm thuộc công trình để tự động gắn công trình cho ngày công.' },
      { name: 'note', label: 'Lý do nhập giờ tay', type: 'textarea', required: true, full: true, placeholder: 'VD: Mất điện máy vân tay, quên chấm khi đi công trường…' }
    ];
    const defaultDate = preset.date || (u.today().slice(0, 7) === state.month ? u.today() : `${state.month}-01`);
    const form = ui.formBuilder(view.body, fields, {
      employeeId: preset.employeeId || '',
      date: defaultDate,
      time: preset.time || '08:00',
      type: preset.type || 'in',
      pointId: preset.pointId || '',
      note: ''
    });
    view.setFooter('', `<button type="button" class="button" data-al-cancel>Đóng</button><button type="button" class="button primary" data-al-save>${ui.icon('check')}Lưu giờ chấm</button>`);
    $('[data-al-cancel]', view.el).onclick = view.close;
    $('[data-al-save]', view.el).onclick = () => {
      const errs = form.validate();
      const v = form.values();
      if (!String(v.note || '').trim()) errs.note = 'Vui lòng nhập lý do nhập giờ tay.';
      form.errors(errs);
      if (Object.keys(errs).length) return;
      const out = tryWrite(() => api.addLog({
        employeeId: v.employeeId,
        date: v.date,
        time: v.time,
        type: v.type,
        pointId: v.pointId || undefined,
        source: 'tay',
        note: String(v.note).trim()
      }), 'Đã thêm bản ghi giờ chấm công.');
      if (out.ok) { view.close(); preset.onSaved?.(); rerenderActivePage(); }
    };
    return view;
  }

  /* ========== POPUP: IMPORT GIỜ VÀO/RA (CSV) ========== */
  function openImportLogsModal() {
    const api = cc();
    if (!api) return ui.toast('Bộ tính công chưa sẵn sàng.', 'error');
    if (!session.isHR) return ui.toast('Cần quyền HR để import giờ chấm công.', 'error');
    const firstEmp = store.list('employees').find(e => e.status !== 'nghi-viec');
    const firstPoint = arr(api.points?.())[0];
    const sampleDate = u.today().slice(0, 7) === state.month ? u.today() : `${state.month}-02`;
    ui.openImportModal({
      title: 'Giờ vào/ra chấm công',
      templateFilename: `aceo-mau-gio-vao-ra-${state.month}.csv`,
      columns: [
        { key: 'code', label: 'Mã nhân viên' },
        { key: 'date', label: 'Ngày (YYYY-MM-DD)' },
        { key: 'time', label: 'Giờ (HH:mm)' },
        { key: 'type', label: 'Loại (in/out)' },
        { key: 'point', label: 'Mã điểm chấm (tuỳ chọn)' }
      ],
      sampleRows: () => [
        { code: firstEmp?.code || 'NV001', date: sampleDate, time: '08:00', type: 'in', point: firstPoint?.code || '' },
        { code: firstEmp?.code || 'NV001', date: sampleDate, time: '17:32', type: 'out', point: firstPoint?.code || '' }
      ],
      validateRow(raw) {
        const code = String(raw.code || '').trim().toUpperCase();
        const date = String(raw.date || '').trim();
        const time = String(raw.time || '').trim();
        const typeRaw = u.fold(raw.type || '');
        const type = ['in', 'vao', 'checkin'].includes(typeRaw) ? 'in' : ['out', 'ra', 'checkout'].includes(typeRaw) ? 'out' : '';
        if (!code) return { error: 'Thiếu mã nhân viên' };
        if (!store.list('employees').some(e => u.fold(e.code) === u.fold(code))) return { error: `Không tìm thấy NV mã ${code}` };
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(+u.day(date))) return { error: 'Ngày phải có dạng YYYY-MM-DD' };
        if (!/^\d{2}:\d{2}$/.test(time) || !Number.isFinite(u.hours('00:00', time))) return { error: 'Giờ phải có dạng HH:mm' };
        if (!type) return { error: 'Loại phải là in hoặc out' };
        return { record: { code, date, time, type, point: String(raw.point || '').trim() } };
      },
      commit(records) {
        const res = api.importLogs(records);
        if (arr(res?.errors).length) {
          ui.toast(`Nhập ${res.inserted ?? 0} dòng; có ${res.errors.length} dòng bị từ chối (${res.errors[0]?.message || ''}).`, 'warning');
        }
        return res?.inserted ?? records.length;
      },
      onDone: () => rerenderActivePage()
    });
  }

  /* ========== POPUP: MÔ PHỎNG QUÉT QR / APP ========== */
  function openSimulateQRPopup() {
    const api = cc();
    if (!api) return ui.toast('Bộ tính công chưa sẵn sàng.', 'error');
    const points = arr(api.points?.());
    const qrFirst = points.find(p => p.type === 'qr') || points[0];
    const nowTime = () => {
      const d = new Date();
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
    };
    const view = ui.recordPopup({
      size: 'sm',
      rememberMax: false,
      title: 'MÔ PHỎNG QUÉT QR / APP CHẤM CÔNG',
      subtitle: 'Tạo bản ghi vào/ra theo thời điểm hiện tại tại điểm chấm'
    });
    view.setContent(`
      <div class="cc-qr-box">
        <div class="cc-qr-graphic">${ui.icon('grid9')}</div>
        <div>
          <div class="small muted">Thời điểm hiện tại · ${u.date(u.today())}</div>
          <div class="cc-qr-clock" data-qr-clock>${nowTime()}</div>
          <div class="small muted">Hệ thống tự xác định Vào/Ra và gắn công trình theo điểm chấm.</div>
        </div>
      </div>
      <div data-qr-form></div>
      <div data-qr-result style="margin-top:10px"></div>
    `);
    const timer = setInterval(() => {
      const el = $('[data-qr-clock]', view.el);
      if (!el || !view.el.isConnected) { clearInterval(timer); return; }
      el.textContent = nowTime();
    }, 1000);
    view.el.addEventListener('rp:close', () => clearInterval(timer), { once: true });

    const form = ui.formBuilder($('[data-qr-form]', view.el), [
      { name: 'employeeId', label: 'Nhân sự quét mã', type: 'employee', required: true, full: true },
      {
        name: 'pointId', label: 'Điểm chấm công', type: 'select', required: true, full: true,
        options: points.map(p => ({ value: p.id, label: `[${POINT_TYPES[p.type] || p.type}] ${p.name}${p.projectId ? ` · ${projectName(p.projectId)}` : ''}` }))
      }
    ], {
      employeeId: session.employeeId,
      pointId: qrFirst?.id || ''
    });

    view.setFooter('', `<button type="button" class="button" data-qr-close>Đóng</button><button type="button" class="button primary" data-qr-run>${ui.icon('clock')}Quét chấm công ngay</button>`);
    $('[data-qr-close]', view.el).onclick = view.close;
    $('[data-qr-run]', view.el).onclick = () => {
      if (Object.keys(form.validate()).length) return;
      const v = form.values();
      const out = tryWrite(() => api.simulateScan(v.employeeId, v.pointId), log => `Đã ghi nhận ${log?.type === 'out' ? 'chấm ra' : 'chấm vào'} lúc ${log?.time || nowTime().slice(0, 5)}.`);
      if (out.ok && out.res) {
        const log = out.res;
        $('[data-qr-result]', view.el).innerHTML = `<div class="info-banner">${ui.icon('check')}<div><strong>${esc(person(log.employeeId)?.name || '')}</strong> · ${log.type === 'out' ? 'Chấm ra' : 'Chấm vào'} lúc <strong>${esc(log.time)}</strong> (${u.date(log.date)})<br><small>Điểm: ${esc(pointName(log.pointId))}${log.projectId ? ` · Công trình: ${esc(projectName(log.projectId))}` : ''}</small></div></div>`;
        rerenderActivePage();
      }
    };
    return view;
  }

  /* ========== POPUP: CHỐT CÔNG & MỞ CHỐT ========== */
  function openClosePeriodPopup(month) {
    const api = cc();
    if (!api) return ui.toast('Bộ tính công chưa sẵn sàng.', 'error');
    if (!session.isHR) return ui.toast('Cần quyền HR để chốt công.', 'error');
    const check = api.closeCheck?.(month) || { ok: true, pending: [], missing: [] };
    const pending = arr(check.pending);
    const missing = arr(check.missing);
    const hasBlockers = !check.ok || pending.length > 0 || missing.length > 0;
    const general = api.general?.() || {};

    const view = ui.recordPopup({
      size: 'md',
      rememberMax: false,
      title: `CHỐT CÔNG THÁNG ${formatMonth(month)}`,
      subtitle: 'Kiểm tra điều kiện trước khi khoá bảng công và đồng bộ trạng thái Chốt kỳ Đơn từ'
    });

    view.setContent(`
      ${!hasBlockers
        ? `<div class="info-banner">${ui.icon('check')}<span>Kỳ công tháng ${formatMonth(month)} đã đầy đủ dữ liệu: không có đơn chờ duyệt và không có ô thiếu chấm công.</span></div>`
        : `<div class="info-banner warning">${ui.icon('alert')}<span>Phát hiện <strong>${pending.length}</strong> đơn chờ duyệt và <strong>${missing.length}</strong> ô thiếu chấm trong tháng ${formatMonth(month)}. ${general.missingAtClose === 'tinh-vang' ? 'Cấu hình hiện tại: cho phép chốt và tính vắng (V) với ô thiếu chấm.' : 'Nên xử lý trước khi chốt hoặc tích chọn Vẫn chốt.'}</span></div>`}

      ${pending.length ? `
        <h3 style="font-size:12.5px;margin:8px 0 4px">Đơn từ chờ duyệt trong kỳ (${pending.length})</h3>
        <div class="cc-blocker-list">
          ${pending.slice(0, 30).map(r => `
            <div class="cc-blocker-row">
              <div><strong>${esc(r.code)}</strong> · ${esc(person(r.employeeId)?.name || '')} <span class="muted">(${esc(H.donTu?.types?.[r.type]?.short || r.type)})</span></div>
              <a class="link-btn small" href="#/don-tu/chi-tiet/${esc(r.id)}" data-close-link>Xử lý ›</a>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${missing.length ? `
        <h3 style="font-size:12.5px;margin:8px 0 4px">Ô thiếu chấm công (${missing.length})</h3>
        <div class="cc-blocker-list">
          ${missing.slice(0, 30).map(m => `
            <div class="cc-blocker-row">
              <div><strong>${esc(person(m.employeeId)?.name || m.employeeId)}</strong> · Ngày ${u.date(m.date)}</div>
              <button type="button" class="link-btn small" data-fix-missing="${esc(m.employeeId)}|${esc(m.date)}">Điều chỉnh ›</button>
            </div>
          `).join('')}
        </div>
        ${missing.length > 30 ? `<p class="small muted">Và ${missing.length - 30} ô khác. <button type="button" class="link-btn small" data-go-missing>Mở tab Thiếu chấm ›</button></p>` : ''}
      ` : ''}

      ${hasBlockers ? `
        <label class="cc-force-check">
          <input type="checkbox" data-force-close>
          <span><strong>Vẫn chốt công tháng ${formatMonth(month)}</strong><br><small class="muted">Đơn từ còn chờ duyệt trong kỳ sẽ tự động chuyển Không duyệt theo cơ chế Chốt kỳ Đơn từ.</small></span>
        </label>
      ` : ''}
    `);

    view.setFooter('', `<button type="button" class="button" data-cp-cancel>Đóng</button><button type="button" class="button primary" data-cp-run ${hasBlockers ? 'disabled' : ''}>${ui.icon('check')}Chốt công tháng ${formatMonth(month)}</button>`);

    const runBtn = $('[data-cp-run]', view.el);
    const forceBox = $('[data-force-close]', view.el);
    if (forceBox) forceBox.onchange = () => { runBtn.disabled = !forceBox.checked; };
    $('[data-cp-cancel]', view.el).onclick = view.close;
    $$('[data-close-link]', view.el).forEach(a => { a.onclick = () => view.close(); });
    $$('[data-fix-missing]', view.el).forEach(b => {
      b.onclick = () => {
        const [eid, dt] = b.dataset.fixMissing.split('|');
        view.close();
        openDayPopup(eid, dt, { month, startEdit: true });
      };
    });
    if ($('[data-go-missing]', view.el)) {
      $('[data-go-missing]', view.el).onclick = () => {
        view.close();
        state.tab = 'thieu-cham';
        renderTimesheetPage();
      };
    }
    runBtn.onclick = () => {
      const force = Boolean(forceBox?.checked);
      const out = tryWrite(() => api.closePeriod(month, { force }));
      if (!out.ok) return;
      if (out.res && out.res.ok === false) {
        ui.toast(out.res.message || 'Chưa thể chốt kỳ công vì còn mục chặn.', 'error');
        return;
      }
      view.close();
      ui.toast(`Đã chốt kỳ công tháng ${formatMonth(month)}.`);
      rerenderActivePage();
    };
    return view;
  }

  async function openReopenPeriodPopup(month) {
    const api = cc();
    if (!api || !session.isHR) return;
    if (api.canReopen && !api.canReopen(month)) {
      ui.toast('Kỳ công này không thể mở chốt.', 'error');
      return;
    }
    const reason = await ui.confirmDialog({
      title: `Mở chốt kỳ công tháng ${formatMonth(month)}`,
      message: 'Mở chốt sẽ cho phép HCNS chỉnh sửa lại dữ liệu công, phân ca và giờ vào/ra trong kỳ. Lý do sẽ được lưu vào nhật ký hoạt động.',
      requireNote: true,
      confirmLabel: 'Mở chốt',
      danger: true
    });
    if (!reason) return;
    const out = tryWrite(() => api.reopenPeriod(month, reason), `Đã mở chốt kỳ công tháng ${formatMonth(month)}.`);
    if (out.ok) rerenderActivePage();
  }

  /* ========== POPUP: CHÚ GIẢI KÝ HIỆU ========== */
  function openSymbolLegendPopover(trigger) {
    const syms = arr(cc()?.symbols?.());
    const congNote = state.viewMode === 'cong'
      ? `<div class="cc-legend-mode-note"><strong>Chế độ Số công:</strong> <strong>1</strong> = đủ công · <strong>0,5</strong> = nửa công · <strong>0</strong> = không công. Chữ nhỏ cạnh số là loại ngày nghỉ / công tác (P, NB, R, L, CT, NV, KL, Ô, TS…); đi làm thường (X, X/2) và vắng (V) chỉ hiện số.</div>`
      : '';
    ui.openPopover(trigger, `
      <div class="popover-title">Chú giải ${state.viewMode === 'cong' ? 'số công & ký hiệu' : 'ký hiệu chấm công'} (${syms.length})</div>
      ${congNote}
      <div class="cc-legend-grid">
        ${syms.map(s => `
          <div class="cc-legend-item">
            ${symbolChipHTML(s.code)}
            <span class="cc-legend-name" title="${esc(s.name)}">${esc(s.name)}</span>
            <span class="cc-legend-pct">${Number(s.paidPct ?? 0)}%</span>
          </div>
        `).join('') || '<p class="muted small">Chưa có ký hiệu.</p>'}
      </div>
      <div class="popover-foot small muted">
        <span style="display:inline-block;width:7px;height:7px;border-radius:99px;background:var(--aceo-danger);margin-right:4px"></span>Có cảnh báo/thiếu chấm ·
        <span style="display:inline-block;width:7px;height:7px;border-radius:99px;background:var(--aceo-brand);margin:0 4px 0 6px"></span>Có đơn từ ·
        <span class="cc-legend-edit-mark"></span>Đã điều chỉnh tay
      </div>
    `, { width: 390, align: 'right' });
  }

  /* ========== MAIN WORKSPACE: BẢNG CÔNG THÁNG (5 TABS) ========== */
  function renderTimesheetPage() {
    state.page = 'bang-cong';
    const container = ui.main();
    if (!requireEngine(container, `BẢNG CÔNG THÁNG ${formatMonth(state.month)}`)) return;
    const api = cc();
    const month = parseMonth(state.month);
    state.month = month;
    const validTabs = ['tong-hop', 'cong-trinh', 'thieu-cham', 'phan-ca', 'nhat-ky'];
    if (!validTabs.includes(state.tab)) state.tab = 'tong-hop';
    syncHash('cham-cong/bang-cong', { month, tab: state.tab });

    const closed = Boolean(api.isClosed?.(month));
    const closeInfo = closed ? api.closeInfo?.(month) : null;
    const scopeEmps = scopedEmployees(month);
    const scopeIds = new Set(scopeEmps.map(e => e.id));
    const isRegularEmp = !session.isHR && !session.isManager;

    // Header actions
    let rightHTML = '';
    if (session.isHR) {
      const closeBtn = closed
        ? (api.canReopen?.(month) !== false ? `<button type="button" class="button cc-reopen-btn" data-cc-reopen>${ui.icon('refresh')}Mở chốt</button>` : '')
        : `<button type="button" class="button cc-close-btn" data-cc-close>${ui.icon('check')}Chốt công</button>`;
      rightHTML = `
        <div class="cc-header-actions">
          <div class="ws-add-split">
            <button type="button" class="button primary" data-cc-ops>Thao tác</button>
            <button type="button" class="button primary" data-cc-ops-caret aria-label="Menu thao tác chấm công" aria-haspopup="menu">${ui.icon('down')}</button>
          </div>
          ${closeBtn}
        </div>
      `;
    } else if (session.isManager && !closed) {
      rightHTML = `<div class="cc-header-actions"><button type="button" class="button primary" data-cc-mgr-shift>${ui.icon('calendar')}Phân ca hàng loạt</button></div>`;
    }

    setupWorkspaceHeader({
      title: (window.innerWidth || 1440) < 1400 ? 'BẢNG CÔNG THÁNG' : `BẢNG CÔNG THÁNG ${formatMonth(month)}`, // màn hẹp: tháng đã hiện ở ô chọn tháng
      month,
      onMonthChange: next => {
        state.month = parseMonth(next);
        state.pageNum = 1;
        state.forceShowEmptyMatrix = false;
        renderTimesheetPage();
      },
      searchPlaceholder: state.tab === 'cong-trinh' ? 'Tìm mã, tên công trình…' : 'Tìm mã, họ tên nhân sự…',
      searchValue: state.search,
      onSearch: val => {
        state.search = val;
        state.pageNum = 1;
        renderTabContent();
      },
      rightHTML,
      bindRight: wrap => {
        const openOpsMenu = e => {
          e.stopPropagation();
          const anchor = e.currentTarget.closest('.ws-add-split') || e.currentTarget;
          const items = [
            { id: 'import', icon: 'upload', label: 'Import giờ vào/ra (CSV)', disabled: closed },
            { id: 'qr', icon: 'clock', label: 'Mô phỏng quét QR / App', disabled: false },
            { id: 'add-log', icon: 'plus', label: 'Thêm giờ vào/ra tay', disabled: closed },
            { id: 'stop-work', icon: 'pause', label: 'Khai báo ngừng việc (NV)', disabled: closed },
            { id: 'bulk-shift', icon: 'calendar', label: 'Phân ca hàng loạt', disabled: closed }
          ];
          const pop = ui.openPopover(anchor, `<div class="popover-title">Thao tác chấm công${closed ? ' (Kỳ đã chốt)' : ''}</div><div class="popover-list">${items.map(it => `<button type="button" class="popover-item" data-op="${it.id}" ${it.disabled ? 'disabled' : ''}>${ui.icon(it.icon)}<span>${esc(it.label)}</span></button>`).join('')}</div>`, { width: 255, align: 'right' });
          $$('[data-op]', pop).forEach(b => {
            b.onclick = () => {
              ui.closePopovers();
              const id = b.dataset.op;
              if (id === 'import') openImportLogsModal();
              else if (id === 'qr') openSimulateQRPopup();
              else if (id === 'add-log') openAddLogPopup();
              else if (id === 'stop-work') openStopWorkPopup(null, { month });
              else if (id === 'bulk-shift') openBulkShiftPopup({ month });
            };
          });
        };
        if ($('[data-cc-ops]', wrap)) $('[data-cc-ops]', wrap).onclick = openOpsMenu;
        if ($('[data-cc-ops-caret]', wrap)) $('[data-cc-ops-caret]', wrap).onclick = openOpsMenu;
        if ($('[data-cc-close]', wrap)) $('[data-cc-close]', wrap).onclick = () => openClosePeriodPopup(month);
        if ($('[data-cc-reopen]', wrap)) $('[data-cc-reopen]', wrap).onclick = () => openReopenPeriodPopup(month);
        if ($('[data-cc-mgr-shift]', wrap)) $('[data-cc-mgr-shift]', wrap).onclick = () => openBulkShiftPopup({ month });
      }
    });

    // Gather tab counts cleanly (scoped)
    const rawProjects = arr(api.projectSummary?.(month)).filter(item => session.isHR || arr(item.people).some(p => scopeIds.has(p.employee?.id)));
    const alertsObj = api.alerts?.(month) || {};
    const missingCount = arr(alertsObj.missing).filter(m => scopeIds.has(m.employeeId)).length;
    const scopedLogsCount = arr(api.logs?.({ month })).filter(l => scopeIds.has(l.employeeId)).length;

    const tabsMeta = [
      { id: 'tong-hop', icon: 'calendar', label: 'Bảng công tổng hợp', count: scopeEmps.length },
      { id: 'cong-trinh', icon: 'briefcase', label: 'Theo công trình', count: rawProjects.length },
      { id: 'thieu-cham', icon: 'alert', label: 'Thiếu chấm', count: missingCount },
      { id: 'phan-ca', icon: 'sliders', label: 'Phân ca tháng', count: scopeEmps.length },
      { id: 'nhat-ky', icon: 'history', label: 'Nhật ký vào/ra', count: scopedLogsCount }
    ];

    const depts = store.catalog('phong_ban').filter(d => d.active !== false);
    const policies = arr(api.policies?.());
    const projects = arr(api.projects?.());
    const points = arr(api.points?.());

    container.innerHTML = `
      <div class="ws-tabs-bar">
        <div class="ws-tabs" role="tablist" data-cc-tabs>
          ${tabsMeta.map(t => `<button type="button" role="tab" class="ws-tab has-icon icon-top${t.id === state.tab ? ' active' : ''}" aria-selected="${t.id === state.tab}" data-cc-tab="${t.id}">${ui.icon(t.icon)}<span>${esc(t.label)} <span class="ws-tab-count">(${t.count})</span></span></button>`).join('')}
        </div>
      </div>
      <div class="ws-toolbar" data-cc-toolbar>
        <div class="ws-toolbar-left">
          <button type="button" class="ws-tool-btn text reload-btn" data-cc-reload>${ui.icon('refresh')}<span>Tải lại</span></button>
          ${!isRegularEmp && state.tab !== 'cong-trinh' ? `<select class="cc-filter-select" data-cc-f-dept aria-label="Lọc phòng ban"><option value="">Tất cả phòng ban</option>${depts.map(d => `<option value="${esc(d.id)}" ${state.departmentId === d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select>` : ''}
          ${!isRegularEmp && ['tong-hop', 'thieu-cham', 'phan-ca'].includes(state.tab) ? `<select class="cc-filter-select" data-cc-f-policy aria-label="Lọc chính sách"><option value="">Tất cả chính sách</option>${policies.map(p => `<option value="${esc(p.id)}" ${state.policyId === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>` : ''}
          ${['tong-hop', 'cong-trinh', 'nhat-ky'].includes(state.tab) ? `<select class="cc-filter-select" data-cc-f-proj aria-label="Lọc công trình"><option value="">Tất cả công trình</option>${projects.map(p => `<option value="${esc(p.id)}" ${state.projectId === p.id ? 'selected' : ''}>${esc(p.code)} · ${esc(p.name)}</option>`).join('')}</select>` : ''}
          ${state.tab === 'thieu-cham' ? `<select class="cc-filter-select" data-cc-f-mkind aria-label="Loại thiếu chấm"><option value="">Mọi loại thiếu chấm</option><option value="thieu-vao" ${state.missingKind === 'thieu-vao' ? 'selected' : ''}>Thiếu giờ vào</option><option value="thieu-ra" ${state.missingKind === 'thieu-ra' ? 'selected' : ''}>Thiếu giờ ra</option><option value="ca-hai" ${state.missingKind === 'ca-hai' ? 'selected' : ''}>Thiếu cả hai</option></select>` : ''}
          ${state.tab === 'nhat-ky' ? `
            <select class="cc-filter-select" data-cc-f-src aria-label="Lọc nguồn chấm"><option value="">Tất cả nguồn</option>${Object.entries(SOURCE_LABELS).map(([k, lbl]) => `<option value="${k}" ${state.logSource === k ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}</select>
            <select class="cc-filter-select" data-cc-f-point aria-label="Lọc điểm chấm"><option value="">Tất cả điểm chấm</option>${points.map(p => `<option value="${esc(p.id)}" ${state.logPointId === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
          ` : ''}
          <button type="button" class="ws-tool-btn text" data-cc-clear-filters hidden>${ui.icon('close', 'xs')}<span>Xoá lọc</span></button>
        </div>
        <div class="ws-toolbar-right">
          ${state.tab === 'tong-hop' ? `
            <div class="cc-seg" role="group" aria-label="Chế độ hiển thị">
              <button type="button" class="cc-seg-btn${state.viewMode === 'cong' ? ' active' : ''}" data-cc-mode="cong">Số công</button>
              <button type="button" class="cc-seg-btn${state.viewMode === 'symbol' ? ' active' : ''}" data-cc-mode="symbol">Ký hiệu</button>
              <button type="button" class="cc-seg-btn${state.viewMode === 'hours' ? ' active' : ''}" data-cc-mode="hours">Số giờ</button>
            </div>
            <button type="button" class="ws-tool-btn text" data-cc-legend>${ui.icon('info')}<span>Chú giải</span></button>
          ` : ''}
          ${state.tab === 'cong-trinh' && session.isHR && !closed ? `<button type="button" class="ws-tool-btn text" data-cc-tb-stop>${ui.icon('pause')}<span>Khai báo ngừng việc</span></button>` : ''}
          ${state.tab === 'phan-ca' && (session.isHR || session.isManager) && !closed ? `<button type="button" class="ws-tool-btn text" data-cc-tb-shift>${ui.icon('calendar')}<span>Phân ca hàng loạt</span></button>` : ''}
          ${state.tab === 'nhat-ky' && session.isHR ? `
            ${!closed ? `<button type="button" class="ws-tool-btn text" data-cc-tb-log>${ui.icon('plus')}<span>Thêm giờ tay</span></button>` : ''}
            ${!closed ? `<button type="button" class="ws-tool-btn text" data-cc-tb-import>${ui.icon('upload')}<span>Import CSV</span></button>` : ''}
            <button type="button" class="ws-tool-btn text" data-cc-tb-qr>${ui.icon('clock')}<span>Mô phỏng QR</span></button>
          ` : ''}
          <button type="button" class="ws-tool-btn text export-btn" data-cc-export>${ui.icon('download')}<span>Xuất CSV</span></button>
        </div>
      </div>
      ${closed ? `
        <div class="cc-banner-wrap">
          <div class="info-banner warning">
            <span class="cc-banner-left">${ui.icon('info')}<span>Kỳ công tháng ${formatMonth(month)} đã chốt${closeInfo?.at ? ` lúc ${u.dateTime(closeInfo.at)}` : ''}${closeInfo?.by ? ` bởi ${esc(person(closeInfo.by)?.name || '')}` : ''}. Mọi chỉnh sửa công, phân ca và giờ vào/ra đã bị khoá.</span></span>
            ${session.isHR && api.canReopen?.(month) !== false ? '<button type="button" class="button small cc-reopen-btn" data-cc-banner-reopen>Mở chốt</button>' : ''}
          </div>
        </div>
      ` : ''}
      <div class="ws-body">
        <div class="ws-table-wrap">
          <div class="ws-table-card" data-cc-card></div>
        </div>
      </div>
    `;

    // Bind tabs
    $$('[data-cc-tab]', container).forEach(btn => {
      btn.onclick = () => {
        state.tab = btn.dataset.ccTab;
        state.pageNum = 1;
        renderTimesheetPage();
      };
    });

    // Bind toolbar controls
    $('[data-cc-reload]', container).onclick = () => { renderTimesheetPage(); ui.toast('Đã tải lại dữ liệu chấm công.'); };
    if ($('[data-cc-banner-reopen]', container)) $('[data-cc-banner-reopen]', container).onclick = () => openReopenPeriodPopup(month);
    const bindSelect = (sel, key) => {
      const el = $(sel, container);
      if (el) el.onchange = () => { state[key] = el.value; state.pageNum = 1; renderTabContent(); };
    };
    bindSelect('[data-cc-f-dept]', 'departmentId');
    bindSelect('[data-cc-f-policy]', 'policyId');
    bindSelect('[data-cc-f-proj]', 'projectId');
    bindSelect('[data-cc-f-mkind]', 'missingKind');
    bindSelect('[data-cc-f-src]', 'logSource');
    bindSelect('[data-cc-f-point]', 'logPointId');

    $('[data-cc-clear-filters]', container).onclick = () => {
      state.search = '';
      state.departmentId = '';
      state.policyId = '';
      state.projectId = '';
      state.logSource = '';
      state.logPointId = '';
      state.missingKind = '';
      state.pageNum = 1;
      renderTimesheetPage();
    };
    $$('[data-cc-mode]', container).forEach(b => {
      b.onclick = () => {
        state.viewMode = b.dataset.ccMode;
        $$('[data-cc-mode]', container).forEach(x => x.classList.toggle('active', x === b));
        renderTabContent();
      };
    });
    if ($('[data-cc-legend]', container)) $('[data-cc-legend]', container).onclick = e => { e.stopPropagation(); openSymbolLegendPopover(e.currentTarget); };
    if ($('[data-cc-tb-stop]', container)) $('[data-cc-tb-stop]', container).onclick = () => openStopWorkPopup(null, { month });
    if ($('[data-cc-tb-shift]', container)) $('[data-cc-tb-shift]', container).onclick = () => openBulkShiftPopup({ month });
    if ($('[data-cc-tb-log]', container)) $('[data-cc-tb-log]', container).onclick = () => openAddLogPopup();
    if ($('[data-cc-tb-import]', container)) $('[data-cc-tb-import]', container).onclick = () => openImportLogsModal();
    if ($('[data-cc-tb-qr]', container)) $('[data-cc-tb-qr]', container).onclick = () => openSimulateQRPopup();

    let currentExporter = () => ui.toast('Không có dữ liệu để xuất.', 'error');
    $('[data-cc-export]', container).onclick = () => currentExporter();

    function updateClearButton() {
      const hasAny = Boolean(state.search || state.departmentId || state.policyId || state.projectId || state.logSource || state.logPointId || state.missingKind);
      const btn = $('[data-cc-clear-filters]', container);
      if (btn) btn.hidden = !hasAny;
    }

    function computeFilteredRows() {
      const opts = { employeeIds: [...scopeIds] };
      if (state.departmentId) opts.departmentId = state.departmentId;
      if (state.policyId) opts.policyId = state.policyId;
      if (state.projectId) opts.projectId = state.projectId;
      if (state.search.trim()) opts.q = state.search.trim();
      const rows = arr(api.computeMonth?.(month, opts)).filter(r => scopeIds.has(r.employee?.id));
      // Defense-in-depth client filter if engine ignores a filter key
      const q = u.fold(state.search.trim());
      return rows.filter(r => {
        const e = r.employee || {};
        if (state.departmentId && e.departmentId !== state.departmentId) return false;
        if (state.policyId && r.policy?.id !== state.policyId) return false;
        if (state.projectId && !Object.values(r.days || {}).some(d => d?.projectId === state.projectId)) return false;
        if (q && !u.fold(`${e.code} ${e.name} ${deptName(e.departmentId)}`).includes(q)) return false;
        return true;
      });
    }

    function renderPagerFooter(card, totalItems, extraSummaryHtml = '') {
      const totalPages = Math.max(1, Math.ceil(totalItems / state.pageSize));
      state.pageNum = Math.max(1, Math.min(state.pageNum, totalPages));
      const fromN = totalItems ? (state.pageNum - 1) * state.pageSize + 1 : 0;
      const toN = Math.min(state.pageNum * state.pageSize, totalItems);
      const start = Math.max(1, Math.min(state.pageNum - 2, totalPages - 4));
      const pages = Array.from({ length: Math.min(5, totalPages) }, (_, i) => start + i);
      return `
        <div class="table-footer">
          <div class="cc-footer-summary">
            <span>${totalItems ? `Hiển thị ${fromN}–${toN} / ${totalItems} dòng` : '0 dòng'}</span>
            ${extraSummaryHtml}
          </div>
          <div class="pagination">
            <select data-cc-ps aria-label="Số dòng mỗi trang">${[20, 50, 100].map(n => `<option value="${n}" ${n === state.pageSize ? 'selected' : ''}>${n} / trang</option>`).join('')}</select>
            <button type="button" class="icon-button" data-cc-p="1" ${state.pageNum <= 1 ? 'disabled' : ''} aria-label="Trang đầu">«</button>
            <button type="button" class="icon-button" data-cc-p="${state.pageNum - 1}" ${state.pageNum <= 1 ? 'disabled' : ''} aria-label="Trang trước">‹</button>
            <span>${pages.map(n => `<button type="button" class="page-number${n === state.pageNum ? ' active' : ''}" data-cc-p="${n}">${n}</button>`).join('')}</span>
            <button type="button" class="icon-button" data-cc-p="${state.pageNum + 1}" ${state.pageNum >= totalPages ? 'disabled' : ''} aria-label="Trang sau">›</button>
            <button type="button" class="icon-button" data-cc-p="${totalPages}" ${state.pageNum >= totalPages ? 'disabled' : ''} aria-label="Trang cuối">»</button>
          </div>
        </div>
      `;
    }

    function bindPager(card) {
      if ($('[data-cc-ps]', card)) $('[data-cc-ps]', card).onchange = e => { state.pageSize = Number(e.target.value); state.pageNum = 1; renderTabContent(); };
      $$('[data-cc-p]', card).forEach(b => {
        b.onclick = () => {
          const next = Number(b.dataset.ccP);
          if (next >= 1 && next !== state.pageNum) { state.pageNum = next; renderTabContent(); }
        };
      });
    }

    /* ---------- TAB 1: BẢNG CÔNG TỔNG HỢP ---------- */
    function renderSummaryTab(card) {
      const rows = computeFilteredRows();
      const dates = rows[0]?.dates || monthDates(month);
      const hols = holidayMap();
      const todayStr = u.today();
      setHeaderTotal(`Tổng số: ${rows.length} nhân sự`);

      // Empty state for months with no attendance activity at all (e.g. future months)
      const hasFilters = Boolean(state.search || state.departmentId || state.policyId || state.projectId);
      const hasAnyActivity = rows.some(r =>
        dates.some(d => {
          const day = r.days?.[d];
          return day && (arr(day.logs).length > 0 || Boolean(day.label) || Number(day.work) > 0 || Number(day.paid) > 0 || Boolean(day.edit) || arr(day.requests).length > 0);
        })
      );

      currentExporter = () => {
        const cols = [
          { key: 'code', label: 'Mã NV', value: r => r.employee?.code || '' },
          { key: 'name', label: 'Họ và tên', value: r => r.employee?.name || '' },
          { key: 'dept', label: 'Phòng ban', value: r => deptName(r.employee?.departmentId) },
          { key: 'policy', label: 'Chính sách', value: r => r.policy?.name || '' },
          ...dates.map(d => ({
            key: d,
            label: `${d.slice(8)}/${d.slice(5, 7)}`,
            value: r => {
              const day = r.days?.[d];
              if (state.viewMode === 'cong') return hasDayCongData(day) ? Number(day.paid || 0) : '';
              return state.viewMode === 'hours' ? (Number(day?.workedMin) > 0 ? Math.round(day.workedMin / 6) / 10 : (day?.label || '')) : (day?.label || '');
            }
          })),
          { key: 'standard', label: 'Công chuẩn', value: r => r.totals?.standard ?? 0 },
          { key: 'paid', label: 'Công HL', value: r => r.totals?.paid ?? 0 },
          { key: 'P', label: 'Phép (P)', value: r => r.totals?.P ?? 0 },
          { key: 'NB', label: 'Nghỉ bù (NB)', value: r => r.totals?.NB ?? 0 },
          { key: 'KL', label: 'Không lương (KL)', value: r => r.totals?.KL ?? 0 },
          { key: 'ot', label: 'OT (giờ)', value: r => r.totals?.otHours ?? 0 },
          { key: 'late', label: 'Muộn (lần/phút)', value: r => r.totals?.lateTimes ? `${r.totals.lateTimes}l/${r.totals.lateMin}p` : '0' },
          { key: 'cc', label: 'Chuyên cần', value: r => !r.totals?.chuyenCan?.enabled ? '—' : r.totals.chuyenCan.ok ? 'Đạt' : 'Không đạt' }
        ];
        ui.downloadCSV(`aceo-bang-cong-${month}.csv`, cols, rows);
        ui.toast(`Đã xuất bảng công ${rows.length} nhân sự.`);
      };

      if (!rows.length) {
        card.innerHTML = `<div style="flex:1;display:grid;place-items:center">${ui.empty(hasFilters ? 'Không tìm thấy nhân sự phù hợp' : `Chưa có dữ liệu nhân sự tháng ${formatMonth(month)}`, hasFilters ? 'Thử thay đổi từ khoá hoặc xoá bộ lọc đang chọn.' : 'Không có nhân sự đang làm việc trong phạm vi truy cập của bạn.', hasFilters ? '<button type="button" class="button small" data-cc-empty-reset>Xoá bộ lọc</button>' : `<button type="button" class="button primary small" data-cc-empty-now>Về tháng hiện tại (${formatMonth(defaultMonth())})</button>`)}</div>`;
        if ($('[data-cc-empty-reset]', card)) $('[data-cc-empty-reset]', card).onclick = () => $('[data-cc-clear-filters]', container)?.click();
        if ($('[data-cc-empty-now]', card)) $('[data-cc-empty-now]', card).onclick = () => { state.month = defaultMonth(); renderTimesheetPage(); };
        return;
      }

      if (!hasAnyActivity && !hasFilters && !state.forceShowEmptyMatrix) {
        const isFuture = month > defaultMonth();
        card.innerHTML = `<div style="flex:1;display:grid;place-items:center">${ui.empty(
          `Chưa có dữ liệu chấm công tháng ${formatMonth(month)}`,
          isFuture
            ? 'Tháng này nằm trong tương lai nên chưa phát sinh dữ liệu giờ vào/ra hoặc đơn từ.'
            : 'Chưa có bản ghi chấm công, đơn từ hay điều chỉnh công nào được ghi nhận trong kỳ này.',
          `<div class="actions" style="justify-content:center"><button type="button" class="button primary small" data-cc-empty-now>Về tháng hiện tại (${formatMonth(defaultMonth())})</button><button type="button" class="button small" data-cc-show-grid>Mở lưới bảng công trống</button></div>`
        )}</div>`;
        $('[data-cc-empty-now]', card).onclick = () => { state.month = defaultMonth(); renderTimesheetPage(); };
        $('[data-cc-show-grid]', card).onclick = () => { state.forceShowEmptyMatrix = true; renderTabContent(); };
        return;
      }

      const totalPages = Math.max(1, Math.ceil(rows.length / state.pageSize));
      state.pageNum = Math.max(1, Math.min(state.pageNum, totalPages));
      const slice = rows.slice((state.pageNum - 1) * state.pageSize, state.pageNum * state.pageSize);
      const visibleEmpIds = rows.map(r => r.employee.id);

      const matrixRowActions = [
        { id: 'monthly', icon: 'eye', label: 'Xem công tháng', tone: 'blue', group: 'view', onClick: r => openMonthlyPopup(r.employee.id, month) },
        { id: 'shift', icon: 'calendar', label: 'Phân ca tháng', tone: 'blue', group: 'shift', visible: () => (session.isHR || session.isManager) && !closed, onClick: r => openBulkShiftPopup({ employeeIds: [r.employee.id], month }) },
        { id: 'proxy', icon: 'doc', label: r => r.employee.id === session.employeeId ? 'Tạo đơn bổ sung' : 'Tạo đơn hộ', tone: 'purple', group: 'req', visible: r => session.isHR || session.isManager || r.employee.id === session.employeeId, onClick: () => H.navigate('don-tu/tao-don/checkin-out') }
      ];

      const dayHeaders = dates.map(d => {
        const dow = u.day(d).getDay();
        const holName = hols.get(d);
        const cls = ['cc-th-day', dow === 0 ? 'cc-col-off' : '', holName ? 'cc-col-hol' : '', d === todayStr ? 'cc-col-today' : ''].filter(Boolean).join(' ');
        return `<th class="${cls}" title="${u.date(d)} · ${DOW_FULL[dow]}${holName ? ` · ${esc(holName)}` : ''}"><span class="cc-th-day-num">${d.slice(8)}</span><span class="cc-th-day-dow">${DOW_SHORT[dow]}</span></th>`;
      }).join('');

      const bodyRows = slice.map((r, rowIdx) => {
        const emp = r.employee || {};
        const tot = r.totals || {};
        const ccObj = tot.chuyenCan || {};
        const confirmed = Boolean(r.confirm?.confirmedAt);
        const dayTds = dates.map(d => {
          const day = r.days?.[d] || {};
          const dow = u.day(d).getDay();
          const isHol = Boolean(day.holiday || hols.has(d));
          const cls = ['cc-day-cell', dow === 0 ? 'cc-day-off' : '', isHol ? 'cc-day-hol' : '', d === todayStr ? 'cc-day-today' : ''].filter(Boolean).join(' ');
          const flags = arr(day.flags);
          const reqs = arr(day.requests);
          const content = dayCellContentHTML(day, state.viewMode);
          const tip = dayCellTooltip(day, d);
          return `<td class="${cls}" tabindex="0" data-day-cell data-emp="${esc(emp.id)}" data-date="${d}" title="${esc(tip)}">${content}${day.edit ? '<span class="cc-dot-edit" title="Đã điều chỉnh tay"></span>' : ''}${flags.length ? '<span class="cc-dot-flag"></span>' : ''}${reqs.length ? '<span class="cc-dot-req"></span>' : ''}</td>`;
        }).join('');

        return `
          <tr data-m-row="${rowIdx}">
            <td class="cc-pin-code"><button type="button" class="record-link" data-emp-monthly="${esc(emp.id)}">${esc(emp.code)}</button></td>
            <td class="cc-pin-emp">
              <div class="cc-emp-cell">
                ${ui.avatar(emp)}
                <div class="cc-emp-meta">
                  <button type="button" class="record-link cc-emp-name" data-emp-monthly="${esc(emp.id)}" title="${esc(emp.name)}">${esc(emp.name)}${confirmed ? '<span class="cc-confirm-mark" title="Đã xác nhận bảng công">✓</span>' : ''}</button>
                  <span class="cc-emp-sub" title="${esc(deptName(emp.departmentId))}">${esc(deptName(emp.departmentId))}</span>
                </div>
              </div>
            </td>
            ${dayTds}
            <td class="cc-td-tot cc-td-tot-first">${u.number(tot.standard || 0)}</td>
            <td class="cc-td-tot is-paid">${u.number(tot.paid || 0)}</td>
            <td class="cc-td-tot">${Number(tot.P) ? u.number(tot.P) : '<span class="cc-empty-dash">0</span>'}</td>
            <td class="cc-td-tot">${Number(tot.NB) ? u.number(tot.NB) : '<span class="cc-empty-dash">0</span>'}</td>
            <td class="cc-td-tot">${Number(tot.KL) ? u.number(tot.KL) : '<span class="cc-empty-dash">0</span>'}</td>
            <td class="cc-td-tot">${Number(tot.otHours) ? u.number(tot.otHours) : '<span class="cc-empty-dash">0</span>'}</td>
            <td class="cc-td-tot${Number(tot.lateTimes) ? ' is-late' : ''}">${Number(tot.lateTimes) ? `${tot.lateTimes}l / ${tot.lateMin}p` : '<span class="cc-empty-dash">—</span>'}</td>
            <td class="cc-td-tot is-center" title="${esc(ccObj.reason || (ccObj.enabled ? (ccObj.ok ? 'Đạt chuyên cần' : 'Chưa đạt chuyên cần') : 'Không áp dụng'))}">${!ccObj.enabled ? '<span class="cc-empty-dash">—</span>' : ccObj.ok ? '<span class="cc-cc-ok">✓</span>' : '<span class="cc-cc-fail">✗</span>'}</td>
            <td class="row-actions-cell">${ui.rowActionsHTML(matrixRowActions, r, rowIdx)}</td>
          </tr>
        `;
      }).join('');

      const sumPaid = rows.reduce((s, r) => s + Number(r.totals?.paid || 0), 0);
      const sumOT = rows.reduce((s, r) => s + Number(r.totals?.otHours || 0), 0);
      const sumMissing = rows.reduce((s, r) => s + Number(r.totals?.missing || 0), 0);

      card.innerHTML = `
        <div class="cc-matrix-scroll" data-cc-scroll>
          <table class="cc-matrix-table${state.viewMode === 'hours' ? ' is-hours' : state.viewMode === 'cong' ? ' is-cong' : ''}">
            <thead>
              <tr>
                <th class="cc-pin-code">MÃ</th>
                <th class="cc-pin-emp cc-align-left">NHÂN SỰ</th>
                ${dayHeaders}
                <th class="cc-th-tot cc-th-tot-first" title="Số ngày công chuẩn trong tháng">CÔNG CHUẨN</th>
                <th class="cc-th-tot" title="Tổng công hưởng lương">CÔNG HL</th>
                <th class="cc-th-tot" title="Nghỉ phép năm">P</th>
                <th class="cc-th-tot" title="Nghỉ bù">NB</th>
                <th class="cc-th-tot" title="Nghỉ không lương">KL</th>
                <th class="cc-th-tot" title="Tổng giờ làm thêm (OT)">OT (G)</th>
                <th class="cc-th-tot" title="Đi muộn (số lần / tổng phút)">MUỘN</th>
                <th class="cc-th-tot" title="Chuyên cần">CHUYÊN CẦN</th>
                <th class="row-actions-cell">THAO TÁC</th>
              </tr>
            </thead>
            <tbody>${bodyRows}</tbody>
          </table>
        </div>
        ${state.viewMode === 'cong' ? `
          <div class="cc-legend-strip" data-cc-cong-legend>
            <span><strong>Số công:</strong> <strong>1</strong> = đủ công · <strong>0,5</strong> = nửa công · <strong>0</strong> = không công</span>
            <span>· Chữ nhỏ là loại ngày nghỉ/công tác (P, NB, R, L, CT, NV, KL, Ô, TS…)</span>
            <span>· <strong>—</strong> = không ca / chưa đến ngày</span>
          </div>
        ` : ''}
        ${renderPagerFooter(card, rows.length, `<span class="cc-footer-pill">Tổng công HL: <strong>${u.number(sumPaid)}</strong></span><span class="cc-footer-pill">Tổng OT: <strong>${u.number(sumOT)}g</strong></span>${sumMissing ? `<span class="cc-footer-pill" style="color:var(--aceo-danger)">Thiếu chấm: <strong>${sumMissing}</strong></span>` : ''}`)}
      `;

      // Single delegated event listener on the matrix table
      const scrollEl = $('[data-cc-scroll]', card);
      scrollEl.onclick = e => {
        const actBtn = e.target.closest('[data-row-action]');
        if (actBtn) {
          e.stopPropagation();
          const a = matrixRowActions[Number(actBtn.dataset.rowAction)];
          const row = slice[Number(actBtn.dataset.actionRow)];
          if (a && row && (!a.visible || a.visible(row))) a.onClick(row);
          return;
        }
        const monthlyBtn = e.target.closest('[data-emp-monthly]');
        if (monthlyBtn) {
          openMonthlyPopup(monthlyBtn.dataset.empMonthly, month);
          return;
        }
        const dayTd = e.target.closest('[data-day-cell]');
        if (dayTd) {
          openDayPopup(dayTd.dataset.emp, dayTd.dataset.date, { month, employeeIds: visibleEmpIds });
        }
      };
      scrollEl.onkeydown = e => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const dayTd = e.target.closest('[data-day-cell]');
        if (dayTd) {
          e.preventDefault();
          openDayPopup(dayTd.dataset.emp, dayTd.dataset.date, { month, employeeIds: visibleEmpIds });
        }
      };
      bindPager(card);
    }

    /* ---------- TAB 2: THEO CÔNG TRÌNH ---------- */
    function renderProjectsTab(card) {
      const dates = monthDates(month);
      const hols = holidayMap();
      const todayStr = u.today();
      const q = u.fold(state.search.trim());
      const allStops = arr(api.stopWorks?.(month));

      let list = arr(api.projectSummary?.(month)).filter(item => {
        const p = item.project || {};
        if (!session.isHR && !arr(item.people).some(x => scopeIds.has(x.employee?.id))) return false;
        if (state.projectId && p.id !== state.projectId) return false;
        if (q && !u.fold(`${p.code} ${p.name} ${p.address || ''}`).includes(q)) return false;
        return true;
      });
      setHeaderTotal(`Tổng số: ${list.length} công trình`);

      currentExporter = () => {
        const cols = [
          { key: 'code', label: 'Mã CT', value: x => x.project?.code || '' },
          { key: 'name', label: 'Tên công trình', value: x => x.project?.name || '' },
          { key: 'status', label: 'Trạng thái', value: x => PROJECT_STATUS[x.project?.status]?.label || '' },
          ...dates.map(d => ({ key: d, label: `${d.slice(8)}/${d.slice(5, 7)}`, value: x => x.byDate?.[d]?.people || 0 })),
          { key: 'people', label: 'Số người', value: x => arr(x.people).length },
          { key: 'totalWork', label: 'Tổng công', value: x => x.totalWork || 0 }
        ];
        ui.downloadCSV(`aceo-cong-trinh-${month}.csv`, cols, list);
        ui.toast(`Đã xuất bảng công ${list.length} công trình.`);
      };

      const projActions = [
        { id: 'view', icon: 'eye', label: 'Xem danh sách nhân sự & công', tone: 'blue', group: 'view', onClick: item => openProjectDetailPopup(item, month) },
        { id: 'stop', icon: 'pause', label: 'Khai báo ngừng việc', tone: 'orange', group: 'stop', visible: () => session.isHR && !closed, onClick: item => openStopWorkPopup(null, { projectId: item.project.id, month }) }
      ];

      const filteredStops = allStops.filter(s => {
        if (state.projectId && s.projectId !== state.projectId) return false;
        if (!session.isHR && !arr(s.employeeIds).some(id => scopeIds.has(id))) return false;
        return true;
      });

      const dayHeaders = dates.map(d => {
        const dow = u.day(d).getDay();
        const holName = hols.get(d);
        const cls = ['cc-th-day', dow === 0 ? 'cc-col-off' : '', holName ? 'cc-col-hol' : '', d === todayStr ? 'cc-col-today' : ''].filter(Boolean).join(' ');
        return `<th class="${cls}"><span class="cc-th-day-num">${d.slice(8)}</span><span class="cc-th-day-dow">${DOW_SHORT[dow]}</span></th>`;
      }).join('');

      const rowsHtml = list.map((item, idx) => {
        const p = item.project || {};
        const st = PROJECT_STATUS[p.status] || { label: p.status || '—', badge: 'huy' };
        const stopCount = allStops.filter(s => s.projectId === p.id).length;
        const cells = dates.map(d => {
          const dow = u.day(d).getDay();
          const cnt = Number(item.byDate?.[d]?.people || 0);
          const wk = Number(item.byDate?.[d]?.work || 0);
          const cls = ['cc-day-cell', dow === 0 ? 'cc-day-off' : '', hols.has(d) ? 'cc-day-hol' : '', d === todayStr ? 'cc-day-today' : ''].filter(Boolean).join(' ');
          return `<td class="${cls}" title="${u.date(d)} · ${cnt} người · ${u.number(wk)} công">${cnt > 0 ? `<span class="cc-proj-count">${cnt}</span>` : '<span class="cc-empty-dash">—</span>'}</td>`;
        }).join('');
        return `
          <tr data-proj-row="${idx}" style="cursor:pointer">
            <td class="cc-pin-code"><button type="button" class="record-link" data-proj-open="${idx}">${esc(p.code)}</button></td>
            <td class="cc-pin-proj">
              <button type="button" class="record-link cc-emp-name" data-proj-open="${idx}" title="${esc(p.name)}">${esc(p.name)}</button>
              <span class="cc-emp-sub">${esc(st.label)}${p.managerId ? ` · CHT: ${esc(person(p.managerId)?.name || '')}` : ''}</span>
            </td>
            ${cells}
            <td class="cc-td-tot cc-td-tot-first">${arr(item.people).length}</td>
            <td class="cc-td-tot is-paid">${u.number(item.totalWork || 0)}</td>
            <td class="cc-td-tot is-center">${stopCount ? `<span class="badge cho-duyet">${stopCount}</span>` : '<span class="cc-empty-dash">0</span>'}</td>
            <td class="row-actions-cell">${ui.rowActionsHTML(projActions, item, idx)}</td>
          </tr>
        `;
      }).join('');

      const stopPanelHtml = `
        <div class="cc-sub-panel">
          <div class="cc-sub-panel-head">
            <h3>Ngừng việc trong tháng ${formatMonth(month)} (${filteredStops.length})</h3>
            ${session.isHR && !closed ? `<button type="button" class="button small" data-sw-new>${ui.icon('pause')}Khai báo ngừng việc</button>` : ''}
          </div>
          ${filteredStops.length ? `
            <div class="table-scroll">
              <table class="dense-table">
                <thead><tr><th>Phạm vi</th><th>Từ – Đến ngày</th><th>Số người</th><th>Nguyên nhân (Điều 99)</th><th>Mức hưởng</th><th>Ghi chú</th>${session.isHR ? '<th class="row-actions-cell">THAO TÁC</th>' : ''}</tr></thead>
                <tbody>
                  ${filteredStops.map(s => `
                    <tr>
                      <td><strong>${esc(s.projectId ? `CT: ${projectName(s.projectId)}` : s.departmentId ? `PB: ${deptName(s.departmentId)}` : 'Theo nhóm nhân sự')}</strong></td>
                      <td>${u.date(s.from)} – ${u.date(s.to)}</td>
                      <td>${arr(s.employeeIds).length} người</td>
                      <td>${esc(stopCauseLabel(s.cause))}</td>
                      <td><strong>${Number(s.payPct ?? 0)}%</strong></td>
                      <td><div class="cell-ellipsis">${esc(s.note || '—')}</div></td>
                      ${session.isHR ? `<td class="row-actions-cell"><div class="row-actions"><button type="button" class="row-action tone-blue" data-sw-edit="${esc(s.id)}" title="Sửa" ${closed ? 'disabled' : ''}>${ui.icon('edit')}</button><button type="button" class="row-action tone-red" data-sw-del="${esc(s.id)}" title="Xoá" ${closed ? 'disabled' : ''}>${ui.icon('trash')}</button></div></td>` : ''}
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : '<p class="muted small" style="margin:4px 0">Chưa có khai báo ngừng việc nào trong tháng này.</p>'}
        </div>
      `;

      if (!list.length) {
        card.innerHTML = `<div style="flex:1;display:grid;place-items:center">${ui.empty(`Chưa có dữ liệu theo công trình tháng ${formatMonth(month)}`, 'Chưa có công trình đang hoạt động hoặc chưa phát sinh ngày công gắn công trình.')}</div>${stopPanelHtml}`;
      } else {
        const totalWorkAll = list.reduce((s, x) => s + Number(x.totalWork || 0), 0);
        card.innerHTML = `
          <div class="cc-matrix-scroll" data-proj-scroll>
            <table class="cc-matrix-table cc-proj-table">
              <thead>
                <tr>
                  <th class="cc-pin-code">MÃ CT</th>
                  <th class="cc-pin-proj cc-align-left">CÔNG TRÌNH</th>
                  ${dayHeaders}
                  <th class="cc-th-tot cc-th-tot-first">SỐ NGƯỜI</th>
                  <th class="cc-th-tot">TỔNG CÔNG</th>
                  <th class="cc-th-tot">NGỪNG VIỆC</th>
                  <th class="row-actions-cell">THAO TÁC</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
          ${stopPanelHtml}
          <div class="table-footer">
            <div class="cc-footer-summary">
              <span>${list.length} công trình</span>
              <span class="cc-footer-pill">Tổng công công trình: <strong>${u.number(totalWorkAll)}</strong></span>
            </div>
            <span class="small muted">Bấm vào dòng công trình để xem danh sách nhân sự chi tiết</span>
          </div>
        `;
        $('[data-proj-scroll]', card).onclick = e => {
          const actBtn = e.target.closest('[data-row-action]');
          if (actBtn) {
            e.stopPropagation();
            const a = projActions[Number(actBtn.dataset.rowAction)];
            const item = list[Number(actBtn.dataset.actionRow)];
            if (a && item && (!a.visible || a.visible(item))) a.onClick(item);
            return;
          }
          const tr = e.target.closest('[data-proj-row]');
          if (tr) openProjectDetailPopup(list[Number(tr.dataset.projRow)], month);
        };
      }

      if ($('[data-sw-new]', card)) $('[data-sw-new]', card).onclick = () => openStopWorkPopup(null, { month, projectId: state.projectId || undefined });
      $$('[data-sw-edit]', card).forEach(b => {
        b.onclick = () => {
          const rec = allStops.find(x => x.id === b.dataset.swEdit);
          if (rec) openStopWorkPopup(rec, { month });
        };
      });
      $$('[data-sw-del]', card).forEach(b => {
        b.onclick = async () => {
          const reason = await ui.confirmDialog({ title: 'Xoá khai báo ngừng việc', message: 'Khai báo ngừng việc này sẽ bị xoá khỏi tháng công.', requireNote: true, confirmLabel: 'Xoá', danger: true });
          if (!reason) return;
          const res = tryWrite(() => api.removeStopWork(b.dataset.swDel, reason), 'Đã xoá khai báo ngừng việc.');
          if (res.ok) renderTimesheetPage();
        };
      });
    }

    /* ---------- TAB 3: THIẾU CHẤM ---------- */
    function renderMissingTab(card) {
      const monthRows = computeFilteredRows();
      let items = [];
      monthRows.forEach(r => {
        arr(r.dates).forEach(d => {
          const day = r.days?.[d];
          const flags = arr(day?.flags);
          const missIn = flags.includes('thieu-vao');
          const missOut = flags.includes('thieu-ra');
          if (!missIn && !missOut) return;
          const kind = missIn && missOut ? 'ca-hai' : missIn ? 'thieu-vao' : 'thieu-ra';
          if (state.missingKind && state.missingKind !== kind) return;
          items.push({ employee: r.employee, date: d, day, missIn, missOut, kind });
        });
      });
      items.sort((a, b) => b.date.localeCompare(a.date) || String(a.employee.code).localeCompare(String(b.employee.code)));
      setHeaderTotal(`Tổng số: ${items.length} lượt thiếu chấm`);

      currentExporter = () => {
        const cols = [
          { key: 'code', label: 'Mã NV', value: x => x.employee.code },
          { key: 'name', label: 'Họ tên', value: x => x.employee.name },
          { key: 'dept', label: 'Phòng ban', value: x => deptName(x.employee.departmentId) },
          { key: 'date', label: 'Ngày', value: x => u.date(x.date) },
          { key: 'shift', label: 'Ca', value: x => x.day.shift?.name || '—' },
          { key: 'in', label: 'Giờ vào', value: x => x.day.firstIn || 'Thiếu' },
          { key: 'out', label: 'Giờ ra', value: x => x.day.lastOut || 'Thiếu' },
          { key: 'kind', label: 'Loại thiếu', value: x => x.kind === 'ca-hai' ? 'Thiếu cả vào & ra' : x.missIn ? 'Thiếu giờ vào' : 'Thiếu giờ ra' }
        ];
        ui.downloadCSV(`aceo-thieu-cham-${month}.csv`, cols, items);
        ui.toast(`Đã xuất ${items.length} dòng thiếu chấm.`);
      };

      if (!items.length) {
        card.innerHTML = `<div style="flex:1;display:grid;place-items:center">${ui.empty(`Không có lượt thiếu chấm công tháng ${formatMonth(month)}`, 'Tất cả ngày công trong phạm vi đều đã có đủ giờ vào và giờ ra.')}</div>`;
        return;
      }

      const totalPages = Math.max(1, Math.ceil(items.length / state.pageSize));
      state.pageNum = Math.max(1, Math.min(state.pageNum, totalPages));
      const slice = items.slice((state.pageNum - 1) * state.pageSize, state.pageNum * state.pageSize);

      const missActions = [
        { id: 'view', icon: 'eye', label: 'Xem chi tiết ngày', tone: 'blue', group: 'view', onClick: it => openDayPopup(it.employee.id, it.date, { month }) },
        { id: 'edit', icon: 'edit', label: 'Điều chỉnh công', tone: 'blue', group: 'edit', visible: () => session.isHR && !closed, onClick: it => openDayPopup(it.employee.id, it.date, { month, startEdit: true }) },
        {
          id: 'remind', icon: 'bell', label: 'Nhắc tạo đơn bổ sung', tone: 'orange', group: 'act',
          visible: () => session.isHR || session.isManager,
          onClick: it => {
            store.logActivity({
              module: 'cham-cong',
              section: 'Thiếu chấm công',
              action: 'Nhắc tạo đơn bổ sung',
              detail: `${it.employee.code} · ${it.employee.name} · ngày ${u.date(it.date)} (${it.missIn && it.missOut ? 'Thiếu vào & ra' : it.missIn ? 'Thiếu vào' : 'Thiếu ra'})`
            });
            ui.toast(`Đã gửi nhắc tạo đơn bổ sung tới ${it.employee.name} (ngày ${u.date(it.date)}).`);
          }
        },
        { id: 'req', icon: 'doc', label: it => it.employee.id === session.employeeId ? 'Tạo đơn bổ sung' : 'Tạo đơn hộ', tone: 'purple', group: 'act', onClick: () => H.navigate('don-tu/tao-don/checkin-out') }
      ];

      card.innerHTML = `
        <div class="table-scroll" data-miss-scroll>
          <table class="dense-table">
            <thead>
              <tr>
                <th class="stt-cell">STT</th>
                <th>MÃ NV</th>
                <th>NHÂN SỰ</th>
                <th>NGÀY</th>
                <th>CA LÀM VIỆC</th>
                <th>GIỜ VÀO</th>
                <th>GIỜ RA</th>
                <th>TÌNH TRẠNG</th>
                <th>ĐƠN BỔ SUNG</th>
                <th class="row-actions-cell">THAO TÁC</th>
              </tr>
            </thead>
            <tbody>
              ${slice.map((it, i) => {
                const pendingReq = arr(it.day.requests).find(r => r.type === 'checkin-out' && r.status === 'cho-duyet');
                return `
                  <tr data-miss-row="${i}" style="cursor:pointer">
                    <td class="stt-cell">${(state.pageNum - 1) * state.pageSize + i + 1}</td>
                    <td><button type="button" class="record-link" data-miss-open="${i}">${esc(it.employee.code)}</button></td>
                    <td><div class="cell-person">${ui.avatar(it.employee)}<span><strong>${esc(it.employee.name)}</strong><small>${esc(deptName(it.employee.departmentId))}</small></span></div></td>
                    <td><strong>${u.date(it.date)}</strong> <span class="muted small">(${weekdayShort(it.date)})</span></td>
                    <td>${it.day.shift ? `${esc(it.day.shift.code)} · ${esc(it.day.shift.start)}–${esc(it.day.shift.end)}` : '—'}</td>
                    <td>${it.day.firstIn ? `<span style="font-family:var(--aceo-font-mono)">${esc(it.day.firstIn)}</span>` : '<span class="badge khong-duyet">Thiếu vào</span>'}</td>
                    <td>${it.day.lastOut ? `<span style="font-family:var(--aceo-font-mono)">${esc(it.day.lastOut)}</span>` : '<span class="badge khong-duyet">Thiếu ra</span>'}</td>
                    <td><span class="cc-flag-pill">${it.kind === 'ca-hai' ? 'Thiếu cả hai' : it.missIn ? 'Thiếu giờ vào' : 'Thiếu giờ ra'}</span></td>
                    <td>${pendingReq ? `<a class="badge cho-duyet" href="#/don-tu/chi-tiet/${esc(pendingReq.id)}">${esc(pendingReq.code)} · Chờ duyệt</a>` : '<span class="muted small">Chưa có đơn</span>'}</td>
                    <td class="row-actions-cell">${ui.rowActionsHTML(missActions, it, i)}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
        ${renderPagerFooter(card, items.length)}
      `;

      $('[data-miss-scroll]', card).onclick = e => {
        const actBtn = e.target.closest('[data-row-action]');
        if (actBtn) {
          e.stopPropagation();
          const a = missActions[Number(actBtn.dataset.rowAction)];
          const it = slice[Number(actBtn.dataset.actionRow)];
          if (a && it && (!a.visible || a.visible(it))) a.onClick(it);
          return;
        }
        if (e.target.closest('a')) return;
        const tr = e.target.closest('[data-miss-row]');
        if (tr) {
          const it = slice[Number(tr.dataset.missRow)];
          if (it) openDayPopup(it.employee.id, it.date, { month });
        }
      };
      bindPager(card);
    }

    /* ---------- TAB 4: PHÂN CA THÁNG ---------- */
    function renderShiftTab(card) {
      const rows = computeFilteredRows();
      const dates = rows[0]?.dates || monthDates(month);
      const hols = holidayMap();
      const todayStr = u.today();
      const canAssign = (session.isHR || session.isManager) && !closed;
      const activeShifts = store.catalog('ca_lam_viec').filter(s => s.active !== false);
      setHeaderTotal(`Tổng số: ${rows.length} nhân sự`);

      currentExporter = () => {
        const cols = [
          { key: 'code', label: 'Mã NV', value: r => r.employee.code },
          { key: 'name', label: 'Họ tên', value: r => r.employee.name },
          { key: 'dept', label: 'Phòng ban', value: r => deptName(r.employee.departmentId) },
          { key: 'policy', label: 'Chính sách', value: r => r.policy?.name || '' },
          ...dates.map(d => ({ key: d, label: `${d.slice(8)}/${d.slice(5, 7)}`, value: r => r.days?.[d]?.shift?.code || (r.days?.[d]?.holiday ? 'Lễ' : 'Nghỉ') }))
        ];
        ui.downloadCSV(`aceo-phan-ca-${month}.csv`, cols, rows);
        ui.toast(`Đã xuất bảng phân ca ${rows.length} nhân sự.`);
      };

      if (!rows.length) {
        card.innerHTML = `<div style="flex:1;display:grid;place-items:center">${ui.empty('Không có nhân sự phù hợp', 'Thử xoá bộ lọc hoặc chọn tháng khác.')}</div>`;
        return;
      }

      const totalPages = Math.max(1, Math.ceil(rows.length / state.pageSize));
      state.pageNum = Math.max(1, Math.min(state.pageNum, totalPages));
      const slice = rows.slice((state.pageNum - 1) * state.pageSize, state.pageNum * state.pageSize);

      const shiftRowActions = [
        { id: 'bulk', icon: 'calendar', label: 'Phân ca hàng loạt cho nhân sự này', tone: 'blue', group: 'shift', visible: () => canAssign, onClick: r => openBulkShiftPopup({ employeeIds: [r.employee.id], month }) },
        { id: 'view', icon: 'eye', label: 'Xem công tháng', tone: 'blue', group: 'view', onClick: r => openMonthlyPopup(r.employee.id, month) }
      ];

      const dayHeaders = dates.map(d => {
        const dow = u.day(d).getDay();
        const holName = hols.get(d);
        const cls = ['cc-th-day', dow === 0 ? 'cc-col-off' : '', holName ? 'cc-col-hol' : '', d === todayStr ? 'cc-col-today' : ''].filter(Boolean).join(' ');
        return `<th class="${cls}" title="${u.date(d)} · ${DOW_FULL[dow]}${holName ? ` · ${esc(holName)}` : ''}"><span class="cc-th-day-num">${d.slice(8)}</span><span class="cc-th-day-dow">${DOW_SHORT[dow]}</span></th>`;
      }).join('');

      const bodyRows = slice.map((r, rowIdx) => {
        const emp = r.employee;
        let shiftCount = 0;
        const cells = dates.map(d => {
          const day = r.days?.[d] || {};
          const dow = u.day(d).getDay();
          const isHol = Boolean(day.holiday || hols.has(d));
          const sh = day.shift || null;
          if (sh) shiftCount++;
          const isNight = sh && sh.end && sh.start && sh.end < sh.start;
          const cls = ['cc-day-cell', dow === 0 ? 'cc-day-off' : '', isHol ? 'cc-day-hol' : '', d === todayStr ? 'cc-day-today' : ''].filter(Boolean).join(' ');
          const label = isHol && !sh
            ? '<span class="cc-shift-chip is-hol">Lễ</span>'
            : sh
              ? `<span class="cc-shift-chip${isNight ? ' is-night' : ''}">${esc(sh.code)}</span>`
              : '<span class="cc-shift-chip is-off">—</span>';
          const tip = `${u.date(d)} (${DOW_SHORT[dow]}) · ${sh ? `${sh.code} · ${sh.name} (${sh.start}–${sh.end})` : isHol ? (day.holiday?.name || hols.get(d) || 'Ngày lễ') : 'Nghỉ'}${canAssign ? ' · Bấm để đổi ca' : ''}`;
          return `<td class="${cls}" tabindex="0" data-shift-cell data-emp="${esc(emp.id)}" data-date="${d}" data-cur-shift="${esc(sh?.id || '')}" title="${esc(tip)}">${label}</td>`;
        }).join('');
        return `
          <tr>
            <td class="cc-pin-code"><button type="button" class="record-link" data-emp-monthly="${esc(emp.id)}">${esc(emp.code)}</button></td>
            <td class="cc-pin-emp">
              <div class="cc-emp-cell">
                ${ui.avatar(emp)}
                <div class="cc-emp-meta">
                  <button type="button" class="record-link cc-emp-name" data-emp-monthly="${esc(emp.id)}">${esc(emp.name)}</button>
                  <span class="cc-emp-sub">${esc(r.policy?.name || deptName(emp.departmentId))}</span>
                </div>
              </div>
            </td>
            ${cells}
            <td class="cc-td-tot cc-td-tot-first"><strong>${shiftCount}</strong></td>
            <td class="row-actions-cell">${ui.rowActionsHTML(shiftRowActions, r, rowIdx)}</td>
          </tr>
        `;
      }).join('');

      card.innerHTML = `
        <div class="cc-matrix-scroll" data-shift-scroll>
          <table class="cc-matrix-table">
            <thead>
              <tr>
                <th class="cc-pin-code">MÃ</th>
                <th class="cc-pin-emp cc-align-left">NHÂN SỰ</th>
                ${dayHeaders}
                <th class="cc-th-tot cc-th-tot-first">SỐ CA</th>
                <th class="row-actions-cell">THAO TÁC</th>
              </tr>
            </thead>
            <tbody>${bodyRows}</tbody>
          </table>
        </div>
        ${renderPagerFooter(card, rows.length, canAssign ? '<span class="small muted">Bấm vào từng ô ngày để đổi ca nhanh hoặc chọn Nghỉ</span>' : '')}
      `;

      $('[data-shift-scroll]', card).onclick = e => {
        const actBtn = e.target.closest('[data-row-action]');
        if (actBtn) {
          e.stopPropagation();
          const a = shiftRowActions[Number(actBtn.dataset.rowAction)];
          const row = slice[Number(actBtn.dataset.actionRow)];
          if (a && row && (!a.visible || a.visible(row))) a.onClick(row);
          return;
        }
        const monthlyBtn = e.target.closest('[data-emp-monthly]');
        if (monthlyBtn) { openMonthlyPopup(monthlyBtn.dataset.empMonthly, month); return; }
        const td = e.target.closest('[data-shift-cell]');
        if (!td) return;
        const empId = td.dataset.emp, date = td.dataset.date, curShift = td.dataset.curShift;
        if (!session.isHR && !session.isManager) { openDayPopup(empId, date, { month }); return; }
        if (closed) { ui.toast('Kỳ công đã chốt, không thể thay đổi phân ca.', 'error'); return; }
        e.stopPropagation();
        const emp = person(empId);
        const pop = ui.openPopover(td, `
          <div class="popover-title">${esc(emp?.name || '')} · ${u.date(date)} (${weekdayShort(date)})</div>
          <div class="popover-list">
            <button type="button" class="popover-item${!curShift ? ' active' : ''}" data-pick-shift=""><span>Nghỉ (Không phân ca)</span>${!curShift ? ui.icon('check', 'xs ml-auto') : ''}</button>
            ${activeShifts.map(s => `<button type="button" class="popover-item${curShift === s.id ? ' active' : ''}" data-pick-shift="${esc(s.id)}"><span><strong>${esc(s.code)}</strong> · ${esc(s.name)} <small class="muted">(${esc(s.start)}–${esc(s.end)})</small></span>${curShift === s.id ? ui.icon('check', 'xs ml-auto') : ''}</button>`).join('')}
          </div>
        `, { width: 290, align: 'left' });
        $$('[data-pick-shift]', pop).forEach(btn => {
          btn.onclick = () => {
            const sid = btn.dataset.pickShift || null;
            ui.closePopovers();
            const out = tryWrite(() => api.setShift(empId, date, sid), sid ? `Đã phân ca ${shiftById(sid)?.code || ''} ngày ${u.date(date)}.` : `Đã chuyển ngày ${u.date(date)} sang Nghỉ.`);
            if (out.ok) renderTabContent();
          };
        });
      };
      bindPager(card);
    }

    /* ---------- TAB 5: NHẬT KÝ VÀO/RA ---------- */
    function renderLogsTab(card) {
      const q = u.fold(state.search.trim());
      let logs = arr(api.logs?.({ month })).filter(l => {
        if (!scopeIds.has(l.employeeId)) return false;
        const emp = person(l.employeeId);
        if (state.departmentId && emp?.departmentId !== state.departmentId) return false;
        if (state.projectId && l.projectId !== state.projectId) return false;
        if (state.logSource && l.source !== state.logSource) return false;
        if (state.logPointId && l.pointId !== state.logPointId) return false;
        if (q && !u.fold(`${emp?.code || ''} ${emp?.name || ''} ${pointName(l.pointId)} ${projectName(l.projectId)} ${l.note || ''}`).includes(q)) return false;
        return true;
      });
      logs.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || String(b.time || '').localeCompare(String(a.time || '')));
      setHeaderTotal(`Tổng số: ${logs.length} lượt chấm`);

      currentExporter = () => {
        const cols = [
          { key: 'date', label: 'Ngày', value: l => u.date(l.date) },
          { key: 'time', label: 'Giờ', value: l => l.time },
          { key: 'type', label: 'Loại', value: l => l.type === 'in' ? 'Vào' : 'Ra' },
          { key: 'code', label: 'Mã NV', value: l => person(l.employeeId)?.code || '' },
          { key: 'name', label: 'Nhân sự', value: l => person(l.employeeId)?.name || '' },
          { key: 'source', label: 'Nguồn', value: l => SOURCE_LABELS[l.source] || l.source || '' },
          { key: 'point', label: 'Điểm chấm', value: l => pointName(l.pointId) },
          { key: 'project', label: 'Công trình', value: l => projectName(l.projectId) },
          { key: 'note', label: 'Ghi chú', value: l => l.note || '' }
        ];
        ui.downloadCSV(`aceo-nhat-ky-cham-cong-${month}.csv`, cols, logs);
        ui.toast(`Đã xuất ${logs.length} bản ghi vào/ra.`);
      };

      if (!logs.length) {
        card.innerHTML = `<div style="flex:1;display:grid;place-items:center">${ui.empty(`Chưa có nhật ký vào/ra tháng ${formatMonth(month)}`, 'Chưa có bản ghi chấm công nào khớp bộ lọc hiện tại.', session.isHR && !closed ? '<div class="actions" style="justify-content:center"><button type="button" class="button primary small" data-log-empty-add>Thêm giờ tay</button><button type="button" class="button small" data-log-empty-qr>Mô phỏng quét QR</button></div>' : '')}</div>`;
        if ($('[data-log-empty-add]', card)) $('[data-log-empty-add]', card).onclick = () => openAddLogPopup();
        if ($('[data-log-empty-qr]', card)) $('[data-log-empty-qr]', card).onclick = () => openSimulateQRPopup();
        return;
      }

      const totalPages = Math.max(1, Math.ceil(logs.length / state.pageSize));
      state.pageNum = Math.max(1, Math.min(state.pageNum, totalPages));
      const slice = logs.slice((state.pageNum - 1) * state.pageSize, state.pageNum * state.pageSize);

      const logActions = [
        { id: 'view', icon: 'eye', label: 'Xem chi tiết ngày công', tone: 'blue', group: 'view', onClick: l => openDayPopup(l.employeeId, l.date, { month }) },
        {
          id: 'delete', icon: 'trash', label: 'Xoá bản ghi (bắt buộc lý do)', tone: 'red', group: 'del',
          visible: () => session.isHR && !closed,
          onClick: async l => {
            const emp = person(l.employeeId);
            const reason = await ui.confirmDialog({
              title: 'Xoá bản ghi vào/ra',
              message: `${emp?.name || l.employeeId} · ${u.date(l.date)} lúc ${l.time} (${l.type === 'in' ? 'Vào' : 'Ra'}). Vui lòng nhập lý do xoá.`,
              requireNote: true,
              confirmLabel: 'Xoá',
              danger: true
            });
            if (!reason) return;
            const out = tryWrite(() => api.removeLog(l.id, reason), 'Đã xoá bản ghi giờ chấm.');
            if (out.ok) renderTimesheetPage();
          }
        }
      ];

      card.innerHTML = `
        <div class="table-scroll" data-log-scroll>
          <table class="dense-table">
            <thead>
              <tr>
                <th class="stt-cell">STT</th>
                <th>NGÀY</th>
                <th>GIỜ</th>
                <th>LOẠI</th>
                <th>NHÂN SỰ</th>
                <th>NGUỒN</th>
                <th>ĐIỂM CHẤM</th>
                <th>CÔNG TRÌNH</th>
                <th>GHI CHÚ</th>
                <th class="row-actions-cell">THAO TÁC</th>
              </tr>
            </thead>
            <tbody>
              ${slice.map((l, i) => {
                const emp = person(l.employeeId);
                return `
                  <tr data-log-row="${i}" style="cursor:pointer">
                    <td class="stt-cell">${(state.pageNum - 1) * state.pageSize + i + 1}</td>
                    <td>${u.date(l.date)} <span class="muted small">(${weekdayShort(l.date)})</span></td>
                    <td><strong style="font-family:var(--aceo-font-mono)">${esc(l.time)}</strong></td>
                    <td><span class="badge ${l.type === 'in' ? 'da-duyet' : 'cho-duyet'}">${l.type === 'in' ? 'Vào' : 'Ra'}</span></td>
                    <td><div class="cell-person">${ui.avatar(emp)}<span><strong>${esc(emp?.name || l.employeeId)}</strong><small>${esc(emp?.code || '')} · ${esc(deptName(emp?.departmentId))}</small></span></div></td>
                    <td><span class="chip">${esc(SOURCE_LABELS[l.source] || l.source || '—')}</span></td>
                    <td>${esc(pointName(l.pointId))}</td>
                    <td>${esc(projectName(l.projectId))}</td>
                    <td><div class="cell-ellipsis" title="${esc(l.note || '')}">${esc(l.note || '—')}</div></td>
                    <td class="row-actions-cell">${ui.rowActionsHTML(logActions, l, i)}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
        ${renderPagerFooter(card, logs.length)}
      `;

      $('[data-log-scroll]', card).onclick = e => {
        const actBtn = e.target.closest('[data-row-action]');
        if (actBtn) {
          e.stopPropagation();
          const a = logActions[Number(actBtn.dataset.rowAction)];
          const l = slice[Number(actBtn.dataset.actionRow)];
          if (a && l && (!a.visible || a.visible(l))) a.onClick(l);
          return;
        }
        const tr = e.target.closest('[data-log-row]');
        if (tr) {
          const l = slice[Number(tr.dataset.logRow)];
          if (l) openDayPopup(l.employeeId, l.date, { month });
        }
      };
      bindPager(card);
    }

    function renderTabContent() {
      updateClearButton();
      const card = $('[data-cc-card]', container);
      if (!card) return;
      if (state.tab === 'tong-hop') renderSummaryTab(card);
      else if (state.tab === 'cong-trinh') renderProjectsTab(card);
      else if (state.tab === 'thieu-cham') renderMissingTab(card);
      else if (state.tab === 'phan-ca') renderShiftTab(card);
      else if (state.tab === 'nhat-ky') renderLogsTab(card);
    }

    renderTabContent();
  }

  /* ========== DASHBOARD CHẤM CÔNG (#/cham-cong/tong-quan) ========== */
  function renderOverviewPage() {
    state.page = 'tong-quan';
    const container = ui.main();
    const month = parseMonth(state.month);
    if (!requireEngine(container, 'DASHBOARD CHẤM CÔNG')) return;
    const api = cc();
    syncHash('cham-cong/tong-quan', { month });

    setupWorkspaceHeader({
      title: 'DASHBOARD CHẤM CÔNG',
      month,
      onMonthChange: next => { state.month = parseMonth(next); renderOverviewPage(); },
      searchPlaceholder: 'Tìm kiếm nhanh…'
    });
    setHeaderTotal('');

    const todayStr = u.today();
    const stats = api.dayStats?.(todayStr) || { total: 0, present: 0, late: 0, onLeave: 0, absent: 0, missing: 0 };
    const scopeEmps = scopedEmployees(month);
    const scopeIds = new Set(scopeEmps.map(e => e.id));
    const rows = arr(api.computeMonth?.(month, { employeeIds: [...scopeIds] })).filter(r => scopeIds.has(r.employee?.id));
    const alerts = api.alerts?.(month) || { missing: [], projectMissing: [], otNearCap: [], pendingInPeriod: [], noShift: [], total: 0 };

    // Monthly OT totals (hours only, NO money)
    let otTotal = 0, ot150 = 0, ot200 = 0, ot300 = 0, otNight = 0, otComp = 0, otPeople = 0;
    const deptMap = new Map();
    rows.forEach(r => {
      const t = r.totals || {};
      otTotal += Number(t.otHours || 0);
      ot150 += Number(t.h150 || 0);
      ot200 += Number(t.h200 || 0);
      ot300 += Number(t.h300 || 0);
      otNight += Number(t.night || 0);
      otComp += Number(t.comp || 0);
      if (Number(t.otHours || 0) > 0) otPeople++;

      const did = r.employee?.departmentId || '_other';
      const entry = deptMap.get(did) || { id: did, name: deptName(did), attended: 0, onTime: 0 };
      Object.values(r.days || {}).forEach(d => {
        if (d && Number(d.work) > 0) {
          entry.attended++;
          if (!(Number(d.lateMin) > 0) && !(Number(d.earlyMin) > 0)) entry.onTime++;
        }
      });
      deptMap.set(did, entry);
    });
    const deptStats = [...deptMap.values()].filter(x => x.attended > 0).sort((a, b) => (b.onTime / b.attended) - (a.onTime / a.attended));
    const allAttended = deptStats.reduce((s, x) => s + x.attended, 0);
    const allOnTime = deptStats.reduce((s, x) => s + x.onTime, 0);
    const avgPct = allAttended ? Math.round(allOnTime / allAttended * 100) : 0;

    const scopedAlertTotal = arr(alerts.missing).filter(x => scopeIds.has(x.employeeId)).length
      + arr(alerts.projectMissing).filter(x => scopeIds.has(x.employeeId)).length
      + arr(alerts.otNearCap).filter(x => scopeIds.has(x.employeeId)).length
      + arr(alerts.pendingInPeriod).filter(r => scopeIds.has(r.employeeId)).length
      + arr(alerts.noShift).filter(x => scopeIds.has(x.employeeId)).length;

    // Actionable queue items (scoped)
    const actionItems = [
      ...arr(alerts.missing).filter(x => scopeIds.has(x.employeeId)).slice(0, 6).map(x => ({
        kind: 'missing', empId: x.employeeId, date: x.date,
        title: `${person(x.employeeId)?.name || x.employeeId} · Ngày ${u.date(x.date)}`,
        sub: `${deptName(person(x.employeeId)?.departmentId)} · Thiếu giờ chấm vào/ra`,
        pill: 'Thiếu chấm', pillCls: 'danger'
      })),
      ...arr(alerts.projectMissing).filter(x => scopeIds.has(x.employeeId)).slice(0, 4).map(x => ({
        kind: 'project', empId: x.employeeId, date: x.date,
        title: `${person(x.employeeId)?.name || x.employeeId} · Ngày ${u.date(x.date)}`,
        sub: `${deptName(person(x.employeeId)?.departmentId)} · Chưa gắn công trình`,
        pill: 'Thiếu công trình', pillCls: 'warn'
      })),
      ...arr(alerts.pendingInPeriod).filter(r => scopeIds.has(r.employeeId)).slice(0, 4).map(r => ({
        kind: 'req', reqId: r.id, empId: r.employeeId,
        title: `${r.code} · ${person(r.employeeId)?.name || ''}`,
        sub: `${H.donTu?.types?.[r.type]?.label || r.type} · Đơn chờ duyệt trong kỳ`,
        pill: 'Chờ duyệt', pillCls: 'warn'
      })),
      ...arr(alerts.otNearCap).filter(x => scopeIds.has(x.employeeId)).slice(0, 4).map(x => ({
        kind: 'ot', empId: x.employeeId,
        title: `${person(x.employeeId)?.name || x.employeeId}`,
        sub: `${deptName(person(x.employeeId)?.departmentId)} · Đã làm thêm ${u.number(x.hours)} / 40 giờ tháng`,
        pill: `${u.number(x.hours)}g OT`, pillCls: Number(x.hours) >= 40 ? 'danger' : 'warn'
      }))
    ];

    container.innerHTML = `<div class="ws-content-pad">
      <div class="stats-grid">
        <div class="panel stat-card"><span class="stat-icon" style="--tone:var(--aceo-success);--tint:var(--aceo-success-soft)">${ui.icon('approve')}</span><div><div class="stat-label">Có mặt hôm nay</div><div class="stat-value">${stats.present} <small class="muted" style="font-size:14px">/ ${stats.total}</small></div><div class="stat-note">Ngày ${u.date(todayStr)}</div></div></div>
        <div class="panel stat-card"><span class="stat-icon" style="--tone:var(--aceo-warning);--tint:var(--aceo-warning-soft)">${ui.icon('clock')}</span><div><div class="stat-label">Đi muộn hôm nay</div><div class="stat-value">${stats.late}</div><div class="stat-note">Theo giờ vào ca quy định</div></div></div>
        <div class="panel stat-card"><span class="stat-icon" style="--tone:var(--aceo-danger);--tint:var(--aceo-danger-soft)">${ui.icon('alert')}</span><div><div class="stat-label">Nghỉ · Vắng · Thiếu chấm</div><div class="stat-value">${stats.onLeave} · ${stats.absent} · ${stats.missing}</div><div class="stat-note">Hôm nay (${u.date(todayStr)})</div></div></div>
        <div class="panel stat-card"><span class="stat-icon" style="--tone:var(--aceo-purple);--tint:var(--aceo-surface-muted)">${ui.icon('briefcase')}</span><div><div class="stat-label">Tổng giờ làm thêm (OT)</div><div class="stat-value">${u.number(otTotal)}g</div><div class="stat-note">Tháng ${formatMonth(month)} · ${otPeople} nhân sự</div></div></div>
      </div>

      <div class="hs-two-col">
        <section class="panel panel-pad">
          <div class="panel-title"><h2>Tỷ lệ đúng giờ theo phòng ban</h2><small>Tháng ${formatMonth(month)} · Trung bình <strong>${avgPct}%</strong></small></div>
          ${deptStats.length ? `<div class="hs-departments">${deptStats.map(d => {
            const pct = Math.round(d.onTime / d.attended * 100);
            const cls = pct >= 90 ? 'cc-bar-good' : pct < 75 ? 'cc-bar-warn' : '';
            return `<div><div class="hs-bar-label"><span>${esc(d.name)}</span><strong>${pct}% <small class="muted">(${d.onTime}/${d.attended} công)</small></strong></div><div class="hs-bar-track"><span class="${cls}" style="width:${pct}%"></span></div></div>`;
          }).join('')}</div>` : ui.emptyInline(`Chưa có dữ liệu chấm công trong tháng ${formatMonth(month)}`)}
        </section>

        <section class="panel panel-pad">
          <div class="panel-title"><h2>Chi tiết giờ làm thêm & lối tắt</h2><small>Tháng ${formatMonth(month)}</small></div>
          <div class="cc-ot-grid">
            <div class="cc-ot-tile"><small>OT ngày thường (150%)</small><strong>${u.number(ot150)}g</strong></div>
            <div class="cc-ot-tile"><small>OT nghỉ tuần (200%)</small><strong>${u.number(ot200)}g</strong></div>
            <div class="cc-ot-tile"><small>OT ngày lễ (300%)</small><strong>${u.number(ot300)}g</strong></div>
            <div class="cc-ot-tile"><small>Giờ làm ban đêm</small><strong>${u.number(otNight)}g</strong></div>
            <div class="cc-ot-tile"><small>OT đổi nghỉ bù</small><strong>${u.number(otComp)}g</strong></div>
            <div class="cc-ot-tile"><small>Nhân sự có mặt</small><strong>${rows.length} người</strong></div>
          </div>
          <div class="quick-create">
            <a href="#/cham-cong/bang-cong?month=${esc(month)}&tab=tong-hop">${ui.icon('calendar', 'sm')}Bảng công tháng</a>
            <a href="#/cham-cong/bang-cong?month=${esc(month)}&tab=cong-trinh">${ui.icon('briefcase', 'sm')}Theo công trình</a>
            <a href="#/cham-cong/bang-cong?month=${esc(month)}&tab=thieu-cham">${ui.icon('alert', 'sm')}Thiếu chấm</a>
            <a href="#/cham-cong/bang-cong?month=${esc(month)}&tab=phan-ca">${ui.icon('sliders', 'sm')}Phân ca tháng</a>
            <a href="#/cham-cong/bang-cong?month=${esc(month)}&tab=nhat-ky">${ui.icon('history', 'sm')}Nhật ký vào/ra</a>
            <a href="#/cham-cong/canh-bao?month=${esc(month)}">${ui.icon('bell', 'sm')}Cảnh báo (${session.isHR ? (alerts.total || 0) : scopedAlertTotal})</a>
          </div>
        </section>
      </div>

      <section class="alert-card" style="margin-top:14px">
        <div class="alert-card-head">
          <h2>${ui.icon('alert')} Danh sách cần xử lý tháng ${formatMonth(month)}</h2>
          <a class="small" href="#/cham-cong/canh-bao?month=${esc(month)}">Xem tất cả cảnh báo ›</a>
        </div>
        ${actionItems.map((it, i) => `
          <div class="alert-row">
            <button type="button" class="alert-row-link" data-ov-act="${i}">
              <div class="alert-row-main">
                ${ui.avatar(it.empId)}
                <div><strong>${esc(it.title)}</strong><small>${esc(it.sub)}</small></div>
              </div>
              <span class="alert-pill ${it.pillCls}">${esc(it.pill)}</span>
            </button>
          </div>
        `).join('') || ui.emptyInline('Không có mục tồn đọng cần xử lý trong tháng này')}
      </section>
    </div>`;

    $$('[data-ov-act]', container).forEach(b => {
      b.onclick = () => {
        const it = actionItems[Number(b.dataset.ovAct)];
        if (!it) return;
        if (it.kind === 'req') H.navigate(`don-tu/chi-tiet/${it.reqId}`);
        else if (it.kind === 'ot') openMonthlyPopup(it.empId, month);
        else openDayPopup(it.empId, it.date, { month, startEdit: session.isHR && !api.isClosed?.(month) });
      };
    });
  }

  /* ========== CẢNH BÁO CHẤM CÔNG (#/cham-cong/canh-bao) ========== */
  function renderAlertsPage() {
    state.page = 'canh-bao';
    const container = ui.main();
    const month = parseMonth(state.month);
    if (!requireEngine(container, `CẢNH BÁO CHẤM CÔNG THÁNG ${formatMonth(month)}`)) return;
    const api = cc();
    syncHash('cham-cong/canh-bao', { month });

    setupWorkspaceHeader({
      title: `CẢNH BÁO CHẤM CÔNG THÁNG ${formatMonth(month)}`,
      month,
      onMonthChange: next => { state.month = parseMonth(next); renderAlertsPage(); },
      searchPlaceholder: 'Tìm kiếm nhanh…'
    });
    setHeaderTotal('');

    const scopeIds = new Set(scopedEmployees(month).map(e => e.id));
    const closed = Boolean(api.isClosed?.(month));
    const raw = api.alerts?.(month) || {};
    const missing = arr(raw.missing).filter(x => scopeIds.has(x.employeeId));
    const projectMissing = arr(raw.projectMissing).filter(x => scopeIds.has(x.employeeId));
    const otNearCap = arr(raw.otNearCap).filter(x => scopeIds.has(x.employeeId));
    const pendingInPeriod = arr(raw.pendingInPeriod).filter(r => scopeIds.has(r.employeeId));
    const noShift = arr(raw.noShift).filter(x => scopeIds.has(x.employeeId));

    const missingActions = [
      { id: 'view', icon: 'eye', label: 'Xem chi tiết ngày', tone: 'blue', group: 'v', onClick: x => openDayPopup(x.employeeId, x.date, { month }) },
      { id: 'edit', icon: 'edit', label: 'Điều chỉnh công', tone: 'blue', group: 'e', visible: () => session.isHR && !closed, onClick: x => openDayPopup(x.employeeId, x.date, { month, startEdit: true }) },
      {
        id: 'remind', icon: 'bell', label: 'Nhắc tạo đơn bổ sung', tone: 'orange', group: 'r',
        visible: () => session.isHR || session.isManager,
        onClick: x => {
          const emp = person(x.employeeId);
          store.logActivity({ module: 'cham-cong', section: 'Cảnh báo thiếu chấm', action: 'Nhắc tạo đơn bổ sung', detail: `${emp?.code || ''} · ${emp?.name || x.employeeId} · ngày ${u.date(x.date)}` });
          ui.toast(`Đã gửi nhắc tạo đơn bổ sung tới ${emp?.name || x.employeeId} (ngày ${u.date(x.date)}).`);
        }
      },
      { id: 'req', icon: 'doc', label: 'Tạo đơn bổ sung', tone: 'purple', group: 'r', onClick: () => H.navigate('don-tu/tao-don/checkin-out') }
    ];
    const projMissingActions = [
      { id: 'edit', icon: 'edit', label: session.isHR && !closed ? 'Gắn công trình' : 'Xem chi tiết ngày', tone: 'blue', group: 'e', onClick: x => openDayPopup(x.employeeId, x.date, { month, startEdit: session.isHR && !closed }) }
    ];
    const reqActions = H.donTu?.requestActions ? H.donTu.requestActions() : [
      { id: 'view', icon: 'eye', label: 'Xem đơn', tone: 'blue', group: 'v', onClick: r => H.navigate(`don-tu/chi-tiet/${r.id}`) }
    ];

    container.innerHTML = `<div class="ws-content-pad">
      <div class="stats-grid">
        <div class="panel stat-card"><span class="stat-icon" style="--tone:var(--aceo-danger);--tint:var(--aceo-danger-soft)">${ui.icon('alert')}</span><div><div class="stat-label">Thiếu chấm công</div><div class="stat-value">${missing.length}</div><div class="stat-note">Thiếu giờ vào hoặc giờ ra</div></div></div>
        <div class="panel stat-card"><span class="stat-icon" style="--tone:var(--aceo-warning);--tint:var(--aceo-warning-soft)">${ui.icon('briefcase')}</span><div><div class="stat-label">Thiếu công trình</div><div class="stat-value">${projectMissing.length}</div><div class="stat-note">Chính sách bắt buộc gắn CT</div></div></div>
        <div class="panel stat-card"><span class="stat-icon" style="--tone:var(--aceo-purple);--tint:var(--aceo-surface-muted)">${ui.icon('clock')}</span><div><div class="stat-label">Sắp chạm trần OT</div><div class="stat-value">${otNearCap.length}</div><div class="stat-note">Từ 32 / 40 giờ tháng trở lên</div></div></div>
        <div class="panel stat-card"><span class="stat-icon" style="--tone:var(--aceo-brand);--tint:var(--aceo-brand-soft)">${ui.icon('doc')}</span><div><div class="stat-label">Đơn chờ duyệt trong kỳ</div><div class="stat-value">${pendingInPeriod.length}</div><div class="stat-note">Cần duyệt trước khi chốt công</div></div></div>
      </div>

      <div class="alert-groups">
        <section class="alert-card">
          <div class="alert-card-head"><h2>${ui.icon('alert')} Thiếu chấm công</h2><span class="badge khong-duyet">${missing.length}</span></div>
          ${missing.slice(0, 25).map((x, i) => `
            <div class="alert-row">
              <button type="button" class="alert-row-link" data-al-miss="${i}">
                <div class="alert-row-main">${ui.avatar(x.employeeId)}<div><strong>${esc(person(x.employeeId)?.name || x.employeeId)} · ${esc(person(x.employeeId)?.code || '')}</strong><small>${esc(deptName(person(x.employeeId)?.departmentId))} · Ngày ${u.date(x.date)} (${weekdayShort(x.date)})</small></div></div>
                <span class="alert-pill danger">Thiếu chấm</span>
              </button>
              <div data-al-miss-act="${i}">${ui.rowActionsHTML(missingActions, x, i)}</div>
            </div>
          `).join('') || ui.emptyInline('Không có lượt thiếu chấm công trong tháng')}
        </section>

        <section class="alert-card">
          <div class="alert-card-head"><h2>${ui.icon('briefcase')} Thiếu gắn công trình</h2><span class="badge cho-duyet">${projectMissing.length}</span></div>
          ${projectMissing.slice(0, 25).map((x, i) => `
            <div class="alert-row">
              <button type="button" class="alert-row-link" data-al-proj="${i}">
                <div class="alert-row-main">${ui.avatar(x.employeeId)}<div><strong>${esc(person(x.employeeId)?.name || x.employeeId)} · ${esc(person(x.employeeId)?.code || '')}</strong><small>${esc(deptName(person(x.employeeId)?.departmentId))} · Ngày ${u.date(x.date)} (${weekdayShort(x.date)})</small></div></div>
                <span class="alert-pill warn">Chưa gắn CT</span>
              </button>
              <div data-al-proj-act="${i}">${ui.rowActionsHTML(projMissingActions, x, i)}</div>
            </div>
          `).join('') || ui.emptyInline('Không có ngày công thiếu công trình')}
        </section>

        <section class="alert-card">
          <div class="alert-card-head"><h2>${ui.icon('clock')} Sắp chạm trần làm thêm (≥ 32/40 giờ tháng)</h2><span class="badge cho-duyet">${otNearCap.length}</span></div>
          ${otNearCap.map(x => `
            <div class="alert-row">
              <button type="button" class="alert-row-link" data-al-ot="${esc(x.employeeId)}">
                <div class="alert-row-main">${ui.avatar(x.employeeId)}<div><strong>${esc(person(x.employeeId)?.name || x.employeeId)} · ${esc(person(x.employeeId)?.code || '')}</strong><small>${esc(deptName(person(x.employeeId)?.departmentId))} · Trần làm thêm tháng: 40 giờ</small></div></div>
                <span class="alert-pill ${Number(x.hours) >= 40 ? 'danger' : 'warn'}">${u.number(x.hours)} / 40 giờ</span>
              </button>
            </div>
          `).join('') || ui.emptyInline('Chưa có nhân sự tiệm cận trần làm thêm 40 giờ/tháng')}
        </section>

        <section class="alert-card">
          <div class="alert-card-head"><h2>${ui.icon('doc')} Đơn chờ duyệt trong kỳ sắp chốt</h2><span class="badge cho-duyet">${pendingInPeriod.length}</span></div>
          ${pendingInPeriod.slice(0, 25).map(r => `
            <div class="alert-row">
              <a class="alert-row-link" href="#/don-tu/chi-tiet/${esc(r.id)}">
                <div class="alert-row-main">${ui.avatar(r.employeeId)}<div><strong>${esc(r.code)} · ${esc(person(r.employeeId)?.name || '')}</strong><small>${esc(H.donTu?.types?.[r.type]?.label || r.type)} · ${u.date(r.data?.from || r.data?.date || r.createdAt)}</small></div></div>
                <span class="alert-pill warn">Chờ duyệt</span>
              </a>
              <div data-al-req-act="${esc(r.id)}">${ui.rowActionsHTML(reqActions, r, 0)}</div>
            </div>
          `).join('') || ui.emptyInline('Không có đơn chờ duyệt nào trong kỳ công này')}
        </section>

        ${noShift.length ? `
          <section class="alert-card">
            <div class="alert-card-head"><h2>${ui.icon('calendar')} Ngày chưa phân ca</h2><span class="badge cho-duyet">${noShift.length}</span></div>
            ${noShift.slice(0, 20).map(x => `
              <div class="alert-row">
                <a class="alert-row-link" href="#/cham-cong/bang-cong?month=${esc(month)}&tab=phan-ca">
                  <div class="alert-row-main">${ui.avatar(x.employeeId)}<div><strong>${esc(person(x.employeeId)?.name || x.employeeId)}</strong><small>Ngày ${u.date(x.date)} (${weekdayShort(x.date)}) · Chưa có ca làm việc</small></div></div>
                  <span class="alert-pill info">Phân ca ›</span>
                </a>
              </div>
            `).join('')}
          </section>
        ` : ''}
      </div>
    </div>`;

    $$('[data-al-miss]', container).forEach(b => { const x = missing[Number(b.dataset.alMiss)]; if (x) b.onclick = () => openDayPopup(x.employeeId, x.date, { month }); });
    $$('[data-al-miss-act]', container).forEach(el => ui.bindRowActions(el, missingActions, missing));
    $$('[data-al-proj]', container).forEach(b => { const x = projectMissing[Number(b.dataset.alProj)]; if (x) b.onclick = () => openDayPopup(x.employeeId, x.date, { month, startEdit: session.isHR && !closed }); });
    $$('[data-al-proj-act]', container).forEach(el => ui.bindRowActions(el, projMissingActions, projectMissing));
    $$('[data-al-ot]', container).forEach(b => { b.onclick = () => openMonthlyPopup(b.dataset.alOt, month); });
    $$('[data-al-req-act]', container).forEach(el => {
      const r = store.get('requests', el.dataset.alReqAct);
      if (r) ui.bindRowActions(el, reqActions, [r]);
    });
  }

  /* ========== CÀI ĐẶT 1: CÀI ĐẶT CHUNG ========== */
  function renderGeneralSettingsPage() {
    state.page = 'cai-dat-chung';
    const container = ui.main();
    if (!requireHR(container) || !requireEngine(container, 'Cài đặt chung', true)) return;
    const api = cc();
    const g = api.general?.() || { closeDay: 4, payDay: 8, defaultPolicyId: '', missingAtClose: 'chan' };
    const policies = arr(api.policies?.());

    container.innerHTML = `
      <section class="settings-card">
        <header class="settings-card-head">
          <div>
            <h2>Cài đặt chung phân hệ Chấm công</h2>
            <p class="setting-desc">Thiết lập kỳ công, mốc chốt công và nguyên tắc xử lý khi chốt bảng công tháng.</p>
          </div>
          <span class="card-status" data-cc-gen-status></span>
        </header>
        <div class="settings-card-body">
          <div class="setting-row">
            <div class="setting-copy">
              <div class="setting-title">Kỳ công hàng tháng</div>
              <p class="setting-desc">Chu kỳ tính công tiêu chuẩn của hệ thống ACEO HRM.</p>
            </div>
            <div class="setting-control">
              <span class="badge active">Ngày 01 → Cuối tháng</span>
            </div>
          </div>
          <div class="setting-row">
            <div class="setting-copy">
              <div class="setting-title">Ngày chốt công hàng tháng</div>
              <p class="setting-desc">Ngày dự kiến chốt bảng công của tháng trước (tính vào tháng kế tiếp, từ ngày 1 đến 28).</p>
            </div>
            <div class="setting-control">
              <div class="field"><input type="number" min="1" max="28" step="1" data-g="closeDay" value="${esc(g.closeDay ?? 4)}" aria-label="Ngày chốt công"></div>
            </div>
          </div>
          <div class="setting-row">
            <div class="setting-copy">
              <div class="setting-title">Ngày trả lương dự kiến</div>
              <p class="setting-desc">Mốc tham chiếu để nhắc tiến độ hoàn tất chốt công và xác nhận bảng công.</p>
            </div>
            <div class="setting-control">
              <div class="field"><input type="number" min="1" max="28" step="1" data-g="payDay" value="${esc(g.payDay ?? 8)}" aria-label="Ngày trả lương"></div>
            </div>
          </div>
          <div class="setting-row">
            <div class="setting-copy">
              <div class="setting-title">Chính sách chấm công mặc định</div>
              <p class="setting-desc">Áp dụng cho nhân sự chưa được gán chính sách riêng hoặc theo phòng ban.</p>
            </div>
            <div class="setting-control">
              <div class="field">
                <select data-g="defaultPolicyId" aria-label="Chính sách mặc định">
                  <option value="">Chọn chính sách mặc định…</option>
                  ${policies.map(p => `<option value="${esc(p.id)}" ${g.defaultPolicyId === p.id ? 'selected' : ''}>${esc(p.code)} · ${esc(p.name)}</option>`).join('')}
                </select>
              </div>
            </div>
          </div>
          <div class="setting-row">
            <div class="setting-copy">
              <div class="setting-title">Xử lý ô thiếu chấm công khi chốt kỳ</div>
              <p class="setting-desc">Quy định hành vi hệ thống nếu vẫn còn ngày công thiếu giờ vào hoặc giờ ra lúc chốt công.</p>
            </div>
            <div class="setting-control">
              <div class="field">
                <select data-g="missingAtClose" aria-label="Xử lý thiếu chấm khi chốt">
                  <option value="chan" ${g.missingAtClose !== 'tinh-vang' ? 'selected' : ''}>Chặn chốt nếu còn ô thiếu chấm</option>
                  <option value="tinh-vang" ${g.missingAtClose === 'tinh-vang' ? 'selected' : ''}>Cho phép chốt và tính vắng (V)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
        <footer class="settings-card-foot">
          <button type="button" class="button primary btn-cap-nhat" data-cc-gen-save>CẬP NHẬT</button>
          <span class="field-error" data-cc-gen-err role="alert"></span>
        </footer>
      </section>
    `;

    container.addEventListener('change', () => {
      const st = $('[data-cc-gen-status]', container);
      if (st) st.innerHTML = '<span class="status-unsaved">Chưa lưu</span>';
    });

    $('[data-cc-gen-save]', container).onclick = () => {
      const closeDay = Number($('[data-g="closeDay"]', container).value);
      const payDay = Number($('[data-g="payDay"]', container).value);
      const defaultPolicyId = $('[data-g="defaultPolicyId"]', container).value;
      const missingAtClose = $('[data-g="missingAtClose"]', container).value;
      const errEl = $('[data-cc-gen-err]', container);
      if (!Number.isInteger(closeDay) || closeDay < 1 || closeDay > 28) { errEl.textContent = 'Ngày chốt công phải là số nguyên từ 1 đến 28.'; return; }
      if (!Number.isInteger(payDay) || payDay < 1 || payDay > 28) { errEl.textContent = 'Ngày trả lương phải là số nguyên từ 1 đến 28.'; return; }
      errEl.textContent = '';
      const out = tryWrite(() => api.saveGeneral({ closeDay, payDay, defaultPolicyId, missingAtClose }), 'Đã cập nhật cài đặt chung chấm công.');
      if (out.ok) {
        const st = $('[data-cc-gen-status]', container);
        if (st) st.innerHTML = '<span class="status-saved">Đã cập nhật</span>';
      }
    };
  }

  /* ========== CÀI ĐẶT 2: CHÍNH SÁCH CHẤM CÔNG & GÁN CHÍNH SÁCH ========== */
  function openPolicyModal(existing = null, onSaved) {
    const api = cc();
    if (!api) return;
    const shifts = store.catalog('ca_lam_viec').filter(s => s.active !== false);
    const p = existing ? clone(existing) : {
      code: '', name: '', active: true, description: '',
      week: [null, shifts[0]?.id || null, shifts[0]?.id || null, shifts[0]?.id || null, shifts[0]?.id || null, shifts[0]?.id || null, null],
      rotation: null,
      graceLate: 5, graceEarly: 5, lateMode: 'ghi-nhan',
      fullPct: 75, halfPct: 40,
      chuyenCan: { enabled: true, amount: 0, maxTimes: 2, maxMinutes: 30 },
      standard: 'lich-ca', standardDays: 26,
      compLeave: true, requireProject: false,
      sources: ['may', 'app', 'qr']
    };
    const week = Array.from({ length: 7 }, (_, i) => arr(p.week)[i] ?? null);
    let rotEnabled = Boolean(p.rotation && arr(p.rotation.shifts).length);
    let rotShifts = new Set(arr(p.rotation?.shifts));
    let sourcesSet = new Set(arr(p.sources).length ? p.sources : ['may', 'app', 'qr']);

    const view = ui.recordPopup({
      size: 'lg',
      title: existing ? `SỬA CHÍNH SÁCH · ${existing.code}` : 'THÊM CHÍNH SÁCH CHẤM CÔNG',
      subtitle: 'Cấu hình lịch tuần, xoay ca, ân hạn, chuyên cần, công chuẩn và nguồn chấm công'
    });

    function render() {
      view.setContent(`
        <div class="form-grid">
          <div class="field"><label class="field-label">Mã chính sách <span class="required">*</span></label><input type="text" data-p="code" value="${esc(p.code || '')}" placeholder="VD: CSCC04"></div>
          <div class="field"><label class="field-label">Tên chính sách <span class="required">*</span></label><input type="text" data-p="name" value="${esc(p.name || '')}" placeholder="VD: Khối kinh doanh linh hoạt"></div>
          <div class="field full"><label class="field-label">Mô tả</label><input type="text" data-p="description" value="${esc(p.description || '')}" placeholder="Mô tả ngắn đối tượng áp dụng…"></div>

          <div class="form-section">Lịch làm việc theo tuần (Chủ nhật → Thứ Bảy)</div>
          <div class="field full">
            <div class="cc-week-grid">
              ${[1, 2, 3, 4, 5, 6, 0].map(dow => `
                <div class="cc-week-day${dow === 0 ? ' is-sun' : ''}">
                  <label>${DOW_SHORT[dow]}</label>
                  <select data-p-week="${dow}" aria-label="Ca ${DOW_FULL[dow]}">
                    <option value="">Nghỉ</option>
                    ${shifts.map(s => `<option value="${esc(s.id)}" ${week[dow] === s.id ? 'selected' : ''}>${esc(s.code)}</option>`).join('')}
                  </select>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="field">
            <label class="field-label">Xoay ca tự động theo tuần</label>
            <div class="toggle-line"><label class="switch"><input type="checkbox" data-p-rot-on ${rotEnabled ? 'checked' : ''}><span class="switch-track"></span></label><span>${rotEnabled ? 'Bật xoay ca theo tuần' : 'Tắt (dùng lịch tuần cố định)'}</span></div>
          </div>
          <div class="field">
            <label class="field-label">Danh sách ca xoay vòng</label>
            <div class="chip-select" style="${rotEnabled ? '' : 'opacity:.45;pointer-events:none'}">
              <div class="chip-list">
                ${shifts.map(s => `<button type="button" class="chip-opt${rotShifts.has(s.id) ? ' on' : ''}" data-p-rot-s="${esc(s.id)}">${esc(s.code)} · ${esc(s.start)}–${esc(s.end)}</button>`).join('')}
              </div>
            </div>
          </div>

          <div class="form-section">Ân hạn đi muộn / về sớm & Ngưỡng tính công</div>
          <div class="field"><label class="field-label">Ân hạn đi muộn (phút)</label><input type="number" min="0" max="120" data-p="graceLate" value="${esc(p.graceLate ?? 0)}"></div>
          <div class="field"><label class="field-label">Ân hạn về sớm (phút)</label><input type="number" min="0" max="120" data-p="graceEarly" value="${esc(p.graceEarly ?? 0)}"></div>
          <div class="field">
            <label class="field-label">Cách xử lý đi muộn / về sớm</label>
            <select data-p="lateMode">
              <option value="ghi-nhan" ${p.lateMode !== 'tru-phut' ? 'selected' : ''}>Chỉ ghi nhận số lần & phút (không trừ công)</option>
              <option value="tru-phut" ${p.lateMode === 'tru-phut' ? 'selected' : ''}>Trừ phút vào thời gian làm việc</option>
            </select>
          </div>
          <div class="field">
            <label class="field-label">Ngưỡng tính đủ 1 công / nửa công (%)</label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
              <input type="number" min="1" max="100" data-p="fullPct" value="${esc(p.fullPct ?? 75)}" title="% tối thiểu tính 1 công" placeholder="Đủ công %">
              <input type="number" min="1" max="99" data-p="halfPct" value="${esc(p.halfPct ?? 40)}" title="% tối thiểu tính 0.5 công" placeholder="Nửa công %">
            </div>
          </div>

          <div class="form-section">Chuyên cần, công chuẩn & quy định áp dụng</div>
          <div class="field">
            <label class="field-label">Xét điều kiện chuyên cần</label>
            <div class="toggle-line"><label class="switch"><input type="checkbox" data-p="ccEnabled" ${p.chuyenCan?.enabled ? 'checked' : ''}><span class="switch-track"></span></label><span>Đánh giá đạt/chưa đạt trên bảng công</span></div>
          </div>
          <div class="field">
            <label class="field-label">Ngưỡng chuyên cần (lần tối đa / phút tối đa)</label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
              <input type="number" min="0" data-p="ccMaxTimes" value="${esc(p.chuyenCan?.maxTimes ?? 2)}" placeholder="Số lần tối đa" ${p.chuyenCan?.enabled ? '' : 'disabled'}>
              <input type="number" min="0" data-p="ccMaxMinutes" value="${esc(p.chuyenCan?.maxMinutes ?? 30)}" placeholder="Tổng phút tối đa" ${p.chuyenCan?.enabled ? '' : 'disabled'}>
            </div>
          </div>
          <div class="field">
            <label class="field-label">Cách xác định công chuẩn tháng</label>
            <select data-p="standard">
              <option value="lich-ca" ${p.standard !== 'co-dinh' ? 'selected' : ''}>Theo lịch ca thực tế trong tháng</option>
              <option value="co-dinh" ${p.standard === 'co-dinh' ? 'selected' : ''}>Số ngày công chuẩn cố định</option>
            </select>
          </div>
          <div class="field">
            <label class="field-label">Số ngày công chuẩn cố định</label>
            <input type="number" min="1" max="31" step="0.5" data-p="standardDays" value="${esc(p.standardDays ?? 26)}" ${p.standard === 'co-dinh' ? '' : 'disabled'}>
          </div>

          <div class="field">
            <label class="field-label">Đổi làm thêm sang nghỉ bù</label>
            <div class="toggle-line"><label class="switch"><input type="checkbox" data-p="compLeave" ${p.compLeave !== false ? 'checked' : ''}><span class="switch-track"></span></label><span>Cho phép tích luỹ quỹ nghỉ bù</span></div>
          </div>
          <div class="field">
            <label class="field-label">Bắt buộc gắn công trình</label>
            <div class="toggle-line"><label class="switch"><input type="checkbox" data-p="requireProject" ${p.requireProject ? 'checked' : ''}><span class="switch-track"></span></label><span>Cảnh báo nếu ngày công chưa có công trình</span></div>
          </div>

          <div class="field">
            <label class="field-label">Nguồn chấm công cho phép</label>
            <div class="chip-list">
              ${[['may', 'Máy chấm công'], ['app', 'App GPS/WiFi'], ['qr', 'Quét mã QR']].map(([k, lbl]) => `<button type="button" class="chip-opt${sourcesSet.has(k) ? ' on' : ''}" data-p-src="${k}">${esc(lbl)}</button>`).join('')}
            </div>
          </div>
          <div class="field">
            <label class="field-label">Trạng thái chính sách</label>
            <div class="toggle-line"><label class="switch"><input type="checkbox" data-p="active" ${p.active !== false ? 'checked' : ''}><span class="switch-track"></span></label><span>Đang sử dụng</span></div>
          </div>
        </div>
        <div class="field-error" data-p-err role="alert" style="margin-top:8px"></div>
      `);

      view.setFooter('', `<button type="button" class="button" data-p-cancel>Đóng</button><button type="button" class="button primary" data-p-save>${ui.icon('check')}Lưu chính sách</button>`);

      const readDraft = () => {
        p.code = $('[data-p="code"]', view.el).value.trim().toUpperCase();
        p.name = $('[data-p="name"]', view.el).value.trim();
        p.description = $('[data-p="description"]', view.el).value.trim();
        $$('[data-p-week]', view.el).forEach(s => { week[Number(s.dataset.pWeek)] = s.value || null; });
        p.graceLate = Number($('[data-p="graceLate"]', view.el).value || 0);
        p.graceEarly = Number($('[data-p="graceEarly"]', view.el).value || 0);
        p.lateMode = $('[data-p="lateMode"]', view.el).value;
        p.fullPct = Number($('[data-p="fullPct"]', view.el).value || 75);
        p.halfPct = Number($('[data-p="halfPct"]', view.el).value || 40);
        p.chuyenCan = {
          ...(existing?.chuyenCan || { amount: 0 }),
          enabled: $('[data-p="ccEnabled"]', view.el).checked,
          maxTimes: Number($('[data-p="ccMaxTimes"]', view.el).value || 0),
          maxMinutes: Number($('[data-p="ccMaxMinutes"]', view.el).value || 0)
        };
        p.standard = $('[data-p="standard"]', view.el).value;
        p.standardDays = Number($('[data-p="standardDays"]', view.el).value || 26);
        p.compLeave = $('[data-p="compLeave"]', view.el).checked;
        p.requireProject = $('[data-p="requireProject"]', view.el).checked;
        p.active = $('[data-p="active"]', view.el).checked;
      };

      $('[data-p-rot-on]', view.el).onchange = e => { readDraft(); rotEnabled = e.target.checked; render(); };
      $('[data-p="standard"]', view.el).onchange = e => {
        const inp = $('[data-p="standardDays"]', view.el);
        if (inp) inp.disabled = e.target.value !== 'co-dinh';
      };
      $('[data-p="ccEnabled"]', view.el).onchange = e => {
        const off = !e.target.checked;
        const t = $('[data-p="ccMaxTimes"]', view.el), m = $('[data-p="ccMaxMinutes"]', view.el);
        if (t) t.disabled = off;
        if (m) m.disabled = off;
      };
      $$('[data-p-rot-s]', view.el).forEach(b => {
        b.onclick = () => {
          const id = b.dataset.pRotS;
          if (rotShifts.has(id)) rotShifts.delete(id); else rotShifts.add(id);
          b.classList.toggle('on', rotShifts.has(id));
        };
      });
      $$('[data-p-src]', view.el).forEach(b => {
        b.onclick = () => {
          const id = b.dataset.pSrc;
          if (sourcesSet.has(id)) sourcesSet.delete(id); else sourcesSet.add(id);
          b.classList.toggle('on', sourcesSet.has(id));
        };
      });
      $('[data-p-cancel]', view.el).onclick = view.close;
      $('[data-p-save]', view.el).onclick = () => {
        readDraft();
        const errEl = $('[data-p-err]', view.el);
        if (!p.code || !p.name) { errEl.textContent = 'Vui lòng nhập đầy đủ mã và tên chính sách.'; return; }
        if (rotEnabled && rotShifts.size < 2) { errEl.textContent = 'Xoay ca cần chọn ít nhất 2 ca làm việc.'; return; }
        if (p.halfPct >= p.fullPct) { errEl.textContent = 'Ngưỡng nửa công phải nhỏ hơn ngưỡng đủ công.'; return; }
        if (!sourcesSet.size) { errEl.textContent = 'Chọn ít nhất một nguồn chấm công.'; return; }
        errEl.textContent = '';
        const payload = {
          ...p,
          week: [...week],
          rotation: rotEnabled ? { shifts: [...rotShifts], period: 'week' } : null,
          sources: [...sourcesSet]
        };
        const out = tryWrite(() => api.savePolicy(payload), existing ? 'Đã cập nhật chính sách chấm công.' : 'Đã thêm chính sách chấm công.');
        if (out.ok) { view.close(); onSaved?.(); }
      };
    }

    render();
    return view;
  }

  function openAssignmentModal(existing = null, onSaved) {
    const api = cc();
    if (!api) return;
    const policies = arr(api.policies?.()).filter(p => p.active !== false);
    const depts = store.catalog('phong_ban').filter(d => d.active !== false);
    let targetType = existing?.targetType || 'department';

    const view = ui.recordPopup({
      size: 'md',
      rememberMax: false,
      title: existing ? 'SỬA GÁN CHÍNH SÁCH CHẤM CÔNG' : 'GÁN CHÍNH SÁCH CHẤM CÔNG',
      subtitle: 'Ưu tiên áp dụng: Nhân sự > Phòng ban > Chính sách mặc định'
    });

    function render() {
      const fields = [
        { name: 'targetType', label: 'Đối tượng áp dụng', type: 'radio', required: true, full: true, options: [{ value: 'department', label: 'Theo phòng ban' }, { value: 'employee', label: 'Theo nhân sự cụ thể' }] },
        targetType === 'department'
          ? { name: 'targetId', label: 'Phòng ban', type: 'select', required: true, options: depts.map(d => ({ value: d.id, label: d.name })) }
          : { name: 'targetId', label: 'Nhân sự', type: 'employee', required: true },
        { name: 'policyId', label: 'Chính sách áp dụng', type: 'select', required: true, options: policies.map(p => ({ value: p.id, label: `${p.code} · ${p.name}` })) },
        { name: 'from', label: 'Ngày hiệu lực từ', type: 'date', required: true },
        { name: 'note', label: 'Ghi chú', type: 'text', full: true, placeholder: 'VD: Áp dụng theo điều động công trường Q4/2026' }
      ];
      view.setContent('<div data-asg-form></div>');
      const form = ui.formBuilder($('[data-asg-form]', view.el), fields, {
        targetType,
        targetId: existing?.targetType === targetType ? (existing?.targetId || '') : '',
        policyId: existing?.policyId || policies[0]?.id || '',
        from: existing?.from || u.today(),
        note: existing?.note || ''
      });
      $$('input[name="targetType"]', form.el).forEach(r => {
        r.onchange = () => { targetType = r.value; render(); };
      });
      view.setFooter('', `<button type="button" class="button" data-asg-cancel>Đóng</button><button type="button" class="button primary" data-asg-save>${ui.icon('check')}Lưu gán chính sách</button>`);
      $('[data-asg-cancel]', view.el).onclick = view.close;
      $('[data-asg-save]', view.el).onclick = () => {
        if (Object.keys(form.validate()).length) return;
        const v = form.values();
        const payload = { ...(existing?.id ? { id: existing.id } : {}), targetType: v.targetType, targetId: v.targetId, policyId: v.policyId, from: v.from, note: String(v.note || '').trim() };
        const out = tryWrite(() => api.saveAssignment(payload), 'Đã lưu gán chính sách chấm công.');
        if (out.ok) { view.close(); onSaved?.(); }
      };
    }

    render();
    return view;
  }

  function summarizePolicySchedule(p) {
    if (p.rotation && arr(p.rotation.shifts).length) {
      return `Xoay ${p.rotation.shifts.length} ca/tuần (${p.rotation.shifts.map(id => shiftById(id)?.code || id).join(' → ')})`;
    }
    const w = arr(p.week);
    const active = [1, 2, 3, 4, 5, 6, 0].filter(i => w[i]).map(i => `${DOW_SHORT[i]}:${shiftById(w[i])?.code || w[i]}`);
    return active.length ? active.join(' · ') : 'Chưa gán ca';
  }

  function renderPoliciesSettingsPage() {
    state.page = 'cai-dat-chinh-sach';
    const container = ui.main();
    if (!requireHR(container) || !requireEngine(container, 'Chính sách chấm công', true)) return;
    const api = cc();

    container.innerHTML = `
      <div class="cc-settings-stack">
        <section class="panel panel-pad">
          <div class="settings-card-header">
            <div>
              <h2 class="catalog-title">Danh sách chính sách chấm công</h2>
              <p class="setting-desc">Nhóm quy tắc về lịch ca, xoay ca, ân hạn đi muộn/về sớm, chuyên cần và công chuẩn cho từng khối làm việc.</p>
            </div>
            <button type="button" class="button primary small" data-add-policy>${ui.icon('plus')}Thêm chính sách</button>
          </div>
          <div data-policy-table></div>
        </section>

        <section class="panel panel-pad">
          <div class="settings-card-header">
            <div>
              <h2 class="catalog-title">Gán chính sách cho phòng ban / nhân sự</h2>
              <p class="setting-desc">Ưu tiên áp dụng theo thứ tự: Gán theo nhân sự &gt; Gán theo phòng ban &gt; Chính sách mặc định trong Cài đặt chung.</p>
            </div>
            <button type="button" class="button primary small" data-add-assign>${ui.icon('plus')}Gán chính sách</button>
          </div>
          <div data-assign-table></div>
        </section>
      </div>
    `;

    const policyTable = ui.dataTable($('[data-policy-table]', container), {
      rows: () => arr(api.policies?.()),
      selectable: false,
      filename: 'aceo-chinh-sach-cham-cong.csv',
      columns: [
        { key: 'code', label: 'Mã' },
        { key: 'name', label: 'Tên chính sách', render: p => `<strong>${esc(p.name)}</strong>${p.description ? `<small class="cell-subline">${esc(p.description)}</small>` : ''}` },
        { key: 'schedule', label: 'Lịch tuần / Xoay ca', value: p => summarizePolicySchedule(p) },
        { key: 'grace', label: 'Ân hạn (M/S)', value: p => `${p.graceLate ?? 0}p / ${p.graceEarly ?? 0}p` },
        { key: 'standard', label: 'Công chuẩn', value: p => p.standard === 'co-dinh' ? `Cố định ${p.standardDays || 26} ngày` : 'Theo lịch ca' },
        { key: 'requireProject', label: 'Gắn công trình', value: p => p.requireProject ? 'Bắt buộc' : 'Không', render: p => p.requireProject ? '<span class="badge cho-duyet">Bắt buộc</span>' : '<span class="muted">Không</span>' },
        { key: 'active', label: 'Trạng thái', value: p => p.active !== false ? 'Đang sử dụng' : 'Ngừng sử dụng', render: p => ui.badge(p.active !== false ? 'active' : 'inactive') }
      ],
      rowActions: [
        { id: 'edit', icon: 'edit', label: 'Sửa chính sách', tone: 'blue', onClick: p => openPolicyModal(p, () => { policyTable.refresh(); assignTable.refresh(); }) }
      ],
      onRow: p => openPolicyModal(p, () => { policyTable.refresh(); assignTable.refresh(); })
    });

    const assignTable = ui.dataTable($('[data-assign-table]', container), {
      rows: () => arr(api.assignments?.()),
      selectable: false,
      filename: 'aceo-gan-chinh-sach.csv',
      columns: [
        { key: 'targetType', label: 'Phạm vi', value: r => r.targetType === 'employee' ? 'Nhân sự' : 'Phòng ban', render: r => `<span class="badge ${r.targetType === 'employee' ? 'cho-duyet' : 'active'}">${r.targetType === 'employee' ? 'Nhân sự' : 'Phòng ban'}</span>` },
        {
          key: 'targetId', label: 'Đối tượng',
          value: r => r.targetType === 'employee' ? (person(r.targetId)?.name || r.targetId) : deptName(r.targetId),
          render: r => r.targetType === 'employee'
            ? `<div class="cell-person">${ui.avatar(r.targetId)}<span><strong>${esc(person(r.targetId)?.name || r.targetId)}</strong><small>${esc(person(r.targetId)?.code || '')}</small></span></div>`
            : `<strong>${esc(deptName(r.targetId))}</strong>`
        },
        { key: 'policyId', label: 'Chính sách áp dụng', value: r => api.policy?.(r.policyId)?.name || r.policyId },
        { key: 'from', label: 'Hiệu lực từ', value: r => u.date(r.from) },
        { key: 'note', label: 'Ghi chú' }
      ],
      rowActions: [
        { id: 'edit', icon: 'edit', label: 'Sửa', tone: 'blue', onClick: r => openAssignmentModal(r, () => assignTable.refresh()) },
        {
          id: 'del', icon: 'trash', label: 'Xoá gán', tone: 'red',
          onClick: async r => {
            if (!await ui.confirmDialog({ title: 'Xoá gán chính sách', message: 'Gỡ bỏ quy tắc gán chính sách này?', confirmLabel: 'Xoá', danger: true })) return;
            const out = tryWrite(() => api.removeAssignment(r.id), 'Đã xoá gán chính sách.');
            if (out.ok) assignTable.refresh();
          }
        }
      ],
      onRow: r => openAssignmentModal(r, () => assignTable.refresh())
    });

    $('[data-add-policy]', container).onclick = () => openPolicyModal(null, () => { policyTable.refresh(); assignTable.refresh(); });
    $('[data-add-assign]', container).onclick = () => openAssignmentModal(null, () => assignTable.refresh());
  }

  /* ========== CÀI ĐẶT 3: LỊCH NGHỈ LỄ ========== */
  function renderHolidaysSettingsPage() {
    state.page = 'cai-dat-nghi-le';
    const container = ui.main();
    if (!requireHR(container)) return;

    function getHolidays() {
      return arr(store.data?.calendar?.holidays).map((h, i) => (
        typeof h === 'string' ? { id: `HOL-${i}`, date: h, name: 'Ngày nghỉ lễ' } : { id: `HOL-${h.date}`, date: h.date, name: h.name || 'Ngày nghỉ lễ' }
      )).sort((a, b) => String(a.date).localeCompare(String(b.date)));
    }

    function openHolidayModal(existing = null) {
      const view = ui.recordPopup({
        size: 'sm',
        rememberMax: false,
        title: existing ? 'SỬA NGÀY NGHỈ LỄ' : 'THÊM NGÀY NGHỈ LỄ',
        subtitle: 'Cập nhật lịch nghỉ lễ dùng chung cho toàn bộ phân hệ HRM'
      });
      const form = ui.formBuilder(view.body, [
        { name: 'date', label: 'Ngày nghỉ lễ', type: 'date', required: true, full: true },
        { name: 'name', label: 'Tên ngày lễ', type: 'text', required: true, full: true, placeholder: 'VD: Ngày Quốc khánh 2/9' }
      ], existing || { date: u.today(), name: '' });
      view.setFooter('', `<button type="button" class="button" data-hl-cancel>Đóng</button><button type="button" class="button primary" data-hl-save>${ui.icon('check')}Lưu ngày lễ</button>`);
      $('[data-hl-cancel]', view.el).onclick = view.close;
      $('[data-hl-save]', view.el).onclick = () => {
        const errs = form.validate();
        const v = form.values();
        const list = getHolidays();
        if (list.some(h => h.date === v.date && h.date !== existing?.date)) errs.date = 'Ngày lễ này đã tồn tại trong lịch.';
        form.errors(errs);
        if (Object.keys(errs).length) return;
        const out = tryWrite(() => {
          store.transaction(() => {
            const next = list.filter(h => h.date !== existing?.date).map(h => ({ date: h.date, name: h.name }));
            next.push({ date: v.date, name: String(v.name).trim() });
            next.sort((a, b) => a.date.localeCompare(b.date));
            if (!store.data.calendar) store.data.calendar = { weeklyOff: [0], holidays: [] };
            store.data.calendar.holidays = next;
            store.logActivity({
              module: 'cham-cong',
              section: 'Lịch nghỉ lễ',
              action: existing ? `Cập nhật ngày lễ ${u.date(v.date)}` : `Thêm ngày lễ ${u.date(v.date)}`,
              detail: String(v.name).trim()
            });
          });
        }, 'Đã lưu ngày nghỉ lễ.');
        if (out.ok) { view.close(); table.refresh(); }
      };
    }

    container.innerHTML = `
      <section class="panel panel-pad">
        <div class="settings-card-header">
          <div>
            <h2 class="catalog-title">Lịch nghỉ lễ trong năm</h2>
            <p class="setting-desc">Ngày lễ tự động hưởng 100% lương (ký hiệu L) và không tính vào ngày làm việc trừ phép năm.</p>
          </div>
          <button type="button" class="button primary small" data-add-holiday>${ui.icon('plus')}Thêm ngày lễ</button>
        </div>
        <div data-hol-table></div>
      </section>
    `;

    const years = [...new Set(getHolidays().map(h => String(h.date).slice(0, 4)).filter(Boolean))].sort();
    const table = ui.dataTable($('[data-hol-table]', container), {
      rows: getHolidays,
      selectable: false,
      pageSize: 20,
      filename: 'aceo-lich-nghi-le.csv',
      filters: [{ key: 'year', label: 'Năm', options: years.map(y => ({ value: y, label: `Năm ${y}` })), test: (r, v) => String(r.date).startsWith(v) }],
      columns: [
        { key: 'date', label: 'Ngày lễ', value: r => r.date, render: r => `<strong>${u.date(r.date)}</strong>` },
        { key: 'dow', label: 'Thứ', value: r => weekdayFull(r.date) },
        { key: 'name', label: 'Tên ngày lễ' }
      ],
      rowActions: [
        { id: 'edit', icon: 'edit', label: 'Sửa', tone: 'blue', onClick: r => openHolidayModal(r) },
        {
          id: 'del', icon: 'trash', label: 'Xoá', tone: 'red',
          onClick: async r => {
            if (!await ui.confirmDialog({ title: 'Xoá ngày nghỉ lễ', message: `Xoá “${r.name}” (${u.date(r.date)}) khỏi lịch nghỉ lễ?`, confirmLabel: 'Xoá', danger: true })) return;
            const out = tryWrite(() => {
              store.transaction(() => {
                store.data.calendar.holidays = getHolidays().filter(h => h.date !== r.date).map(h => ({ date: h.date, name: h.name }));
                store.logActivity({ module: 'cham-cong', section: 'Lịch nghỉ lễ', action: `Xoá ngày lễ ${u.date(r.date)}`, detail: r.name });
              });
            }, 'Đã xoá ngày nghỉ lễ.');
            if (out.ok) table.refresh();
          }
        }
      ],
      onRow: r => openHolidayModal(r)
    });

    $('[data-add-holiday]', container).onclick = () => openHolidayModal();
  }

  /* ========== CÀI ĐẶT 4: DANH MỤC CHẤM CÔNG ========== */
  function renderFixedSymbolCatalog(container) {
    container.innerHTML = `
      <section class="panel panel-pad">
        <div class="settings-card-header">
          <div>
            <h2 class="catalog-title">Danh sách Ký hiệu công</h2>
            <p class="setting-desc">Bộ 14 mã ký hiệu cố định theo quy chuẩn tính công. Bạn có thể đổi tên hiển thị và màu nhận diện của từng ký hiệu.</p>
          </div>
        </div>
        <div data-sym-table></div>
      </section>
    `;

    function editSymbol(rec) {
      let chosenColor = rec.color || '#0A74BB';
      const view = ui.recordPopup({
        size: 'sm',
        rememberMax: false,
        title: `SỬA KÝ HIỆU CÔNG · ${rec.code}`,
        subtitle: `Nhóm: ${SYMBOL_GROUP_LABELS[rec.group] || rec.group || '—'} · Hưởng lương: ${Number(rec.paidPct ?? 0)}%`
      });
      view.setContent(`
        <div class="form-grid">
          <div class="field"><label class="field-label">Mã ký hiệu (cố định)</label><input type="text" value="${esc(rec.code)}" disabled></div>
          <div class="field"><label class="field-label">Tỷ lệ hưởng (%)</label><input type="text" value="${Number(rec.paidPct ?? 0)}%" disabled></div>
          <div class="field full"><label class="field-label">Tên hiển thị <span class="required">*</span></label><input type="text" data-sym-name value="${esc(rec.name || '')}"></div>
          <div class="field full">
            <label class="field-label">Màu hiển thị</label>
            <div class="cc-color-row">
              ${SYMBOL_SWATCHES.map(c => `<button type="button" class="cc-color-swatch${c.toLowerCase() === String(chosenColor).toLowerCase() ? ' active' : ''}" style="background:${c}" data-sw="${c}" aria-label="Chọn màu ${c}"></button>`).join('')}
              <input type="color" data-sym-color value="${/^#[0-9a-f]{6}$/i.test(chosenColor) ? chosenColor : '#0A74BB'}" style="width:36px;height:30px;padding:2px" aria-label="Chọn màu tuỳ chỉnh">
              <span data-sym-preview>${symbolChipHTML(rec.code, 'is-lg')}</span>
            </div>
          </div>
        </div>
        <div class="field-error" data-sym-err role="alert" style="margin-top:8px"></div>
      `);
      view.setFooter('', `<button type="button" class="button" data-sym-cancel>Đóng</button><button type="button" class="button primary" data-sym-save>${ui.icon('check')}Lưu ký hiệu</button>`);
      const refreshPreview = () => {
        $('[data-sym-preview]', view.el).innerHTML = `<span class="cc-sym-chip is-lg" style="--cc-sym-c:${esc(chosenColor)}">${esc(rec.code)}</span>`;
        $$('[data-sw]', view.el).forEach(b => b.classList.toggle('active', b.dataset.sw.toLowerCase() === String(chosenColor).toLowerCase()));
      };
      $$('[data-sw]', view.el).forEach(b => {
        b.onclick = () => { chosenColor = b.dataset.sw; $('[data-sym-color]', view.el).value = chosenColor; refreshPreview(); };
      });
      $('[data-sym-color]', view.el).oninput = e => { chosenColor = e.target.value; refreshPreview(); };
      $('[data-sym-cancel]', view.el).onclick = view.close;
      $('[data-sym-save]', view.el).onclick = () => {
        const name = $('[data-sym-name]', view.el).value.trim();
        if (!name) { $('[data-sym-err]', view.el).textContent = 'Vui lòng nhập tên hiển thị.'; return; }
        const out = tryWrite(() => {
          store.transaction(() => {
            store.update('catalogs.ky_hieu_cong', rec.id, { name, color: chosenColor });
            store.logActivity({
              module: 'cham-cong',
              section: 'Ký hiệu công',
              action: `Cập nhật ký hiệu ${rec.code}`,
              changes: [
                ...(rec.name !== name ? [{ field: 'Tên hiển thị', from: rec.name, to: name }] : []),
                ...(rec.color !== chosenColor ? [{ field: 'Màu sắc', from: rec.color, to: chosenColor }] : [])
              ]
            });
          });
        }, 'Đã cập nhật ký hiệu công.');
        if (out.ok) { view.close(); table.refresh(); }
      };
    }

    const table = ui.dataTable($('[data-sym-table]', container), {
      rows: () => store.catalog('ky_hieu_cong'),
      selectable: false,
      pageSize: 20,
      filename: 'aceo-ky-hieu-cong.csv',
      columns: [
        { key: 'code', label: 'Ký hiệu', render: r => `<span class="cc-sym-chip" style="--cc-sym-c:${esc(r.color || 'var(--aceo-brand)')}">${esc(r.code)}</span>` },
        { key: 'name', label: 'Tên hiển thị' },
        { key: 'group', label: 'Nhóm', value: r => SYMBOL_GROUP_LABELS[r.group] || r.group || '—' },
        { key: 'paidPct', label: 'Hưởng lương', value: r => `${Number(r.paidPct ?? 0)}%` },
        { key: 'color', label: 'Mã màu', render: r => `<span style="display:inline-flex;align-items:center;gap:6px"><span class="tag-dot" style="background:${esc(r.color || '#0A74BB')}"></span><code>${esc(r.color || '—')}</code></span>` }
      ],
      rowActions: [
        { id: 'edit', icon: 'edit', label: 'Đổi tên & màu', tone: 'blue', onClick: editSymbol }
      ],
      onRow: editSymbol
    });
  }

  function renderCatalogSettingsPage(rawKey) {
    state.page = 'cai-dat-danh-muc';
    const container = ui.main();
    if (!requireHR(container)) return;
    const key = String(rawKey || 'ca-lam-viec').replace(/-/g, '_');

    if (key === 'ky_hieu_cong') {
      renderFixedSymbolCatalog(container);
      return;
    }

    const activeWorkplaces = () => store.catalog('noi_lam_viec').filter(w => w.active !== false).map(w => ({ value: w.id, label: w.name }));
    const activeProjects = () => store.catalog('cong_trinh').filter(p => p.active !== false).map(p => ({ value: p.id, label: `${p.code} · ${p.name}` }));

    const specs = {
      ca_lam_viec: {
        columns: [
          { key: 'start', label: 'Giờ vào' },
          { key: 'end', label: 'Giờ ra' },
          { key: 'breakStart', label: 'Nghỉ từ' },
          { key: 'breakEnd', label: 'Nghỉ đến' },
          { key: 'workDays', label: 'Số công' }
        ],
        fields: [
          { name: 'start', label: 'Giờ vào ca', type: 'time', required: true, default: '08:00' },
          { name: 'end', label: 'Giờ kết thúc', type: 'time', required: true, default: '17:30' },
          { name: 'breakStart', label: 'Nghỉ giữa ca từ', type: 'time', default: '12:00' },
          { name: 'breakEnd', label: 'Nghỉ giữa ca đến', type: 'time', default: '13:30' },
          { name: 'workDays', label: 'Số công', type: 'number', min: 0, max: 2, step: 0.25, default: 1 }
        ]
      },
      cong_trinh: {
        columns: [
          { key: 'address', label: 'Địa chỉ' },
          { key: 'managerId', label: 'Chỉ huy trưởng', value: r => person(r.managerId)?.name || '—' },
          { key: 'from', label: 'Từ ngày', value: r => u.date(r.from) },
          { key: 'to', label: 'Đến ngày', value: r => u.date(r.to) },
          { key: 'status', label: 'Tiến độ', value: r => PROJECT_STATUS[r.status]?.label || r.status || '—', render: r => { const st = PROJECT_STATUS[r.status] || { label: r.status || '—', badge: 'huy' }; return ui.badge(st.badge, st.label); } }
        ],
        fields: [
          { name: 'address', label: 'Địa chỉ công trình', type: 'text', full: true },
          { name: 'managerId', label: 'Chỉ huy trưởng / Quản lý', type: 'employee' },
          { name: 'status', label: 'Trạng thái thi công', type: 'select', required: true, default: 'dang-thi-cong', options: Object.entries(PROJECT_STATUS).map(([value, x]) => ({ value, label: x.label })) },
          { name: 'from', label: 'Ngày khởi công', type: 'date' },
          { name: 'to', label: 'Ngày dự kiến hoàn thành', type: 'date' }
        ]
      },
      diem_cham_cong: {
        columns: [
          { key: 'type', label: 'Loại điểm', value: r => POINT_TYPES[r.type] || r.type || '—' },
          { key: 'workplaceId', label: 'Nơi làm việc', value: r => workplaceName(r.workplaceId) },
          { key: 'projectId', label: 'Công trình gắn kèm', value: r => projectName(r.projectId) },
          { key: 'radius', label: 'Bán kính GPS', value: r => r.radius ? `${r.radius} m` : '—' }
        ],
        fields: [
          { name: 'type', label: 'Loại điểm chấm công', type: 'select', required: true, default: 'may', options: Object.entries(POINT_TYPES).map(([value, label]) => ({ value, label })) },
          { name: 'workplaceId', label: 'Nơi làm việc', type: 'select', options: activeWorkplaces },
          { name: 'projectId', label: 'Công trình gắn kèm', type: 'select', options: activeProjects, hint: 'Điểm thuộc công trình nào thì ngày công chấm tại điểm này tự động gắn công trình đó.' },
          { name: 'radius', label: 'Bán kính vùng GPS (m)', type: 'number', min: 0, default: 100 }
        ]
      }
    };

    const spec = specs[key];
    if (!spec) {
      container.innerHTML = `<section class="panel panel-pad">${ui.empty('Danh mục không tồn tại', 'Vui lòng chọn một danh mục hợp lệ ở menu cài đặt bên trái.')}</section>`;
      return;
    }

    container.innerHTML = '<section class="panel panel-pad" data-cc-cat-wrap></section>';
    ui.catalogPage(key, spec.columns, spec.fields, { container: $('[data-cc-cat-wrap]', container), moduleId: 'cham-cong' });
  }

  /* ========== MODULE REGISTRATION ========== */
  H.registerModule({
    id: 'cham-cong',
    label: 'Chấm công',
    icon: 'clock',
    color: 'var(--aceo-brand)',
    defaultRoute: 'cham-cong/bang-cong',
    rail: () => [
      { id: 'tong-quan', label: 'Dashboard', icon: 'dashboard', path: 'cham-cong/tong-quan' },
      {
        id: 'bang-cong',
        label: 'Bảng công',
        icon: 'calendar',
        path: 'cham-cong/bang-cong',
        match: ['cham-cong/bang-cong', 'cham-cong/cong-trinh', 'cham-cong/thieu-cham', 'cham-cong/phan-ca', 'cham-cong/nhat-ky']
      },
      {
        id: 'canh-bao',
        label: 'Cảnh báo',
        icon: 'alert',
        path: 'cham-cong/canh-bao',
        count: () => {
          try {
            const api = cc();
            if (!api?.alerts) return '';
            const month = parseMonth(state.month);
            const scopeIds = new Set(scopedEmployees(month).map(e => e.id));
            const a = api.alerts(month) || {};
            if (session.isHR) return a.total || '';
            const scopedTotal = arr(a.missing).filter(x => scopeIds.has(x.employeeId)).length
              + arr(a.projectMissing).filter(x => scopeIds.has(x.employeeId)).length
              + arr(a.otNearCap).filter(x => scopeIds.has(x.employeeId)).length
              + arr(a.pendingInPeriod).filter(r => scopeIds.has(r.employeeId)).length
              + arr(a.noShift).filter(x => scopeIds.has(x.employeeId)).length;
            return scopedTotal || '';
          } catch (_) {
            return '';
          }
        }
      }
    ],
    settings: {
      backPath: 'cham-cong/bang-cong',
      defaultPath: 'cham-cong/cai-dat/cai-dat-chung',
      tree: () => [
        {
          id: 'cc-cai-dat-chung', label: 'Cài đặt chấm công', icon: 'settings', hrOnly: true, expanded: true,
          children: [
            { label: 'Cài đặt chung', path: 'cham-cong/cai-dat/cai-dat-chung' },
            { label: 'Chính sách chấm công', path: 'cham-cong/cai-dat/chinh-sach' },
            { label: 'Lịch nghỉ lễ', path: 'cham-cong/cai-dat/nghi-le' }
          ]
        },
        {
          id: 'cc-danh-muc', label: 'Danh mục chấm công', icon: 'box', hrOnly: true, expanded: true,
          children: [
            { label: 'Ca làm việc', path: 'cham-cong/cai-dat/danh-muc/ca-lam-viec' },
            { label: 'Công trình / Dự án', path: 'cham-cong/cai-dat/danh-muc/cong-trinh' },
            { label: 'Điểm chấm công', path: 'cham-cong/cai-dat/danh-muc/diem-cham-cong' },
            { label: 'Ký hiệu công', path: 'cham-cong/cai-dat/danh-muc/ky-hieu-cong' }
          ]
        }
      ]
    },
    routes: {
      'tong-quan': ({ query }) => {
        if (query.get('month')) state.month = parseMonth(query.get('month'));
        renderOverviewPage();
      },
      'bang-cong': ({ query }) => {
        if (query.get('month')) state.month = parseMonth(query.get('month'));
        else if (!/^\d{4}-\d{2}$/.test(state.month)) state.month = defaultMonth();
        state.tab = query.get('tab') || 'tong-hop';
        state.pageNum = 1;
        state.forceShowEmptyMatrix = false;
        renderTimesheetPage();
      },
      'canh-bao': ({ query }) => {
        if (query.get('month')) state.month = parseMonth(query.get('month'));
        renderAlertsPage();
      },
      // Direct tab shortcut aliases
      'cong-trinh': ({ query }) => H.replace(`cham-cong/bang-cong?month=${parseMonth(query.get('month') || state.month)}&tab=cong-trinh`),
      'thieu-cham': ({ query }) => H.replace(`cham-cong/bang-cong?month=${parseMonth(query.get('month') || state.month)}&tab=thieu-cham`),
      'phan-ca': ({ query }) => H.replace(`cham-cong/bang-cong?month=${parseMonth(query.get('month') || state.month)}&tab=phan-ca`),
      'nhat-ky': ({ query }) => H.replace(`cham-cong/bang-cong?month=${parseMonth(query.get('month') || state.month)}&tab=nhat-ky`),
      // Settings routes
      'cai-dat': () => H.replace('cham-cong/cai-dat/cai-dat-chung'),
      'cai-dat/cai-dat-chung': renderGeneralSettingsPage,
      'cai-dat/chinh-sach': renderPoliciesSettingsPage,
      'cai-dat/nghi-le': renderHolidaysSettingsPage,
      'cai-dat/danh-muc': () => H.replace('cham-cong/cai-dat/danh-muc/ca-lam-viec'),
      'cai-dat/danh-muc/:key': ({ params }) => renderCatalogSettingsPage(params.key)
    }
  });

  if (typeof document !== 'undefined') {
    document.addEventListener('hrm:requests-changed', () => {
      if (window.location.hash.startsWith('#/cham-cong/')) rerenderActivePage();
    });
  }
})(window);
