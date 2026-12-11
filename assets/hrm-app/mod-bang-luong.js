/** ACEO HRM · Bảng lương, pha 2 / luồng A. Dữ liệu lương chỉ qua HRM.bangLuong. */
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
  const released = s => ['da-duyet', 'da-chi'].includes(s?.status);
  const visibleSheets = month => arr(H.bangLuong?.sheets?.(month)).filter(s => H.bangLuong?.canSee?.(s));
  const canWorkspace = () => session.isHR || visibleSheets().length > 0;
  const flags = {
    'hd-nhap': 'Hợp đồng còn nháp', 'thieu-mst': 'Thiếu mã số thuế', 'thieu-tk': 'Thiếu tài khoản ngân hàng',
    'duoi-toi-thieu': 'Lương đóng BH dưới tối thiểu vùng', 'khong-dong-bh': 'Không đóng bảo hiểm',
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
  const pathFor = (page = state.page, month = state.month) => `bang-luong/${page}?month=${encodeURIComponent(month)}`;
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
      if (typeof H.bangLuong?.[method] !== 'function') { unavailable(); return { ok: false }; }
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
    return `<div class="bl-tabs" role="tablist">${tabs.map(t => `<button type="button" role="tab" aria-selected="${state.tab === t.id}" class="bl-tab${state.tab === t.id ? ' bl-active' : ''}" data-bl-tab="${esc(t.id)}">${ui.icon(t.icon || 'file')}<span>${esc(t.label)} (${t.count})</span></button>`).join('')}</div>`;
  }
  const metrics = items => `<div class="bl-metrics">${items.map(x => `<article class="bl-metric"><small>${esc(x.label)}</small><strong class="bl-number">${esc(x.value)}</strong>${x.hint ? `<small>${esc(x.hint)}</small>` : ''}</article>`).join('')}</div>`;
  const totalsOf = sheets => sheets.reduce((sum, s) => {
    ['gross', 'insNV', 'tax', 'net', 'employerCost', 'headcount'].forEach(k => { sum[k] += num(s.totals?.[k]); }); return sum;
  }, { gross: 0, insNV: 0, tax: 0, net: 0, employerCost: 0, headcount: 0 });
  function sheetActions(s) {
    const hr = session.isHR, approve = s.status === 'cho-duyet' && !!H.bangLuong?.canApprove?.(s);
    const approveLabel = hr && H.bangLuong?.currentStep?.(s)?.step?.employeeId !== session.employeeId ? 'Duyệt thay' : 'Duyệt';
    return `<div class="bl-actions" data-bl-sheet="${esc(s.id)}">${button('open-sheet', 'Mở bảng lương', 'eye')}${button('recompute', 'Tính lại', 'refresh', !editable(s))}${button('submit', 'Gửi duyệt', 'send', !editable(s))}<span class="bl-divider"></span>${button('approve', approveLabel, 'approve', !approve, 'bl-positive')}${button('reject', 'Từ chối', 'reject', !approve, 'bl-negative')}${button('paid', 'Đánh dấu đã chi', 'check', !canPay(s))}<span class="bl-divider"></span>${button('send', 'Gửi phiếu lương (mô phỏng)', 'send', !hr || !released(s))}${button('bank', 'Xuất file ngân hàng', 'download', !released(s))}</div>`;
  }
  // API là nơi quyết định quyền cuối cùng. Kế toán được nhận diện theo chức danh/phòng, không mở cho mọi người duyệt.
  function canPay(s) {
    if (H.bangLuong?.canMarkPaid) return H.bangLuong.canMarkPaid(s);
    const e = session.employee || {}, title = store.catalog('chuc_vu').find(t => t.id === e.titleId)?.name || '';
    return s.status === 'da-duyet' && (session.isHR || /ke toan/.test(u.fold(`${title} ${department(e.departmentId)}`)));
  }
  function sheetRows(sheets) {
    return sheets.map(s => {
      const step = H.bangLuong?.currentStep?.(s);
      return `<tr><td><a href="#/${pathFor(`ky-luong/${encodeURIComponent(s.id)}`, s.month)}">${esc(s.code || s.id)}</a></td><td><strong>${esc(H.store.catalog('khoi_luong').find(b => b.id === s.blockId)?.name || s.name)}</strong> ${badge(s.status)}<small class="bl-muted bl-step-line">${step ? `Đang chờ: ${esc(step.step.label)} · ${esc(person(step.step.employeeId).name || '')}` : s.status === 'da-chi' ? `Đã chi ${esc(H.util.date(s.paidAt))}${s.sentAt ? ' · đã gửi phiếu' : ''}` : s.status === 'da-duyet' ? `Duyệt xong ${esc(H.util.date(s.approvedAt))}, chờ chi` : s.status === 'tu-choi' ? 'Bị từ chối, cần sửa và gửi lại' : 'Chưa gửi duyệt'}</small></td>${['headcount', 'gross', 'insNV', 'tax', 'net', 'employerCost'].map(k => `<td class="bl-number${k === 'net' ? ' bl-net-text' : ''}">${esc(k === 'headcount' ? number(s.totals?.[k]) : money(s.totals?.[k]))}</td>`).join('')}<td class="bl-pin-actions bl-sheet-actions">${sheetActions(s)}</td></tr>`;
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
    header('KỲ LƯƠNG', { count: sheets.length, onSearch: drawRows, right: session.isHR && !allSheets.length ? textButton('create-period', 'Tạo kỳ lương', true) : textButton('refresh', 'Tải lại') });
    mount(`${closedBanner()}${tabsHTML(tabDefs.map(t => ({ ...t, count: sheets.filter(t.test).length })))}<div class="bl-scroll" role="region" aria-label="Danh sách bảng lương theo khối" tabindex="0"><table class="bl-table bl-period-table"><thead><tr>${['Mã', 'Khối · trạng thái duyệt', 'Số người', 'Tổng thu nhập', 'BH người lao động', 'Thuế TNCN', 'Thực lĩnh', 'Chi phí DN'].map(t => `<th scope="col">${t}</th>`).join('')}<th scope="col" class="bl-pin-actions bl-sheet-actions">THAO TÁC</th></tr></thead><tbody data-bl-period-body></tbody></table></div>${!sheets.length ? ui.empty('Chưa có bảng lương trong tháng này', session.isHR ? 'Bấm Tạo kỳ lương để lập bảng theo từng khối.' : 'Bạn chưa có bảng lương được phân quyền xem trong tháng này.') : ''}`);
    drawRows();
  }

  /* Ma trận: dựng khung một lần, lọc dòng và bật/tắt nhóm bằng thuộc tính hidden. */
  const fallbackColumns = [
    ['department', 'Phòng ban', 'thong-tin'], ['contractCodes', 'Hợp đồng', 'thong-tin'], ['standard', 'Công chuẩn', 'cong'],
    ['paidDays', 'Công hưởng lương', 'cong'], ['workDays', 'Ngày đi làm', 'cong'], ['projectDays', 'Ngày công trình', 'cong'],
    ['income.salary', 'Lương theo công', 'thu-nhap'], ['income.ot', 'Làm thêm', 'thu-nhap'], ['income.night', 'Làm đêm', 'thu-nhap'],
    ['allowances', 'Phụ cấp', 'thu-nhap'], ['income.chuyenCan', 'Chuyên cần', 'thu-nhap'], ['income.bonusDecision', 'Thưởng quyết định', 'thu-nhap'],
    ['income.bonusOther', 'Thưởng khác', 'thu-nhap'], ['gross', 'Tổng thu nhập', 'thu-nhap'],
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
    if (key.startsWith('custom:')) {
      const customKey = key.slice(7);
      const item = arr(line.income?.custom).find(c => c.key === customKey);
      return item?.amount ?? (typeof line.customDeduct === 'object' ? arr(line.customDeduct).find(c => c.key === customKey)?.amount : undefined);
    }
    return key.split('.').reduce((value, part) => value?.[part], line);
  }
  function templateFor(line) { return H.bangLuong?.templates?.()?.[line.kind] || {}; }
  function columnsFor(sheet) {
    const standard = arr(H.bangLuong?.COLUMNS).length ? H.bangLuong?.COLUMNS : fallbackColumns;
    const kinds = [...new Set(arr(sheet.lines).map(l => l.kind))], templates = H.bangLuong?.templates?.() || {};
    const cols = standard.filter(c => !['code', 'name', 'employeeId'].includes(aliases[c.key] || c.key)).filter(c => kinds.some(k => !arr(templates[k]?.columns).some(t => t.key === c.key && t.visible === false)) || !kinds.length);
    kinds.forEach(k => arr(templates[k]?.custom).forEach(c => {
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
    const lines = arr(sheet.lines), columns = columnsFor(sheet), t = sheet.totals || {};
    const tests = [
      { id: 'all', label: 'Tất cả', test: () => true },
      { id: 'adjusted', label: 'Có điều chỉnh', test: l => !!sheet.adjustments?.[l.employeeId] },
      { id: 'segments', label: 'Chia đoạn hợp đồng', test: l => arr(l.segments).length > 1 },
      { id: 'no-ins', label: 'Không đóng BH', test: l => l.insurance?.applies === false },
      { id: 'missing', label: 'Thiếu MST / TK', test: l => arr(l.flags).some(f => ['thieu-mst', 'thieu-tk'].includes(f)) }
    ];
    header(`BẢNG LƯƠNG · ${sheet.name}`, { monthly: false, count: lines.length, onSearch: filterRows, right: `<a class="button" href="#/${pathFor('ky-luong')}">‹ Kỳ lương</a>${textButton('approval', 'Quy trình & duyệt', true)}` });
    const root = mount(`${closedBanner()}<div class="bl-sheet-meta"><span>${esc(sheet.code)} · ${monthLabel(sheet.month)}</span>${badge(sheet.status)}<span class="bl-muted">Tính lúc: ${esc(u.dateTime(sheet.computedAt))}</span><div class="bl-meta-actions">${sheetActions(sheet)}</div></div>${metrics([
      { label: 'Tổng thu nhập', value: money(t.gross) }, { label: 'Khấu trừ BH + thuế', value: money(num(t.insNV) + num(t.tax)) },
      { label: 'Thực lĩnh', value: money(t.net) }, { label: 'Chi phí doanh nghiệp', value: money(t.employerCost) }
    ])}${tabsHTML(tests.map(x => ({ ...x, count: lines.filter(x.test).length })))}<div class="bl-tools"><strong>Nhóm cột</strong>${groups.map(g => `<label><input type="checkbox" data-bl-group-toggle="${g.key}" ${state.hiddenGroups.has(g.key) ? '' : 'checked'} ${g.key === 'thuc-linh' ? 'disabled' : ''}>${g.label}</label>`).join('')}<span class="bl-muted" data-bl-row-count></span></div><div class="bl-scroll bl-matrix-scroll" tabindex="0" role="region" aria-label="Bảng lương chi tiết, cuộn ngang để xem các nhóm cột"><table class="bl-table bl-matrix"><thead><tr class="bl-group-head"><th rowspan="2" class="bl-pin-code" scope="col">Mã</th><th rowspan="2" class="bl-pin-person" scope="col">Nhân sự</th>${groups.map(g => { const count = columns.filter(c => c.group === g.key).length; return count ? `<th colspan="${count}" scope="colgroup" class="bl-group-${g.tone}" data-bl-group="${g.key}">${g.label}</th>` : ''; }).join('')}<th rowspan="2" scope="col" class="bl-pin-actions">THAO TÁC</th></tr><tr class="bl-column-head">${columns.map(c => `<th scope="col" data-bl-group="${esc(c.group)}">${esc(c.label)}</th>`).join('')}</tr></thead><tbody>${lines.map((line, i) => {
      const emp = person(line.employeeId), lineFlags = arr(line.flags);
      return `<tr data-bl-line-index="${i}" data-bl-employee="${esc(line.employeeId)}"><td class="bl-pin-code"><button type="button" class="bl-link" data-bl-action="payslip">${esc(emp.code || line.employeeId)}</button></td><td class="bl-pin-person"><button type="button" class="bl-link" data-bl-action="payslip">${esc(emp.name || line.employeeId)}</button><small class="bl-muted">${esc(department(emp.departmentId))}${lineFlags.length ? ` <span class="bl-dot" title="${esc(lineFlags.map(f => flags[f] || f).join(' · '))}" aria-label="${esc(lineFlags.map(f => flags[f] || f).join(' · '))}">● ${lineFlags.length}</span>` : ''}</small></td>${columns.map(c => {
        const value = c.customKind === 'khau-tru' ? sheet.adjustments?.[line.employeeId]?.custom?.[c.key.slice(7)] : columnValue(line, c.key);
        const text = typeof value === 'string';
        return `<td class="${text ? '' : 'bl-number'}${c.group === 'thuc-linh' ? ' bl-net-text' : ''}" data-bl-group="${esc(c.group)}">${esc(value === undefined || value === null ? '—' : text ? value : c.group === 'cong' ? number(value) : money(value))}</td>`;
      }).join('')}<td class="bl-pin-actions"><div class="bl-actions">${button('payslip', 'Xem phiếu lương', 'eye')}${button('adjust', 'Điều chỉnh khoản', 'edit', !editable(sheet))}${button('print', 'In phiếu lương', 'print')}</div></td></tr>`;
    }).join('')}</tbody><tfoot><tr><th class="bl-pin-code">TỔNG</th><th class="bl-pin-person">${lines.length} nhân sự</th>${columns.map(c => {
      const values = lines.map(l => c.customKind === 'khau-tru' ? sheet.adjustments?.[l.employeeId]?.custom?.[c.key.slice(7)] : columnValue(l, c.key));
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
    function applyGroups() { $$('[data-bl-group]', root).forEach(el => { el.hidden = state.hiddenGroups.has(el.dataset.blGroup); }); }
    root.blFilter = filterRows; filterRows(); applyGroups();
  }

  /* Phiếu lương, chế độ xem ↔ điều chỉnh và trao đổi trong cùng popup. */
  function mayReadSlip(sheet, employeeId) {
    if (H.bangLuong?.canSee?.(sheet)) return true;
    return employeeId === session.employeeId && released(sheet) && arr(H.bangLuong?.myPayslips?.()).some(p => p.sheet?.id === sheet.id && p.line?.employeeId === employeeId);
  }
  function slipHTML(sheet, line) {
    const emp = person(line.employeeId), block = arr(H.bangLuong?.blocks?.()).find(b => b.id === sheet.blockId);
    const explainGroups = [ ['cong', 'Cách ghi nhận công'], ['thu-nhap', 'Thu nhập'], ['khau-tru', 'Khấu trừ'], ['thue', 'Thuế thu nhập cá nhân'], ['doanh-nghiep', 'Doanh nghiệp đóng thêm'] ];
    const explain = arr(line.explain);
    return `<article class="bl-slip"><header class="bl-slip-heading"><strong>${esc(store.data.company?.name || 'ACEO')}</strong><h2>PHIẾU LƯƠNG THÁNG ${monthLabel(sheet.month)}</h2><span>${esc(line.kind === 'cong-nhat' ? 'Lương công nhật' : 'Lương tháng')} · ${esc(sheet.code || '')}</span></header><div class="bl-slip-identity"><div><small>Nhân sự</small><strong>${esc(emp.name || line.employeeId)}</strong><span>${esc(emp.code || '')}</span></div><div><small>Phòng ban / Khối</small><strong>${esc(department(emp.departmentId))}</strong><span>${esc(block?.name || sheet.name)}</span></div><div><small>Hợp đồng</small><strong>${esc(arr(line.contractCodes).join(', ') || 'Chưa có hợp đồng hiệu lực')}</strong><span>Mã số thuế: ${esc(emp.taxCode || 'Chưa bổ sung')}</span></div></div><div class="bl-flags">${warningChips(line)}</div>${metrics([
      { label: 'Công chuẩn', value: line.kind === 'cong-nhat' ? 'Không áp dụng' : number(line.standard) },
      { label: 'Công hưởng lương', value: number(line.paidDays) }, { label: 'Ngày đi làm', value: number(line.workDays) }, { label: 'Ngày ở công trình', value: number(line.projectDays) }
    ])}${arr(line.segments).length > 1 ? `<section class="bl-slip-section"><h3>Lương chia theo từng đoạn hợp đồng</h3><p class="bl-muted">Mỗi đoạn áp dụng mức lương có hiệu lực trong khoảng ngày tương ứng.</p><div class="bl-scroll"><table class="bl-table bl-slip-table"><thead><tr><th>Khoảng ngày</th><th>Hợp đồng / Phụ lục</th><th>Mức lương / Đơn giá ngày</th><th>Công hưởng</th><th>Thành tiền</th></tr></thead><tbody>${arr(line.segments).map(s => `<tr><td>${esc(u.date(s.from))} – ${esc(u.date(s.to))}</td><td>${esc(s.contractCode || s.label || '')}${s.appendixCode ? `<small class="bl-muted">${esc(s.appendixCode)}</small>` : ''}</td><td class="bl-number">${esc(money((s.kind || line.kind) === 'cong-nhat' ? s.dailyRate : s.salary))}</td><td class="bl-number">${number(s.paidDays)}</td><td class="bl-number">${esc(money(s.amount))}</td></tr>`).join('')}</tbody></table></div></section>` : ''}${explainGroups.map(([group, title]) => {
      const rows = explain.filter(l => l.group === group);
      return rows.length ? `<section class="bl-slip-section"><h3>${title}</h3><table class="bl-explain"><tbody>${rows.map(row => `<tr><td><strong>${esc(row.label)}</strong><small>${esc(row.formula || 'Theo kết quả tính của kỳ lương')}</small></td><td class="bl-number">${esc(group === 'cong' ? `${number(row.amount)}${row.unit ? ` ${row.unit}` : ''}` : money(row.amount))}</td></tr>`).join('')}</tbody></table></section>` : '';
    }).join('')}${!explain.length ? `<p class="bl-muted">Chưa có diễn giải chi tiết. Vui lòng tính lại bảng lương để cập nhật.</p>` : ''}<section class="bl-slip-section"><h3>Cơ sở tính bảo hiểm & thuế</h3><div class="bl-facts"><span>Lương đóng bảo hiểm <b class="bl-number">${esc(money(line.insurance?.base))}</b></span><span>Thu nhập chịu thuế <b class="bl-number">${esc(money(line.taxableIncome))}</b></span><span>Giảm trừ bản thân <b class="bl-number">${esc(money(line.deduction?.self))}</b></span><span>Giảm trừ người phụ thuộc (${Array.isArray(line.dependents) ? line.dependents.length : num(line.dependents)}) <b class="bl-number">${esc(money(line.deduction?.dependents))}</b></span><span>Giảm trừ bảo hiểm <b class="bl-number">${esc(money(line.deduction?.insurance))}</b></span><span>Thu nhập tính thuế <b class="bl-number">${esc(money(line.assessable))}</b></span></div>${line.insurance?.reason ? `<p class="bl-muted">${esc(line.insurance.reason)}</p>` : ''}<p>Phương pháp thuế: <strong>${line.tax?.method === 'luy-tien' ? 'Lũy tiến từng phần' : line.tax?.method === '10%' ? 'Khấu trừ 10%' : 'Không khấu trừ'}</strong></p>${arr(line.tax?.brackets).length ? `<div class="bl-scroll"><table class="bl-table bl-slip-table"><thead><tr><th>Bậc</th><th>Phần thu nhập tính thuế</th><th>Thuế suất</th><th>Tiền thuế</th></tr></thead><tbody>${arr(line.tax.brackets).map((b, i) => `<tr><td>${i + 1}</td><td>${esc(money(b.from))} → ${b.to == null || !Number.isFinite(Number(b.to)) ? 'Không giới hạn' : esc(money(b.to))}</td><td class="bl-number">${number(num(b.rate) * 100)}%</td><td class="bl-number">${esc(money(b.amount))}</td></tr>`).join('')}</tbody><tfoot><tr><th colspan="3">Tổng thuế TNCN</th><td class="bl-number">${esc(money(line.tax?.amount))}</td></tr></tfoot></table></div>` : ''}</section><div class="bl-net"><div><small>THỰC LĨNH</small><strong class="bl-number">${esc(money(line.net))}</strong></div><span>Số tiền nhận sau bảo hiểm, thuế, tạm ứng và các khoản khấu trừ.</span></div><div class="bl-facts bl-employer"><span>Doanh nghiệp đóng thêm (BH & KPCĐ)<b class="bl-number">${esc(money(line.insurance?.dn?.total))}</b></span><span>Tổng chi phí doanh nghiệp<b class="bl-number">${esc(money(line.employerCost))}</b></span></div><p class="bl-muted">Ngân hàng: ${esc(emp.bankName || 'Chưa bổ sung')} · Tài khoản: ${esc(emp.bankAccount || 'Chưa bổ sung')}</p>${sheet.adjustments?.[line.employeeId]?.note ? `<p class="bl-adjust-note"><strong>Ghi chú điều chỉnh:</strong> ${esc(sheet.adjustments[line.employeeId].note)}</p>` : ''}</article>`;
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
    win.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Phiếu lương ${esc(person(employeeId).code || employeeId)} · ${monthLabel(sheet.month)}</title><link rel="stylesheet" href="${esc(tokensURL)}"><link rel="stylesheet" href="${esc(cssURL)}"></head><body class="bl-print">${slipHTML(sheet, line)}</body></html>`);
    win.document.close();
  }
  function openPayslip(sheetId, employeeId, mode = 'view') {
    if (!H.bangLuong?.sheet || !H.bangLuong?.payslip) { unavailable(); return; }
    let selectedId = employeeId;
    const view = ui.recordPopup({ size: 'xl', title: 'PHIẾU LƯƠNG' });
    let sheet, line, form, custom = [], navIds = [];
    function draw(nextMode = 'view') {
      mode = nextMode;
      sheet = H.bangLuong?.sheet?.(sheetId);
      if (!sheet || !mayReadSlip(sheet, selectedId)) { view.setContent(ui.empty('Bạn không có quyền xem phiếu lương này')); view.setFooter('', ''); return; }
      line = H.bangLuong?.payslip?.(sheetId, selectedId);
      if (!line) { view.setContent(ui.empty('Chưa có phiếu lương')); view.setFooter('', ''); return; }
      const emp = person(selectedId);
      view.setTitle(`${mode === 'edit' ? 'ĐIỀU CHỈNH' : 'PHIẾU'} LƯƠNG · ${emp.name || selectedId}`, `Tháng ${monthLabel(sheet.month)} · ${emp.code || ''}`, badge(sheet.status));
      navIds = H.bangLuong?.canSee?.(sheet) ? arr(sheet.lines).filter(l => {
        const row = $$('[data-bl-employee]', ui.main()).find(r => r.dataset.blEmployee === l.employeeId);
        return !row || !row.hidden || l.employeeId === selectedId;
      }).map(l => l.employeeId) : [selectedId];
      const index = navIds.indexOf(selectedId);
      view.setNav(mode === 'view' && navIds.length > 1 ? { index, total: navIds.length, onPrev: safe(() => { selectedId = navIds[index - 1]; draw(); }), onNext: safe(() => { selectedId = navIds[index + 1]; draw(); }) } : null);
      view.setBack(mode !== 'view' ? { label: 'Quay lại phiếu lương', onClick: safe(() => draw()) } : null);
      if (mode === 'edit' && editable(sheet)) {
        const adjustment = sheet.adjustments?.[selectedId] || {};
        custom = arr(templateFor(line).custom);
        view.setContent('<div class="bl-banner">Lưu điều chỉnh sẽ tính lại phiếu lương của nhân sự này.</div><div data-bl-adjust-form></div>');
        const fields = [
          { name: 'bonusOther', label: 'Thưởng khác', type: 'money' }, { name: 'deductOther', label: 'Khấu trừ khác', type: 'money' },
          { name: 'advance', label: 'Tạm ứng', type: 'money' },
          ...custom.map((c, i) => ({ name: `custom_${i}`, label: `${c.label} (${c.kind === 'khau-tru' ? 'khấu trừ' : 'thu nhập'})`, type: 'money' })),
          { name: 'note', label: 'Ghi chú điều chỉnh', type: 'textarea', full: true }
        ];
        const values = { bonusOther: adjustment.bonusOther || 0, deductOther: adjustment.deductOther || 0, advance: adjustment.advance ?? line.advance ?? 0, note: adjustment.note || '' };
        custom.forEach((c, i) => { values[`custom_${i}`] = adjustment.custom?.[c.key] || 0; });
        form = ui.formBuilder($('[data-bl-adjust-form]', view.body), fields, values);
        view.setFooter(textButton('slip-back', '‹ Quay lại'), textButton('slip-save', 'Lưu điều chỉnh', true));
      } else {
        mode = 'view';
        view.setContent(slipHTML(sheet, line));
        view.setFooter(`<small class="bl-muted">← / → chuyển người · Email mô phỏng, mật khẩu mặc định là ngày sinh (ddmmyyyy).</small>`, `${textButton('slip-print', 'In')}${session.isHR && released(sheet) ? textButton('slip-email', 'Gửi email') : ''}${textButton('slip-chat', 'Hỏi về phiếu lương')}${editable(sheet) ? textButton('slip-edit', 'Điều chỉnh', true) : ''}`);
      }
    }
    view.el.addEventListener('click', safe(async e => {
      const btn = e.target.closest('[data-bl-action]'); if (!btn || btn.disabled) return;
      const action = btn.dataset.blAction;
      if (action === 'slip-edit') draw('edit');
      if (action === 'slip-back') draw();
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
        if (!fresh || !editable(fresh) || !H.bangLuong?.canSee?.(fresh)) { ui.toast('Bảng đã đổi trạng thái hoặc bạn không còn quyền điều chỉnh.', 'error'); draw(); return; }
        const errors = form.validate(), values = form.values(); form.errors(errors);
        if (Object.keys(errors).length) return;
        const allNumbers = ['bonusOther', 'deductOther', 'advance', ...custom.map((c, i) => `custom_${i}`)];
        if (allNumbers.some(k => !Number.isFinite(Number(values[k])) || num(values[k]) < 0)) { ui.toast('Các khoản điều chỉnh phải là số không âm.', 'error'); return; }
        const adjustment = { bonusOther: num(values.bonusOther), deductOther: num(values.deductOther), advance: num(values.advance), custom: { ...fresh.adjustments?.[selectedId]?.custom }, note: values.note || '' };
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
      const step = H.bangLuong?.currentStep?.(sheet), canApprove = sheet.status === 'cho-duyet' && H.bangLuong?.canApprove?.(sheet);
      const override = session.isHR && step?.step?.employeeId !== session.employeeId;
      view.setTitle(`DUYỆT · ${sheet.name}`, `${sheet.code || ''} · ${monthLabel(sheet.month)}`, badge(sheet.status));
      view.setContent(`<div class="bl-page">${approvalHTML(sheet)}${metrics([{ label: 'Số nhân sự', value: number(sheet.totals?.headcount) }, { label: 'Thực lĩnh', value: money(sheet.totals?.net) }])}${canApprove && override ? '<div class="bl-banner">Bạn đang dùng quyền HR để duyệt thay bước hiện tại.</div>' : ''}${editable(sheet) || canApprove || (session.isHR && !released(sheet)) ? `<label class="bl-field"><span>Ghi chú ${intent === 'reject' ? '(bắt buộc khi từ chối)' : ''}</span><textarea data-bl-approval-note rows="3" placeholder="Ghi lý do hoặc nội dung cần trao đổi"></textarea></label>` : ''}<h3>Lịch sử xử lý</h3>${ui.timeline(sheet.history)}</div>`);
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
    if (action === 'submit' && !H.chamCong?.isClosed?.(sheet.month)) { ui.toast('Cần chốt công tháng trước khi gửi duyệt.', 'error'); return { ok: false }; }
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
    const sheets = visibleSheets(state.month), total = totalsOf(sheets), previousMonth = shiftMonth(state.month, -1), previous = totalsOf(visibleSheets(previousMonth));
    const comparison = key => previous[key] ? `So ${monthLabel(previousMonth)}: ${number((total[key] - previous[key]) / previous[key] * 100)}%` : `Chưa có số so sánh tháng ${monthLabel(previousMonth)}`;
    const max = Math.max(1, ...sheets.map(s => num(s.totals?.net)));
    const lines = sheets.flatMap(s => arr(s.lines));
    const employerInsurance = lines.reduce((s, l) => s + num(l.insurance?.dn?.total), 0);
    header('TỔNG QUAN BẢNG LƯƠNG', { search: false, right: `<a class="button primary" href="#/${pathFor('ky-luong')}">Mở kỳ lương</a>` });
    mount(`${closedBanner()}${metrics([
      { label: 'Tổng thu nhập', value: money(total.gross), hint: comparison('gross') }, { label: 'Thực lĩnh', value: money(total.net), hint: comparison('net') },
      { label: 'Chi phí doanh nghiệp', value: money(total.employerCost), hint: comparison('employerCost') }, { label: 'Số nhân sự', value: number(total.headcount), hint: `${sheets.length} bảng lương trong phạm vi được xem` }
    ])}<div class="bl-dashboard"><section class="bl-panel"><h3>Thực lĩnh theo khối</h3>${sheets.map(s => `<a class="bl-bar-row" href="#/${pathFor(`ky-luong/${encodeURIComponent(s.id)}`, s.month)}"><span>${esc(s.name)}</span><meter min="0" max="${max}" value="${Math.max(0, num(s.totals?.net))}" aria-label="Thực lĩnh ${esc(s.name)}"></meter><strong class="bl-number">${esc(money(s.totals?.net))}</strong></a>`).join('') || ui.empty('Chưa có bảng lương tháng này')}</section><section class="bl-panel"><h3>Thuế & bảo hiểm phải nộp</h3><div class="bl-facts bl-facts-column"><span>Thuế TNCN<b class="bl-number">${esc(money(total.tax))}</b></span><span>Bảo hiểm người lao động<b class="bl-number">${esc(money(total.insNV))}</b></span><span>BH & KPCĐ doanh nghiệp<b class="bl-number">${esc(money(employerInsurance))}</b></span><span>Tổng thuế, bảo hiểm & KPCĐ<b class="bl-number">${esc(money(total.tax + total.insNV + employerInsurance))}</b></span></div></section><section class="bl-panel bl-span-all"><h3>Tiến độ duyệt & chi lương</h3>${sheets.map(s => `<div class="bl-progress-row"><a href="#/${pathFor(`ky-luong/${encodeURIComponent(s.id)}`, s.month)}"><strong>${esc(s.name)}</strong></a>${badge(s.status)}${approvalHTML(s)}<div>${sheetActions(s)}</div></div>`).join('') || ui.empty('Chưa có tiến trình phê duyệt')}</section></div>`);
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
      tbody.innerHTML = alerts.filter(matches).map(a => `<tr data-bl-sheet="${esc(a.sheet?.id || '')}" data-bl-employee="${esc(a.line?.employeeId || '')}"><td>${a.line ? `<strong>${esc(person(a.line.employeeId).name || a.line.employeeId)}</strong><small class="bl-muted">${esc(person(a.line.employeeId).code || '')} · ${esc(department(person(a.line.employeeId).departmentId))}</small>` : esc(a.sheet?.name)}</td><td>${esc(a.detail)}</td><td>${esc(a.sheet?.name || 'Chưa có bảng lương')}</td><td class="bl-pin-actions"><div class="bl-actions">${a.sheet ? a.line ? button('payslip', 'Xem phiếu lương', 'eye') : button('approval', 'Mở quy trình duyệt', 'approve') : '<span class="bl-muted">Tạo kỳ lương để xử lý</span>'}${a.sheet ? button('open-sheet', 'Mở bảng lương', 'file') : ''}</div></td></tr>`).join('') || '<tr><td colspan="4">Không có cảnh báo phù hợp.</td></tr>';
    };
    header('CẢNH BÁO BẢNG LƯƠNG', { count: alerts.length, onSearch: renderRows, right: textButton('refresh', 'Tải lại') });
    mount(`<p class="bl-muted">Kiểm tra dữ liệu trước khi gửi duyệt. Bảng lương chờ từ 3 ngày được nhắc xử lý.</p><div class="bl-scroll"><table class="bl-table"><thead><tr><th>Nhân sự / Bảng lương</th><th>Nội dung cần kiểm tra</th><th>Khối / Bảng lương</th><th class="bl-pin-actions">THAO TÁC</th></tr></thead><tbody data-bl-alert-body></tbody></table></div>`); renderRows();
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
      const templates = H.bangLuong?.templates?.() || {};
      mount(`<section class="bl-panel"><h2>Mẫu bảng lương</h2><p class="bl-muted">Bật/tắt cột chuẩn, thêm cột nhập tay thu nhập hoặc khấu trừ. Khoán, 3P/KPI/doanh số dùng phần cố định của mẫu lương tháng trong pha 2.</p><div class="bl-template-cards">${['thang', 'cong-nhat'].map(k => `<article class="bl-panel" data-bl-kind="${k}"><h3>${k === 'thang' ? 'Lương tháng' : 'Lương công nhật'}</h3><p>${arr(templates[k]?.columns).filter(c => c.visible !== false).length} cột chuẩn đang hiện · ${arr(templates[k]?.custom).length} cột nhập tay</p><div class="bl-actions">${textButton('view-template', 'Xem mẫu')}${textButton('edit-template', 'Chỉnh sửa mẫu', true)}</div></article>`).join('')}</div><p><a href="#/ho-so/cai-dat/danh-muc/loai_phu_cap">Danh mục phụ cấp →</a></p></section>`);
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
  function openTemplate(kind, edit = false) {
    const original = clone(H.bangLuong?.templates?.()?.[kind] || { columns: H.bangLuong?.COLUMNS || fallbackColumns, custom: [] });
    const view = ui.recordPopup({ size: 'xl', title: 'MẪU BẢNG LƯƠNG' }); let custom = [];
    function readCustom() {
      custom = $$('[data-bl-custom-row]', view.body).map((row, i) => ({
        ...custom[i], label: $('[data-bl-custom-label]', row).value.trim(), kind: $('[data-bl-custom-kind]', row).value,
        taxable: $('[data-bl-custom-tax]', row).checked, insurance: $('[data-bl-custom-ins]', row).checked
      }));
    }
    function customRows(editing) {
      $('[data-bl-custom-body]', view.body).innerHTML = custom.map((c, i) => `<tr data-bl-custom-row="${i}"><td><input type="text" data-bl-custom-label aria-label="Tên cột ${i + 1}" value="${esc(c.label || '')}" ${editing ? '' : 'disabled'}><small class="bl-muted">${esc(c.key)}</small></td><td><select data-bl-custom-kind aria-label="Loại khoản ${i + 1}" ${editing ? '' : 'disabled'}><option value="thu-nhap" ${c.kind !== 'khau-tru' ? 'selected' : ''}>Thu nhập</option><option value="khau-tru" ${c.kind === 'khau-tru' ? 'selected' : ''}>Khấu trừ</option></select></td><td><input type="checkbox" data-bl-custom-tax aria-label="Chịu thuế cột ${i + 1}" ${c.taxable ? 'checked' : ''} ${editing ? '' : 'disabled'}></td><td><input type="checkbox" data-bl-custom-ins aria-label="Đóng bảo hiểm cột ${i + 1}" ${c.insurance ? 'checked' : ''} ${editing ? '' : 'disabled'}></td><td>${button('custom-remove', 'Bỏ cột nhập tay', 'trash', !editing, 'bl-negative')}</td></tr>`).join('');
    }
    function draw(editing) {
      custom = clone(arr(original.custom));
      view.setTitle(`MẪU BẢNG LƯƠNG · ${kind === 'cong-nhat' ? 'CÔNG NHẬT' : 'LƯƠNG THÁNG'}`);
      view.setBack(editing ? { label: 'Quay lại xem mẫu', onClick: () => draw(false) } : null);
      view.setContent(`<section class="bl-panel"><h3>Cột chuẩn</h3><p class="bl-muted">Mã, Nhân sự, Thực lĩnh và Thao tác luôn được giữ trên bảng.</p><div class="bl-standard-columns">${groups.map(g => `<fieldset><legend>${g.label}</legend>${arr(original.columns).filter(c => c.group === g.key || (!c.group && (H.bangLuong?.COLUMNS || fallbackColumns).find(x => x.key === c.key)?.group === g.key)).map(c => `<label><input type="checkbox" data-bl-standard="${esc(c.key)}" ${c.visible !== false || c.key === 'net' ? 'checked' : ''} ${!editing || c.key === 'net' ? 'disabled' : ''}>${esc(c.label || c.key)}</label>`).join('')}</fieldset>`).join('')}</div></section><section class="bl-panel"><div class="bl-section-header"><h3>Cột nhập tay</h3>${editing ? textButton('custom-add', 'Thêm cột') : ''}</div><p class="bl-muted">Nhập số tiền theo nhân sự trong popup Điều chỉnh. Cờ thuế và bảo hiểm áp dụng cho khoản thu nhập. Sau khi đổi mẫu, tính lại bảng chưa gửi duyệt để cập nhật.</p><div class="bl-scroll"><table class="bl-table bl-editor-table"><thead><tr><th>Tên cột</th><th>Loại khoản</th><th>Chịu thuế</th><th>Đóng BH</th><th>THAO TÁC</th></tr></thead><tbody data-bl-custom-body></tbody></table></div></section>`);
      customRows(editing);
      view.setFooter(textButton('template-close', 'Đóng'), textButton(editing ? 'template-save' : 'template-edit', editing ? 'Lưu mẫu bảng lương' : 'Chỉnh sửa mẫu', true));
    }
    view.el.addEventListener('click', safe(async e => {
      const btn = e.target.closest('[data-bl-action]'); if (!btn || btn.disabled) return;
      const action = btn.dataset.blAction;
      if (action === 'template-close') view.close();
      if (action === 'template-edit') draw(true);
      if (action === 'custom-add') { readCustom(); custom.push({ key: `c_${Date.now().toString(36)}_${custom.length}`, label: '', kind: 'thu-nhap', taxable: true, insurance: false }); customRows(true); }
      if (action === 'custom-remove') { readCustom(); custom.splice(Number(btn.closest('[data-bl-custom-row]').dataset.blCustomRow), 1); customRows(true); }
      if (action !== 'template-save') return;
      readCustom();
      if (custom.some(c => !c.label)) { ui.toast('Vui lòng đặt tên cho tất cả cột nhập tay.', 'error'); return; }
      if (new Set(custom.map(c => u.fold(c.label))).size !== custom.length) { ui.toast('Tên các cột nhập tay phải khác nhau.', 'error'); return; }
      const columns = arr(original.columns).map(c => { const input = $$('[data-bl-standard]', view.body).find(x => x.dataset.blStandard === c.key); return { ...c, visible: c.key === 'net' || (input ? input.checked : c.visible !== false) }; });
      const data = { columns, custom: custom.map(c => ({ ...c, taxable: c.kind === 'thu-nhap' && c.taxable, insurance: c.kind === 'thu-nhap' && c.insurance })) };
      btn.disabled = true;
      const out = await write('saveTemplate', () => H.bangLuong?.saveTemplate?.(kind, data), 'Đã lưu mẫu bảng lương.');
      if (out.ok) { view.close(); refreshPage(); } else btn.disabled = false;
    }));
    draw(edit);
  }

  function refreshPage() {
    const renderers = { 'ky-luong': periodPage, detail: detailPage, 'phieu-cua-toi': myPayslipsPage, 'tong-quan': overviewPage, 'canh-bao': alertsPage };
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
      } else refreshPage();
      return;
    }
    const rowHit = !e.target.closest('[data-bl-action], button, a, input, select, textarea, label') && e.target.closest('.bl-matrix tbody tr[data-bl-employee]');
    if (rowHit && state.sheetId) { openPayslip(state.sheetId, rowHit.dataset.blEmployee, 'view'); return; }
    const btn = e.target.closest('[data-bl-action]'); if (!btn || btn.disabled) return;
    const action = btn.dataset.blAction;
    const id = btn.closest('[data-bl-sheet]')?.dataset.blSheet || state.sheetId;
    const employeeId = btn.closest('[data-bl-employee]')?.dataset.blEmployee;
    if (action === 'refresh') { refreshPage(); return; }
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
      if (!sheet || !H.bangLuong?.canSee?.(sheet) || !released(sheet)) { ui.toast('Cần quyền xem và bảng đã duyệt để xuất file ngân hàng.', 'error'); return; }
      if (!requireAPI(ui.main(), ['bankRows'])) return;
      const rows = arr(H.bangLuong?.bankRows?.(id));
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
    if (action === 'view-template' || action === 'edit-template') openTemplate(btn.closest('[data-bl-kind]')?.dataset.blKind, action === 'edit-template');
  }
  function routePage(page, ctx = {}) {
    try {
      state.page = page; state.search = ''; state.tab = 'all'; state.sheetId = ctx.params?.sheetId || '';
      if (!page.startsWith('cai-dat/')) {
        ui.setHeader({ title: page === 'phieu-cua-toi' ? 'PHIẾU LƯƠNG CỦA TÔI' : 'BẢNG LƯƠNG' });
        if (!requireAPI(ui.main(), ['months', 'sheets', 'canSee'])) return;
        if (page !== 'phieu-cua-toi' && !canWorkspace()) { H.replace('bang-luong/phieu-cua-toi'); return; }
        const sheet = page === 'detail' ? H.bangLuong?.sheet?.(state.sheetId) : null;
        syncMonth(page === 'detail' ? `ky-luong/${encodeURIComponent(state.sheetId)}` : page, ctx.query, sheet?.month);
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
        ...(workspace ? [{ id: 'canh-bao', label: 'Cảnh báo', icon: 'alert', path: 'bang-luong/canh-bao' }] : [])
      ];
    },
    settings: {
      backPath: 'bang-luong/ky-luong', defaultPath: 'bang-luong/cai-dat/tham-so',
      tree: () => [{ id: 'bl-settings', label: 'Cài đặt bảng lương', icon: 'settings', hrOnly: true, expanded: true, children: [
        { label: 'Tham số pháp lý', path: 'bang-luong/cai-dat/tham-so' },
        { label: 'Khối & quy trình duyệt', path: 'bang-luong/cai-dat/khoi-duyet' },
        { label: 'Mẫu bảng lương', path: 'bang-luong/cai-dat/mau-bang-luong' },
        { label: 'Danh mục phụ cấp', path: 'ho-so/cai-dat/danh-muc/loai_phu_cap' }
      ] }]
    },
    routes: {
      'tong-quan': ctx => routePage('tong-quan', ctx), 'ky-luong': ctx => routePage('ky-luong', ctx),
      'ky-luong/:sheetId': ctx => routePage('detail', ctx), 'phieu-cua-toi': ctx => routePage('phieu-cua-toi', ctx),
      'canh-bao': ctx => routePage('canh-bao', ctx), 'cai-dat': () => H.replace('bang-luong/cai-dat/tham-so'),
      'cai-dat/tham-so': ctx => routePage('cai-dat/tham-so', ctx), 'cai-dat/khoi-duyet': ctx => routePage('cai-dat/khoi-duyet', ctx),
      'cai-dat/mau-bang-luong': ctx => routePage('cai-dat/mau-bang-luong', ctx)
    }
  });
})(window);
