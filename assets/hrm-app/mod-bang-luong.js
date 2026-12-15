/** ACEO HRM · Bảng lương, pha 2–4. Dữ liệu lương chỉ qua HRM.bangLuong. */
(function (window) {
  'use strict';
  const H = window.HRM;
  if (!H) return;
  const { ui, store, session, util: u } = H;
  const { esc, arr, clone } = u;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const num = v => Number.isFinite(Number(v)) ? Number(v) : 0;
  const money = v => u.money(num(v));
  const number = v => u.number(num(v));
  const person = id => store.get('employees', id) || {};
  const department = id => store.catalog('phong_ban').find(x => x.id === id)?.name || '—';
  const editable = s => session.isHR && ['nhap', 'da-tinh', 'tu-choi'].includes(s?.status);
  const adjustable = s => editable(s) && s.type !== 'thuong';
  const released = s => ['da-duyet', 'da-chi'].includes(s?.status);
  const visibleSheets = month => arr(H.bangLuong?.sheets?.(month)).filter(s => H.bangLuong?.canSee?.(s));
  const canWorkspace = () => session.isHR || visibleSheets().length > 0;
  const MASK = '•••';
  const MASK_TITLE = 'Chỉ người có quyền lương được xem';
  const canSeePay = id => (typeof H.bangLuong?.canSeePay === 'function' ? !!H.bangLuong.canSeePay(id) : (H.hoSo?.canSeePay ? !!H.hoSo.canSeePay(id) : (!!id && (id === session.employeeId || !!H.hoSo?.canSeeSalary?.(id)))));
  const canSeeSheetPay = s => (typeof H.bangLuong?.canSeeSheetPay === 'function' ? !!H.bangLuong.canSeeSheetPay(s) : (!!s && !s.totals?.payMasked && arr(s.lines).every(l => !l.payMasked && canSeePay(l.employeeId))));
  const isMoneyGroup = g => ['thu-nhap', 'khau-tru', 'thuc-linh', 'doanh-nghiep'].includes(g);
  const maskHTML = () => `<span class="bl-masked" title="${esc(MASK_TITLE)}">${MASK}</span>`;
  const kindLabel = k => H.bangLuong?.TEMPLATE_KINDS?.[k] || (k === 'cong-nhat' ? 'Lương công nhật' : 'Lương tháng');
  const flags = {
    'hd-nhap': 'Hợp đồng còn nháp', 'thieu-mst': 'Thiếu mã số thuế', 'thieu-tk': 'Thiếu tài khoản ngân hàng',
    'duoi-toi-thieu': 'Lương đóng BH dưới tối thiểu vùng', 'khong-dong-bh': 'Không đóng bảo hiểm',
    'loi-cong-thuc': 'Có lỗi công thức, cần kiểm tra phiếu lương',
    'tam-tinh': 'Đang tạm tính', 'thieu-hd': 'Chưa có hợp đồng hiệu lực', 'khong-hd': 'Chưa có hợp đồng hiệu lực',
    'khong-co-hd': 'Chưa có hợp đồng hiệu lực', 'khong-hop-dong': 'Chưa có hợp đồng hiệu lực'
  };
  const statuses = { nhap: 'Nháp', 'da-tinh': 'Đã tính', 'cho-duyet': 'Chờ duyệt', 'tu-choi': 'Từ chối', 'da-duyet': 'Đã duyệt', 'da-chi': 'Đã chi' };
  const groups = [
    { key: 'thong-tin', label: 'Thông tin', tone: 'info' }, { key: 'cong', label: 'Công', tone: 'info' },
    { key: 'thu-nhap', label: 'Thu nhập', tone: 'income' }, { key: 'khau-tru', label: 'Khấu trừ', tone: 'deduct' },
    { key: 'thuc-linh', label: 'Thực lĩnh', tone: 'net' }, { key: 'doanh-nghiep', label: 'Chi phí DN', tone: 'employer' }
  ];
  const state = { page: '', month: '', sheetId: '', search: '', tab: 'all', hiddenGroups: new Set() };
  const currentMonth = () => u.today().slice(0, 7);
  const validMonth = m => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(m || ''));
  const defaultMonth = () => arr(H.bangLuong?.months?.())[0] || currentMonth();
  const monthLabel = m => validMonth(m) ? m.split('-').reverse().join('/') : '—';
  function shiftMonth(m, offset) {
    const [year, month] = m.split('-').map(Number), d = new Date(year, month - 1 + offset, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }
  const pathFor = (page = state.page, month = state.month) => `bang-luong/${page}?month=${encodeURIComponent(month)}${['ket-qua', 'bao-cao'].includes(page) && page === state.page ? `&tab=${encodeURIComponent(state.tab)}` : ''}`;
  function syncMonth(page, query, month) {
    state.month = validMonth(month) ? month : validMonth(query?.get('month')) ? query.get('month') : defaultMonth();
    const qs = new URLSearchParams(query || ''); qs.set('month', state.month);
    window.history.replaceState(null, '', `#/bang-luong/${page}?${qs}`);
  }
  function unavailable(root = ui.main()) {
    root.innerHTML = `<div class="bl-page">${ui.empty('Dữ liệu bảng lương chưa sẵn sàng', 'Vui lòng tải lại khi bộ xử lý bảng lương đã được nạp.')}</div>`;
  }
  function requireAPI(root, methods) {
    if (methods.every(key => typeof H.bangLuong?.[key] === 'function')) return true;
    unavailable(root); return false;
  }
  async function write(method, fn, message) {
    try {
      if (typeof H.bangLuong?.[method] !== 'function') { ui.toast('Chức năng đang được cập nhật. Vui lòng thử lại sau.', 'info'); return { ok: false }; }
      const value = await fn();
      if (message) ui.toast(typeof message === 'function' ? message(value) : message);
      H.refresh();
      return { ok: true, value };
    } catch (e) { ui.toast(e.message, 'error'); return { ok: false }; }
  }
  function safe(fn) {
    return (...args) => {
      try {
        const result = fn(...args);
        if (result?.catch) result.catch(e => ui.toast(e.message, 'error'));
        return result;
      } catch (e) { ui.toast(e.message, 'error'); }
    };
  }
  const button = (action, label, icon, disabled = false, extra = '') => `<button type="button" class="bl-action ${extra}" data-bl-action="${esc(action)}" title="${esc(label)}" aria-label="${esc(label)}" ${disabled ? 'disabled' : ''}>${ui.icon(icon)}</button>`;
  const textButton = (action, label, primary = false) => `<button type="button" class="button${primary ? ' primary' : ''}" data-bl-action="${esc(action)}">${esc(label)}</button>`;
  function badge(s) {
    const tone = s === 'tu-choi' ? 'danger' : s === 'cho-duyet' ? 'warning' : ['da-duyet', 'da-chi'].includes(s) ? 'success' : 'neutral';
    return `<span class="bl-badge bl-${tone}">${esc(H.bangLuong?.STATUSES?.[s] || statuses[s] || s)}</span>`;
  }
  const warningChips = line => arr(line.flags).map(f => `<span class="bl-flag" title="${esc(flags[f] || f)}">${esc(flags[f] || f)}</span>`).join('');
  function closedBanner() {
    return H.chamCong?.isClosed?.(state.month) ? '' : `<div class="bl-banner">${ui.icon('alert')}<span>Đang tạm tính, chốt công trước khi gửi duyệt · <a href="#/cham-cong/bang-cong?month=${esc(state.month)}">Mở bảng công ${monthLabel(state.month)}</a></span></div>`;
  }
  function header(title, { monthly = true, search = true, right = '', count, onSearch } = {}) {
    ui.setHeader({ title, searchPlaceholder: 'Tìm theo mã, tên nhân sự hoặc bảng lương…', searchValue: state.search, onSearch: search ? v => { state.search = v; onSearch?.(); } : undefined });
    const bar = $('.ws-header');
    if (!bar) return;
    $$('.bl-month, .bl-header-actions', bar).forEach(n => n.remove());
    if (monthly) {
      $('#ws-title', bar)?.insertAdjacentHTML('afterend', `<div class="bl-month">${button('prev-month', 'Tháng trước', 'arrow-left')}<input type="month" value="${esc(state.month)}" data-bl-month aria-label="Tháng lương">${button('next-month', 'Tháng sau', 'chevron')}</div>`);
      const nav = $('.bl-month', bar);
      nav.onclick = safe(e => {
        const action = e.target.closest('[data-bl-action]')?.dataset.blAction;
        if (action) H.navigate(pathFor(state.page === 'detail' ? 'ky-luong' : state.page, shiftMonth(state.month, action === 'prev-month' ? -1 : 1)));
      });
      $('[data-bl-month]', nav).onchange = e => { if (validMonth(e.target.value)) H.navigate(pathFor(state.page === 'detail' ? 'ky-luong' : state.page, e.target.value)); };
    }
    const total = $('#ws-total', bar);
    if (total && count !== undefined) { total.hidden = false; total.textContent = `Tổng số: ${count}`; }
    const rightEl = $('#ws-add-wrap', bar);
    if (rightEl) { rightEl.innerHTML = `<div class="bl-header-actions">${right}</div>`; rightEl.onclick = safe(handleClick); }
  }
  function mount(html) {
    const main = ui.main(); main.innerHTML = `<div class="bl-page">${html}</div>`;
    const root = $('.bl-page', main); root.onclick = safe(handleClick); return root;
  }
  function tabsHTML(tabs) {
    return `<div class="bl-tabs" role="tablist">${tabs.map(t => `<button type="button" role="tab" aria-selected="${state.tab === t.id}" class="bl-tab${state.tab === t.id ? ' bl-active' : ''}" data-bl-tab="${esc(t.id)}">${ui.icon(t.icon || 'file')}<span>${esc(t.label)}${t.count === undefined ? '' : ` (${t.count})`}</span></button>`).join('')}</div>`;
  }
  const metrics = items => `<div class="bl-metrics">${items.map(x => `<article class="bl-metric"><small>${esc(x.label)}</small><strong class="bl-number">${x.masked ? maskHTML() : esc(x.value)}</strong>${x.hint ? `<small>${esc(x.hint)}</small>` : ''}</article>`).join('')}</div>`;
  const totalsOf = sheets => sheets.reduce((sum, s) => {
    ['gross', 'insNV', 'tax', 'net', 'employerCost', 'headcount'].forEach(k => { sum[k] += num(s.totals?.[k]); }); return sum;
  }, { gross: 0, insNV: 0, tax: 0, net: 0, employerCost: 0, headcount: 0 });
  function sheetActions(s) {
    const hr = session.isHR, approve = s.status === 'cho-duyet' && !!H.bangLuong?.canApprove?.(s), payOk = canSeeSheetPay(s);
    const approveLabel = hr && H.bangLuong?.currentStep?.(s)?.step?.employeeId !== session.employeeId ? 'Duyệt thay' : 'Duyệt';
    return `<div class="bl-actions" data-bl-sheet="${esc(s.id)}">${button('open-sheet', 'Mở bảng lương', 'eye')}${button('recompute', 'Tính lại', 'refresh', !editable(s))}${button('submit', 'Gửi duyệt', 'send', !editable(s))}<span class="bl-divider"></span>${button('approve', approveLabel, 'approve', !approve, 'bl-positive')}${button('reject', 'Từ chối', 'reject', !approve, 'bl-negative')}${button('paid', 'Đánh dấu đã chi', 'check', !canPay(s))}<span class="bl-divider"></span>${button('send', 'Gửi phiếu lương (mô phỏng)', 'send', !hr || !released(s))}${button('bank', payOk ? 'Xuất file ngân hàng' : MASK_TITLE, 'download', !released(s) || !payOk)}</div>`;
  }
  // API là nơi quyết định quyền cuối cùng. Kế toán được nhận diện theo chức danh/phòng, không mở cho mọi người duyệt.
  function canPay(s) {
    if (H.bangLuong?.canMarkPaid) return H.bangLuong.canMarkPaid(s);
    const e = session.employee || {}, title = store.catalog('chuc_vu').find(t => t.id === e.titleId)?.name || '';
    return s.status === 'da-duyet' && canSeeSheetPay(s) && (session.isHR || /ke toan/.test(u.fold(`${title} ${department(e.departmentId)}`)));
  }
  function sheetRows(sheets) {
    return sheets.map(s => {
      const step = H.bangLuong?.currentStep?.(s), payOk = canSeeSheetPay(s);
      return `<tr><td><a href="#/${pathFor(`ky-luong/${encodeURIComponent(s.id)}`, s.month)}">${esc(s.code || s.id)}</a>${s.type === 'thuong' ? '<small class="bl-badge bl-success">Thưởng</small>' : ''}</td><td><strong>${esc(s.type === 'thuong' ? s.name : H.store.catalog('khoi_luong').find(b => b.id === s.blockId)?.name || s.name)}</strong> ${badge(s.status)}<small class="bl-muted bl-step-line">${step ? `Đang chờ: ${esc(step.step.label)} · ${esc(person(step.step.employeeId).name || '')}` : s.status === 'da-chi' ? `Đã chi ${esc(H.util.date(s.paidAt))}${s.sentAt ? ' · đã gửi phiếu' : ''}` : s.status === 'da-duyet' ? `Duyệt xong ${esc(H.util.date(s.approvedAt))}, chờ chi` : s.status === 'tu-choi' ? 'Bị từ chối, cần sửa và gửi lại' : 'Chưa gửi duyệt'}</small></td>${['headcount', 'gross', 'insNV', 'tax', 'net', 'employerCost'].map(k => `<td class="bl-number${k === 'net' && payOk ? ' bl-net-text' : ''}">${k === 'headcount' ? esc(number(s.totals?.[k])) : (payOk && s.totals?.[k] != null ? esc(money(s.totals?.[k])) : maskHTML())}</td>`).join('')}<td class="bl-pin-actions bl-sheet-actions">${sheetActions(s)}</td></tr>`;
    }).join('');
  }
  function periodPage() {
    const root = ui.main();
    if (!requireAPI(root, ['sheets', 'canSee'])) return;
    const sheets = visibleSheets(state.month), matches = s => u.fold(`${s.code} ${s.name}`).includes(u.fold(state.search));
    const tabDefs = [
      { id: 'all', label: 'Tất cả', test: () => true },
      { id: 'draft', label: 'Nháp / Đã tính', test: s => ['nhap', 'da-tinh', 'tu-choi'].includes(s.status) },
      { id: 'pending', label: 'Chờ duyệt', test: s => s.status === 'cho-duyet' },
      { id: 'approved', label: 'Đã duyệt', test: s => s.status === 'da-duyet' },
      { id: 'paid', label: 'Đã chi', test: s => s.status === 'da-chi' }
    ];
    const filter = () => sheets.filter(matches).filter((tabDefs.find(t => t.id === state.tab) || tabDefs[0]).test);
    const drawRows = () => {
      const body = $('[data-bl-period-body]', root);
      if (body) body.innerHTML = sheetRows(filter()) || '<tr><td colspan="9">Không có bảng lương phù hợp.</td></tr>';
    };
    const allSheets = arr(H.bangLuong?.sheets?.(state.month));
    header('KỲ LƯƠNG', { count: sheets.length, onSearch: drawRows, right: session.isHR ? `${!allSheets.some(s => s.type !== 'thuong') ? textButton('create-period', 'Tạo kỳ lương', true) : textButton('refresh', 'Tải lại')}${textButton('create-bonus', 'Tạo kỳ thưởng')}` : textButton('refresh', 'Tải lại') });
    mount(`${closedBanner()}${tabsHTML(tabDefs.map(t => ({ ...t, count: sheets.filter(t.test).length })))}<div class="bl-scroll" role="region" aria-label="Danh sách bảng lương theo khối" tabindex="0"><table class="bl-table bl-period-table"><thead><tr>${['Mã', 'Khối · trạng thái duyệt', 'Số người', 'Tổng thu nhập', 'BH người lao động', 'Thuế TNCN', 'Thực lĩnh', 'Chi phí DN'].map(t => `<th scope="col">${t}</th>`).join('')}<th scope="col" class="bl-pin-actions bl-sheet-actions">THAO TÁC</th></tr></thead><tbody data-bl-period-body></tbody></table></div>${!sheets.length ? ui.empty('Chưa có bảng lương trong tháng này', session.isHR ? 'Bấm Tạo kỳ lương để lập bảng theo từng khối.' : 'Bạn chưa có bảng lương được phân quyền xem trong tháng này.') : ''}`);
    drawRows();
  }

  /* Ma trận: dựng khung một lần, lọc dòng và bật/tắt nhóm bằng thuộc tính hidden. */
  const fallbackColumns = [
    ['department', 'Phòng ban', 'thong-tin'], ['contractCodes', 'Hợp đồng', 'thong-tin'], ['standard', 'Công chuẩn', 'cong'],
    ['paidDays', 'Công hưởng lương', 'cong'], ['workDays', 'Ngày đi làm', 'cong'], ['projectDays', 'Ngày công trình', 'cong'],
    ['income.salary', 'Lương theo công', 'thu-nhap'], ['income.ot', 'Làm thêm', 'thu-nhap'], ['income.night', 'Làm đêm', 'thu-nhap'],
    ['allowances', 'Phụ cấp', 'thu-nhap'], ['income.chuyenCan', 'Chuyên cần', 'thu-nhap'], ['income.bonusDecision', 'Thưởng quyết định', 'thu-nhap'],
    ['income.bonusOther', 'Thưởng khác', 'thu-nhap'], ['variable', 'Lương biến đổi', 'thu-nhap'], ['retro', 'Truy lĩnh/thu', 'thu-nhap'], ['gross', 'Tổng thu nhập', 'thu-nhap'],
    ['insurance.nv.bhxh', 'BHXH NLĐ', 'khau-tru'], ['insurance.nv.bhyt', 'BHYT NLĐ', 'khau-tru'], ['insurance.nv.bhtn', 'BHTN NLĐ', 'khau-tru'],
    ['tax.amount', 'Thuế TNCN', 'khau-tru'], ['advance', 'Tạm ứng', 'khau-tru'], ['deductOther', 'Khấu trừ khác', 'khau-tru'],
    ['net', 'Thực lĩnh', 'thuc-linh'], ['insurance.dn.total', 'BH & KPCĐ DN', 'doanh-nghiep'], ['employerCost', 'Tổng chi phí DN', 'doanh-nghiep']
  ].map(([key, label, group]) => ({ key, label, group }));
  const aliases = {
    employeeCode: 'code', employeeName: 'name', departmentName: 'department', departmentId: 'department', contracts: 'contractCodes',
    salary: 'income.salary', ot: 'income.ot', night: 'income.night', chuyenCan: 'income.chuyenCan', bonusDecision: 'income.bonusDecision', bonusOther: 'income.bonusOther',
    insBase: 'insurance.base', insuranceBase: 'insurance.base', insNV: 'insurance.nv.total', bhxhNV: 'insurance.nv.bhxh', bhytNV: 'insurance.nv.bhyt', bhtnNV: 'insurance.nv.bhtn',
    insDN: 'insurance.dn.total', bhxhDN: 'insurance.dn.bhxh', bhytDN: 'insurance.dn.bhyt', bhtnDN: 'insurance.dn.bhtn', kpcd: 'insurance.dn.kpcd', tax: 'tax.amount',
    gtSelf: 'deduction.self', gtDependent: 'deduction.dependents', assessableIncome: 'assessable', totalIncome: 'gross'
  };
  function columnValue(line, rawKey) {
    const key = aliases[rawKey] || rawKey, emp = person(line.employeeId);
    if (key === 'code') return emp.code || line.employeeId;
    if (key === 'name') return emp.name || line.employeeId;
    if (key === 'department') return department(emp.departmentId);
    if (key === 'contractCodes') return arr(line.contractCodes).join(', ') || '—';
    if (key === 'kind') return line.kind === 'cong-nhat' ? 'Công nhật' : 'Lương tháng';
    if (key === 'allowances' || key === 'allowance') return arr(line.income?.allowances).reduce((s, x) => s + num(x.amount), 0);
    if (key === 'bonus') return num(line.income?.bonusDecision) + num(line.income?.bonusOther);
    if (['variable', 'retro'].includes(key)) return H.bangLuong?.columnValue?.(line, key) ?? num(line[key === 'variable' ? 'variableTotal' : 'retroTotal']);
    if (key.startsWith('custom:')) {
      const customKey = key.slice(7);
      const item = arr(line.income?.custom).find(c => c.key === customKey);
      return item?.amount ?? (typeof line.customDeduct === 'object' ? arr(line.customDeduct).find(c => c.key === customKey)?.amount : undefined);
    }
    return key.split('.').reduce((value, part) => value?.[part], line);
  }
  function templateFor(sheetOrLine, maybeLine) {
    if (typeof H.bangLuong?.templateForLine === 'function') return H.bangLuong.templateForLine(sheetOrLine, maybeLine) || {};
    const line = maybeLine || sheetOrLine;
    return H.bangLuong?.templates?.()?.[line?.kind || 'thang'] || {};
  }
  function matrixValue(sheet, line, column) {
    if (isMoneyGroup(column.group) && (line.payMasked || !canSeePay(line.employeeId))) return null;
    if (!column.key.startsWith('custom:')) return columnValue(line, column.key);
    const key = column.key.slice(7), value = columnValue(line, column.key);
    if (value != null) return value;
    const cfg = arr(templateFor(sheet, line).custom).find(c => c.key === key);
    // Không lấy số nhập tay cũ làm kết quả cho cột đã chuyển sang công thức.
    if (!cfg) return undefined;
    // Engine có thể bỏ khoản bằng 0 khỏi income.custom (kể cả lỗi công thức).
    return String(cfg.formula || '').trim() ? 0 : sheet.adjustments?.[line.employeeId]?.custom?.[key] ?? 0;
  }
  function columnsFor(sheet) {
    if (sheet.type === 'thuong') return [
      { key: 'income.bonusOther', label: 'Thưởng', group: 'thu-nhap' },
      { key: 'tax', label: 'Thuế TNCN', group: 'khau-tru' }, { key: 'net', label: 'Thực lĩnh', group: 'thuc-linh' }
    ];
    const standard = arr(H.bangLuong?.COLUMNS).length ? H.bangLuong?.COLUMNS : fallbackColumns;
    const usedTemplates = [];
    arr(sheet.lines).forEach(l => {
      const tpl = templateFor(sheet, l);
      if (tpl && !usedTemplates.some(x => (x.id && x.id === tpl.id) || (!x.id && x.kind === tpl.kind))) usedTemplates.push(tpl);
    });
    if (!usedTemplates.length) usedTemplates.push(H.bangLuong?.templates?.()?.thang || {});
    const cols = standard.filter(c => !['code', 'name', 'employeeId'].includes(aliases[c.key] || c.key)).filter(c => usedTemplates.some(t => !arr(t?.columns).some(tc => tc.key === c.key && tc.visible === false)));
    usedTemplates.forEach(t => arr(t?.custom).forEach(c => {
      if (!cols.some(x => x.key === `custom:${c.key}`)) cols.push({ key: `custom:${c.key}`, label: c.label, group: c.kind === 'khau-tru' ? 'khau-tru' : 'thu-nhap', customKind: c.kind });
    }));
    // Giữ các cột tùy chỉnh đã lưu trên bảng lương đã duyệt/đã chi ngay cả khi mẫu đã bị xóa.
    arr(sheet.lines).forEach(l => arr(l.income?.custom).forEach(c => {
      if (!cols.some(x => x.key === `custom:${c.key}`)) cols.push({ key: `custom:${c.key}`, label: c.label, group: c.kind === 'khau-tru' ? 'khau-tru' : 'thu-nhap', customKind: c.kind });
    }));
    // Luôn có thực lĩnh, kể cả mẫu cũ chưa khai báo.
    if (!cols.some(c => c.key === 'net')) cols.push({ key: 'net', label: 'Thực lĩnh', group: 'thuc-linh' });
    return groups.flatMap(g => cols.filter(c => c.group === g.key));
  }
  function detailPage() {
    const main = ui.main();
    if (!requireAPI(main, ['sheet', 'canSee', 'payslip'])) return;
    const sheet = H.bangLuong?.sheet?.(state.sheetId);
    if (!sheet || !H.bangLuong?.canSee?.(sheet)) { mount(ui.empty('Không thể mở bảng lương', 'Bảng không tồn tại hoặc bạn chưa được phân quyền xem.')); return; }
    state.month = sheet.month;
    const lines = arr(sheet.lines), t = sheet.totals || {};
    const anyPayVisible = lines.some(l => !l.payMasked && canSeePay(l.employeeId));
    const allPayVisible = canSeeSheetPay(sheet);
    const rawColumns = columnsFor(sheet);
    // Cột tiền ẩn hẳn khi toàn bộ dòng đều là người khác không có quyền xem lương.
    const columns = anyPayVisible ? rawColumns : rawColumns.filter(c => !isMoneyGroup(c.group));
    const visibleGroups = anyPayVisible ? groups : groups.filter(g => !isMoneyGroup(g.key));
    const tests = [
      { id: 'all', label: 'Tất cả', test: () => true },
      { id: 'adjusted', label: 'Có điều chỉnh', test: l => !!sheet.adjustments?.[l.employeeId] },
      { id: 'segments', label: 'Chia đoạn hợp đồng', test: l => arr(l.segments).length > 1 },
      { id: 'no-ins', label: 'Không đóng BH', test: l => l.insurance?.applies === false },
      { id: 'missing', label: 'Thiếu MST / TK', test: l => arr(l.flags).some(f => ['thieu-mst', 'thieu-tk'].includes(f)) },
      { id: 'advance', label: 'Có tạm ứng', test: l => !l.payMasked && (num(l.advance) > 0 || arr(l.advanceItems).length > 0) },
      { id: 'variable', label: 'Có lương biến đổi', test: l => !l.payMasked && (num(l.variableTotal) !== 0 || arr(l.income?.variable).length > 0) }
    ];
    const payNotice = allPayVisible ? '' : `<div class="bl-banner">${ui.icon('info')}<span>Số tiền của nhân sự khác được ẩn theo phân quyền lương. Bạn vẫn xem đủ ngày công${anyPayVisible ? ', dòng của chính mình' : ''} và thao tác duyệt bước của khối.</span></div>`;
    header(`BẢNG LƯƠNG · ${sheet.name}`, { monthly: false, count: lines.length, onSearch: filterRows, right: `<a class="button" href="#/${pathFor('ky-luong')}">‹ Kỳ lương</a>${textButton('approval', 'Quy trình & duyệt', true)}` });
    const root = mount(`${sheet.type === 'thuong' ? '' : closedBanner()}${payNotice}<div class="bl-sheet-meta"><span>${esc(sheet.code)} · ${monthLabel(sheet.month)}</span>${badge(sheet.status)}<span class="bl-muted">Tính lúc: ${esc(u.dateTime(sheet.computedAt))}</span><div class="bl-meta-actions">${sheetActions(sheet)}</div></div>${metrics([
      { label: 'Tổng thu nhập', value: money(t.gross), masked: !allPayVisible }, { label: 'Khấu trừ BH + thuế', value: money(num(t.insNV) + num(t.tax)), masked: !allPayVisible },
      { label: 'Thực lĩnh', value: money(t.net), masked: !allPayVisible }, { label: 'Chi phí doanh nghiệp', value: money(t.employerCost), masked: !allPayVisible }
    ])}${tabsHTML(tests.map(x => ({ ...x, count: lines.filter(x.test).length })))}<div class="bl-tools"><strong>Nhóm cột</strong>${(sheet.type === 'thuong' ? [] : visibleGroups).map(g => `<label><input type="checkbox" data-bl-group-toggle="${g.key}" ${state.hiddenGroups.has(g.key) ? '' : 'checked'} ${g.key === 'thuc-linh' ? 'disabled' : ''}>${g.label}</label>`).join('')}<span class="bl-muted" data-bl-row-count></span></div><div class="bl-scroll bl-matrix-scroll" tabindex="0" role="region" aria-label="Bảng lương chi tiết, cuộn ngang để xem các nhóm cột"><table class="bl-table bl-matrix"><thead><tr class="bl-group-head"><th rowspan="2" class="bl-pin-code" scope="col">Mã</th><th rowspan="2" class="bl-pin-person" scope="col">Nhân sự</th>${visibleGroups.map(g => { const count = columns.filter(c => c.group === g.key).length; return count ? `<th colspan="${count}" scope="colgroup" class="bl-group-${g.tone}" data-bl-group="${g.key}">${g.label}</th>` : ''; }).join('')}<th rowspan="2" scope="col" class="bl-pin-actions">THAO TÁC</th></tr><tr class="bl-column-head">${columns.map(c => `<th scope="col" data-bl-group="${esc(c.group)}">${esc(c.label)}</th>`).join('')}</tr></thead><tbody>${lines.map((line, i) => {
      const emp = person(line.employeeId), lineFlags = arr(line.flags), linePayOk = !line.payMasked && canSeePay(line.employeeId);
      return `<tr class="${linePayOk ? '' : 'bl-row-masked'}" data-bl-line-index="${i}" data-bl-employee="${esc(line.employeeId)}"><td class="bl-pin-code">${linePayOk ? `<button type="button" class="bl-link" data-bl-action="payslip">${esc(emp.code || line.employeeId)}</button>` : `<span>${esc(emp.code || line.employeeId)}</span>`}</td><td class="bl-pin-person">${linePayOk ? `<button type="button" class="bl-link" data-bl-action="payslip">${esc(emp.name || line.employeeId)}</button>` : `<strong>${esc(emp.name || line.employeeId)}</strong>`}<small class="bl-muted">${esc(department(emp.departmentId))}${lineFlags.length ? ` <span class="bl-dot" title="${esc(lineFlags.map(f => flags[f] || f).join(' · '))}" aria-label="${esc(lineFlags.map(f => flags[f] || f).join(' · '))}">● ${lineFlags.length}</span>` : ''}</small></td>${columns.map(c => {
        if (isMoneyGroup(c.group) && !linePayOk) return `<td class="bl-number" data-bl-group="${esc(c.group)}">${maskHTML()}</td>`;
        const value = matrixValue(sheet, line, c);
        const text = typeof value === 'string';
        return `<td class="${text ? '' : 'bl-number'}${c.group === 'thuc-linh' ? ' bl-net-text' : ''}" data-bl-group="${esc(c.group)}">${value === null && isMoneyGroup(c.group) ? maskHTML() : esc(value === undefined || value === null ? '—' : text ? value : c.group === 'cong' ? number(value) : money(value))}</td>`;
      }).join('')}<td class="bl-pin-actions"><div class="bl-actions">${button('payslip', linePayOk ? 'Xem phiếu lương' : MASK_TITLE, 'eye', !linePayOk)}${button('adjust', 'Điều chỉnh khoản', 'edit', !adjustable(sheet) || !linePayOk)}${button('print', linePayOk ? 'In phiếu lương' : MASK_TITLE, 'print', !linePayOk)}</div></td></tr>`;
    }).join('')}</tbody><tfoot><tr><th class="bl-pin-code">TỔNG</th><th class="bl-pin-person">${lines.length} nhân sự</th>${columns.map(c => {
      if (isMoneyGroup(c.group) && !allPayVisible) return `<td class="bl-number" data-bl-group="${esc(c.group)}">${maskHTML()}</td>`;
      const values = lines.map(l => matrixValue(sheet, l, c));
      const isNumeric = values.length && values.every(v => typeof v === 'number');
      return `<td class="bl-number" data-bl-group="${esc(c.group)}">${isNumeric ? esc(c.group === 'cong' ? number(values.reduce((s, v) => s + v, 0)) : money(values.reduce((s, v) => s + v, 0))) : '—'}</td>`;
    }).join('')}<td class="bl-pin-actions"></td></tr></tfoot></table><div data-bl-no-lines hidden>${ui.empty('Không có nhân sự phù hợp')}</div></div><p class="bl-muted bl-help">Cuộn ngang để xem đủ khoản lương. Mở phiếu để đọc công thức, thuế từng bậc và các đoạn hợp đồng. Tổng cuối bảng là toàn bộ bảng lương.</p><section class="bl-panel">${approvalHTML(sheet)}${textButton('approval', 'Xem lịch sử & xử lý duyệt')}</section>`);
    function filterRows() {
      const host = $('.bl-page', main); if (!host) return;
      const test = (tests.find(x => x.id === state.tab) || tests[0]).test;
      let count = 0;
      $$('[data-bl-line-index]', host).forEach(row => {
        const line = lines[Number(row.dataset.blLineIndex)], emp = person(line.employeeId);
        row.hidden = !test(line) || !u.fold(`${emp.code} ${emp.name}`).includes(u.fold(state.search));
        if (!row.hidden) count++;
      });
      $('[data-bl-row-count]', host).textContent = `${count} / ${lines.length} nhân sự`;
      $('[data-bl-no-lines]', host).hidden = count > 0;
    }
    root.onchange = e => {
      const group = e.target.dataset.blGroupToggle;
      if (!group) return;
      e.target.checked ? state.hiddenGroups.delete(group) : state.hiddenGroups.add(group);
      applyGroups();
    };
    function applyGroups() { $$('[data-bl-group]', root).forEach(el => { el.hidden = sheet.type !== 'thuong' && state.hiddenGroups.has(el.dataset.blGroup); }); }
    root.blFilter = filterRows; filterRows(); applyGroups();
  }

  /* Phiếu lương, chế độ xem ↔ điều chỉnh và trao đổi trong cùng popup. */
  function mayReadSlip(sheet, employeeId) {
    if (!sheet || !employeeId || !canSeePay(employeeId)) return false;
    if (H.bangLuong?.canSee?.(sheet)) return true;
    return employeeId === session.employeeId && released(sheet) && arr(H.bangLuong?.myPayslips?.()).some(p => p.sheet?.id === sheet.id && p.line?.employeeId === employeeId);
  }
  function slipDetails(group, sheet, line, open = false) {
    // Lương biến đổi, truy lĩnh/thu và tạm ứng đã có trong line.explain (engine); ở đây chỉ bổ sung cột công thức bằng 0 chưa có trong explain.
    const rows = [];
    // Khoản công thức bằng 0 có thể không được engine đưa vào explain.
    if (['thu-nhap', 'khau-tru'].includes(group) && line.kind !== 'thuong') arr(templateFor(sheet, line).custom).filter(c => c.kind === group && String(c.formula || '').trim() && !arr(line.explain).some(r => r.group === group && r.label === c.label)).forEach(c => {
      rows.push({ label: c.label, note: c.formula, amount: columnValue(line, `custom:${c.key}`) ?? 0 });
    });
    return rows.length ? `<details class="bl-slip-details"${open ? ' open' : ''}><summary>Cột công thức bằng 0 trong kỳ</summary><table class="bl-explain"><tbody>${rows.map(r => `<tr><td>${esc(r.label)}${r.note ? `<small>${esc(r.note)}</small>` : ''}</td><td class="bl-number">${esc(money(r.amount))}</td></tr>`).join('')}</tbody></table></details>` : '';
  }
  function retroRowsHTML(rows) {
    return rows.map((r, i) => `<tr data-bl-retro-row="${i}"><td><input type="month" data-bl-retro-month value="${esc(r.refMonth || '')}" aria-label="Tháng tham chiếu dòng ${i + 1}"></td><td><select data-bl-retro-kind aria-label="Loại khoản dòng ${i + 1}"><option value="truy-linh" ${r.kind !== 'truy-thu' ? 'selected' : ''}>Truy lĩnh</option><option value="truy-thu" ${r.kind === 'truy-thu' ? 'selected' : ''}>Truy thu</option></select></td><td><input type="text" inputmode="decimal" class="bl-number" data-bl-retro-amount value="${esc(viNumber(r.amount ?? 0))}" aria-label="Số tiền dòng ${i + 1}"></td><td><input type="text" data-bl-retro-note value="${esc(r.note || '')}" aria-label="Ghi chú dòng ${i + 1}"></td><td class="bl-pin-actions">${button('retro-remove', 'Xóa khoản truy lĩnh / truy thu', 'trash', false, 'bl-negative')}</td></tr>`).join('') || '<tr><td colspan="5" class="bl-muted">Chưa có khoản truy lĩnh / truy thu.</td></tr>';
  }
  function readRetro(root) {
    return $$('[data-bl-retro-row]', root).map(row => ({ refMonth: $('[data-bl-retro-month]', row).value, kind: $('[data-bl-retro-kind]', row).value, amount: parseViNumber($('[data-bl-retro-amount]', row).value), note: $('[data-bl-retro-note]', row).value.trim() }));
  }
  function slipIncomeRank(row, meta) {
    const f = u.fold(row.label);
    if (meta.customIn.has(f)) return 90;
    if (/^luong (theo cong|cong nhat|chinh|co ban|thoi gian)\b/.test(f) || f === 'luong') return 10;
    if (/lam them|\bot\b/.test(f)) return 20;
    if (/lam (viec ban )?dem|phu troi.*dem/.test(f)) return 30;
    if (meta.allowances.has(f) || f.startsWith('phu cap')) return 40;
    if (f.includes('chuyen can')) return 50;
    if (meta.variables.has(f)) {
      if (/kpi|hieu suat|\bp3\b/.test(f)) return 71;
      if (/doanh so|hoa hong/.test(f)) return 72;
      if (/khoan/.test(f)) return 73;
      if (/san pham/.test(f)) return 74;
      return 75;
    }
    if (f.includes('khen thuong') || f.includes('thuong') || f.includes('luong thang 13')) return 60;
    if (/kpi|hieu suat|\bp3\b/.test(f)) return 71;
    if (/doanh so|hoa hong/.test(f)) return 72;
    if (/khoan/.test(f)) return 73;
    if (/san pham/.test(f)) return 74;
    if (f.includes('bien doi')) return 75;
    if (f.includes('truy linh')) return 80;
    return 99;
  }
  function slipDeductRank(row, meta) {
    const f = u.fold(row.label);
    if (meta.customOut.has(f)) return 80;
    if (/\bbhxh\b|bao hiem xa hoi/.test(f)) return 10;
    if (/\bbhyt\b|bao hiem y te/.test(f)) return 20;
    if (/\bbhtn\b|bao hiem that nghiep/.test(f)) return 30;
    if (f.includes('bao hiem')) return 35;
    if (f.includes('thue tncn') || f.includes('thue thu nhap')) return 40;
    if (f.includes('tam ung')) return 50;
    if (f.includes('truy thu')) return 60;
    if (f.includes('khau tru khac')) return 70;
    return 99;
  }
  function slipPartition(sheet, line) {
    const customCfg = arr(templateFor(sheet, line).custom);
    const explain = arr(line.explain).map(row => {
      const cfg = customCfg.find(c => c.label === row.label && c.kind === row.group);
      const formula = arr(line.income?.custom).find(c => c.label === row.label)?.formula || cfg?.formula;
      return formula && !String(row.formula || '').includes(formula) ? { ...row, formula: `${formula} · ${row.formula || ''}` } : row;
    });
    const meta = {
      allowances: new Set(arr(line.income?.allowances).map(a => u.fold(a.name))),
      variables: new Set(arr(line.income?.variable).map(v => u.fold(v.label))),
      customIn: new Set([...arr(line.income?.custom).filter(c => c.kind !== 'khau-tru').map(c => u.fold(c.label)), ...customCfg.filter(c => c.kind !== 'khau-tru').map(c => u.fold(c.label))]),
      customOut: new Set([...arr(line.income?.custom).filter(c => c.kind === 'khau-tru').map(c => u.fold(c.label)), ...customCfg.filter(c => c.kind === 'khau-tru').map(c => u.fold(c.label))])
    };
    const incomeRows = [], deductRows = [], taxRows = [], employerRows = [], congRows = [], otherRows = [];
    let movedTruyThu = 0;
    explain.forEach((row, index) => {
      const item = { ...row, _index: index };
      if (row.group === 'thu-nhap') {
        const f = u.fold(row.label);
        if (f.includes('truy thu') && num(row.amount) <= 0) {
          const abs = Math.abs(num(row.amount));
          movedTruyThu += abs;
          deductRows.push({ ...item, group: 'khau-tru', amount: abs });
        } else incomeRows.push(item);
      } else if (row.group === 'khau-tru') deductRows.push(item);
      else if (row.group === 'thue') taxRows.push(item);
      else if (row.group === 'doanh-nghiep') employerRows.push(item);
      else if (row.group === 'cong') congRows.push(item);
      else otherRows.push(item);
    });
    const isTaxRow = r => { const f = u.fold(r.label); return f.startsWith('thue tncn') || f.startsWith('thue thu nhap'); };
    if (!deductRows.some(isTaxRow)) {
      const taxItem = taxRows.find(isTaxRow);
      if (taxItem) deductRows.push({ ...taxItem, group: 'khau-tru', _index: explain.length });
      else if (num(line.tax?.amount) !== 0 || explain.length) {
        const methodText = line.tax?.method === 'luy-tien' ? 'Lũy tiến từng phần' : line.tax?.method === '10%' ? 'Khấu trừ 10%' : 'Không khấu trừ';
        deductRows.push({ group: 'khau-tru', label: 'Thuế TNCN', formula: methodText, amount: num(line.tax?.amount), _index: explain.length });
      }
    }
    incomeRows.sort((a, b) => slipIncomeRank(a, meta) - slipIncomeRank(b, meta) || a._index - b._index);
    deductRows.sort((a, b) => slipDeductRank(a, meta) - slipDeductRank(b, meta) || a._index - b._index);
    const totalA = movedTruyThu ? num(line.gross) + movedTruyThu : num(line.gross);
    const totalB = deductRows.length
      ? deductRows.reduce((s, r) => s + num(r.amount), 0)
      : num(line.insurance?.nv?.total) + num(line.tax?.amount) + num(line.advance) + num(line.deductOther) + num(line.customDeduct);
    return { explain, incomeRows, deductRows, taxRows, employerRows, congRows, otherRows, totalA, totalB };
  }
  function slipItemRowsHTML(rows, defaultSign, emptyText) {
    if (!rows.length) return `<tr><td colspan="3" class="bl-muted">${esc(emptyText)}</td></tr>`;
    return rows.map(row => {
      const amount = num(row.amount);
      const isZero = amount === 0;
      const isError = String(row.formula || '').includes('Lỗi công thức:');
      const sign = amount < 0 ? (defaultSign === '+' ? '−' : '+') : defaultSign;
      const signClass = isZero ? 'bl-slip-sign-zero' : sign === '+' ? 'bl-slip-sign-plus' : 'bl-slip-sign-minus';
      return `<tr class="${isZero && !isError ? 'bl-slip-row-zero' : ''}"><td class="bl-slip-sign ${signClass}" aria-hidden="true">${sign}</td><td><strong>${esc(row.label)}</strong><small${isError ? ' class="bl-formula-error"' : ''}>${esc(row.formula || 'Theo kết quả tính của kỳ lương')}</small></td><td class="bl-number bl-slip-amount">${esc(money(Math.abs(amount)))}</td></tr>`;
    }).join('');
  }
  function slipExplainTableHTML(rows, isCong = false) {
    return `<table class="bl-explain"><tbody>${rows.map(row => `<tr><td><strong>${esc(row.label)}</strong><small>${esc(row.formula || 'Theo kết quả tính của kỳ lương')}</small></td><td class="bl-number">${esc(isCong ? `${number(row.amount)}${row.unit ? ` ${row.unit}` : ''}` : money(row.amount))}</td></tr>`).join('')}</tbody></table>`;
  }
  function slipHTML(sheet, line, { print = false } = {}) {
    const emp = person(line.employeeId), block = arr(H.bangLuong?.blocks?.()).find(b => b.id === sheet.blockId);
    const { explain, incomeRows, deductRows, taxRows, employerRows, congRows, otherRows, totalA, totalB } = slipPartition(sheet, line);
    const netDisplay = num(line.net);
    if (Math.abs((totalA - totalB) - netDisplay) > 1) {
      console.warn('[ACEO HRM · Phiếu lương] Lệch kiểm tra Tổng A − Tổng B so với Thực lĩnh:', {
        sheetId: sheet.id, employeeId: line.employeeId, totalA, totalB, diff: totalA - totalB, net: netDisplay
      });
    }
    const openAttr = print ? ' open' : '';
    const taxMethodText = line.tax?.method === 'luy-tien' ? 'Lũy tiến từng phần' : line.tax?.method === '10%' ? 'Khấu trừ 10%' : 'Không khấu trừ';
    const showEmployer = employerRows.length > 0 || num(line.insurance?.dn?.total) > 0 || sheet.type !== 'thuong';
    return `<article class="bl-slip"><header class="bl-slip-heading"><strong>${esc(store.data.company?.name || 'ACEO')}</strong><h2>${sheet.type === 'thuong' ? 'PHIẾU THƯỞNG' : 'PHIẾU LƯƠNG'} THÁNG ${monthLabel(sheet.month)}</h2><span>${esc(sheet.type === 'thuong' ? sheet.name : line.kind === 'cong-nhat' ? 'Lương công nhật' : 'Lương tháng')} · ${esc(sheet.code || '')}</span></header><div class="bl-slip-identity"><div><small>Nhân sự</small><strong>${esc(emp.name || line.employeeId)}</strong><span>${esc(emp.code || '')}</span></div><div><small>Phòng ban / Khối</small><strong>${esc(department(emp.departmentId))}</strong><span>${esc(block?.name || sheet.name)}</span></div><div><small>Hợp đồng</small><strong>${esc(arr(line.contractCodes).join(', ') || 'Chưa có hợp đồng hiệu lực')}</strong><span>Mã số thuế: ${esc(emp.taxCode || 'Chưa bổ sung')}</span></div></div><div class="bl-flags">${warningChips(line)}</div>${metrics([
      { label: 'Công chuẩn', value: line.kind === 'cong-nhat' ? 'Không áp dụng' : number(line.standard) },
      { label: 'Công hưởng lương', value: number(line.paidDays) }, { label: 'Ngày đi làm', value: number(line.workDays) }, { label: 'Ngày ở công trình', value: number(line.projectDays) }
    ])}${arr(line.segments).length > 1 ? `<section class="bl-slip-section"><h3>Lương chia theo từng đoạn hợp đồng</h3><p class="bl-muted">Mỗi đoạn áp dụng mức lương có hiệu lực trong khoảng ngày tương ứng.</p><div class="bl-scroll"><table class="bl-table bl-slip-table"><thead><tr><th>Khoảng ngày</th><th>Hợp đồng / Phụ lục</th><th>Mức lương / Đơn giá ngày</th><th>Công hưởng</th><th>Thành tiền</th></tr></thead><tbody>${arr(line.segments).map(s => `<tr><td>${esc(u.date(s.from))} – ${esc(u.date(s.to))}</td><td>${esc(s.contractCode || s.label || '')}${s.appendixCode ? `<small class="bl-muted">${esc(s.appendixCode)}</small>` : ''}</td><td class="bl-number">${esc(money((s.kind || line.kind) === 'cong-nhat' ? s.dailyRate : s.salary))}</td><td class="bl-number">${number(s.paidDays)}</td><td class="bl-number">${esc(money(s.amount))}</td></tr>`).join('')}</tbody></table></div></section>` : ''}${!explain.length ? '<p class="bl-muted">Chưa có diễn giải chi tiết. Vui lòng tính lại bảng lương để cập nhật.</p>' : ''}<section class="bl-slip-section bl-slip-block bl-slip-income"><h3 class="bl-slip-block-title">A. CÁC KHOẢN THU NHẬP (+)</h3><table class="bl-explain bl-slip-items"><tbody>${slipItemRowsHTML(incomeRows, '+', 'Không có khoản thu nhập chi tiết trong kỳ.')}</tbody><tfoot><tr class="bl-slip-subtotal"><td class="bl-slip-sign" aria-hidden="true"></td><th>Tổng thu nhập (A)</th><td class="bl-number">${esc(money(totalA))}</td></tr></tfoot></table>${slipDetails('thu-nhap', sheet, line, print)}</section><section class="bl-slip-section bl-slip-block bl-slip-deduct"><h3 class="bl-slip-block-title">B. CÁC KHOẢN KHẤU TRỪ (−)</h3><table class="bl-explain bl-slip-items"><tbody>${slipItemRowsHTML(deductRows, '−', 'Không có khoản khấu trừ trong kỳ.')}</tbody><tfoot><tr class="bl-slip-subtotal"><td class="bl-slip-sign" aria-hidden="true"></td><th>Tổng khấu trừ (B)</th><td class="bl-number">${esc(money(totalB))}</td></tr></tfoot></table>${slipDetails('khau-tru', sheet, line, print)}</section><section class="bl-net bl-slip-net" aria-label="Thực lĩnh"><div class="bl-slip-net-main"><small>THỰC LĨNH = A − B</small><strong class="bl-number">${esc(money(netDisplay))}</strong></div><div class="bl-slip-net-calc"><span>Tổng thu nhập (A)<b class="bl-number">${esc(money(totalA))}</b></span><span>Tổng khấu trừ (B)<b class="bl-number">− ${esc(money(totalB))}</b></span></div></section><div class="bl-slip-extras">${taxRows.length ? `<details class="bl-slip-collapsible"${openAttr}><summary><span>Cách tính thuế TNCN</span><span class="bl-slip-summary-val bl-number">${esc(money(line.tax?.amount))}</span></summary><div class="bl-slip-collapsible-body">${slipExplainTableHTML(taxRows)}</div></details>` : ''}<details class="bl-slip-collapsible"${openAttr}><summary><span>Cơ sở tính bảo hiểm &amp; thuế</span></summary><div class="bl-slip-collapsible-body"><div class="bl-facts"><span>Lương đóng bảo hiểm <b class="bl-number">${esc(money(line.insurance?.base))}</b></span><span>Thu nhập chịu thuế <b class="bl-number">${esc(money(line.taxableIncome))}</b></span><span>Giảm trừ bản thân <b class="bl-number">${esc(money(line.deduction?.self))}</b></span><span>Giảm trừ người phụ thuộc (${Array.isArray(line.dependents) ? line.dependents.length : num(line.dependents)}) <b class="bl-number">${esc(money(line.deduction?.dependents))}</b></span><span>Giảm trừ bảo hiểm <b class="bl-number">${esc(money(line.deduction?.insurance))}</b></span><span>Thu nhập tính thuế <b class="bl-number">${esc(money(line.assessable))}</b></span></div>${line.insurance?.reason ? `<p class="bl-muted">${esc(line.insurance.reason)}</p>` : ''}<p>Phương pháp thuế: <strong>${taxMethodText}</strong></p>${arr(line.tax?.brackets).length ? `<div class="bl-scroll"><table class="bl-table bl-slip-table"><thead><tr><th>Bậc</th><th>Phần thu nhập tính thuế</th><th>Thuế suất</th><th>Tiền thuế</th></tr></thead><tbody>${arr(line.tax.brackets).map((b, i) => `<tr><td>${i + 1}</td><td>${esc(money(b.from))} → ${b.to == null || !Number.isFinite(Number(b.to)) ? 'Không giới hạn' : esc(money(b.to))}</td><td class="bl-number">${number(num(b.rate) * 100)}%</td><td class="bl-number">${esc(money(b.amount))}</td></tr>`).join('')}</tbody><tfoot><tr><th colspan="3">Tổng thuế TNCN</th><td class="bl-number">${esc(money(line.tax?.amount))}</td></tr></tfoot></table></div>` : ''}</div></details>${showEmployer ? `<details class="bl-slip-collapsible bl-slip-employer"${openAttr}><summary><span>Doanh nghiệp đóng thêm — không trừ vào lương của bạn</span><span class="bl-slip-summary-val bl-number">${esc(money(line.insurance?.dn?.total))}</span></summary><div class="bl-slip-collapsible-body">${employerRows.length ? slipExplainTableHTML(employerRows) : ''}<div class="bl-facts bl-employer"><span>Doanh nghiệp đóng thêm (BH &amp; KPCĐ)<b class="bl-number">${esc(money(line.insurance?.dn?.total))}</b></span><span>Tổng chi phí doanh nghiệp<b class="bl-number">${esc(money(line.employerCost))}</b></span></div></div></details>` : ''}${congRows.length ? `<details class="bl-slip-collapsible"${openAttr}><summary><span>Cách ghi nhận công</span><span class="bl-slip-summary-val bl-number">${esc(number(line.paidDays))} công</span></summary><div class="bl-slip-collapsible-body">${slipExplainTableHTML(congRows, true)}</div></details>` : ''}${otherRows.length ? `<details class="bl-slip-collapsible"${openAttr}><summary><span>Chi tiết khác</span></summary><div class="bl-slip-collapsible-body">${slipExplainTableHTML(otherRows)}</div></details>` : ''}</div><p class="bl-muted bl-slip-bank">Ngân hàng: ${esc(emp.bankName || 'Chưa bổ sung')} · Tài khoản: ${esc(emp.bankAccount || 'Chưa bổ sung')}</p>${sheet.adjustments?.[line.employeeId]?.note ? `<p class="bl-adjust-note"><strong>Ghi chú điều chỉnh:</strong> ${esc(sheet.adjustments[line.employeeId].note)}</p>` : ''}</article>`;
  }
  function printSlip(sheetId, employeeId) {
    const sheet = H.bangLuong?.sheet?.(sheetId);
    if (!sheet || !mayReadSlip(sheet, employeeId)) { ui.toast('Bạn chưa được phân quyền xem phiếu này.', 'error'); return; }
    const line = H.bangLuong?.payslip?.(sheetId, employeeId);
    if (!line) { unavailable(); return; }
    const win = window.open('', '_blank', 'width=960,height=800');
    if (!win) { ui.toast('Trình duyệt đã chặn cửa sổ in. Hãy cho phép cửa sổ bật lên cho trang này rồi bấm In lại.', 'error'); return; }
    win.opener = null;
    const tokensURL = new URL('assets/hrm-app/aceo-tokens.css', document.baseURI).href;
    const cssURL = new URL('assets/hrm-app/bang-luong.css', document.baseURI).href;
    win.document.open();
    win.onload = () => { win.focus(); win.print(); };
    win.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Phiếu lương ${esc(person(employeeId).code || employeeId)} · ${monthLabel(sheet.month)}</title><link rel="stylesheet" href="${esc(tokensURL)}"><link rel="stylesheet" href="${esc(cssURL)}"></head><body class="bl-print">${slipHTML(sheet, line, { print: true })}</body></html>`);
    win.document.close();
  }
  function openPayslip(sheetId, employeeId, mode = 'view') {
    if (!H.bangLuong?.sheet || !H.bangLuong?.payslip) { unavailable(); return; }
    let selectedId = employeeId;
    const view = ui.recordPopup({ size: 'xl', title: 'PHIẾU LƯƠNG' });
    let sheet, line, form, custom = [], navIds = [], retro = [];
    function draw(nextMode = 'view') {
      mode = nextMode;
      sheet = H.bangLuong?.sheet?.(sheetId);
      if (!sheet || !mayReadSlip(sheet, selectedId)) { view.setContent(ui.empty('Bạn không có quyền xem phiếu lương này')); view.setFooter('', ''); return; }
      line = H.bangLuong?.payslip?.(sheetId, selectedId);
      if (!line) { view.setContent(ui.empty('Chưa có phiếu lương')); view.setFooter('', ''); return; }
      const emp = person(selectedId);
      view.setTitle(`${mode === 'edit' ? 'ĐIỀU CHỈNH' : 'PHIẾU'} ${sheet.type === 'thuong' ? 'THƯỞNG' : 'LƯƠNG'} · ${emp.name || selectedId}`, `Tháng ${monthLabel(sheet.month)} · ${emp.code || ''}`, badge(sheet.status));
      navIds = H.bangLuong?.canSee?.(sheet) ? arr(sheet.lines).filter(l => {
        if (!mayReadSlip(sheet, l.employeeId)) return false;
        const row = $$('[data-bl-employee]', ui.main()).find(r => r.dataset.blEmployee === l.employeeId);
        return !row || !row.hidden || l.employeeId === selectedId;
      }).map(l => l.employeeId) : [selectedId];
      const index = navIds.indexOf(selectedId);
      view.setNav(mode === 'view' && navIds.length > 1 ? { index, total: navIds.length, onPrev: safe(() => { selectedId = navIds[index - 1]; draw(); }), onNext: safe(() => { selectedId = navIds[index + 1]; draw(); }) } : null);
      view.setBack(mode !== 'view' ? { label: 'Quay lại phiếu lương', onClick: safe(() => draw()) } : null);
      if (mode === 'edit' && adjustable(sheet)) {
        const adjustment = sheet.adjustments?.[selectedId] || {};
        retro = clone(arr(adjustment.retro));
        const allCustom = arr(templateFor(sheet, line).custom);
        custom = allCustom.filter(c => !String(c.formula || '').trim());
        view.setContent('<div class="bl-banner">Lưu điều chỉnh sẽ tính lại phiếu lương của nhân sự này.</div><div data-bl-adjust-form></div>');
        const fields = [
          { name: 'bonusOther', label: 'Thưởng khác', type: 'money' }, { name: 'deductOther', label: 'Khấu trừ khác', type: 'money' },
          { name: 'advance', label: 'Tạm ứng nhập tay (ngoài đơn đã duyệt)', type: 'money', hint: 'Các đơn tạm ứng đã duyệt được engine cộng tự động, không nhập lại ở đây.' },
          ...custom.map((c, i) => ({ name: `custom_${i}`, label: `${c.label} (${c.kind === 'khau-tru' ? 'khấu trừ' : 'thu nhập'})`, type: 'money' })),
          { name: 'note', label: 'Ghi chú điều chỉnh', type: 'textarea', full: true }
        ];
        const manualAdvance = Array.isArray(line.advanceItems) ? line.advanceItems.filter(a => a.source === 'tay').reduce((sum, a) => sum + num(a.amount), 0) : line.advance;
        const values = { bonusOther: adjustment.bonusOther || 0, deductOther: adjustment.deductOther || 0, advance: adjustment.advance ?? manualAdvance ?? 0, note: adjustment.note || '' };
        custom.forEach((c, i) => { values[`custom_${i}`] = adjustment.custom?.[c.key] || 0; });
        form = ui.formBuilder($('[data-bl-adjust-form]', view.body), fields, values);
        const calculated = allCustom.filter(c => String(c.formula || '').trim());
        if (calculated.length) view.body.insertAdjacentHTML('beforeend', `<section class="bl-panel"><h3>Cột công thức</h3><p class="bl-muted">Tự tính theo công thức. Đổi công thức tại Cài đặt › Mẫu bảng lương.</p><table class="bl-explain"><tbody>${calculated.map(c => `<tr><td><strong>${esc(c.label)}</strong><small>Tự tính theo công thức · ${esc(c.formula)}</small></td><td class="bl-number">${esc(money(columnValue(line, `custom:${c.key}`)))}</td></tr>`).join('')}</tbody></table></section>`);
        view.body.insertAdjacentHTML('beforeend', `<section class="bl-panel"><div class="bl-section-header"><h3>Truy lĩnh / truy thu</h3>${textButton('retro-add', 'Thêm dòng')}</div><p class="bl-muted">Nhập số tiền dương, chọn Truy thu để khấu trừ. Danh sách này thay toàn bộ các khoản truy lĩnh / truy thu đã lưu.</p><div class="bl-scroll"><table class="bl-table bl-editor-table bl-retro-table"><thead><tr><th>Tháng tham chiếu</th><th>Loại khoản</th><th>Số tiền</th><th>Ghi chú</th><th class="bl-pin-actions">THAO TÁC</th></tr></thead><tbody data-bl-retro-body>${retroRowsHTML(retro)}</tbody></table></div></section>`);
        view.setFooter(textButton('slip-back', '‹ Quay lại'), textButton('slip-save', 'Lưu điều chỉnh', true));
      } else {
        mode = 'view';
        view.setContent(slipHTML(sheet, line));
        view.setFooter(`<small class="bl-muted">← / → chuyển người · Email mô phỏng, mật khẩu mặc định là ngày sinh (ddmmyyyy).</small>`, `${textButton('slip-print', 'In')}${session.isHR && released(sheet) ? textButton('slip-email', 'Gửi email') : ''}${textButton('slip-chat', 'Hỏi về phiếu lương')}${adjustable(sheet) ? textButton('slip-edit', 'Điều chỉnh', true) : ''}`);
      }
    }
    view.el.addEventListener('click', safe(async e => {
      const btn = e.target.closest('[data-bl-action]'); if (!btn || btn.disabled) return;
      const action = btn.dataset.blAction;
      if (action === 'slip-edit') draw('edit');
      if (action === 'slip-back') draw();
      if (['retro-add', 'retro-remove'].includes(action) && mode === 'edit' && adjustable(sheet)) {
        retro = readRetro(view.body);
        if (action === 'retro-add') retro.push({ refMonth: shiftMonth(sheet.month, -1), kind: 'truy-linh', amount: 0, note: '' });
        else retro.splice(Number(btn.closest('[data-bl-retro-row]').dataset.blRetroRow), 1);
        $('[data-bl-retro-body]', view.body).innerHTML = retroRowsHTML(retro);
      }
      if (action === 'slip-print') printSlip(sheetId, selectedId);
      if (action === 'slip-email') {
        const dob = person(selectedId).dob, password = /^\d{4}-\d{2}-\d{2}$/.test(dob || '') ? dob.split('-').reverse().join('') : 'Chưa có ngày sinh';
        const ok = await ui.confirmDialog({ title: 'Gửi email phiếu lương (mô phỏng)', message: `API gửi phiếu cho toàn bộ nhân sự của bảng “${sheet.name}”. Mật khẩu phiếu của ${person(selectedId).name}: ${password} (ddmmyyyy).`, confirmLabel: 'Gửi phiếu cả bảng' });
        if (ok) {
          const out = await write('sendPayslips', () => H.bangLuong?.sendPayslips?.(sheetId), n => `Đã mô phỏng gửi ${n} phiếu lương.`);
          if (out.ok) refreshPage();
        }
      }
      if (action === 'slip-save') {
        const fresh = H.bangLuong?.sheet?.(sheetId);
        if (!fresh || !adjustable(fresh) || !H.bangLuong?.canSee?.(fresh)) { ui.toast('Bảng đã đổi trạng thái hoặc bạn không còn quyền điều chỉnh.', 'error'); draw(); return; }
        const errors = form.validate(), values = form.values(); form.errors(errors);
        if (Object.keys(errors).length) return;
        const allNumbers = ['bonusOther', 'deductOther', 'advance', ...custom.map((c, i) => `custom_${i}`)];
        if (allNumbers.some(k => !Number.isFinite(Number(values[k])) || num(values[k]) < 0)) { ui.toast('Các khoản điều chỉnh phải là số không âm.', 'error'); return; }
        const adjustment = { bonusOther: num(values.bonusOther), deductOther: num(values.deductOther), advance: num(values.advance), custom: { ...fresh.adjustments?.[selectedId]?.custom }, note: values.note || '' };
        retro = readRetro(view.body);
        if (retro.some(r => !validMonth(r.refMonth) || !['truy-linh', 'truy-thu'].includes(r.kind) || !Number.isFinite(r.amount) || r.amount < 0)) { ui.toast('Mỗi khoản truy lĩnh / truy thu cần tháng hợp lệ và số tiền Việt Nam không âm.', 'error'); return; }
        adjustment.retro = retro;
        custom.forEach((c, i) => { adjustment.custom[c.key] = num(values[`custom_${i}`]); });
        btn.disabled = true;
        const out = await write('setAdjustment', () => H.bangLuong?.setAdjustment?.(sheetId, selectedId, adjustment), 'Đã lưu điều chỉnh và tính lại phiếu.');
        if (out.ok) { refreshPage(); draw(); } else btn.disabled = false;
      }
      if (action === 'slip-chat') {
        const out = await write('payslipThread', () => H.bangLuong?.payslipThread?.(selectedId, sheet.month));
        if (!out.ok || !out.value?.id) return;
        view.setNav(null); view.setBack({ label: 'Quay lại phiếu lương', onClick: safe(() => draw()) });
        view.setContent('<div class="bl-slip-chat" data-bl-chat></div>'); view.setFooter('', textButton('slip-back', 'Quay lại phiếu'));
        try { ui.chatPanel($('[data-bl-chat]', view.body), { entity: 'payslipThreads', id: out.value.id, title: `Phiếu lương ${monthLabel(sheet.month)} · ${person(selectedId).name || ''}` }); }
        catch (e) { ui.toast(e.message, 'error'); }
      }
    }));
    draw(mode);
  }

  /* Duyệt nhiều bước và mọi chuyển trạng thái đều đọc lại bảng ở thời điểm thao tác. */
  function approvalHTML(sheet) {
    const current = H.bangLuong?.currentStep?.(sheet);
    return `<h3>Quy trình duyệt</h3><ol class="bl-steps">${arr(sheet.steps).map((step, i) => {
      const active = sheet.status === 'cho-duyet' && current?.index === i;
      const tone = step.status === 'da-duyet' ? 'success' : step.status === 'tu-choi' ? 'danger' : active ? 'warning' : 'neutral';
      return `<li class="bl-step bl-${tone}"${active ? ' aria-current="step"' : ''}><span class="bl-step-index">${i + 1}</span><div><strong>${esc(step.label)}</strong><small>${esc(person(step.employeeId).name || 'Chưa chọn người duyệt')}</small><small>${step.status === 'da-duyet' ? 'Đã duyệt' : step.status === 'tu-choi' ? 'Từ chối' : active ? 'Đang chờ duyệt' : 'Chờ đến lượt'}${step.at ? ` · ${esc(u.dateTime(step.at))}` : ''}${step.by ? ` · Bởi ${esc(person(step.by).name || step.by)}` : ''}</small>${step.note ? `<small>${esc(step.note)}</small>` : ''}</div></li>`;
    }).join('') || '<li>Chưa cấu hình bước duyệt. HR cần cập nhật Khối & quy trình duyệt.</li>'}</ol>`;
  }
  function openApproval(sheetId, intent = '') {
    let sheet = H.bangLuong?.sheet?.(sheetId);
    if (!sheet || !H.bangLuong?.canSee?.(sheet)) return;
    const view = ui.recordPopup({ size: 'lg', title: 'QUY TRÌNH DUYỆT BẢNG LƯƠNG' });
    function draw() {
      sheet = H.bangLuong?.sheet?.(sheetId);
      if (!sheet || !H.bangLuong?.canSee?.(sheet)) { view.close(); return; }
      const step = H.bangLuong?.currentStep?.(sheet), canApprove = sheet.status === 'cho-duyet' && H.bangLuong?.canApprove?.(sheet), payOk = canSeeSheetPay(sheet);
      const override = session.isHR && step?.step?.employeeId !== session.employeeId;
      view.setTitle(`DUYỆT · ${sheet.name}`, `${sheet.code || ''} · ${monthLabel(sheet.month)}`, badge(sheet.status));
      view.setContent(`<div class="bl-page">${approvalHTML(sheet)}${metrics([{ label: 'Số nhân sự', value: number(sheet.totals?.headcount) }, { label: 'Thực lĩnh', value: money(sheet.totals?.net), masked: !payOk }])}${canApprove && override ? '<div class="bl-banner">Bạn đang dùng quyền HR để duyệt thay bước hiện tại.</div>' : ''}${editable(sheet) || canApprove || (session.isHR && !released(sheet)) ? `<label class="bl-field"><span>Ghi chú ${intent === 'reject' ? '(bắt buộc khi từ chối)' : ''}</span><textarea data-bl-approval-note rows="3" placeholder="Ghi lý do hoặc nội dung cần trao đổi"></textarea></label>` : ''}<h3>Lịch sử xử lý</h3>${ui.timeline(sheet.history)}</div>`);
      view.setFooter(textButton('approval-close', 'Đóng'), `${editable(sheet) ? textButton('submit', 'Gửi duyệt', true) : ''}${canApprove ? textButton('reject', 'Từ chối') + textButton('approve', override ? 'Duyệt thay' : 'Duyệt bước này', true) : ''}${session.isHR && ['cho-duyet', 'tu-choi'].includes(sheet.status) ? textButton('reopen', 'Mở lại để điều chỉnh') : ''}`);
    }
    view.el.addEventListener('click', safe(async e => {
      const btn = e.target.closest('[data-bl-action]'); if (!btn || btn.disabled) return;
      const action = btn.dataset.blAction;
      if (action === 'approval-close') { view.close(); return; }
      if (!['submit', 'approve', 'reject', 'reopen'].includes(action)) return;
      const note = $('[data-bl-approval-note]', view.body)?.value.trim() || '';
      if (['reject', 'reopen'].includes(action) && !note) { ui.toast('Vui lòng ghi rõ lý do.', 'error'); $('[data-bl-approval-note]', view.body)?.focus(); return; }
      btn.disabled = true;
      const out = await transitionSheet(sheetId, action, note);
      if (out.ok) { refreshPage(); draw(); } else btn.disabled = false;
    }));
    draw();
    if (intent === 'reject') $('[data-bl-approval-note]', view.body)?.focus();
  }
  async function transitionSheet(id, action, note = '') {
    const sheet = H.bangLuong?.sheet?.(id);
    if (!sheet || !H.bangLuong?.canSee?.(sheet)) { ui.toast('Bạn không có quyền xử lý bảng lương này.', 'error'); return { ok: false }; }
    const current = H.bangLuong?.currentStep?.(sheet);
    const mayApprove = sheet.status === 'cho-duyet' && H.bangLuong?.canApprove?.(sheet);
    const permitted = action === 'recompute' || action === 'submit' ? editable(sheet)
      : action === 'approve' || action === 'reject' ? mayApprove
      : action === 'paid' ? canPay(sheet)
      : action === 'send' ? session.isHR && released(sheet)
      : action === 'reopen' ? session.isHR && !released(sheet) : false;
    if (!permitted) { ui.toast('Trạng thái hoặc quyền xử lý đã thay đổi. Vui lòng tải lại.', 'error'); return { ok: false }; }
    if (action === 'submit' && sheet.type !== 'thuong' && !H.chamCong?.isClosed?.(sheet.month)) { ui.toast('Cần chốt công tháng trước khi gửi duyệt.', 'error'); return { ok: false }; }
    const messages = { recompute: 'Đã tính lại bảng lương.', submit: 'Đã gửi bảng lương vào quy trình duyệt.', approve: `Đã duyệt bước ${current?.step?.label || ''}.`, reject: 'Đã từ chối bảng lương.', paid: 'Đã đánh dấu bảng lương đã chi.', reopen: 'Đã mở lại bảng lương để điều chỉnh.' };
    if (action === 'recompute') return write('recompute', () => H.bangLuong?.recompute?.(id), messages[action]);
    if (action === 'submit') return write('submit', () => H.bangLuong?.submit?.(id, note), messages[action]);
    if (action === 'approve') return write('approve', () => H.bangLuong?.approve?.(id, note), messages[action]);
    if (action === 'reject') return write('reject', () => H.bangLuong?.reject?.(id, note), messages[action]);
    if (action === 'paid') return write('markPaid', () => H.bangLuong?.markPaid?.(id), messages[action]);
    if (action === 'reopen') return write('reopen', () => H.bangLuong?.reopen?.(id, note), messages[action]);
    return write('sendPayslips', () => H.bangLuong?.sendPayslips?.(id), n => `Đã mô phỏng gửi ${n} phiếu lương.`);
  }

  function myPayslipsPage() {
    const main = ui.main(); if (!requireAPI(main, ['myPayslips'])) return;
    const slips = arr(H.bangLuong?.myPayslips?.()).filter(p => p.line?.employeeId === session.employeeId && released(p.sheet));
    header('PHIẾU LƯƠNG CỦA TÔI', { monthly: false, search: false, count: slips.length, right: textButton('refresh', 'Tải lại') });
    mount(slips.length ? `<p class="bl-muted">Phiếu đã được duyệt của bạn. Mở phiếu để xem cách tính và gửi câu hỏi cho HCNS.</p><div class="bl-scroll"><table class="bl-table"><thead><tr><th>Tháng lương</th><th>Bảng lương</th><th>Tổng thu nhập</th><th>BH người lao động</th><th>Thuế TNCN</th><th>Thực lĩnh</th><th>Trạng thái</th><th class="bl-pin-actions">THAO TÁC</th></tr></thead><tbody>${slips.map(p => `<tr data-bl-sheet="${esc(p.sheet.id)}" data-bl-employee="${esc(session.employeeId)}"><td><button type="button" class="bl-link" data-bl-action="payslip">${monthLabel(p.month)}</button></td><td>${esc(p.sheet.name)}</td>${[p.line.gross, p.line.insurance?.nv?.total, p.line.tax?.amount, p.line.net].map(v => `<td class="bl-number">${esc(money(v))}</td>`).join('')}<td>${badge(p.sheet.status)}</td><td class="bl-pin-actions"><div class="bl-actions">${button('payslip', 'Xem phiếu lương', 'eye')}${button('print', 'In phiếu lương', 'print')}</div></td></tr>`).join('')}</tbody></table></div>` : ui.empty('Bạn chưa có phiếu lương', 'Phiếu sẽ xuất hiện tại đây sau khi bảng lương được duyệt. Bạn có thể liên hệ HCNS nếu cần kiểm tra.'));
  }
  function overviewPage() {
    if (!requireAPI(ui.main(), ['sheets', 'canSee'])) return;
    const sheets = visibleSheets(state.month), total = totalsOf(sheets), previousMonth = shiftMonth(state.month, -1), prevSheets = visibleSheets(previousMonth), previous = totalsOf(prevSheets);
    const payOk = sheets.every(canSeeSheetPay), prevPayOk = prevSheets.every(canSeeSheetPay);
    const comparison = key => !payOk || !prevPayOk ? '' : previous[key] ? `So ${monthLabel(previousMonth)}: ${number((total[key] - previous[key]) / previous[key] * 100)}%` : `Chưa có số so sánh tháng ${monthLabel(previousMonth)}`;
    const max = Math.max(1, ...sheets.filter(canSeeSheetPay).map(s => num(s.totals?.net)));
    const lines = sheets.flatMap(s => arr(s.lines));
    const employerInsurance = lines.reduce((s, l) => s + num(l.insurance?.dn?.total), 0);
    header('TỔNG QUAN BẢNG LƯƠNG', { search: false, right: `<a class="button primary" href="#/${pathFor('ky-luong')}">Mở kỳ lương</a>` });
    mount(`${closedBanner()}${!payOk && sheets.length ? `<div class="bl-banner">${ui.icon('info')}<span>Số tiền tổng của các bảng lương chứa nhân sự khác được ẩn theo phân quyền lương.</span></div>` : ''}${metrics([
      { label: 'Tổng thu nhập', value: money(total.gross), hint: comparison('gross'), masked: !payOk && sheets.length > 0 },
      { label: 'Thực lĩnh', value: money(total.net), hint: comparison('net'), masked: !payOk && sheets.length > 0 },
      { label: 'Chi phí doanh nghiệp', value: money(total.employerCost), hint: comparison('employerCost'), masked: !payOk && sheets.length > 0 },
      { label: 'Số nhân sự', value: number(total.headcount), hint: `${sheets.length} bảng lương trong phạm vi được xem` }
    ])}<div class="bl-dashboard"><section class="bl-panel"><h3>Thực lĩnh theo khối</h3>${sheets.map(s => { const ok = canSeeSheetPay(s); return `<a class="bl-bar-row" href="#/${pathFor(`ky-luong/${encodeURIComponent(s.id)}`, s.month)}"><span>${esc(s.name)}</span><meter min="0" max="${ok ? max : 1}" value="${ok ? Math.max(0, num(s.totals?.net)) : 0}" aria-label="Thực lĩnh ${esc(s.name)}"></meter><strong class="bl-number">${ok ? esc(money(s.totals?.net)) : maskHTML()}</strong></a>`; }).join('') || ui.empty('Chưa có bảng lương tháng này')}</section><section class="bl-panel"><h3>Thuế & bảo hiểm phải nộp</h3><div class="bl-facts bl-facts-column"><span>Thuế TNCN<b class="bl-number">${payOk || !sheets.length ? esc(money(total.tax)) : maskHTML()}</b></span><span>Bảo hiểm người lao động<b class="bl-number">${payOk || !sheets.length ? esc(money(total.insNV)) : maskHTML()}</b></span><span>BH & KPCĐ doanh nghiệp<b class="bl-number">${payOk || !sheets.length ? esc(money(employerInsurance)) : maskHTML()}</b></span><span>Tổng thuế, bảo hiểm & KPCĐ<b class="bl-number">${payOk || !sheets.length ? esc(money(total.tax + total.insNV + employerInsurance)) : maskHTML()}</b></span></div></section><section class="bl-panel bl-span-all"><h3>Tiến độ duyệt & chi lương</h3>${sheets.map(s => `<div class="bl-progress-row"><a href="#/${pathFor(`ky-luong/${encodeURIComponent(s.id)}`, s.month)}"><strong>${esc(s.name)}</strong></a>${badge(s.status)}${approvalHTML(s)}<div>${sheetActions(s)}</div></div>`).join('') || ui.empty('Chưa có tiến trình phê duyệt')}</section></div>`);
  }
  function alertsPage() {
    if (!requireAPI(ui.main(), ['sheets', 'canSee'])) return;
    const sheets = visibleSheets(state.month), alerts = [], seen = new Set();
    const add = (sheet, line, flag, detail) => {
      const key = `${sheet?.id || ''}:${line?.employeeId || ''}:${flag}`;
      if (seen.has(key)) return; seen.add(key); alerts.push({ sheet, line, flag, detail });
    };
    sheets.forEach(s => {
      arr(s.lines).forEach(l => arr(l.flags).filter(f => f !== 'tam-tinh').forEach(f => add(s, l, f, flags[f] || (f === 'khong-hop-dong' ? 'Chưa có hợp đồng hiệu lực' : f))));
      const days = Math.floor((Date.now() - Date.parse(s.submittedAt)) / 86400000);
      if (s.status === 'cho-duyet' && Number.isFinite(days) && days >= 3) add(s, null, 'qua-han', `Bảng lương đã chờ duyệt ${days} ngày.`);
    });
    // Nhân sự chưa vào bảng vẫn cần cảnh báo hợp đồng; chỉ HR được tính và xem nhóm này.
    if (session.isHR && H.bangLuong?.employeesInMonth && H.bangLuong?.computeLine) {
      const existingIds = new Set(sheets.flatMap(s => arr(s.lines).map(l => l.employeeId)));
      arr(H.bangLuong?.employeesInMonth?.(state.month)).filter(e => !existingIds.has(e.id)).forEach(e => {
        const line = H.bangLuong?.computeLine?.(e.id, state.month);
        if (!line) return;
        arr(line.flags).filter(f => f !== 'tam-tinh').forEach(f => add(null, line, f, flags[f] || (f === 'khong-hop-dong' ? 'Chưa có hợp đồng hiệu lực' : f)));
      });
    }
    const matches = a => u.fold(`${person(a.line?.employeeId).code || ''} ${person(a.line?.employeeId).name || ''} ${a.sheet?.name || ''} ${a.detail}`).includes(u.fold(state.search));
    const renderRows = () => {
      const tbody = $('[data-bl-alert-body]', ui.main()); if (!tbody) return;
      tbody.innerHTML = alerts.filter(matches).map(a => {
        const linePayOk = a.line ? canSeePay(a.line.employeeId) : true;
        return `<tr data-bl-sheet="${esc(a.sheet?.id || '')}" data-bl-employee="${esc(a.line?.employeeId || '')}"><td>${a.line ? `<strong>${esc(person(a.line.employeeId).name || a.line.employeeId)}</strong><small class="bl-muted">${esc(person(a.line.employeeId).code || '')} · ${esc(department(person(a.line.employeeId).departmentId))}</small>` : esc(a.sheet?.name)}</td><td>${esc(a.detail)}</td><td>${esc(a.sheet?.name || 'Chưa có bảng lương')}</td><td class="bl-pin-actions"><div class="bl-actions">${a.sheet ? a.line ? button('payslip', linePayOk ? 'Xem phiếu lương' : MASK_TITLE, 'eye', !linePayOk) : button('approval', 'Mở quy trình duyệt', 'approve') : '<span class="bl-muted">Tạo kỳ lương để xử lý</span>'}${a.sheet ? button('open-sheet', 'Mở bảng lương', 'file') : ''}</div></td></tr>`;
      }).join('') || '<tr><td colspan="4">Không có cảnh báo phù hợp.</td></tr>';
    };
    header('CẢNH BÁO BẢNG LƯƠNG', { count: alerts.length, onSearch: renderRows, right: textButton('refresh', 'Tải lại') });
    mount(`<p class="bl-muted">Kiểm tra dữ liệu trước khi gửi duyệt. Bảng lương chờ từ 3 ngày được nhắc xử lý.</p><div class="bl-scroll"><table class="bl-table"><thead><tr><th>Nhân sự / Bảng lương</th><th>Nội dung cần kiểm tra</th><th>Khối / Bảng lương</th><th class="bl-pin-actions">THAO TÁC</th></tr></thead><tbody data-bl-alert-body></tbody></table></div>`); renderRows();
  }

  /* Pha 3: kết quả kỳ, khoán tổ và báo cáo. Không tính thay nghiệp vụ của engine. */
  const resultTabs = [{ id: 'kpi', label: 'KPI (3P)', unit: '%' }, { id: 'sales', label: 'Doanh số', unit: 'đ' }, { id: 'output', label: 'Sản lượng', unit: 'sp' }, { id: 'jobs', label: 'Khoán tổ' }];
  const reportTabs = [{ id: 'allocation', label: 'Phân bổ theo công trình' }, { id: 'insurance', label: 'Bảng kê BHXH' }, { id: 'tax', label: 'Bảng kê thuế TNCN' }, { id: 'bank', label: 'File chi lương ngân hàng' }];
  const sourceLabels = { tay: 'Nhập tay', import: 'Import', 'he-thong': 'Đồng bộ hệ thống' };
  const syncSources = [
    { key: 'crm', field: 'sales', label: 'Doanh số từ CRM' },
    { key: 'kpi', field: 'kpi', label: 'Điểm KPI từ Đánh giá KPI' },
    { key: 'san-xuat', field: 'output', label: 'Sản lượng từ Sản xuất' }
  ];
  function syncButtons() {
    return `<span class="bl-sync-split">${textButton('results-sync', 'Đồng bộ')}<details class="bl-sync-menu"><summary class="button" aria-label="Chọn nguồn đồng bộ" title="Chọn nguồn đồng bộ">▾</summary><div class="bl-sync-menu-items">${syncSources.map(s => `<button type="button" data-bl-action="results-sync-source" data-bl-sync-source="${s.key}">${esc(s.label)}<small>mô phỏng</small></button>`).join('')}</div></details></span>`;
  }
  function openSyncResults(sourceKey) {
    if (!session.isHR) return;
    const month = state.month, selected = syncSources.find(s => s.key === sourceKey) || syncSources.find(s => s.field === state.tab) || syncSources[0];
    $$('.bl-sync-menu[open]').forEach(menu => { menu.open = false; });
    const view = ui.recordPopup({ size: 'md', title: 'ĐỒNG BỘ KẾT QUẢ KỲ', subtitle: `Tháng ${monthLabel(month)} · Dữ liệu mô phỏng` });
    view.setContent(`<p class="bl-muted">Chọn nguồn để kéo số liệu mô phỏng. Số nhập tay được giữ lại nếu chưa chọn ghi đè.</p><div class="bl-sync-sources">${syncSources.map(s => `<label><input type="radio" name="bl-sync-source" value="${s.key}" ${s.key === selected.key ? 'checked' : ''}><span>${esc(s.label)} <small class="bl-badge bl-warning">mô phỏng</small></span></label>`).join('')}</div><label class="bl-sync-overwrite"><input type="checkbox" data-bl-sync-overwrite>Ghi đè số nhập tay</label>`);
    view.setFooter(textButton('sync-close', 'Đóng'), textButton('sync-run', 'Đồng bộ mô phỏng', true));
    view.el.addEventListener('click', safe(async e => {
      const btn = e.target.closest('[data-bl-action]'); if (!btn || btn.disabled) return;
      if (btn.dataset.blAction === 'sync-close') { view.close(); return; }
      if (btn.dataset.blAction !== 'sync-run' || !session.isHR) return;
      const source = $('input[name="bl-sync-source"]:checked', view.body)?.value;
      if (!syncSources.some(s => s.key === source)) return;
      const overwrite = $('[data-bl-sync-overwrite]', view.body).checked;
      btn.disabled = true;
      const out = await write('syncResults', () => H.bangLuong?.syncResults?.(month, source, { overwrite }), r => `Đồng bộ mô phỏng: cập nhật ${num(r?.updated)} dòng · bỏ qua ${num(r?.skipped)} dòng.`);
      if (out.ok) { view.close(); refreshPage(); } else btn.disabled = false;
    }));
  }
  const formLabels = { '3p': 'Lương 3P', 'doanh-so': 'Lương doanh số', 'san-pham': 'Lương sản phẩm' };
  const viNumber = value => Number.isFinite(Number(value)) ? Number(value).toLocaleString('vi-VN', { maximumFractionDigits: 10 }) : '';
  function parseViNumber(value) {
    const text = String(value ?? '').trim().replace(/\s/g, '');
    // Dấu chấm phân cách nghìn, dấu phẩy thập phân; không tự bỏ ký tự sai.
    if (!/^-?(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d+)?$/.test(text)) return NaN;
    const result = Number(text.replace(/\./g, '').replace(',', '.'));
    return Number.isFinite(result) ? result : NaN;
  }
  function phase3Empty(title = 'Chức năng đang được cập nhật') {
    return ui.empty(title, 'Dữ liệu sẽ hiển thị khi bộ xử lý mới sẵn sàng. Bạn có thể tiếp tục dùng các mục bảng lương khác.');
  }
  function scopeIds(month) { return new Set(visibleSheets(month).flatMap(s => arr(s.lines).map(l => l.employeeId))); }
  const projectName = id => store.catalog('cong_trinh').find(p => p.id === id)?.name || (id ? 'Công trình chưa có tên' : 'Chưa gắn công trình');
  function resultsPage() {
    if (!resultTabs.some(t => t.id === state.tab)) state.tab = 'kpi';
    const isJobs = state.tab === 'jobs', field = state.tab, selected = resultTabs.find(t => t.id === field);
    const ready = isJobs ? typeof H.bangLuong?.pieceJobs === 'function' : ['resultNeeds', 'results'].every(k => typeof H.bangLuong?.[k] === 'function');
    const scope = scopeIds(state.month), needs = ready && !isJobs ? arr(H.bangLuong?.resultNeeds?.(state.month)).filter(n => session.isHR || scope.has(n.employee?.id)) : [];
    const jobs = ready && isJobs ? arr(H.bangLuong?.pieceJobs?.(state.month)).filter(j => session.isHR || (arr(j.memberIds).length && arr(j.memberIds).every(id => scope.has(id)))) : [];
    const anyJobPay = jobs.some(j => !j.payMasked);
    const records = new Map(ready && !isJobs ? arr(H.bangLuong?.results?.(state.month)).filter(r => session.isHR || scope.has(r.employeeId)).map(r => [r.employeeId, r]) : []);
    const rows = needs.filter(n => n.field === field);
    const matches = text => u.fold(text).includes(u.fold(state.search));
    header('KẾT QUẢ KỲ', { count: isJobs ? jobs.length : rows.length, onSearch: drawRows, right: isJobs ? (session.isHR ? textButton('job-add', 'Tạo khoán tổ', true) : '') : `${session.isHR ? syncButtons() + textButton('results-import', 'Import Excel/CSV') : ''}${textButton('results-template', 'Xuất mẫu')}` });
    const jobHeaders = anyJobPay ? ['Mã', 'Công trình', 'Tổ / Hạng mục', 'Khối lượng × đơn giá', 'Thành tiền', 'Số người', 'Trạng thái'] : ['Mã', 'Công trình', 'Tổ / Hạng mục', 'Khối lượng', 'Số người', 'Trạng thái'];
    const root = mount(`${tabsHTML(resultTabs.map(t => ({ ...t, count: t.id === 'jobs' ? (isJobs && ready ? jobs.length : undefined) : !isJobs && ready ? needs.filter(n => n.field === t.id).length : undefined })))}<div class="bl-banner">${ui.icon('info')}<span>Đồng bộ mô phỏng: Doanh số từ CRM · Điểm KPI từ Đánh giá KPI · Sản lượng từ Sản xuất. Số nhập tay được giữ lại nếu chưa chọn ghi đè.</span></div>${!ready ? phase3Empty() : isJobs ? `<div class="bl-scroll"><table class="bl-table bl-jobs-table"><thead><tr>${jobHeaders.map(t => `<th>${t}</th>`).join('')}<th class="bl-pin-actions">THAO TÁC</th></tr></thead><tbody data-bl-results-body></tbody></table></div>` : `<p class="bl-muted">${esc(selected.label)} (${selected.unit}) · Số Việt Nam: 1.234,5. Nhấn Enter hoặc rời ô để lưu. Tệp Excel cần lưu thành CSV trước khi import.${session.isHR ? '' : ' Bạn đang xem số liệu trong phạm vi được phân quyền.'}</p><div class="bl-scroll"><table class="bl-table bl-results-table"><thead><tr>${['Mã', 'Nhân sự', 'Phòng', 'Hình thức lương', `${selected.label} (${selected.unit})`, 'Ghi chú', 'Nguồn'].map(t => `<th>${t}</th>`).join('')}<th class="bl-pin-actions">THAO TÁC</th></tr></thead><tbody data-bl-results-body></tbody></table></div>`}`);
    function drawRows() {
      const body = $('[data-bl-results-body]', ui.main()); if (!body) return;
      if (isJobs) {
        const colsCount = jobHeaders.length + 1;
        body.innerHTML = jobs.filter(j => matches(`${j.code} ${j.team} ${j.item} ${projectName(j.projectId)}`)).map(j => {
          const payOk = !j.payMasked;
          const qtyCell = anyJobPay
            ? `<td class="bl-number">${esc(number(j.quantity))} ${esc(j.unit)} × ${payOk ? esc(money(j.unitPrice)) : maskHTML()}</td><td class="bl-number">${payOk ? esc(money(j.amount)) : maskHTML()}</td>`
            : `<td class="bl-number">${esc(number(j.quantity))} ${esc(j.unit)}</td>`;
          return `<tr data-bl-job="${esc(j.id)}"><td>${esc(j.code || '—')}</td><td>${esc(projectName(j.projectId))}</td><td><strong>${esc(j.team)}</strong><small class="bl-muted">${esc(j.item)}</small></td>${qtyCell}<td class="bl-number">${arr(j.memberIds).length}</td><td><span class="bl-badge bl-${j.status === 'nghiem-thu' ? 'success' : 'neutral'}">${j.status === 'nghiem-thu' ? 'Đã nghiệm thu' : 'Nháp'}</span></td><td class="bl-pin-actions"><div class="bl-actions">${button('job-view', 'Xem khoán tổ', 'eye')}${button('job-edit', 'Sửa khoán tổ', 'edit', !session.isHR)}${button('job-remove', 'Xóa khoán tổ', 'trash', !session.isHR, 'bl-negative')}</div></td></tr>`;
        }).join('') || `<tr><td colspan="${colsCount}">Chưa có khoán tổ phù hợp trong tháng này.</td></tr>`;
        return;
      }
      body.innerHTML = rows.filter(n => matches(`${n.employee.code} ${n.employee.name} ${department(n.employee.departmentId)}`)).map(n => {
        const emp = n.employee, rec = records.get(emp.id), has = !!rec && rec[field] != null && rec[field] !== '';
        const sheet = visibleSheets(state.month).find(s => s.type !== 'thuong' && arr(s.lines).some(l => l.employeeId === emp.id));
        const slipOk = !!sheet && canSeePay(emp.id);
        return `<tr data-bl-result-person="${esc(emp.id)}" data-bl-employee="${esc(emp.id)}" data-bl-sheet="${esc(sheet?.id || '')}"><td>${esc(emp.code)}</td><td><strong>${esc(emp.name)}</strong></td><td>${esc(department(emp.departmentId))}</td><td>${esc(formLabels[n.form] || n.form)}</td><td><input class="bl-inline-number" type="text" inputmode="decimal" data-bl-result-value aria-label="${esc(selected.label)} của ${esc(emp.name)}" value="${has ? esc(viNumber(rec[field])) : ''}" placeholder="Chưa nhập" ${!session.isHR || !H.bangLuong?.saveResult ? 'disabled' : ''}><small data-bl-result-status class="${has ? 'bl-muted' : 'bl-missing'}" role="status">${has ? 'Đã nhập' : 'Chưa nhập'}</small></td><td><input class="bl-inline-note" type="text" data-bl-result-note aria-label="Ghi chú của ${esc(emp.name)}" value="${esc(rec?.note || '')}" ${!session.isHR || !H.bangLuong?.saveResult ? 'disabled' : ''}></td><td data-bl-result-source>${esc(sourceLabels[rec?.source] || '—')}</td><td class="bl-pin-actions"><div class="bl-actions">${button('payslip', slipOk ? 'Xem phiếu tạm tính' : MASK_TITLE, 'eye', !slipOk)}</div></td></tr>`;
      }).join('') || '<tr><td colspan="8">Chưa có nhân sự cần nhập số liệu ở tab này trong phạm vi được xem.</td></tr>';
    }
    drawRows();
    root.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.matches('[data-bl-result-value], [data-bl-result-note]')) { e.preventDefault(); e.target.blur(); }
    });
    root.addEventListener('focusout', safe(async e => {
      if (!session.isHR || !e.target.matches('[data-bl-result-value], [data-bl-result-note]')) return;
      const row = e.target.closest('[data-bl-result-person]'); if (!row || row.dataset.saving) return;
      const input = $('[data-bl-result-value]', row), noteInput = $('[data-bl-result-note]', row), id = row.dataset.blResultPerson;
      const old = records.get(id), oldValue = old?.[field], value = parseViNumber(input.value), note = noteInput.value.trim();
      if (input.value.trim() === '' && oldValue == null && note === (old?.note || '')) return;
      if (!Number.isFinite(value) || value < 0) { ui.toast('Nhập số không âm theo định dạng Việt Nam, ví dụ 1.234,5.', 'error'); input.setAttribute('aria-invalid', 'true'); return; }
      input.value = viNumber(value); input.removeAttribute('aria-invalid');
      if (oldValue != null && value === Number(oldValue) && note === (old?.note || '')) return;
      row.dataset.saving = 'true'; input.disabled = true; noteInput.disabled = true;
      const month = state.month;
      const out = await write('saveResult', () => H.bangLuong?.saveResult?.({ employeeId: id, month, [field]: value, note }), 'Đã lưu kết quả kỳ.');
      if (out.ok) {
        records.set(id, out.value || { ...old, employeeId: id, month, [field]: value, note, source: 'tay' });
        input.value = viNumber(records.get(id)[field]); noteInput.value = records.get(id).note || '';
        const status = $('[data-bl-result-status]', row); status.textContent = 'Đã lưu'; status.className = 'bl-muted';
        $('[data-bl-result-source]', row).textContent = sourceLabels[out.value?.source || 'tay'];
      } else { input.value = oldValue == null ? '' : viNumber(oldValue); noteInput.value = old?.note || ''; }
      delete row.dataset.saving; input.disabled = false; noteInput.disabled = false;
    }));
  }
  function resultImportSpec() {
    const field = ['kpi', 'sales', 'output'].includes(state.tab) ? state.tab : 'kpi', month = state.month;
    const label = resultTabs.find(t => t.id === field).label;
    let outcome;
    const csvLines = new Map();
    return {
      title: `${label} · ${monthLabel(month)}`, templateFilename: `ACEO-mau-${field}-${month}.csv`,
      columns: [{ key: 'code', label: 'Mã nhân sự' }, { key: field, label }, { key: 'note', label: 'Ghi chú' }],
      sampleRows: [{ code: 'NV001', [field]: field === 'kpi' ? 100 : field === 'sales' ? 100000000 : 1000, note: '' }],
      validateRow: (row, line, seen) => {
        const code = row.code.trim(), value = parseViNumber(row[field]);
        if (!code) return { error: 'Thiếu mã nhân sự.' };
        if (!Number.isFinite(value) || value < 0) return { error: 'Giá trị phải là số Việt Nam không âm (ví dụ 1.234,5).' };
        if (seen.has(code.toUpperCase())) return { error: 'Mã nhân sự bị lặp trong tệp.' };
        seen.add(code.toUpperCase());
        csvLines.set(code, line);
        return { record: { code, [field]: value, note: row.note || '' } };
      },
      commit: rows => {
        // openImportModal gọi commit đồng bộ và đã bọc try/catch + toast.
        if (!session.isHR) throw new Error('Chỉ HR được nhập kết quả kỳ.');
        if (typeof H.bangLuong?.importResults !== 'function') throw new Error('Chức năng import đang được cập nhật.');
        const result = H.bangLuong?.importResults?.(month, rows);
        outcome = { ...result, errors: arr(result?.errors).map(error => ({ ...error, row: csvLines.get(rows[Number(error.row) - 1]?.code) ?? error.row })) };
        return num(outcome?.inserted) + num(outcome?.updated);
      },
      onDone: () => {
        H.refresh(); refreshPage();
        if (arr(outcome?.errors).length) {
          const view = ui.recordPopup({ size: 'md', title: 'KẾT QUẢ IMPORT', subtitle: `Thêm ${num(outcome.inserted)} · Cập nhật ${num(outcome.updated)} · Lỗi ${outcome.errors.length}` });
          view.setContent(`<ul>${outcome.errors.map(e => `<li>Dòng ${esc(e.row)}: ${esc(e.message)}</li>`).join('')}</ul>`);
          view.setFooter('', '<button type="button" class="button" data-bl-import-close>Đóng</button>');
          $('[data-bl-import-close]', view.el).onclick = () => view.close();
        }
      }
    };
  }
  function openJob(id, edit = false) {
    const existing = arr(H.bangLuong?.pieceJobs?.(state.month)).find(j => j.id === id);
    if (id && !existing) { ui.toast('Khoán tổ không còn tồn tại.', 'error'); return; }
    const original = clone(existing || { month: state.month, projectId: '', team: '', item: '', unit: '', quantity: 0, unitPrice: 0, memberIds: [], coefficients: {}, status: 'nhap', note: '' });
    const scope = scopeIds(original.month);
    if (!session.isHR && (!arr(original.memberIds).length || !arr(original.memberIds).every(member => scope.has(member)))) return;
    const view = ui.recordPopup({ size: 'xl', title: 'KHOÁN TỔ' });
    let form, editing = false, coefficients = {};
    function readCoefficients() {
      $$('[data-bl-coefficient]', view.body).forEach(input => { coefficients[input.dataset.blCoefficient] = parseViNumber(input.value); });
    }
    function draft() {
      const v = form.values(), quantity = parseViNumber(v.quantity), unitPrice = parseViNumber(v.unitPrice);
      return { ...clone(original), ...v, quantity, unitPrice, amount: Math.round(quantity * unitPrice), coefficients: Object.fromEntries(arr(v.memberIds).map(member => [member, coefficients[member] ?? 1])) };
    }
    function coefficientRows() {
      const ids = arr(form.values().memberIds);
      $('[data-bl-coefficients]', view.body).innerHTML = ids.map(member => `<label class="bl-coefficient"><span>${esc(person(member).code)} · ${esc(person(member).name)}</span><input type="text" inputmode="decimal" class="bl-inline-number" data-bl-coefficient="${esc(member)}" value="${esc(viNumber(coefficients[member] ?? 1))}" aria-label="Hệ số của ${esc(person(member).name)}" ${editing ? '' : 'disabled'}></label>`).join('') || '<p class="bl-muted">Chọn thành viên để nhập hệ số.</p>';
    }
    const jobPayOk = session.isHR || !original.payMasked;
    function preview() {
      const host = $('[data-bl-job-preview]', view.body), job = draft();
      if (typeof H.bangLuong?.jobSplit !== 'function') { host.innerHTML = phase3Empty('Chưa có bảng chia khoán'); return; }
      if (jobPayOk && (![job.quantity, job.unitPrice].every(v => Number.isFinite(v) && v >= 0) || !Object.values(job.coefficients).every(v => Number.isFinite(v) && v > 0))) { host.innerHTML = '<p class="bl-missing">Nhập khối lượng, đơn giá không âm và hệ số lớn hơn 0 theo định dạng Việt Nam.</p>'; return; }
      try {
        const split = arr(H.bangLuong?.jobSplit?.(jobPayOk ? { ...job } : existing?.id || original));
        const anyShare = split.some(r => !r.payMasked && canSeePay(r.employeeId));
        const cols = [{ key: 'name', label: 'Thành viên' }, { key: 'workDays', label: 'Công ở công trình', number: true }, { key: 'coefficient', label: 'Hệ số', number: true }, { key: 'points', label: 'Điểm', number: true }, ...(anyShare ? [{ key: 'share', label: 'Tiền được chia', money: true }] : [])];
        host.innerHTML = `<p>Giá trị khoán: <strong class="bl-number">${jobPayOk ? esc(money(job.quantity * job.unitPrice)) : maskHTML()}</strong> · Chia theo công ở công trình × hệ số.</p>${tableHTML(cols, split.map(r => ({ ...r, name: `${person(r.employeeId).code || ''} · ${person(r.employeeId).name || r.employeeId}` })), 'Chưa có dữ liệu chia khoán. Chọn công trình và thành viên có công trong tháng.')}`;
      } catch (e) { host.innerHTML = `<p class="bl-missing">${esc(e.message || 'Chưa thể xem trước bảng chia khoán.')}</p>`; }
    }
    function draw(nextEdit) {
      editing = session.isHR && nextEdit; coefficients = clone(original.coefficients || {});
      view.setTitle(`${existing ? editing ? 'SỬA' : 'XEM' : 'TẠO'} KHOÁN TỔ`, `${monthLabel(original.month)} · ${original.code || 'Khoán mới'}`);
      view.setBack(editing && existing ? { label: 'Quay lại xem khoán tổ', onClick: () => draw(false) } : null);
      view.setContent('<div class="bl-job-form" data-bl-job-form></div><section class="bl-panel"><h3>Hệ số thành viên</h3><div class="bl-coefficients" data-bl-coefficients></div></section><section class="bl-panel"><h3>Bảng chia khoán xem trước</h3><div data-bl-job-preview aria-live="polite"></div></section>');
      const fields = [
        { name: 'projectId', label: 'Công trình', type: 'select', required: true, options: store.catalog('cong_trinh').map(p => ({ value: p.id, label: p.name })) },
        { name: 'team', label: 'Tên tổ', required: true }, { name: 'item', label: 'Hạng mục', required: true }, { name: 'unit', label: 'Đơn vị', required: true },
        { name: 'quantity', label: 'Khối lượng', required: true, hint: 'Ví dụ 1.234,5' },
        ...(jobPayOk || editing ? [{ name: 'unitPrice', label: 'Đơn giá (đ)', required: true }] : []),
        { name: 'memberIds', label: 'Thành viên', type: 'multiselect', full: true, required: true, options: store.list('employees').filter(p => p.status !== 'nghi-viec' || arr(original.memberIds).includes(p.id)).sort((x, y) => { const rank = p => (arr(original.memberIds).includes(p.id) ? 0 : (H.bangLuong?.blockFor?.(p.id)?.code === 'CT' ? 1 : 2)); return rank(x) - rank(y) || String(x.code).localeCompare(String(y.code), 'vi', { numeric: true }); }).map(p => ({ value: p.id, label: `${p.code} · ${p.name}` })) },
        { name: 'status', label: 'Trạng thái', type: 'select', required: true, options: [{ value: 'nhap', label: 'Nháp' }, { value: 'nghiem-thu', label: 'Đã nghiệm thu' }] },
        { name: 'note', label: 'Ghi chú', type: 'textarea', full: true }
      ].map(f => ({ type: 'text', ...f, disabled: !editing }));
      form = ui.formBuilder($('[data-bl-job-form]', view.body), fields, { ...original, quantity: viNumber(original.quantity), unitPrice: jobPayOk ? viNumber(original.unitPrice) : '' });
      ['quantity', 'unitPrice'].forEach(k => { const el = $(`[name="${k}"]`, form.el); if (el) el.inputMode = 'decimal'; });
      form.el.addEventListener('input', safe(() => preview()));
      form.el.addEventListener('change', safe(e => { if (e.target.name === 'memberIds') { readCoefficients(); coefficientRows(); } preview(); }));
      coefficientRows(); preview();
      view.setFooter(textButton('job-close', 'Đóng'), session.isHR ? textButton(editing ? 'job-save' : 'job-edit-popup', editing ? 'Lưu khoán tổ' : 'Chỉnh sửa', true) : '');
    }
    view.body.addEventListener('input', safe(e => { if (e.target.matches('[data-bl-coefficient]')) { readCoefficients(); preview(); } }));
    view.body.addEventListener('focusout', safe(e => {
      if (!e.target.matches('[data-bl-coefficient], [name="quantity"], [name="unitPrice"]')) return;
      const value = parseViNumber(e.target.value); if (Number.isFinite(value)) e.target.value = viNumber(value);
    }));
    view.el.addEventListener('click', safe(async e => {
      const btn = e.target.closest('[data-bl-action]'); if (!btn || btn.disabled) return;
      if (btn.dataset.blAction === 'job-close') view.close();
      if (btn.dataset.blAction === 'job-edit-popup') draw(true);
      if (btn.dataset.blAction !== 'job-save' || !editing || !session.isHR) return;
      if (Object.keys(form.validate()).length) return;
      readCoefficients(); const data = draft();
      if (![data.quantity, data.unitPrice, ...Object.values(data.coefficients)].every(v => Number.isFinite(v) && v > 0)) { ui.toast('Khối lượng, đơn giá và hệ số phải lớn hơn 0.', 'error'); return; }
      btn.disabled = true;
      const out = await write('saveJob', () => H.bangLuong?.saveJob?.(data), 'Đã lưu khoán tổ.');
      if (out.ok) { view.close(); refreshPage(); } else btn.disabled = false;
    }));
    draw(!existing || edit);
  }
  function tableHTML(columns, rows, empty = 'Chưa có dữ liệu trong tháng này.') {
    const allMasked = rows.length > 0 && rows.every(r => r.payMasked);
    const activeCols = allMasked ? columns.filter(c => !c.money) : columns;
    return `<div class="bl-scroll"><table class="bl-table bl-report-table"><thead><tr>${activeCols.map(c => `<th>${esc(c.label)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${activeCols.map(c => {
      const hideCell = (c.money || c.maskIfPayMasked) && (r.payMasked || (c.money && r[c.key] === null));
      return `<td class="${c.money || c.number ? 'bl-number' : ''}">${hideCell ? maskHTML() : c.html ? c.html(r) : esc(r[c.key] == null || r[c.key] === '' ? '—' : c.money ? money(r[c.key]) : c.number ? number(r[c.key]) : r[c.key])}</td>`;
    }).join('')}</tr>`).join('') || `<tr><td colspan="${activeCols.length}">${esc(empty)}</td></tr>`}</tbody></table></div>`;
  }
  function reportAllowed() {
    return session.isHR || visibleSheets(state.month).length > 0;
  }
  function reportData() {
    if (!reportAllowed()) return null;
    const simple = (key, label, extra = {}) => ({ key, label, ...extra });
    const moneyCol = (key, label) => simple(key, label, { money: true });
    let rows = [], columns = [], allocation;
    if (state.tab === 'allocation') {
      if (typeof H.bangLuong?.allocation !== 'function') return null;
      allocation = H.bangLuong?.allocation?.(state.month);
      rows = arr(allocation?.rows); columns = [simple('name', 'Công trình'), simple('people', 'Số người', { number: true }), simple('days', 'Ngày công', { number: true }), moneyCol('gross', 'Tổng thu nhập'), moneyCol('employerCost', 'Chi phí DN')];
    } else if (state.tab === 'insurance') {
      if (typeof H.bangLuong?.insuranceRows !== 'function') return null;
      rows = arr(H.bangLuong?.insuranceRows?.(state.month));
      const changes = { tang: 'Tăng', giam: 'Giảm', 'dieu-chinh': 'Điều chỉnh' };
      columns = [simple('code', 'Mã'), simple('name', 'Nhân sự'), simple('bhxhNo', 'Số BHXH'), moneyCol('base', 'Lương đóng BH'), moneyCol('nv', 'NLĐ đóng'), moneyCol('dn', 'DN đóng'), moneyCol('total', 'Tổng đóng'), simple('change', 'Biến động', { value: r => changes[r.change] || '', html: r => changes[r.change] ? `<span class="bl-badge bl-${r.change === 'tang' ? 'success' : r.change === 'giam' ? 'danger' : 'warning'}">${changes[r.change]}</span>` : '—' }), simple('note', 'Ghi chú')];
    } else if (state.tab === 'tax') {
      if (typeof H.bangLuong?.taxRows !== 'function') return null;
      rows = arr(H.bangLuong?.taxRows?.(state.month));
      const method = r => r.method === 'luy-tien' ? 'Lũy tiến' : r.method === '10%' ? 'Khấu trừ 10%' : r.method === 'khong' ? 'Không khấu trừ' : r.method || '—';
      columns = [simple('code', 'Mã'), simple('name', 'Nhân sự'), simple('taxCode', 'Mã số thuế'), simple('method', 'Phương pháp', { value: method, html: r => esc(method(r)) }), moneyCol('gross', 'Tổng thu nhập'), moneyCol('taxable', 'Chịu thuế'), moneyCol('deduction', 'Giảm trừ'), moneyCol('assessable', 'Tính thuế'), moneyCol('tax', 'Thuế TNCN')];
    } else {
      if (typeof H.bangLuong?.bankRows !== 'function') return null;
      rows = visibleSheets(state.month).filter(released).flatMap(s => arr(H.bangLuong?.bankRows?.(s.id)).map(r => ({ ...r, sheetName: s.name })));
      columns = [simple('code', 'Mã'), simple('name', 'Nhân sự'), simple('bankName', 'Ngân hàng', { maskIfPayMasked: true }), simple('bankAccount', 'Số tài khoản', { maskIfPayMasked: true, value: r => r.bankAccount ? `'${r.bankAccount}` : '' }), moneyCol('amount', 'Số tiền'), simple('note', 'Nội dung'), simple('sheetName', 'Bảng lương / thưởng')];
    }
    const canExport = rows.length > 0 && rows.every(r => !r.payMasked) && (state.tab !== 'allocation' || !allocation?.total?.payMasked);
    return { rows, columns, allocation, canExport };
  }
  function reportsPage() {
    if (!reportTabs.some(t => t.id === state.tab)) state.tab = 'allocation';
    const data = reportData();
    header('BÁO CÁO LƯƠNG', { search: false, right: data?.canExport ? textButton('report-export', 'Xuất CSV') : '' });
    if (!reportAllowed()) { mount(`${tabsHTML(reportTabs)}${ui.empty('Chưa đủ quyền xem báo cáo tháng', 'Báo cáo lương dành cho HR hoặc người có quyền xem bảng lương trong tháng đã chọn.')}`); return; }
    const allocPayOk = state.tab === 'allocation' && !data?.allocation?.total?.payMasked && arr(data?.rows).every(r => !r.payMasked);
    const total = allocPayOk ? (data?.rows.reduce((sum, r) => sum + num(r.employerCost), 0) || 0) : 0;
    const maskedBanner = data && !data.canExport && data.rows.length ? `<div class="bl-banner">${ui.icon('info')}<span>Số tiền của nhân sự khác được ẩn theo phân quyền lương. Chỉ xuất CSV khi bạn có quyền xem lương toàn bộ dòng xuất.</span></div>` : '';
    mount(`${tabsHTML(reportTabs)}${maskedBanner}${!data ? phase3Empty('Báo cáo chưa sẵn sàng') : `${state.tab === 'allocation' ? `<section class="bl-panel"><h3>Tỷ trọng chi phí theo công trình</h3><p class="bl-muted">Tổng chi phí DN: ${allocPayOk ? esc(money(total)) : maskHTML()}</p>${data.rows.map(r => `<div class="bl-bar-row"><span>${esc(r.name)}</span><meter min="0" max="100" value="${allocPayOk && total > 0 ? Math.max(0, num(r.employerCost) / total * 100) : 0}" aria-label="Tỷ trọng chi phí ${esc(r.name)}"></meter><strong class="bl-number">${allocPayOk ? `${number(total > 0 ? num(r.employerCost) / total * 100 : 0)}% · ${esc(money(r.employerCost))}` : `${esc(number(r.days))} công · ${maskHTML()}`}</strong></div>`).join('') || '<p class="bl-muted">Chưa có chi phí được phân bổ.</p>'}</section>` : ''}${state.tab === 'bank' ? '<p class="bl-muted">Gộp các bảng lương và thưởng đã duyệt / đã chi trong tháng; mỗi khoản chi giữ nội dung và bảng nguồn.</p>' : ''}${tableHTML(data.columns, data.rows)}`}`);
  }
  function openBonus() {
    if (!session.isHR) return;
    const year = Number(state.month.slice(0, 4)), month = state.month;
    const view = ui.recordPopup({ size: 'md', title: 'TẠO KỲ THƯỞNG', subtitle: `Tháng chi thưởng ${monthLabel(month)}` });
    view.setContent('<div data-bl-bonus-form></div>');
    const form = ui.formBuilder($('[data-bl-bonus-form]', view.body), [
      { name: 'name', label: 'Tên kỳ thưởng', required: true, full: true },
      { name: 'kind', label: 'Cách tính', type: 'select', required: true, full: true, options: [{ value: 'thang-13', label: 'Lương tháng 13 theo số tháng làm việc' }, { value: 'co-dinh', label: 'Số tiền cố định mỗi người' }] },
      { name: 'amount', label: 'Số tiền mỗi người', type: 'money', min: 0 }, { name: 'year', label: 'Năm tính thưởng', type: 'number', required: true, min: 1900, max: 9999, step: 1 }
    ], { name: `Thưởng tháng 13 năm ${year}`, kind: 'thang-13', amount: 0, year });
    function toggleAmount() { const fixed = form.values().kind === 'co-dinh'; $('[data-field="amount"]', form.el).hidden = !fixed; $('[name="amount"]', form.el).disabled = !fixed; }
    form.el.addEventListener('change', toggleAmount); toggleAmount();
    view.setFooter(textButton('bonus-close', 'Đóng'), textButton('bonus-save', 'Tạo kỳ thưởng', true));
    view.el.addEventListener('click', safe(async e => {
      const btn = e.target.closest('[data-bl-action]'); if (!btn || btn.disabled) return;
      if (btn.dataset.blAction === 'bonus-close') view.close();
      if (btn.dataset.blAction !== 'bonus-save') return;
      const v = form.values(); if (Object.keys(form.validate()).length) return;
      if (!v.name.trim() || !Number.isInteger(v.year) || (v.kind === 'co-dinh' && !(num(v.amount) > 0))) { ui.toast('Nhập tên, năm hợp lệ và số tiền cố định lớn hơn 0.', 'error'); return; }
      btn.disabled = true;
      const out = await write('createBonusSheet', () => H.bangLuong?.createBonusSheet?.(month, { name: v.name.trim(), kind: v.kind, year: v.year, ...(v.kind === 'co-dinh' ? { amount: num(v.amount) } : {}) }), 'Đã tạo kỳ thưởng.');
      if (out.ok) { view.close(); refreshPage(); } else btn.disabled = false;
    }));
  }
  function variableSettings() {
    if (!session.isHR) { mount(ui.empty('Cần quyền HR để quản lý lương biến đổi')); return; }
    if (typeof H.bangLuong?.variable !== 'function') { mount(phase3Empty('Cài đặt lương biến đổi chưa sẵn sàng')); return; }
    const v = H.bangLuong?.variable?.() || {};
    const root = mount('<section class="bl-panel"><h2>Lương biến đổi</h2><p class="bl-muted">Giá trị mặc định dùng khi hợp đồng không đặt riêng. Tính lại bảng chưa gửi duyệt để áp dụng thay đổi.</p><div data-bl-variable-form></div><div class="bl-tools"><button type="button" class="button primary" data-bl-variable-save>Lưu cài đặt</button></div></section>');
    const form = ui.formBuilder($('[data-bl-variable-form]', root), [
      { name: 'kpiTargetPct', label: 'P3 mặc định trên lương cơ bản (%)', type: 'number', min: 0, max: 100, required: true, step: 0.01 },
      { name: 'commissionRate', label: 'Tỷ lệ hoa hồng mặc định (%)', type: 'number', min: 0, max: 100, required: true, step: 0.01 },
      { name: 'pieceRate', label: 'Đơn giá sản phẩm mặc định (đ/sp)', type: 'money', min: 0, required: true }
    ], { kpiTargetPct: num(v.kpiTargetPct) * 100, commissionRate: num(v.commissionRate) * 100, pieceRate: num(v.pieceRate) });
    $('[data-bl-variable-save]', root).onclick = safe(async e => {
      if (!session.isHR || Object.keys(form.validate()).length) return;
      const values = form.values(); e.currentTarget.disabled = true;
      const out = await write('saveVariable', () => H.bangLuong?.saveVariable?.({ kpiTargetPct: num(values.kpiTargetPct) / 100, commissionRate: num(values.commissionRate) / 100, pieceRate: num(values.pieceRate) }), 'Đã lưu cài đặt lương biến đổi.');
      if (out.ok) refreshPage(); else $('[data-bl-variable-save]', root).disabled = false;
    });
  }

  /* Cài đặt: không ghi trực tiếp store, không dựng thêm nút Cài đặt trên các màn nghiệp vụ. */
  function settingsPage(kind) {
    const main = ui.main();
    if (!session.isHR) { mount(ui.empty('Cần quyền HR / Quản trị để quản lý cài đặt lương')); return; }
    const methods = kind === 'params' ? ['paramVersions', 'params'] : kind === 'blocks' ? ['blocks'] : ['templates'];
    if (!requireAPI(main, methods)) return;
    if (kind === 'params') {
      const versions = arr(H.bangLuong?.paramVersions?.());
      mount(`<section class="bl-panel"><div class="bl-section-header"><div><h2>Tham số pháp lý</h2><p class="bl-muted">Phiên bản theo ngày hiệu lực. Sau khi đổi tham số, tính lại các bảng chưa gửi duyệt để áp dụng.</p></div>${textButton('add-params', 'Thêm phiên bản', true)}</div><div class="bl-scroll"><table class="bl-table"><thead><tr><th>Hiệu lực từ</th><th>Lương cơ sở</th><th>Giảm trừ bản thân</th><th>Giảm trừ người phụ thuộc</th><th>Ghi chú</th><th class="bl-pin-actions">THAO TÁC</th></tr></thead><tbody>${versions.map(v => `<tr data-bl-version="${esc(v.from)}"><td><button type="button" class="bl-link" data-bl-action="view-params">${esc(u.date(v.from))}</button></td>${[v.baseWage, v.gtSelf, v.gtDependent].map(x => `<td class="bl-number">${esc(money(x))}</td>`).join('')}<td>${esc(v.note || '')}</td><td class="bl-pin-actions"><div class="bl-actions">${button('view-params', 'Xem tham số', 'eye')}${button('edit-params', 'Sửa tham số', 'edit')}${button('remove-params', 'Xóa phiên bản', 'trash', versions.length < 2, 'bl-negative')}</div></td></tr>`).join('')}</tbody></table></div></section>`);
    } else if (kind === 'blocks') {
      const blocks = arr(H.bangLuong?.blocks?.());
      mount(`<section class="bl-panel"><div class="bl-section-header"><div><h2>Khối & quy trình duyệt</h2><p class="bl-muted">Mỗi khối lập một bảng lương. Quy trình mới áp dụng khi tạo hoặc gửi duyệt theo bộ xử lý dữ liệu.</p></div>${textButton('add-block', 'Thêm khối', true)}</div><div class="bl-scroll"><table class="bl-table"><thead><tr><th>Mã</th><th>Tên khối</th><th>Phòng ban</th><th>Các bước duyệt</th><th class="bl-pin-actions">THAO TÁC</th></tr></thead><tbody>${blocks.map(b => `<tr data-bl-block="${esc(b.id)}"><td>${esc(b.code)}</td><td><button type="button" class="bl-link" data-bl-action="view-block">${esc(b.name)}</button></td><td>${esc(arr(b.departmentIds).map(department).join(', '))}</td><td>${arr(b.approvalFlow).map((s, i) => `${i + 1}. ${esc(s.label)} · ${esc(person(s.employeeId).name || 'Chưa chọn')}`).join('<br>')}</td><td class="bl-pin-actions"><div class="bl-actions">${button('view-block', 'Xem khối & quy trình', 'eye')}${button('edit-block', 'Sửa khối & quy trình', 'edit')}</div></td></tr>`).join('')}</tbody></table></div>${!blocks.length ? ui.empty('Chưa có khối lương', 'Thêm khối và chọn phòng ban trước khi tạo kỳ lương.') : ''}</section>`);
    } else {
      const list = typeof H.bangLuong?.templateList === 'function' ? arr(H.bangLuong.templateList()) : ['thang', 'cong-nhat'].map(k => ({ id: k, name: kindLabel(k), kind: k, blockIds: [], isDefault: true, ...(H.bangLuong?.templates?.()?.[k] || {}) }));
      const blocks = arr(H.bangLuong?.blocks?.());
      const blockLabel = ids => {
        const names = arr(ids).map(id => blocks.find(b => b.id === id)?.name || id);
        return names.length ? esc(names.join(', ')) : '<span class="bl-muted">Mọi khối</span>';
      };
      mount(`<section class="bl-panel"><div class="bl-section-header"><div><h2>Mẫu bảng lương</h2><p class="bl-muted">Tạo, chỉnh sửa cột chuẩn, cột nhập tay hoặc công thức theo hình thức và khối áp dụng. Khi tính lương, hệ thống chọn mẫu có khối tương ứng; nếu không có sẽ dùng mẫu mặc định của hình thức đó.</p></div>${textButton('add-template', 'Thêm mẫu', true)}</div><div class="bl-scroll"><table class="bl-table bl-templates-table"><thead><tr><th>Tên mẫu</th><th>Hình thức</th><th>Áp dụng cho khối</th><th>Cột chuẩn</th><th>Cột tùy chỉnh / công thức</th><th class="bl-pin-actions bl-tpl-actions">THAO TÁC</th></tr></thead><tbody>${list.map(t => {
        const stdCount = arr(t.columns).filter(c => c.visible !== false).length;
        const customCount = arr(t.custom).length;
        const fxCount = arr(t.custom).filter(c => String(c.formula || '').trim()).length;
        const delHint = t.isDefault ? 'Đặt mẫu khác cùng hình thức làm mặc định trước khi xóa' : 'Xóa mẫu';
        return `<tr data-bl-template="${esc(t.id)}" data-bl-kind="${esc(t.kind)}"><td><button type="button" class="bl-link" data-bl-action="view-template">${esc(t.name)}</button> ${t.isDefault ? '<span class="bl-badge bl-success">Mặc định</span>' : ''}</td><td>${esc(kindLabel(t.kind))}</td><td>${blockLabel(t.blockIds)}</td><td>${stdCount} cột đang hiện</td><td>${customCount} cột (${fxCount} công thức)</td><td class="bl-pin-actions bl-tpl-actions"><div class="bl-actions">${button('view-template', 'Xem mẫu', 'eye')}${button('edit-template', 'Sửa mẫu', 'edit')}${button('set-default-template', t.isDefault ? 'Đang là mặc định' : 'Đặt làm mặc định', 'check', !!t.isDefault, 'bl-positive')}${button('delete-template', delHint, 'trash', !!t.isDefault, 'bl-negative')}</div></td></tr>`;
      }).join('')}</tbody></table></div><p class="bl-help"><a href="#/ho-so/cai-dat/danh-muc/loai_phu_cap">Danh mục phụ cấp →</a></p></section>`);
    }
  }
  function openParams(from, edit = false) {
    const existing = arr(H.bangLuong?.paramVersions?.()).find(v => v.from === from);
    const original = clone(existing || H.bangLuong?.params?.() || {});
    if (!existing) original.from = u.today();
    const view = ui.recordPopup({ size: 'xl', title: 'THAM SỐ PHÁP LÝ' }); let form;
    function draw(editing) {
      view.setTitle(existing ? 'THAM SỐ PHÁP LÝ' : 'THÊM PHIÊN BẢN THAM SỐ', 'Tỷ lệ nhập theo %, hệ số làm thêm nhập dạng 1,5 / 2 / 3.');
      view.setBack(editing && existing ? { label: 'Quay lại xem tham số', onClick: () => draw(false) } : null);
      view.setContent('<div class="bl-param-form" data-bl-param-form></div>');
      const fields = [], values = {}, section = label => fields.push({ type: 'section', label });
      const add = (name, label, value, type = 'money', extra = {}) => { fields.push({ name, label, type, min: 0, ...extra, disabled: !editing || (name === 'from' && !!existing) }); values[name] = value; };
      section('Ngày hiệu lực'); add('from', 'Hiệu lực từ', original.from, 'date', { required: true }); add('note', 'Ghi chú phiên bản', original.note || '', 'textarea');
      section('Lương tối thiểu & trần bảo hiểm');
      ['I', 'II', 'III', 'IV'].forEach(r => add(`minWage_${r}`, `Lương tối thiểu vùng ${r}`, original.minWage?.[r], 'money', { required: true }));
      add('baseWage', 'Lương cơ sở', original.baseWage, 'money', { required: true }); add('capMultiplier', 'Hệ số trần bảo hiểm', original.capMultiplier, 'number', { required: true, min: 1 });
      section('Tỷ lệ bảo hiểm & kinh phí công đoàn (%)');
      const rateLabels = { bxNV: 'BHXH người lao động', byNV: 'BHYT người lao động', btNV: 'BHTN người lao động', bxDN: 'BHXH doanh nghiệp', byDN: 'BHYT doanh nghiệp', btDN: 'BHTN doanh nghiệp', kpcd: 'Kinh phí công đoàn' };
      Object.entries(rateLabels).forEach(([k, label]) => add(`rates_${k}`, label, num(original.rates?.[k]) * 100, 'number', { required: true, max: 100, step: 0.01 }));
      section('Giảm trừ gia cảnh'); add('gtSelf', 'Giảm trừ bản thân / tháng', original.gtSelf, 'money', { required: true }); add('gtDependent', 'Giảm trừ mỗi người phụ thuộc / tháng', original.gtDependent, 'money', { required: true });
      section('Biểu thuế lũy tiến 5 bậc · Ngưỡng trên là số lũy kế');
      Array.from({ length: 5 }, (_, i) => {
        if (i < 4) add(`bracket_cap_${i}`, `Bậc ${i + 1}: Thu nhập đến`, original.brackets?.[i]?.[0], 'money', { required: true });
        add(`bracket_rate_${i}`, `Bậc ${i + 1}: Thuế suất (%)${i === 4 ? ' · Không giới hạn trên' : ''}`, num(original.brackets?.[i]?.[1]) * 100, 'number', { required: true, max: 99.99, step: 0.01 });
      });
      section('Làm thêm & làm đêm · Hệ số nhân');
      const otLabels = { d150: 'Ngày thường', d200: 'Ngày nghỉ tuần', d300: 'Ngày lễ', night: 'Phụ trội làm đêm', nightOtExtra: 'Phụ trội làm thêm ban đêm' };
      Object.entries(otLabels).forEach(([k, label]) => add(`ot_${k}`, label, original.ot?.[k], 'number', { required: true, step: 0.01 }));
      section('Ăn trưa & khấu trừ thuế hợp đồng ngắn hạn');
      add('mealCap', 'Trần miễn thuế tiền ăn trưa', original.mealCap, 'money', { required: true }); add('flatThreshold', 'Ngưỡng khấu trừ thuế ngắn hạn', original.flatThreshold, 'money', { required: true }); add('flatRate', 'Thuế suất ngắn hạn (%)', num(original.flatRate) * 100, 'number', { required: true, max: 99.99, step: 0.01 });
      form = ui.formBuilder($('[data-bl-param-form]', view.body), fields, values);
      view.setFooter(textButton('param-close', 'Đóng'), textButton(editing ? 'param-save' : 'param-edit', editing ? 'Lưu phiên bản' : 'Chỉnh sửa', true));
    }
    view.el.addEventListener('click', safe(async e => {
      const btn = e.target.closest('[data-bl-action]'); if (!btn || btn.disabled) return;
      const action = btn.dataset.blAction;
      if (action === 'param-close') view.close();
      if (action === 'param-edit') draw(true);
      if (action !== 'param-save') return;
      const errors = form.validate(), v = form.values(); if (Object.keys(errors).length) return;
      const caps = [0, 1, 2, 3].map(i => num(v[`bracket_cap_${i}`]));
      if (caps.some((x, i) => x <= (i ? caps[i - 1] : 0))) { ui.toast('Ngưỡng thuế phải tăng dần từ bậc 1 đến bậc 4.', 'error'); return; }
      const data = { ...clone(original), from: v.from, note: v.note, minWage: {}, rates: {}, ot: {}, brackets: [] };
      ['I', 'II', 'III', 'IV'].forEach(k => { data.minWage[k] = num(v[`minWage_${k}`]); });
      ['bxNV', 'byNV', 'btNV', 'bxDN', 'byDN', 'btDN', 'kpcd'].forEach(k => { data.rates[k] = num(v[`rates_${k}`]) / 100; });
      ['d150', 'd200', 'd300', 'night', 'nightOtExtra'].forEach(k => { data.ot[k] = num(v[`ot_${k}`]); });
      ['baseWage', 'capMultiplier', 'gtSelf', 'gtDependent', 'mealCap', 'flatThreshold'].forEach(k => { data[k] = num(v[k]); });
      data.flatRate = num(v.flatRate) / 100;
      data.brackets = [0, 1, 2, 3, 4].map(i => [i === 4 ? null : caps[i], num(v[`bracket_rate_${i}`]) / 100]);
      if (!existing && arr(H.bangLuong?.paramVersions?.()).some(p => p.from === data.from) && !await ui.confirmDialog({ title: 'Thay phiên bản cùng ngày hiệu lực', message: `Đã có tham số từ ${u.date(data.from)}. Lưu sẽ thay phiên bản này.`, confirmLabel: 'Thay phiên bản' })) return;
      btn.disabled = true;
      const out = await write('saveParams', () => H.bangLuong?.saveParams?.(data), 'Đã lưu phiên bản tham số.');
      if (out.ok) { view.close(); refreshPage(); } else btn.disabled = false;
    }));
    draw(!existing || edit);
  }

  function openBlock(id, edit = false) {
    const existing = arr(H.bangLuong?.blocks?.()).find(b => b.id === id);
    const original = clone(existing || { code: '', name: '', departmentIds: [], approvalFlow: [] });
    const view = ui.recordPopup({ size: 'lg', title: 'KHỐI & QUY TRÌNH DUYỆT' });
    let form, steps = clone(arr(original.approvalFlow));
    function readSteps() {
      steps = $$('[data-bl-step-row]', view.body).map(row => ({ label: $('[data-bl-step-label]', row).value.trim(), employeeId: $('[data-bl-step-person]', row).value }));
    }
    function stepRows() {
      const host = $('[data-bl-step-body]', view.body); if (!host) return;
      host.innerHTML = steps.map((s, i) => `<tr data-bl-step-row="${i}"><td>${i + 1}</td><td><input type="text" data-bl-step-label value="${esc(s.label)}" aria-label="Tên bước ${i + 1}"></td><td><select data-bl-step-person aria-label="Người duyệt bước ${i + 1}"><option value="">Chọn người duyệt</option>${store.list('employees').filter(p => p.status !== 'nghi-viec' || p.id === s.employeeId).map(p => `<option value="${esc(p.id)}" ${p.id === s.employeeId ? 'selected' : ''}>${esc(p.code)} · ${esc(p.name)}</option>`).join('')}</select></td><td><div class="bl-actions"><button type="button" class="bl-action" data-bl-step-move="-1" ${i === 0 ? 'disabled' : ''} aria-label="Đưa bước ${i + 1} lên">↑</button><button type="button" class="bl-action" data-bl-step-move="1" ${i === steps.length - 1 ? 'disabled' : ''} aria-label="Đưa bước ${i + 1} xuống">↓</button>${button('step-remove', 'Bỏ bước duyệt', 'trash', false, 'bl-negative')}</div></td></tr>`).join('');
    }
    function draw(editing) {
      view.setTitle(existing ? `${editing ? 'SỬA' : 'XEM'} KHỐI · ${original.name}` : 'THÊM KHỐI LƯƠNG');
      view.setBack(editing && existing ? { label: 'Quay lại thông tin khối', onClick: () => draw(false) } : null);
      view.setContent('<div data-bl-block-form></div><div data-bl-block-flow></div>');
      form = ui.formBuilder($('[data-bl-block-form]', view.body), [
        { name: 'code', label: 'Mã khối', type: 'text', required: true, disabled: !editing },
        { name: 'name', label: 'Tên khối', type: 'text', required: true, disabled: !editing },
        { name: 'departmentIds', label: 'Phòng ban thuộc khối', type: 'multiselect', full: true, required: true, disabled: !editing, options: store.catalog('phong_ban').map(d => ({ value: d.id, label: d.name })) }
      ], original);
      const flow = $('[data-bl-block-flow]', view.body);
      if (editing) {
        steps = clone(arr(original.approvalFlow));
        flow.innerHTML = `<div class="bl-section-header"><h3>Các bước duyệt theo thứ tự</h3>${textButton('step-add', 'Thêm bước')}</div><p class="bl-muted">Dùng ↑ / ↓ để đổi thứ tự. Mỗi bước cần tên và người duyệt.</p><div class="bl-scroll"><table class="bl-table bl-editor-table"><thead><tr><th>Bước</th><th>Tên bước</th><th>Người duyệt</th><th>THAO TÁC</th></tr></thead><tbody data-bl-step-body></tbody></table></div>`;
        stepRows();
      } else {
        flow.innerHTML = `<section class="bl-panel">${approvalHTML({ steps: arr(original.approvalFlow), status: 'nhap' })}</section>`;
        // formBuilder có chip chọn phòng ban; ở chế độ xem vô hiệu hóa cả các nút chip.
        $$('button, input, select, textarea', $('[data-bl-block-form]', view.body)).forEach(el => { el.disabled = true; });
      }
      view.setFooter(textButton('block-close', 'Đóng'), textButton(editing ? 'block-save' : 'block-edit', editing ? 'Lưu khối & quy trình' : 'Chỉnh sửa', true));
    }
    view.el.addEventListener('click', safe(async e => {
      const move = e.target.closest('[data-bl-step-move]');
      if (move && !move.disabled) {
        readSteps(); const i = Number(move.closest('[data-bl-step-row]').dataset.blStepRow), j = i + Number(move.dataset.blStepMove);
        if (j >= 0 && j < steps.length) { [steps[i], steps[j]] = [steps[j], steps[i]]; stepRows(); }
        return;
      }
      const btn = e.target.closest('[data-bl-action]'); if (!btn || btn.disabled) return;
      const action = btn.dataset.blAction;
      if (action === 'block-close') view.close();
      if (action === 'block-edit') draw(true);
      if (action === 'step-add') { readSteps(); steps.push({ label: '', employeeId: '' }); stepRows(); }
      if (action === 'step-remove') { readSteps(); steps.splice(Number(btn.closest('[data-bl-step-row]').dataset.blStepRow), 1); stepRows(); }
      if (action !== 'block-save') return;
      const errors = form.validate(), v = form.values(); if (Object.keys(errors).length) return;
      readSteps();
      if (!steps.length || steps.some(s => !s.label || !s.employeeId)) { ui.toast('Cần ít nhất một bước duyệt; mỗi bước phải có tên và người duyệt.', 'error'); return; }
      const blocks = arr(H.bangLuong?.blocks?.()).filter(b => b.id !== id);
      if (blocks.some(b => u.fold(b.code) === u.fold(v.code.trim()))) { ui.toast('Mã khối đã được sử dụng.', 'error'); return; }
      const overlap = blocks.find(b => arr(b.departmentIds).some(d => arr(v.departmentIds).includes(d)));
      if (overlap) { ui.toast(`Phòng ban đã thuộc khối ${overlap.name}. Hãy gỡ khỏi khối cũ trước khi chuyển.`, 'error'); return; }
      btn.disabled = true;
      const data = { ...clone(original), ...v, code: v.code.trim(), name: v.name.trim(), approvalFlow: clone(steps) };
      const out = await write('saveBlock', () => H.bangLuong?.saveBlock?.(data), 'Đã lưu khối và quy trình duyệt.');
      if (out.ok) { view.close(); refreshPage(); } else btn.disabled = false;
    }));
    draw(!existing || edit);
  }
  function openCreateTemplate() {
    if (!session.isHR) return;
    const list = arr(H.bangLuong?.templateList?.());
    const blocks = arr(H.bangLuong?.blocks?.());
    const view = ui.recordPopup({ size: 'md', title: 'THÊM MẪU BẢNG LƯƠNG', subtitle: 'Sao chép từ mẫu có sẵn hoặc tạo mẫu trống theo hình thức lương' });
    view.setContent('<div data-bl-tpl-create-form></div>');
    const kindOptions = Object.entries(H.bangLuong?.TEMPLATE_KINDS || { thang: 'Lương tháng', 'cong-nhat': 'Lương công nhật' }).map(([value, label]) => ({ value, label }));
    const fields = [
      { name: 'mode', label: 'Cách khởi tạo', type: 'radio', required: true, full: true, options: [{ value: 'copy', label: 'Sao chép từ mẫu có sẵn' }, { value: 'blank', label: 'Mẫu trống theo hình thức lương' }] },
      { name: 'copyFromId', label: 'Sao chép từ mẫu', type: 'select', full: true, options: list.map(t => ({ value: t.id, label: `${t.name} (${kindLabel(t.kind)})${t.isDefault ? ' · Mặc định' : ''}` })) },
      { name: 'name', label: 'Tên mẫu bảng lương', type: 'text', required: true, full: true, placeholder: 'Ví dụ: Mẫu lương nhà máy 3 ca' },
      { name: 'kind', label: 'Hình thức lương', type: 'select', required: true, full: true, options: kindOptions },
      { name: 'blockIds', label: 'Áp dụng cho khối', type: 'multiselect', full: true, hint: 'Để trống nếu áp dụng cho mọi khối (khi đặt làm mặc định).', options: blocks.map(b => ({ value: b.id, label: `${b.code} · ${b.name}` })) },
      { name: 'isDefault', label: 'Mẫu mặc định', type: 'toggle', toggleLabel: 'Đặt làm mẫu mặc định cho hình thức này', full: true }
    ];
    const form = ui.formBuilder($('[data-bl-tpl-create-form]', view.body), fields, { mode: list.length ? 'copy' : 'blank', copyFromId: list[0]?.id || '', name: '', kind: list[0]?.kind || 'thang', blockIds: [], isDefault: false });
    function syncMode(e) {
      const v = form.values(), copy = v.mode === 'copy' && list.length > 0;
      const copyWrap = $('[data-field="copyFromId"]', form.el);
      if (copyWrap) copyWrap.hidden = !copy;
      const copyEl = $('[name="copyFromId"]', form.el);
      if (copyEl) copyEl.disabled = !copy;
      if (copy && (!e || e.target?.name === 'mode' || e.target?.name === 'copyFromId')) {
        const src = list.find(t => t.id === v.copyFromId);
        const kindEl = $('[name="kind"]', form.el);
        if (src && kindEl) kindEl.value = src.kind;
      }
    }
    form.el.addEventListener('change', syncMode);
    syncMode();
    view.setFooter(textButton('tpl-create-close', 'Đóng'), textButton('tpl-create-save', 'Tạo & mở trình soạn', true));
    view.el.addEventListener('click', safe(async e => {
      const btn = e.target.closest('[data-bl-action]'); if (!btn || btn.disabled) return;
      if (btn.dataset.blAction === 'tpl-create-close') { view.close(); return; }
      if (btn.dataset.blAction !== 'tpl-create-save') return;
      const errors = form.validate(); if (Object.keys(errors).length) return;
      const v = form.values(), name = String(v.name || '').trim();
      if (v.mode === 'copy' && !v.copyFromId) { ui.toast('Chọn mẫu nguồn để sao chép.', 'error'); return; }
      if (!name) { ui.toast('Nhập tên mẫu bảng lương.', 'error'); return; }
      if (list.some(t => u.fold(t.name) === u.fold(name))) { ui.toast('Tên mẫu bảng lương đã tồn tại.', 'error'); return; }
      const payload = { name, kind: v.kind || 'thang', blockIds: arr(v.blockIds), isDefault: !!v.isDefault, ...(v.mode === 'copy' && v.copyFromId ? { copyFromId: v.copyFromId } : {}) };
      btn.disabled = true;
      const out = await write('createTemplate', () => H.bangLuong?.createTemplate?.(payload), 'Đã tạo mẫu bảng lương.');
      if (out.ok) {
        view.close();
        refreshPage();
        if (out.value?.id) openTemplate(out.value.id, true);
      } else btn.disabled = false;
    }));
  }
  function openTemplate(templateIdOrKind, edit = false) {
    if (!session.isHR) return;
    const found = H.bangLuong?.templateById?.(templateIdOrKind) || H.bangLuong?.templates?.()?.[templateIdOrKind];
    const original = clone(found || { id: templateIdOrKind, name: kindLabel(templateIdOrKind), kind: templateIdOrKind === 'cong-nhat' ? 'cong-nhat' : 'thang', blockIds: [], isDefault: false, columns: H.bangLuong?.COLUMNS || fallbackColumns, custom: [] });
    const kind = original.kind || (templateIdOrKind === 'cong-nhat' ? 'cong-nhat' : 'thang');
    const tplId = original.id || kind;
    const allBlocks = arr(H.bangLuong?.blocks?.());
    const view = ui.recordPopup({ size: 'xl', title: 'MẪU BẢNG LƯƠNG' });
    const examples = [
      { label: 'Thưởng chuyên cần theo phút muộn', formula: 'IF([PHUT_MUON]<=30; 500000; 0)', kind: 'thu-nhap' },
      { label: 'Phụ cấp thâm niên', formula: 'MIN([THAM_NIEN_THANG]/12; 10)*200000', kind: 'thu-nhap' },
      { label: 'Thưởng doanh số vượt mức', formula: 'MAX([DOANH_SO]-500000000; 0)*0.01', kind: 'thu-nhap' },
      { label: 'Khấu trừ đồng phục', formula: '200000', kind: 'khau-tru' }
    ];
    const shells = { IF: 'IF(0; 0; 0)', MIN: 'MIN(0; 0)', MAX: 'MAX(0; 0)', ROUND: 'ROUND(0; 0)', ROUNDUP: 'ROUNDUP(0; 0)', ROUNDDOWN: 'ROUNDDOWN(0; 0)', SUM: 'SUM(0; 0)', AND: 'AND(0; 0)', OR: 'OR(0; 0)', NOT: 'NOT(0)', ABS: 'ABS(0)', THUE_TNCN: 'THUE_TNCN(0)' };
    const variableGroups = { 'hop-dong': 'Hợp đồng', cong: 'Chấm công', 'ket-qua': 'Kết quả kỳ', 'thu-nhap': 'Thu nhập', 'tham-so': 'Tham số' };
    let custom = [], editing = false, timer, activeKey = '', selection = { start: 0, end: 0 }, saving = false, testMonth = state.month || currentMonth();
    function readCustom() {
      custom = $$('[data-bl-custom-row]', view.body).map((row, i) => ({
        ...custom[i], label: $('[data-bl-custom-label]', row).value.trim(), kind: $('[data-bl-custom-kind]', row).value,
        taxable: $('[data-bl-custom-tax]', row).checked, insurance: $('[data-bl-custom-ins]', row).checked,
        formula: $('[data-bl-formula]', row).value.trim()
      }));
    }
    function draft() {
      readCustom();
      const nameInput = $('[data-bl-tpl-name]', view.body);
      const name = nameInput ? nameInput.value.trim() : original.name;
      const blockIds = $$('[data-bl-tpl-block]:checked', view.body).map(x => x.dataset.blTplBlock);
      const columns = arr(original.columns).map(c => {
        const input = $$('[data-bl-standard]', view.body).find(x => x.dataset.blStandard === c.key);
        return { ...c, visible: c.key === 'net' || (input ? input.checked : c.visible !== false) };
      });
      return { ...clone(original), name, kind, blockIds, columns, custom: custom.map(c => ({ ...c, taxable: c.kind === 'thu-nhap' && c.taxable, insurance: c.kind === 'thu-nhap' && c.insurance })) };
    }
    function customRows() {
      $('[data-bl-custom-body]', view.body).innerHTML = custom.map((c, i) => `<tr data-bl-custom-row="${i}"><td><input type="text" data-bl-custom-label aria-label="Tên cột ${i + 1}" value="${esc(c.label || '')}" ${editing ? '' : 'disabled'}><small class="bl-muted">Mã tham chiếu: ${esc(c.key)}</small></td><td><select data-bl-custom-kind aria-label="Loại khoản ${i + 1}" ${editing ? '' : 'disabled'}><option value="thu-nhap" ${c.kind !== 'khau-tru' ? 'selected' : ''}>Thu nhập</option><option value="khau-tru" ${c.kind === 'khau-tru' ? 'selected' : ''}>Khấu trừ</option></select><label class="bl-formula-check"><input type="checkbox" data-bl-custom-tax aria-label="Chịu thuế cột ${i + 1}" ${c.taxable ? 'checked' : ''} ${editing ? '' : 'disabled'}>Chịu thuế</label><label class="bl-formula-check"><input type="checkbox" data-bl-custom-ins aria-label="Đóng bảo hiểm cột ${i + 1}" ${c.insurance ? 'checked' : ''} ${editing ? '' : 'disabled'}>Đóng BH</label></td><td><label class="bl-formula-label" for="bl-formula-${i}">Công thức <small>(trống = nhập tay)</small></label><textarea id="bl-formula-${i}" data-bl-formula="${esc(c.key)}" rows="3" spellcheck="false" aria-describedby="bl-formula-error-${i}" placeholder="Ví dụ: IF([PHUT_MUON]<=30; 500000; 0)" ${editing ? '' : 'readonly'}>${esc(c.formula || '')}</textarea><small id="bl-formula-error-${i}" class="bl-formula-error" data-bl-formula-error role="status"></small></td><td class="bl-pin-actions">${button('custom-remove', 'Bỏ cột tùy chỉnh', 'trash', !editing, 'bl-negative')}</td></tr>`).join('') || '<tr><td colspan="4" class="bl-muted">Chưa có cột tùy chỉnh. Thêm cột hoặc chọn một ví dụ bên dưới.</td></tr>';
      if (!custom.some(c => c.key === activeKey)) { activeKey = custom[0]?.key || ''; selection = { start: 0, end: 0 }; }
      palette(); validate();
    }
    function palette() {
      const active = custom.find(c => c.key === activeKey), vars = arr(H.bangLuong?.FORMULA_VARS), funcs = arr(H.bangLuong?.FORMULA_FUNCS);
      const chip = (value, label, hint = '', fn = false) => `<button type="button" class="bl-formula-chip" data-bl-insert="${esc(value)}" ${fn ? 'data-bl-insert-fn' : ''} title="${esc(hint || value)}" ${editing ? '' : 'disabled'}>${esc(label)}</button>`;
      $('[data-bl-palette]', view.body).innerHTML = `<h3>Chèn vào công thức</h3><p class="bl-muted">Đang chọn: <strong>${esc(active?.label || (active ? 'Cột chưa đặt tên' : 'Chưa có cột'))}</strong>. Bấm ô công thức cần sửa, đặt con trỏ rồi chọn biến hoặc hàm.</p>${!vars.length ? '<p class="bl-muted">Danh sách biến đang được cập nhật.</p>' : [...new Set(vars.map(v => v.group))].map(group => `<details open><summary>${esc(variableGroups[group] || 'Biến khác')}</summary><div class="bl-formula-chips">${vars.filter(v => v.group === group).map(v => chip(`[${v.key}]`, `${v.label} (${v.unit || '—'})`, `[${v.key}] · ${v.label}`)).join('')}</div></details>`).join('')}<details open><summary>Hàm tính</summary><p class="bl-muted">Sau khi chèn, thay các số 0 bằng biến hoặc giá trị cần tính. Rê chuột lên hàm để xem cách dùng.</p><div class="bl-formula-chips">${funcs.map(f => chip(shells[f.name] || `${f.name}(0)`, f.name, `${f.syntax || f.name} · ${f.hint || ''}`, true)).join('') || '<span class="bl-muted">Danh sách hàm đang được cập nhật.</span>'}</div></details><details open><summary>Cột khác của mẫu</summary><div class="bl-formula-chips">${custom.filter(c => c.key !== activeKey).map(c => chip(`[${c.key}]`, c.label || 'Cột chưa đặt tên', `[${c.key}]`)).join('') || '<span class="bl-muted">Thêm cột khác để tham chiếu.</span>'}</div></details>`;
    }
    function validate() {
      clearTimeout(timer);
      const cfg = draft(), errors = {}, parsed = {}, messages = [];
      const others = arr(H.bangLuong?.templateList?.()).filter(t => t.id !== tplId);
      if (!cfg.name) messages.push('Vui lòng nhập tên mẫu bảng lương.');
      else if (others.some(t => u.fold(t.name) === u.fold(cfg.name))) messages.push('Tên mẫu bảng lương đã tồn tại.');
      const conflict = others.find(t => t.kind === kind && arr(t.blockIds).some(b => arr(cfg.blockIds).includes(b)));
      if (conflict) {
        const bId = arr(cfg.blockIds).find(b => arr(conflict.blockIds).includes(b));
        const bName = allBlocks.find(b => b.id === bId)?.name || bId;
        messages.push(`Khối “${bName}” đã được gán cho mẫu “${conflict.name}”.`);
      }
      const hasFormula = cfg.custom.some(c => c.formula);
      const parserReady = typeof H.bangLuong?.parseFormula === 'function', validatorReady = typeof H.bangLuong?.validateTemplate === 'function';
      if (hasFormula && (!parserReady || !validatorReady)) messages.push('Bộ kiểm tra công thức đang được cập nhật. Vui lòng thử lại trước khi lưu hoặc tính thử.');
      cfg.custom.forEach(c => {
        if (!c.label) errors[c.key] = 'Vui lòng đặt tên cột.';
        else if (cfg.custom.some(other => other.key !== c.key && u.fold(other.label) === u.fold(c.label))) errors[c.key] = 'Tên các cột tùy chỉnh phải khác nhau.';
        if (c.formula && parserReady) {
          try {
            const result = H.bangLuong?.parseFormula?.(c.formula); parsed[c.key] = result;
            if (!result?.ok) errors[c.key] = result?.error || 'Chưa kiểm tra được công thức.';
          } catch (e) { errors[c.key] = e.message || 'Chưa kiểm tra được công thức.'; }
        }
      });
      if (validatorReady) {
        try {
          const result = H.bangLuong?.validateTemplate?.(kind, cfg);
          Object.assign(errors, result?.errors || {});
          if (!result?.ok && !Object.keys(result?.errors || {}).length) messages.push('Mẫu chưa hợp lệ. Vui lòng kiểm tra các cột và công thức.');
        } catch (e) { messages.push(e.message || 'Chưa kiểm tra được mẫu bảng lương.'); }
      }
      $$('[data-bl-custom-row]', view.body).forEach((row, i) => {
        const error = errors[cfg.custom[i].key] || '', field = $('[data-bl-formula]', row);
        $('[data-bl-formula-error]', row).textContent = error;
        field.setAttribute('aria-invalid', String(!!error));
      });
      const knownKeys = new Set(cfg.custom.map(c => c.key));
      Object.entries(errors).forEach(([key, error]) => { if (!knownKeys.has(key)) messages.push(error); });
      const ok = !Object.keys(errors).length && !messages.length;
      const status = $('[data-bl-template-status]', view.body);
      status.className = ok ? 'bl-muted' : 'bl-formula-error';
      status.textContent = messages.join(' ') || (Object.keys(errors).length ? 'Sửa các lỗi dưới ô công thức trước khi lưu hoặc tính thử.' : hasFormula ? 'Công thức hợp lệ. Bạn có thể tính thử trước khi lưu.' : 'Cột để trống công thức sẽ nhập tay trong popup Điều chỉnh.');
      const save = $('[data-bl-action="template-save"]', view.el);
      if (save) save.disabled = saving || !ok;
      return { ok, cfg, parsed };
    }
    function stalePreview() {
      $('[data-bl-test-output]', view.body).innerHTML = '<p class="bl-muted">Cấu hình hoặc nhân sự đã thay đổi. Bấm Tính thử để xem kết quả mới từ bản đang sửa.</p>';
    }
    function scheduleValidation() {
      if (saving) return;
      clearTimeout(timer); stalePreview();
      const save = $('[data-bl-action="template-save"]', view.el); if (save) save.disabled = true;
      $('[data-bl-template-status]', view.body).textContent = 'Đang kiểm tra…';
      timer = setTimeout(() => { if (view.el.isConnected) validate(); }, 250);
    }
    function rememberCursor(event) {
      const field = event.target; if (!field.matches('[data-bl-formula]')) return;
      const changed = activeKey !== field.dataset.blFormula;
      activeKey = field.dataset.blFormula; selection = { start: field.selectionStart, end: field.selectionEnd };
      if (changed) { readCustom(); palette(); }
    }
    function testPeople() {
      const select = $('[data-bl-test-person]', view.body), previous = select.value;
      try {
        const people = arr(H.bangLuong?.employeesInMonth?.(testMonth));
        select.innerHTML = '<option value="">Chọn nhân sự</option>' + people.map(p => `<option value="${esc(p.id)}">${esc(p.code)} · ${esc(p.name)}</option>`).join('');
        if (people.some(p => p.id === previous)) select.value = previous;
        select.disabled = !people.length;
        if (!people.length) select.innerHTML = '<option value="">Chưa có nhân sự hoặc dữ liệu chưa sẵn sàng</option>';
      } catch (e) { select.innerHTML = '<option value="">Chưa tải được nhân sự</option>'; ui.toast(e.message, 'error'); }
    }
    function runTest() {
      const checked = validate(), output = $('[data-bl-test-output]', view.body), employeeId = $('[data-bl-test-person]', view.body).value;
      if (!checked.ok) { output.innerHTML = '<p class="bl-formula-error">Sửa lỗi của mẫu trước khi tính thử.</p>'; return; }
      if (!validMonth(testMonth) || !employeeId) { output.innerHTML = '<p class="bl-formula-error">Chọn tháng hợp lệ và một nhân sự để tính thử.</p>'; return; }
      if (typeof H.bangLuong?.testFormula !== 'function') { output.innerHTML = '<p class="bl-muted">Chức năng tính thử đang được cập nhật. Vui lòng thử lại sau.</p>'; return; }
      try {
        // Luôn truyền bản nháp vừa đọc từ giao diện, không dùng mẫu đã lưu.
        const result = H.bangLuong?.testFormula?.(tplId, checked.cfg, employeeId, testMonth);
        if (!result) throw new Error('Chưa nhận được kết quả tính thử.');
        const columns = checked.cfg.custom.filter(c => c.formula), used = new Set();
        Object.values(checked.parsed).forEach(p => arr(p?.vars).forEach(key => used.add(key)));
        const metadata = arr(H.bangLuong?.FORMULA_VARS);
        output.innerHTML = `<p class="bl-muted">Kết quả từ cấu hình đang sửa, chưa lưu · ${esc(person(employeeId).name || employeeId)} · ${monthLabel(testMonth)}.</p>${!result.ok ? '<p class="bl-formula-error">Có lỗi khi tính thử. Kiểm tra thông báo ở từng cột và các giá trị đầu vào.</p>' : ''}${columns.length ? `<table class="bl-explain"><tbody>${columns.map(c => {
          const item = arr(result.columns).find(r => r.key === c.key);
          return `<tr><td><strong>${esc(c.label)}</strong><small>${esc(c.formula)}</small>${item?.error ? `<small class="bl-formula-error">${esc(item.error)}</small>` : ''}</td><td class="bl-number">${item ? esc(money(item.value)) : 'Chưa có kết quả'}</td></tr>`;
        }).join('')}</tbody></table>` : '<p class="bl-muted">Mẫu chưa có cột công thức. Chọn ví dụ để bắt đầu.</p>'}<h4>Biến đã dùng</h4>${used.size ? `<table class="bl-explain"><tbody>${[...used].map(key => {
          const meta = metadata.find(v => v.key === key), value = result.vars?.[key];
          return `<tr><td>${esc(meta?.label || key)}<small>[${esc(key)}]</small></td><td class="bl-number">${value == null ? 'Chưa có giá trị' : esc(`${meta?.unit === 'đ' ? money(value) : number(value)} ${meta?.unit || ''}`)}</td></tr>`;
        }).join('')}</tbody></table>` : '<p class="bl-muted">Các công thức này chỉ dùng số cố định, không dùng biến có sẵn.</p>'}`;
      } catch (e) { output.innerHTML = `<p class="bl-formula-error">${esc(e.message || 'Chưa thể tính thử. Vui lòng thử lại sau.')}</p>`; }
    }
    function draw(nextEdit) {
      clearTimeout(timer); editing = !!nextEdit && session.isHR;
      custom = clone(arr(original.custom));
      view.setTitle(`MẪU BẢNG LƯƠNG · ${original.name || kindLabel(kind)}`, kindLabel(kind), original.isDefault ? '<span class="bl-badge bl-success">Mặc định</span>' : '');
      view.setBack(editing ? { label: 'Quay lại xem mẫu', onClick: () => draw(false) } : null);
      view.setContent(`<div class="bl-formula-workspace"><section class="bl-panel"><h3>Thông tin mẫu</h3><div class="bl-tpl-meta"><label class="bl-tpl-field"><span>Tên mẫu</span><input type="text" data-bl-tpl-name value="${esc(original.name || '')}" ${editing ? '' : 'disabled'}></label><div class="bl-tpl-field"><span>Hình thức lương</span><div class="bl-tpl-static">${esc(kindLabel(kind))} ${original.isDefault ? '<span class="bl-badge bl-success">Mặc định</span>' : ''}</div></div><div class="bl-tpl-field bl-tpl-blocks-field"><span>Áp dụng cho khối <small class="bl-muted">(không chọn = mọi khối)</small></span><div class="bl-tpl-blocks">${allBlocks.map(b => `<label><input type="checkbox" data-bl-tpl-block="${esc(b.id)}" ${arr(original.blockIds).includes(b.id) ? 'checked' : ''} ${editing ? '' : 'disabled'}>${esc(b.name)}</label>`).join('') || '<span class="bl-muted">Chưa có khối lương.</span>'}</div></div></div></section><section class="bl-panel"><h3>Cột chuẩn</h3><p class="bl-muted">Mã, Nhân sự, Thực lĩnh và Thao tác luôn được giữ trên bảng.</p><div class="bl-standard-columns">${groups.map(g => `<fieldset><legend>${g.label}</legend>${arr(original.columns).filter(c => c.group === g.key || (!c.group && (H.bangLuong?.COLUMNS || fallbackColumns).find(x => x.key === c.key)?.group === g.key)).map(c => `<label><input type="checkbox" data-bl-standard="${esc(c.key)}" ${c.visible !== false || c.key === 'net' ? 'checked' : ''} ${!editing || c.key === 'net' ? 'disabled' : ''}>${esc(c.label || c.key)}</label>`).join('')}</fieldset>`).join('')}</div></section><section class="bl-panel"><div class="bl-section-header"><h3>Cột tùy chỉnh · nhập tay hoặc công thức</h3>${editing ? textButton('custom-add', 'Thêm cột') : ''}</div><p class="bl-muted">Để trống công thức để nhập số tiền trong popup Điều chỉnh. Có công thức sẽ tự tính. Cờ thuế và bảo hiểm chỉ áp dụng cho thu nhập. Sau khi đổi mẫu, tính lại bảng chưa gửi duyệt để cập nhật.</p><p class="bl-muted">Dùng + − * / ^ và so sánh. Phân cách đối số bằng dấu ;, số thập phân dùng dấu chấm (0.01 = 1%). Bấm biến hoặc hàm bên cạnh để chèn.</p><div class="bl-formula-layout"><div class="bl-formula-editor"><div class="bl-scroll"><table class="bl-table bl-editor-table bl-formula-table"><thead><tr><th>Tên cột</th><th>Loại khoản & cờ</th><th>Công thức</th><th class="bl-pin-actions">THAO TÁC</th></tr></thead><tbody data-bl-custom-body></tbody></table></div><p data-bl-template-status role="status" aria-live="polite"></p><h4>Thêm nhanh từ ví dụ</h4><div class="bl-formula-examples">${examples.map((x, i) => `<button type="button" class="bl-formula-example" data-bl-example="${i}" ${editing ? '' : 'disabled'}><strong>+ ${esc(x.label)}</strong><small>${esc(x.formula)}</small></button>`).join('')}</div></div><aside class="bl-formula-palette" data-bl-palette aria-label="Biến, hàm và cột tham chiếu"></aside></div></section><section class="bl-panel"><h3>Tính thử trước khi lưu</h3><p class="bl-muted">Dùng cấu hình đang hiển thị, kể cả công thức và cờ thuế / bảo hiểm chưa lưu. Không thay đổi bảng lương.</p><div class="bl-formula-test-controls"><label>Tháng<input type="month" data-bl-test-month value="${esc(testMonth)}"></label><label>Nhân sự<select data-bl-test-person></select></label>${textButton('formula-test', 'Tính thử', true)}</div><div data-bl-test-output aria-live="polite"><p class="bl-muted">Chọn nhân sự rồi bấm Tính thử.</p></div></section></div>`);
      view.setFooter(textButton('template-close', 'Đóng'), textButton(editing ? 'template-save' : 'template-edit', editing ? 'Lưu mẫu bảng lương' : 'Chỉnh sửa mẫu', true));
      customRows(); testPeople();
    }
    ['focusin', 'select', 'keyup', 'click', 'focusout'].forEach(name => view.body.addEventListener(name, safe(rememberCursor)));
    view.body.addEventListener('mousedown', e => { if (e.target.closest('[data-bl-insert]')) e.preventDefault(); });
    view.body.addEventListener('input', safe(e => {
      if (!editing) return;
      if (e.target.matches('[data-bl-tpl-name]')) { scheduleValidation(); return; }
      if (!e.target.closest('[data-bl-custom-row]') && !e.target.matches('[data-bl-standard]')) return;
      if (e.target.matches('[data-bl-custom-label]')) { readCustom(); palette(); }
      rememberCursor(e); scheduleValidation();
    }));
    view.body.addEventListener('change', safe(e => {
      if (e.target.matches('[data-bl-test-month]')) { testMonth = e.target.value; testPeople(); stalePreview(); }
      if (e.target.matches('[data-bl-test-person]')) stalePreview();
      if (editing && e.target.matches('[data-bl-custom-kind], [data-bl-custom-tax], [data-bl-custom-ins], [data-bl-standard], [data-bl-tpl-block]')) scheduleValidation();
    }));
    view.el.addEventListener('rp:close', () => clearTimeout(timer));
    view.el.addEventListener('click', safe(async e => {
      const insert = e.target.closest('[data-bl-insert]');
      if (insert && editing && !insert.disabled) {
        const field = $$('[data-bl-formula]', view.body).find(n => n.dataset.blFormula === activeKey);
        if (!field) { ui.toast('Thêm cột rồi chọn ô Công thức để chèn.', 'info'); return; }
        const text = insert.dataset.blInsert, start = Math.min(selection.start, field.value.length), end = Math.min(selection.end, field.value.length);
        field.setRangeText(text, start, end, 'end'); field.focus();
        if (insert.hasAttribute('data-bl-insert-fn')) { const zero = text.indexOf('0'); if (zero >= 0) field.setSelectionRange(start + zero, start + zero + 1); }
        rememberCursor({ target: field }); scheduleValidation(); return;
      }
      const example = e.target.closest('[data-bl-example]');
      if (example && editing && !example.disabled) {
        readCustom(); const sample = examples[Number(example.dataset.blExample)];
        let label = sample.label, suffix = 2;
        while (custom.some(c => u.fold(c.label) === u.fold(label))) label = `${sample.label} (${suffix++})`;
        custom.push({ ...sample, label, key: `c_${Date.now().toString(36)}_${custom.length}`, taxable: sample.kind === 'thu-nhap', insurance: false });
        activeKey = custom[custom.length - 1].key; selection = { start: 0, end: 0 }; customRows(); stalePreview(); return;
      }
      const btn = e.target.closest('[data-bl-action]'); if (!btn || btn.disabled) return;
      const action = btn.dataset.blAction;
      if (action === 'template-close') view.close();
      if (action === 'template-edit') draw(true);
      if (action === 'formula-test') runTest();
      if (action === 'custom-add' && editing) { readCustom(); custom.push({ key: `c_${Date.now().toString(36)}_${custom.length}`, label: '', kind: 'thu-nhap', taxable: true, insurance: false, formula: '' }); activeKey = custom[custom.length - 1].key; selection = { start: 0, end: 0 }; customRows(); stalePreview(); }
      if (action === 'custom-remove' && editing) { readCustom(); custom.splice(Number(btn.closest('[data-bl-custom-row]').dataset.blCustomRow), 1); customRows(); stalePreview(); }
      if (action !== 'template-save' || !editing || saving) return;
      const checked = validate(); if (!checked.ok) return;
      const data = clone(checked.cfg);
      saving = true; btn.disabled = true;
      const out = await write('saveTemplate', () => H.bangLuong?.saveTemplate?.(tplId, data), 'Đã lưu mẫu bảng lương.');
      saving = false;
      if (out.ok) { view.close(); refreshPage(); } else validate();
    }));
    draw(edit);
  }

  function refreshPage() {
    const renderers = { 'ky-luong': periodPage, detail: detailPage, 'phieu-cua-toi': myPayslipsPage, 'tong-quan': overviewPage, 'canh-bao': alertsPage, 'ket-qua': resultsPage, 'bao-cao': reportsPage };
    if (state.page === 'cai-dat/bien-doi') { variableSettings(); return; }
    if (state.page.startsWith('cai-dat/')) settingsPage(({ 'cai-dat/tham-so': 'params', 'cai-dat/khoi-duyet': 'blocks', 'cai-dat/mau-bang-luong': 'templates' })[state.page]);
    else (renderers[state.page] || periodPage)();
  }
  async function handleClick(e) {
    const tab = e.target.closest('[data-bl-tab]');
    if (tab) {
      state.tab = tab.dataset.blTab;
      if (state.page === 'detail') {
        $$('[data-bl-tab]', ui.main()).forEach(el => { el.classList.toggle('bl-active', el === tab); el.setAttribute('aria-selected', String(el === tab)); });
        $('.bl-page', ui.main())?.blFilter?.();
      } else {
        if (['ket-qua', 'bao-cao'].includes(state.page)) window.history.replaceState(null, '', `#/${pathFor()}`);
        refreshPage();
      }
      return;
    }
    const rowHit = !e.target.closest('[data-bl-action], button, a, input, select, textarea, label') && e.target.closest('.bl-matrix tbody tr[data-bl-employee]');
    if (rowHit && state.sheetId) {
      if (canSeePay(rowHit.dataset.blEmployee)) openPayslip(state.sheetId, rowHit.dataset.blEmployee, 'view');
      return;
    }
    const btn = e.target.closest('[data-bl-action]'); if (!btn || btn.disabled) return;
    const action = btn.dataset.blAction;
    const id = btn.closest('[data-bl-sheet]')?.dataset.blSheet || state.sheetId;
    const employeeId = btn.closest('[data-bl-employee]')?.dataset.blEmployee;
    if (action === 'refresh') { refreshPage(); return; }
    if (['results-sync', 'results-sync-source'].includes(action)) { openSyncResults(btn.dataset.blSyncSource); return; }
    if (action === 'create-bonus') { openBonus(); return; }
    if (action === 'results-template') {
      const spec = resultImportSpec();
      ui.downloadCSV(spec.templateFilename, spec.columns.map(c => ({ key: c.key, label: c.key })), spec.sampleRows); return;
    }
    if (action === 'results-import') {
      if (!session.isHR) return;
      if (typeof H.bangLuong?.importResults !== 'function') { ui.toast('Chức năng import đang được cập nhật.', 'info'); return; }
      ui.openImportModal(resultImportSpec()); return;
    }
    const jobId = btn.closest('[data-bl-job]')?.dataset.blJob;
    if (action === 'job-add') { if (session.isHR) openJob(null, true); return; }
    if (['job-view', 'job-edit'].includes(action)) { openJob(jobId, action === 'job-edit'); return; }
    if (action === 'job-remove') {
      if (!session.isHR) return;
      const reason = await ui.confirmDialog({ title: 'Xóa khoán tổ', message: 'Xóa bản khoán và ghi lại lý do. Các bảng lương đã lưu chỉ thay đổi sau khi tính lại.', requireNote: true, confirmLabel: 'Xóa khoán tổ', danger: true });
      if (!reason) return;
      const out = await write('removeJob', () => H.bangLuong?.removeJob?.(jobId, reason), 'Đã xóa khoán tổ.');
      if (out.ok) refreshPage(); return;
    }
    if (action === 'report-export') {
      const data = reportData();
      if (!data) { ui.toast('Báo cáo chưa sẵn sàng hoặc bạn chưa đủ quyền xem tháng này.', 'info'); return; }
      if (!data.canExport) { ui.toast('Chỉ xuất file khi bạn có quyền xem lương của toàn bộ nhân sự trong báo cáo.', 'error'); return; }
      const columns = data.columns.map(c => ['bhxhNo', 'taxCode'].includes(c.key) ? { ...c, value: r => r[c.key] ? `'${r[c.key]}` : '' } : c);
      ui.downloadCSV(`ACEO-luong-${state.tab}-${state.month}.csv`, columns, data.rows); return;
    }
    if (action === 'create-period') {
      btn.disabled = true;
      const out = await write('ensurePeriod', () => H.bangLuong?.ensurePeriod?.(state.month), 'Đã tạo và tính kỳ lương theo khối.');
      if (out.ok) refreshPage(); else btn.disabled = false;
      return;
    }
    if (action === 'open-sheet') { H.navigate(pathFor(`ky-luong/${encodeURIComponent(id)}`)); return; }
    if (['payslip', 'adjust'].includes(action)) { openPayslip(id, employeeId, action === 'adjust' ? 'edit' : 'view'); return; }
    if (action === 'print') { printSlip(id, employeeId); return; }
    if (['approval', 'submit', 'approve', 'reject'].includes(action)) { openApproval(id, action); return; }
    if (action === 'bank') {
      const sheet = H.bangLuong?.sheet?.(id);
      const canBank = typeof H.bangLuong?.canExportBank === 'function' ? H.bangLuong.canExportBank(id) : (!!sheet && H.bangLuong?.canSee?.(sheet) && released(sheet) && canSeeSheetPay(sheet));
      if (!sheet || !canBank) { ui.toast('Cần bảng đã duyệt và quyền xem lương toàn bộ nhân sự trong bảng để xuất file ngân hàng.', 'error'); return; }
      if (!requireAPI(ui.main(), ['bankRows'])) return;
      const rows = arr(H.bangLuong?.bankRows?.(id));
      if (!rows.length || rows.some(r => r.payMasked)) { ui.toast('Không thể xuất file khi có nhân sự không thuộc quyền xem lương của bạn.', 'error'); return; }
      ui.downloadCSV(`ACEO-chi-luong-${sheet.month}-${sheet.code || 'bang-luong'}.csv`, [
        { key: 'code', label: 'Mã nhân sự' }, { key: 'name', label: 'Họ và tên' }, { key: 'bankName', label: 'Ngân hàng' },
        { key: 'bankAccount', label: 'Số tài khoản', value: r => r.bankAccount ? `'${r.bankAccount}` : '' },
        { key: 'amount', label: 'Số tiền' }, { key: 'note', label: 'Nội dung' }
      ], rows);
      ui.toast('Đã xuất file ngân hàng CSV. Số tài khoản được giữ dạng văn bản.'); return;
    }
    if (['recompute', 'paid', 'send'].includes(action)) {
      const messages = { recompute: 'Tính lại toàn bộ nhân sự theo dữ liệu hiện tại? Các điều chỉnh đã lưu được giữ lại.', paid: 'Xác nhận bảng lương đã được thanh toán?', send: 'Mô phỏng gửi email có mật khẩu cho toàn bộ nhân sự trong bảng. Mật khẩu mặc định là ngày sinh ddmmyyyy.' };
      if (!await ui.confirmDialog({ title: btn.title || 'Xác nhận xử lý bảng lương', message: messages[action], confirmLabel: action === 'paid' ? 'Đã chi' : action === 'send' ? 'Gửi phiếu' : 'Tính lại' })) return;
      btn.disabled = true; const out = await transitionSheet(id, action);
      if (out.ok) refreshPage(); else btn.disabled = false; return;
    }
    const from = btn.closest('[data-bl-version]')?.dataset.blVersion;
    if (action === 'add-params') openParams(null, true);
    if (action === 'view-params' || action === 'edit-params') openParams(from, action === 'edit-params');
    if (action === 'remove-params') {
      if (!await ui.confirmDialog({ title: 'Xóa phiên bản tham số', message: `Xóa phiên bản có hiệu lực từ ${u.date(from)}? Các bảng đã lưu giữ nguyên đến khi được tính lại.`, confirmLabel: 'Xóa phiên bản', danger: true })) return;
      const out = await write('removeParams', () => H.bangLuong?.removeParams?.(from), 'Đã xóa phiên bản tham số.');
      if (out.ok) refreshPage();
    }
    if (action === 'add-block') openBlock(null, true);
    if (action === 'view-block' || action === 'edit-block') openBlock(btn.closest('[data-bl-block]')?.dataset.blBlock, action === 'edit-block');
    if (action === 'add-template') { openCreateTemplate(); return; }
    const tplId = btn.closest('[data-bl-template]')?.dataset.blTemplate || btn.closest('[data-bl-kind]')?.dataset.blKind;
    if (action === 'view-template' || action === 'edit-template') { openTemplate(tplId, action === 'edit-template'); return; }
    if (action === 'set-default-template') {
      if (!session.isHR || !tplId) return;
      const out = await write('setDefaultTemplate', () => H.bangLuong?.setDefaultTemplate?.(tplId), t => `Đã đặt “${t?.name || ''}” làm mẫu mặc định cho ${kindLabel(t?.kind)}.`);
      if (out.ok) refreshPage();
      return;
    }
    if (action === 'delete-template') {
      if (!session.isHR || !tplId) return;
      const tpl = H.bangLuong?.templateById?.(tplId);
      if (!tpl) { ui.toast('Không tìm thấy mẫu bảng lương.', 'error'); return; }
      if (tpl.isDefault) { ui.toast(`Không thể xóa mẫu mặc định của ${kindLabel(tpl.kind)}. Hãy đặt mẫu khác cùng hình thức làm mặc định trước.`, 'error'); return; }
      const usage = H.bangLuong?.sheetsUsingTemplate?.(tplId) || { unapproved: [], approved: [] };
      const parts = [`Xóa mẫu “${tpl.name}” (${kindLabel(tpl.kind)})?`];
      if (arr(usage.unapproved).length) {
        parts.push(`Cảnh báo: ${usage.unapproved.length} bảng lương chưa duyệt đang dùng mẫu này: ${usage.unapproved.map(s => `${s.code} (${s.name})`).join(', ')}. Các bảng này sẽ dùng mẫu mặc định khi tính lại.`);
      }
      if (arr(usage.approved).length) {
        parts.push(`${usage.approved.length} bảng đã duyệt/đã chi vẫn giữ nguyên số liệu đã lưu.`);
      }
      if (!await ui.confirmDialog({ title: 'Xóa mẫu bảng lương', message: parts.join(' '), confirmLabel: 'Xóa mẫu', danger: true })) return;
      const out = await write('deleteTemplate', () => H.bangLuong?.deleteTemplate?.(tplId), 'Đã xóa mẫu bảng lương.');
      if (out.ok) refreshPage();
      return;
    }
  }
  function routePage(page, ctx = {}) {
    try {
      state.page = page; state.search = ''; state.tab = page === 'ket-qua' ? 'kpi' : page === 'bao-cao' ? 'allocation' : 'all'; state.sheetId = ctx.params?.sheetId || '';
      if (['ket-qua', 'bao-cao'].includes(page)) {
        const tabs = page === 'ket-qua' ? resultTabs : reportTabs, requested = ctx.query?.get('tab');
        if (tabs.some(t => t.id === requested)) state.tab = requested;
      }
      if (!page.startsWith('cai-dat/')) {
        ui.setHeader({ title: page === 'phieu-cua-toi' ? 'PHIẾU LƯƠNG CỦA TÔI' : 'BẢNG LƯƠNG' });
        if (!requireAPI(ui.main(), ['months', 'sheets', 'canSee'])) return;
        if (page !== 'phieu-cua-toi' && !canWorkspace()) { H.replace('bang-luong/phieu-cua-toi'); return; }
        const sheet = page === 'detail' ? H.bangLuong?.sheet?.(state.sheetId) : null;
        syncMonth(page === 'detail' ? `ky-luong/${encodeURIComponent(state.sheetId)}` : page, ctx.query, sheet?.month);
        if (['ket-qua', 'bao-cao'].includes(page)) window.history.replaceState(null, '', `#/${pathFor()}`);
      }
      refreshPage();
    } catch (e) {
      ui.main().innerHTML = `<div class="bl-page">${ui.empty('Chưa thể tải dữ liệu bảng lương', 'Vui lòng tải lại trang hoặc kiểm tra bộ xử lý dữ liệu.')}</div>`;
      ui.toast(e.message, 'error');
    }
  }
  H.registerModule({
    id: 'bang-luong', label: 'Bảng lương', icon: 'file', color: 'var(--aceo-brand)', defaultRoute: 'bang-luong/ky-luong',
    rail: () => {
      let workspace = false;
      try { workspace = canWorkspace(); } catch (_) { workspace = session.isHR; }
      return [
        ...(workspace ? [{ id: 'tong-quan', label: 'Dashboard', icon: 'dashboard', path: 'bang-luong/tong-quan' }, { id: 'ky-luong', label: 'Kỳ lương', icon: 'calendar', path: 'bang-luong/ky-luong' }] : []),
        { id: 'phieu-cua-toi', label: 'Phiếu lương của tôi', icon: 'file', path: 'bang-luong/phieu-cua-toi' },
        ...(workspace ? [
          { id: 'ket-qua', label: 'Kết quả kỳ', icon: 'edit', path: 'bang-luong/ket-qua' },
          { id: 'bao-cao', label: 'Báo cáo', icon: 'file', path: 'bang-luong/bao-cao' },
          { id: 'canh-bao', label: 'Cảnh báo', icon: 'alert', path: 'bang-luong/canh-bao' }
        ] : [])
      ];
    },
    settings: {
      backPath: 'bang-luong/ky-luong', defaultPath: 'bang-luong/cai-dat/tham-so',
      tree: () => [{ id: 'bl-settings', label: 'Cài đặt bảng lương', icon: 'settings', hrOnly: true, expanded: true, children: [
        { label: 'Tham số pháp lý', path: 'bang-luong/cai-dat/tham-so' },
        { label: 'Khối & quy trình duyệt', path: 'bang-luong/cai-dat/khoi-duyet' },
        { label: 'Mẫu bảng lương', path: 'bang-luong/cai-dat/mau-bang-luong' },
        { label: 'Lương biến đổi', path: 'bang-luong/cai-dat/bien-doi' },
        { label: 'Danh mục phụ cấp', path: 'ho-so/cai-dat/danh-muc/loai_phu_cap' }
      ] }]
    },
    routes: {
      'tong-quan': ctx => routePage('tong-quan', ctx), 'ky-luong': ctx => routePage('ky-luong', ctx),
      'ky-luong/:sheetId': ctx => routePage('detail', ctx), 'phieu-cua-toi': ctx => routePage('phieu-cua-toi', ctx),
      'canh-bao': ctx => routePage('canh-bao', ctx), 'cai-dat': () => H.replace('bang-luong/cai-dat/tham-so'),
      'ket-qua': ctx => routePage('ket-qua', ctx), 'bao-cao': ctx => routePage('bao-cao', ctx),
      'cai-dat/bien-doi': ctx => routePage('cai-dat/bien-doi', ctx),
      'cai-dat/tham-so': ctx => routePage('cai-dat/tham-so', ctx), 'cai-dat/khoi-duyet': ctx => routePage('cai-dat/khoi-duyet', ctx),
      'cai-dat/mau-bang-luong': ctx => routePage('cai-dat/mau-bang-luong', ctx)
    }
  });
})(window);
