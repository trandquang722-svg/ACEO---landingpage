/** Hồ sơ nhân sự ACEO — buildless module. All writes go through HRM.store.
 * Extensions: employees.{cccd,passportNumber,passportIssuerId,certificates,procedures,workHistory,terminationDate};
 * decisions.{formId,history,approvedAt,appliedAt,before,after}; settings.hoSo.*.
 * Public, DOM-free business helpers are exposed at HRM.hoSo for integration checks.
 */
(function (window) {
  'use strict';
  const H = window.HRM;
  if (!H) return;
  const { store, ui, util: u, session } = H;
  const { esc, arr, clone } = u;
  const $ = (s, root = ui.main()) => root.querySelector(s);
  const $$ = (s, root = ui.main()) => Array.from(root.querySelectorAll(s));
  const person = id => store.get('employees', id);
  const cat = key => store.catalog(key);
  const lookup = (key, id) => cat(key).find(r => r.id === id);
  const name = (key, id) => lookup(key, id)?.name || '—';
  const opts = key => cat(key).filter(r => r.active !== false).map(r => ({ value: r.id, label: r.name }));
  const employeeOptions = () => store.list('employees').map(e => ({ value: e.id, label: `${e.code} · ${e.name}` }));
  const employeeStatuses = { 'thu-viec': 'Thử việc', 'chinh-thuc': 'Chính thức', 'nghi-viec': 'Nghỉ việc' };
  const contractStatuses = { nhap: 'Bản nháp', 'hieu-luc': 'Hiệu lực', 'het-han': 'Hết hạn', 'cham-dut': 'Chấm dứt' };
  const kinds = {
    'khen-thuong': { label: 'Khen thưởng', catalog: 'hinh_thuc_khen_thuong' },
    'ky-luat': { label: 'Kỷ luật', catalog: 'hinh_thuc_ky_luat' },
    'dieu-chuyen': { label: 'Điều chuyển', catalog: 'ly_do_dieu_chuyen' },
    'tiep-nhan': { label: 'Tiếp nhận', catalog: 'ly_do_tiep_nhan' },
    'bo-nhiem': { label: 'Bổ nhiệm', catalog: 'ly_do_bo_nhiem' },
    'mien-nhiem': { label: 'Miễn nhiệm', catalog: 'ly_do_mien_nhiem' },
    'cham-dut-hdld': { label: 'Chấm dứt HĐLĐ', catalog: 'ly_do_cham_dut_hdld' }
  };
  const labels = {
    vi_tri_cong_viec: 'Vị trí công việc', chuc_vu: 'Chức vụ', noi_lam_viec: 'Nơi làm việc', phong_ban: 'Phòng ban',
    loai_chung_chi: 'Loại chứng chỉ', loai_lao_dong: 'Loại lao động', lich_su_cong_viec: 'Lịch sử công việc',
    thu_tuc_tiep_nhan: 'Thủ tục tiếp nhận', thu_tuc_thoi_viec: 'Thủ tục thôi việc', luong_toi_thieu_vung: 'Lương tối thiểu vùng',
    noi_cap_ho_chieu: 'Nơi cấp hộ chiếu', trinh_do_hoc_van: 'Trình độ học vấn', loai_hop_dong: 'Loại hợp đồng lao động',
    loai_phu_cap: 'Loại phụ cấp', hinh_thuc_luong: 'Hình thức lương', ngach_bac_luong: 'Ngạch bậc lương',
    hinh_thuc_khen_thuong: 'Hình thức khen thưởng', hinh_thuc_ky_luat: 'Hình thức kỷ luật',
    ly_do_dieu_chuyen: 'Lý do điều chuyển', ly_do_tiep_nhan: 'Lý do tiếp nhận', ly_do_bo_nhiem: 'Lý do bổ nhiệm',
    ly_do_mien_nhiem: 'Lý do miễn nhiệm', ly_do_cham_dut_hdld: 'Lý do chấm dứt HĐLĐ'
  };
  H.catalogLabels = { ...H.catalogLabels, ...labels };
  const definitions = {
    employee: [
      { key: 'codePrefix', label: 'Tiền tố mã nhân sự', control: 'text', default: 'NV' },
      { key: 'codeDigits', label: 'Độ dài phần số (1–10)', control: 'number', min: 1, max: 10, default: 3 },
      { key: 'requireCCCD', label: 'Bắt buộc CCCD', control: 'toggle', default: false },
      { key: 'requireEmail', label: 'Bắt buộc email', control: 'toggle', default: true },
      { key: 'selfEdit', label: 'Cho nhân viên tự sửa hồ sơ', control: 'toggle', default: false, description: 'Chỉ sửa thông tin cá nhân của chính mình; thông tin công việc do HR quản lý.' },
      { key: 'birthdayReminder', label: 'Nhắc sinh nhật', control: 'toggle', default: true, description: 'Hiện danh sách sinh nhật tháng này ở tổng quan.' }
    ],
    contract: [
      { key: 'codePrefix', label: 'Tiền tố số hợp đồng', control: 'text', default: 'HĐ' },
      { key: 'expiryDays', label: 'Nhắc trước hết hạn (ngày)', control: 'number', default: 30 },
      { key: 'salaryBase', label: 'Lương cơ sở cho ngạch bậc (VNĐ)', control: 'number', default: 2340000, description: 'Giá trị minh hoạ; dùng để gợi ý lương = hệ số × lương cơ sở.' },
      { key: 'editActive', label: 'Cho phép sửa hợp đồng đã hiệu lực', control: 'toggle', default: false }
    ],
    decision: [
      ...Object.entries(kinds).map(([key, k]) => ({ key: `prefix_${key}`, label: `Tiền tố QĐ ${k.label.toLowerCase()}`, control: 'text', default: 'QĐ' })),
      { key: 'requireApproval', label: 'Bắt buộc duyệt trước khi hiệu lực', control: 'toggle', default: true, description: 'Khi tắt, HR có thể phát hành trực tiếp từ bản nháp. Biến động áp dụng từ ngày hiệu lực.' },
      { key: 'defaultSigner', label: 'Người ký mặc định', control: 'select', options: employeeOptions(), default: '' }
    ]
  };
  function settings(group) {
    return Object.fromEntries(definitions[group].map(d => [d.key, store.setting(`hoSo.${group}.${d.key}`, d.default)]));
  }
  const regions = ['Vùng I', 'Vùng II', 'Vùng III', 'Vùng IV'];
  function ensureDefaults() {
    store.transaction(() => {
      if (!Array.isArray(store.data.catalogs.lich_su_cong_viec)) Object.entries(kinds).forEach(([kind, k]) => store.insert('catalogs.lich_su_cong_viec', { id: `HSBD-${kind}`, code: kind.toUpperCase(), name: k.label, kind, active: true }));
      if (store.setting('hoSo.salaryPermissions') === undefined) store.saveSetting('hoSo.salaryPermissions', [{ subject: 'role:hr', departments: ['*'] }]);
      if (store.setting('hoSo.workplaceRegions') === undefined) store.saveSetting('hoSo.workplaceRegions', Object.fromEntries(cat('noi_lam_viec').map(w => [w.id, regions[0]])));
    });
  }
  const canSeeEmployee = e => !!e && (session.isHR || e.id === session.employeeId || (session.isManager && (e.departmentId === session.employee.departmentId || e.managerId === session.employeeId)));
  const visibleEmployees = () => store.list('employees').filter(canSeeEmployee);
  function canSeeSalary(employeeId) {
    const e = person(employeeId);
    if (!e || !canSeeEmployee(e)) return false;
    return arr(store.setting('hoSo.salaryPermissions', [{ subject: 'role:hr', departments: ['*'] }])).some(r =>
      [session.employeeId, `person:${session.employeeId}`, `role:${session.role}`].includes(r.subject) &&
      (arr(r.departments).includes('*') || arr(r.departments).includes(e.departmentId)));
  }
  const canEditEmployee = e => session.isHR || (e?.id === session.employeeId && settings('employee').selfEdit);
  function nextCode(collection, prefix, digits = 3, year = false) {
    const start = `${String(prefix || (collection === 'employees' ? 'NV' : collection === 'contracts' ? 'HĐ' : 'QĐ')).trim()}${year ? `-${u.today().slice(0, 4)}-` : ''}`;
    const n = store.list(collection).filter(r => String(r.code).startsWith(start)).reduce((max, r) => Math.max(max, Number(String(r.code).slice(start.length)) || 0), 0) + 1;
    return start + String(n).padStart(Math.min(10, Math.max(1, Number(digits) || 3)), '0');
  }
  const validDate = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s)) && u.iso(u.day(s)) === s;
  // Inclusive term: the day before the month anniversary, clamped to a valid calendar date.
  function contractEndDate(startDate, months) {
    if (!validDate(startDate) || months === null || months === '' || months === undefined) return null;
    if (!Number.isInteger(Number(months)) || Number(months) <= 0) return null;
    const [y, m, d] = startDate.split('-').map(Number);
    const target = new Date(y, m - 1 + Number(months), 1, 12);
    const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0, 12).getDate();
    target.setDate(Math.min(d, lastDay));
    return u.addDays(u.iso(target), -1);
  }
  function minimumSalary(employeeId, date = u.today()) {
    const e = person(employeeId), workplace = lookup('noi_lam_viec', e?.workplaceId);
    const region = store.setting('hoSo.workplaceRegions', {})[e?.workplaceId] || workplace?.region;
    const row = cat('luong_toi_thieu_vung').filter(r => r.active !== false && r.region === region && r.effectiveFrom <= date).sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom))[0];
    return { region, amount: Number(row?.amount || 0), row };
  }
  function checkMinimumSalary(contract) {
    const min = minimumSalary(contract.employeeId, contract.startDate);
    if (!min.row || !Number.isFinite(min.amount) || min.amount <= 0) return { ...min, ok: false, error: 'Chưa có mức lương tối thiểu có hiệu lực cho nơi làm việc. HR cần gán vùng và cấu hình mức lương.' };
    const ok = Number.isFinite(Number(contract.baseSalary)) && Number(contract.baseSalary) >= min.amount;
    return { ...min, ok, error: ok ? '' : `Lương cơ bản phải từ ${u.money(min.amount)} (${min.region}, số liệu minh hoạ).` };
  }
  function contractState(c, date = u.today()) {
    if (['nhap', 'cham-dut'].includes(c.status)) return c.status;
    return c.endDate && c.endDate < date ? 'het-han' : c.status;
  }
  function expiring(c, days = 30, date = u.today()) {
    return c.status === 'hieu-luc' && c.startDate <= date && !!c.endDate && u.diffDays(c.endDate, date) >= 0 && u.diffDays(c.endDate, date) <= days;
  }
  function procedureSnapshot(key, catalogId) {
    const row = lookup(key, catalogId) || cat(key).find(r => r.active !== false);
    return row ? { catalogId: row.id, name: row.name, startedAt: new Date().toISOString(), steps: arr(row.steps).map(label => ({ label, done: false })) } : { name: labels[key], steps: [] };
  }
  function startProcedure(employeeId, key, catalogId) {
    if (!session.isHR || !person(employeeId) || !['thu_tuc_tiep_nhan', 'thu_tuc_thoi_viec'].includes(key)) return false;
    const procedures = clone(person(employeeId).procedures || {});
    procedures[key] = procedureSnapshot(key, catalogId);
    store.update('employees', employeeId, { procedures });
    return true;
  }
  function decisionValidation(d) {
    const errors = {};
    if (!kinds[d.kind]) errors.kind = 'Loại quyết định không hợp lệ.';
    if (!person(d.employeeId)) errors.employeeId = 'Chọn nhân sự.';
    if (!validDate(d.effectiveDate)) errors.effectiveDate = 'Ngày hiệu lực không hợp lệ.';
    if (!person(d.signerId)) errors.signerId = 'Chọn người ký.';
    if (!lookup(kinds[d.kind]?.catalog || '', d.reasonId)) errors.reasonId = 'Chọn lý do / hình thức trong danh mục.';
    if (d.kind === 'dieu-chuyen' && !lookup('phong_ban', d.toDepartmentId)) errors.toDepartmentId = 'Chọn phòng ban mới.';
    if (d.toDepartmentId && !lookup('phong_ban', d.toDepartmentId)) errors.toDepartmentId = 'Phòng ban không tồn tại.';
    if (d.toTitleId && !lookup('chuc_vu', d.toTitleId)) errors.toTitleId = 'Chức vụ không tồn tại.';
    if (['bo-nhiem', 'mien-nhiem'].includes(d.kind) && !lookup('chuc_vu', d.toTitleId)) errors.toTitleId = 'Chọn chức vụ sau quyết định.';
    if (['khen-thuong', 'ky-luat'].includes(d.kind) && (!Number.isFinite(Number(d.amount)) || Number(d.amount) < 0)) errors.amount = 'Số tiền phải không âm.';
    if (!String(d.content || '').trim()) errors.content = 'Nhập nội dung quyết định.';
    return errors;
  }
  // This internal operation runs inside a store transaction, including status and history.
  function applyDecisionRecord(d, date) {
    if (d.appliedAt || d.status !== 'da-duyet' || d.effectiveDate > date) return false;
    const e = person(d.employeeId);
    if (!e) return false;
    const before = { departmentId: e.departmentId, titleId: e.titleId, status: e.status, workplaceId: e.workplaceId, positionId: e.positionId };
    const patch = {};
    if (d.kind === 'dieu-chuyen') patch.departmentId = d.toDepartmentId;
    if (['bo-nhiem', 'mien-nhiem'].includes(d.kind)) patch.titleId = d.toTitleId;
    if (d.kind === 'tiep-nhan') {
      patch.status = 'chinh-thuc'; patch.terminationDate = null;
      if (d.toDepartmentId) patch.departmentId = d.toDepartmentId;
      if (d.toTitleId) patch.titleId = d.toTitleId;
    }
    if (d.kind === 'cham-dut-hdld') {
      patch.status = 'nghi-viec'; patch.terminationDate = d.effectiveDate;
      if (!e.procedures?.thu_tuc_thoi_viec) patch.procedures = { ...clone(e.procedures || {}), thu_tuc_thoi_viec: procedureSnapshot('thu_tuc_thoi_viec', d.procedureId) };
      store.list('contracts').filter(c => c.employeeId === e.id && c.status === 'hieu-luc' && (!c.endDate || c.endDate >= d.effectiveDate)).forEach(c => store.update('contracts', c.id, { status: 'cham-dut', terminatedAt: d.effectiveDate, terminationDecisionId: d.id }));
    }
    const after = { ...before, ...patch }; delete after.procedures;
    const at = new Date().toISOString();
    const variation = cat('lich_su_cong_viec').find(r => r.kind === d.kind && r.active !== false);
    const entry = { decisionId: d.id, kind: d.kind, variationTypeId: variation?.id || null, at: d.effectiveDate, by: d.approvedBy || session.employeeId, action: variation?.name || kinds[d.kind].label, note: `${d.code} · ${d.content}`, before, after };
    store.update('employees', e.id, { ...patch, workHistory: [...arr(e.workHistory).filter(h => h.decisionId !== d.id), entry] });
    store.update('decisions', d.id, { appliedAt: at, before, after, history: [...arr(d.history), { at, by: d.approvedBy || session.employeeId, action: 'Áp dụng biến động vào hồ sơ', note: kinds[d.kind].label }] });
    return true;
  }
  function transitionDecision(id, target, note = '', date = u.today()) {
    const d = store.get('decisions', id);
    if (!session.isHR) return { error: 'Cần quyền HR / Quản trị.' };
    if (!d) return { error: 'Không tìm thấy quyết định.' };
    const allowed = { nhap: ['cho-duyet', 'huy', ...(settings('decision').requireApproval ? [] : ['da-duyet'])], 'cho-duyet': ['da-duyet', 'huy'], 'da-duyet': d.managedByHoSo && !d.appliedAt && d.effectiveDate > date ? ['huy'] : [], huy: [] };
    if (!arr(allowed[d.status]).includes(target)) return { error: 'Trạng thái hiện tại không cho phép thao tác này.' };
    if (target !== 'huy') {
      const errors = decisionValidation(d);
      if (Object.keys(errors).length) return { error: Object.values(errors).join(' ') };
    }
    store.transaction(() => {
      const at = new Date().toISOString();
      store.update('decisions', id, { status: target, ...(target === 'da-duyet' ? { approvedAt: at, approvedBy: session.employeeId, managedByHoSo: true } : {}), history: [...arr(d.history), { at, by: session.employeeId, action: ({ 'cho-duyet': 'Gửi duyệt', 'da-duyet': 'Duyệt quyết định', huy: 'Huỷ quyết định' })[target], note }] });
      if (target === 'da-duyet') applyDecisionRecord(d, date);
    });
    return { record: d, scheduled: target === 'da-duyet' && !d.appliedAt };
  }
  function processDueDecisions(date = u.today()) {
    let count = 0;
    store.transaction(() => store.list('decisions').filter(d => d.managedByHoSo && d.status === 'da-duyet' && !d.appliedAt && d.effectiveDate <= date).sort((a, b) => a.effectiveDate.localeCompare(b.effectiveDate)).forEach(d => {
      if (!Object.keys(decisionValidation(d)).length && applyDecisionRecord(d, date)) count++;
    }));
    return count;
  }
  function denied(message = 'Cần quyền HR / Quản trị') { ui.main().innerHTML = ui.empty(message); }
  function fail(error) { ui.toast(error, 'error'); }
  function refresh() { H.refresh(); if (typeof document !== 'undefined' && currentRender) currentRender(); }
  let currentRender = null;
  function page(render) {
    ensureDefaults(); processDueDecisions(); currentRender = render; render();
  }
  function selectField(name, label, key, required = false) { return { name, label, type: 'select', options: opts(key), required }; }
  function action(label, key, primary = false) { return `<button class="button ${primary ? 'primary' : ''}" type="button" data-hs-${key}>${esc(label)}</button>`; }
  function formDialog(title, fields, values, onSave) {
    const view = ui.drawer({ title, footer: action('Đóng', 'cancel') + action('Lưu', 'save', true) });
    const form = ui.formBuilder(view.body, fields, values);
    $('[data-hs-cancel]', view.el).onclick = view.close;
    $('[data-hs-save]', view.el).onclick = () => {
      const errors = form.validate();
      onSave(form.values(), errors, view, form);
      form.errors(errors);
    };
    return { view, form };
  }
  // Separate formBuilder instances keep repeated rows outside the primary <form>.
  function repeatedRows(container, title, fields, initial, defaults = {}, onChange) {
    let rows = arr(initial).map(r => ({ ...r })), forms = [];
    const read = () => forms.map(f => f.values());
    function render() {
      container.innerHTML = `<div class="hs-section-title"><h3>${esc(title)}</h3>${action('Thêm dòng', 'add-row')}</div><div data-hs-rows></div><p class="field-error" data-hs-row-error role="alert"></p>`;
      forms = rows.map((row, i) => {
        const el = document.createElement('div'); el.className = 'hs-repeat-row';
        el.innerHTML = '<div data-hs-row-form></div><button type="button" class="icon-button" data-hs-remove aria-label="Xoá dòng">' + ui.icon('trash') + '</button>';
        $('[data-hs-rows]', container).append(el);
        const form = ui.formBuilder($('[data-hs-row-form]', el), fields, row);
        $('[data-hs-remove]', el).onclick = () => { rows = read(); rows.splice(i, 1); render(); onChange?.(); };
        form.el.addEventListener('change', e => onChange?.(form, e));
        return form;
      });
      $('[data-hs-add-row]', container).onclick = () => { rows = read(); rows.push(clone(defaults)); render(); onChange?.(); };
    }
    render();
    return { values: read, validate() { return forms.reduce((bad, f) => Object.keys(f.validate()).length > 0 || bad, false); }, error(message) { $('[data-hs-row-error]', container).textContent = message || ''; } };
  }
  const privateFields = ['name', 'gender', 'dob', 'phone', 'email', 'cccd', 'cccdDate', 'cccdPlace', 'passportNumber', 'passportIssuerId', 'educationId', 'address'];
  function employeeFields() {
    const s = settings('employee');
    return [
      { name: 'code', label: 'Mã nhân sự', required: true }, { name: 'name', label: 'Họ tên', required: true },
      { name: 'gender', label: 'Giới tính', type: 'select', options: ['Nam', 'Nữ'] }, { name: 'dob', label: 'Ngày sinh', type: 'date' },
      { name: 'phone', label: 'Điện thoại', type: 'tel' }, { name: 'email', label: 'Email', type: 'email', required: s.requireEmail },
      { name: 'cccd', label: 'CCCD', required: s.requireCCCD }, { name: 'cccdDate', label: 'Ngày cấp CCCD', type: 'date' },
      { name: 'cccdPlace', label: 'Nơi cấp CCCD' }, { name: 'passportNumber', label: 'Số hộ chiếu' },
      selectField('passportIssuerId', 'Nơi cấp hộ chiếu', 'noi_cap_ho_chieu'), selectField('educationId', 'Trình độ học vấn', 'trinh_do_hoc_van'),
      { name: 'address', label: 'Địa chỉ', full: true },
      selectField('departmentId', 'Phòng ban', 'phong_ban', true), selectField('positionId', 'Vị trí công việc', 'vi_tri_cong_viec', true),
      selectField('titleId', 'Chức vụ', 'chuc_vu', true), selectField('workplaceId', 'Nơi làm việc', 'noi_lam_viec', true),
      selectField('laborTypeId', 'Loại lao động', 'loai_lao_dong', true),
      { name: 'managerId', label: 'Quản lý trực tiếp', type: 'select', options: employeeOptions() },
      { name: 'startDate', label: 'Ngày vào làm', type: 'date', required: true },
      { name: 'status', label: 'Trạng thái', type: 'select', options: Object.entries(employeeStatuses).map(([value, label]) => ({ value, label })), required: true },
      { name: 'leaveQuota', label: 'Quỹ phép còn lại (ngày)', type: 'number', min: 0, default: 12 },
      { name: 'avatarColor', label: 'Màu avatar', type: 'color', default: '#6A4BEA' }
    ];
  }
  function employeeForm(record, onboarding = false) {
    if (!canEditEmployee(record) || (!record && !session.isHR)) return fail('Bạn không có quyền sửa hồ sơ này.');
    const s = settings('employee'), personal = !session.isHR;
    const fields = employeeFields().filter(f => !personal || privateFields.includes(f.name));
    const values = record || { code: nextCode('employees', s.codePrefix, s.codeDigits), startDate: u.today(), status: 'thu-viec', leaveQuota: 0, avatarColor: '#6A4BEA' };
    if (onboarding && !personal) fields.push(selectField('procedureId', 'Mẫu thủ tục tiếp nhận', 'thu_tuc_tiep_nhan', true));
    const dialog = formDialog(record ? 'Chỉnh sửa hồ sơ nhân sự' : onboarding ? 'Tiếp nhận nhân sự' : 'Thêm nhân sự', fields, { ...values, procedureId: cat('thu_tuc_tiep_nhan').find(r => r.active !== false)?.id }, (v, errors, view) => {
      Object.keys(v).forEach(k => { if (typeof v[k] === 'string') v[k] = v[k].trim(); });
      if (!v.name) errors.name = 'Nhập họ tên.';
      if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errors.email = 'Email không hợp lệ.';
      if (v.cccd && !/^\d{12}$/.test(v.cccd)) errors.cccd = 'CCCD gồm 12 chữ số.';
      if (v.cccd && store.list('employees').some(e => e.id !== record?.id && e.cccd === v.cccd)) errors.cccd = 'CCCD đã được sử dụng.';
      if (!personal && store.list('employees').some(e => e.id !== record?.id && u.fold(e.code) === u.fold(v.code))) errors.code = 'Mã nhân sự đã tồn tại.';
      if (v.dob && v.dob >= u.today()) errors.dob = 'Ngày sinh phải trước hôm nay.';
      if (v.managerId && v.managerId === record?.id) errors.managerId = 'Không thể tự quản lý chính mình.';
      if (!personal) {
        [['departmentId', 'phong_ban'], ['positionId', 'vi_tri_cong_viec'], ['titleId', 'chuc_vu'], ['workplaceId', 'noi_lam_viec'], ['laborTypeId', 'loai_lao_dong']].forEach(([field, key]) => { if (!lookup(key, v[field])) errors[field] = 'Chọn giá trị trong danh mục.'; });
        if (!validDate(v.startDate)) errors.startDate = 'Ngày vào làm không hợp lệ.';
      }
      if (certificates.validate()) errors._form = 'Kiểm tra các dòng chứng chỉ.';
      if (Object.keys(errors).length) return;
      const procedureId = v.procedureId; delete v.procedureId;
      v.certificates = certificates.values();
      if (personal) v = Object.fromEntries(Object.entries(v).filter(([k]) => [...privateFields, 'certificates'].includes(k)));
      store.transaction(() => {
        const e = record ? store.update('employees', record.id, v) : store.insert('employees', { ...v, status: onboarding ? 'thu-viec' : v.status, managerId: v.managerId || null });
        if (onboarding) startProcedure(e.id, 'thu_tuc_tiep_nhan', procedureId);
        if (!record) savedId = e.id;
      });
      view.close(); ui.toast('Đã lưu hồ sơ nhân sự.');
      if (!record) H.navigate(`ho-so/chi-tiet/${savedId}`); else refresh();
    });
    let savedId;
    const extra = document.createElement('div'); dialog.view.body.append(extra);
    const certificates = repeatedRows(extra, 'Chứng chỉ', [selectField('typeId', 'Loại chứng chỉ', 'loai_chung_chi', true), { name: 'issuedDate', label: 'Ngày cấp', type: 'date', required: true }], record?.certificates);
  }
  function employeeColumns() {
    return [
      { key: 'code', label: 'Mã' },
      { key: 'name', label: 'Họ tên', render: e => `<div class="cell-person">${ui.avatar(e)}<span>${esc(e.name)}<small>${esc(e.email || '')}</small></span></div>` },
      ...[['departmentId', 'Phòng ban', 'phong_ban'], ['positionId', 'Vị trí', 'vi_tri_cong_viec'], ['titleId', 'Chức vụ', 'chuc_vu'], ['workplaceId', 'Nơi làm việc', 'noi_lam_viec'], ['laborTypeId', 'Loại lao động', 'loai_lao_dong']].map(([key, label, catalog]) => ({ key, label, value: e => name(catalog, e[key]) })),
      { key: 'startDate', label: 'Ngày vào', value: e => u.date(e.startDate) },
      { key: 'status', label: 'Trạng thái', value: e => employeeStatuses[e.status], render: e => ui.badge(e.status, employeeStatuses[e.status]) }
    ];
  }
  function employeeList() {
    ui.main().innerHTML = ui.pageHeader('Quản lý nhân sự', `${visibleEmployees().length} hồ sơ trong phạm vi của bạn`, session.isHR ? action('Thêm nhân sự', 'new') + action('Tiếp nhận', 'onboard', true) : '') + '<div data-hs-table></div>';
    ui.dataTable($('[data-hs-table]'), { rows: visibleEmployees, columns: employeeColumns(), filename: 'aceo-nhan-su.csv', searchText: e => `${e.code} ${e.name} ${e.email} ${name('phong_ban', e.departmentId)}`, filters: [
      { key: 'departmentId', label: 'Phòng ban', options: opts('phong_ban') },
      { key: 'status', label: 'Trạng thái', options: Object.entries(employeeStatuses).map(([value, label]) => ({ value, label })) },
      { key: 'workplaceId', label: 'Nơi làm việc', options: opts('noi_lam_viec') }
    ], onRow: e => H.navigate(`ho-so/chi-tiet/${e.id}`) });
    if (session.isHR) { $('[data-hs-new]').onclick = () => employeeForm(); $('[data-hs-onboard]').onclick = () => employeeForm(null, true); }
  }
  function fieldInfo(label, value) { return `<div class="detail-field"><label>${esc(label)}</label><div>${esc(value || '—')}</div></div>`; }
  function employeeGeneral(e, target) {
    target.innerHTML = `<section class="panel panel-pad"><div class="detail-grid">${[
      ['Mã nhân sự', e.code], ['Họ tên', e.name], ['Giới tính', e.gender], ['Ngày sinh', u.date(e.dob)], ['Điện thoại', e.phone], ['Email', e.email],
      ['CCCD', e.cccd], ['Ngày cấp CCCD', u.date(e.cccdDate)], ['Nơi cấp CCCD', e.cccdPlace], ['Số hộ chiếu', e.passportNumber], ['Nơi cấp hộ chiếu', name('noi_cap_ho_chieu', e.passportIssuerId)],
      ['Trình độ học vấn', name('trinh_do_hoc_van', e.educationId)], ['Địa chỉ', e.address], ['Phòng ban', name('phong_ban', e.departmentId)],
      ['Vị trí', name('vi_tri_cong_viec', e.positionId)], ['Chức vụ', name('chuc_vu', e.titleId)], ['Nơi làm việc', name('noi_lam_viec', e.workplaceId)], ['Loại lao động', name('loai_lao_dong', e.laborTypeId)],
      ['Quản lý', person(e.managerId)?.name], ['Ngày vào làm', u.date(e.startDate)], ['Trạng thái', employeeStatuses[e.status]], ['Quỹ phép còn lại', `${u.number(e.leaveQuota)} ngày`]
    ].map(([k, v]) => fieldInfo(k, v)).join('')}</div><hr class="section-divider"><h3>Chứng chỉ</h3>${arr(e.certificates).map(c => `<p>${esc(name('loai_chung_chi', c.typeId))} · Ngày cấp ${u.date(c.issuedDate)}</p>`).join('') || '<p class="muted">Chưa cập nhật chứng chỉ.</p>'}</section>`;
  }
  function workHistory(e, target) {
    const history = arr(e.workHistory);
    const derived = store.list('decisions').filter(d => d.employeeId === e.id && d.status === 'da-duyet' && d.effectiveDate <= u.today() && !history.some(h => h.decisionId === d.id)).map(d => ({ at: d.effectiveDate, by: d.signerId, action: kinds[d.kind]?.label, note: `${d.code} · ${d.content}${d.toDepartmentId ? ` · Phòng ban: ${name('phong_ban', d.toDepartmentId)}` : ''}${d.toTitleId ? ` · Chức vụ: ${name('chuc_vu', d.toTitleId)}` : ''}` }));
    target.innerHTML = `<section class="panel panel-pad"><h3>Lịch sử công việc</h3>${ui.timeline([...derived, ...history.map(h => ({ ...h, note: `${h.note}${h.before?.departmentId !== h.after?.departmentId ? ` · ${name('phong_ban', h.before?.departmentId)} → ${name('phong_ban', h.after?.departmentId)}` : ''}${h.before?.titleId !== h.after?.titleId ? ` · ${name('chuc_vu', h.before?.titleId)} → ${name('chuc_vu', h.after?.titleId)}` : ''}` }))].sort((a, b) => String(a.at).localeCompare(String(b.at))))}</section>`;
  }
  function proceduresTab(e, target) {
    target.innerHTML = '<div class="hs-two-col">' + ['thu_tuc_tiep_nhan', 'thu_tuc_thoi_viec'].map(key => {
      const p = e.procedures?.[key];
      return `<section class="panel panel-pad" data-hs-procedure="${key}"><h3>${labels[key]}</h3>${session.isHR ? `<div class="hs-inline"><select aria-label="Mẫu ${labels[key]}" data-hs-template>${opts(key).map(o => `<option value="${esc(o.value)}" ${p?.catalogId === o.value ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>${action(p ? 'Áp dụng lại mẫu' : 'Bắt đầu', 'start')}</div>` : ''}${p ? `<p class="muted small">${esc(p.name)} · ${p.steps.filter(s => s.done).length}/${p.steps.length} bước hoàn thành</p>${p.steps.map((step, i) => `<label class="hs-check"><input type="checkbox" data-hs-step="${i}" ${step.done ? 'checked' : ''} ${session.isHR || e.id === session.employeeId ? '' : 'disabled'}><span>${esc(step.label)}</span></label>`).join('') || '<p>Danh mục chưa có bước; HR có thể bổ sung ở cài đặt.</p>'}` : '<p class="muted">Chưa bắt đầu thủ tục.</p>'}</section>`;
    }).join('') + '</div>';
    $$('[data-hs-procedure]', target).forEach(section => {
      const key = section.dataset.hsProcedure;
      if (session.isHR) $('[data-hs-start]', section).onclick = async () => {
        if (e.procedures?.[key] && !(await ui.confirmDialog({ title: 'Áp dụng lại thủ tục', message: 'Tiến độ checklist hiện tại sẽ được thay bằng mẫu đã chọn.', confirmLabel: 'Áp dụng' }))) return;
        if (!$('[data-hs-template]', section).value) return fail('Hãy tạo danh mục thủ tục có các bước trước.');
        startProcedure(e.id, key, $('[data-hs-template]', section).value); proceduresTab(person(e.id), target);
      };
      $$('[data-hs-step]', section).forEach(input => input.onchange = () => {
        if (!session.isHR && e.id !== session.employeeId) return;
        const procedures = clone(person(e.id).procedures || {}), step = procedures[key].steps[Number(input.dataset.hsStep)];
        step.done = input.checked; step.updatedAt = new Date().toISOString(); step.by = session.employeeId;
        store.update('employees', e.id, { procedures }); proceduresTab(person(e.id), target);
      });
    });
  }
  function employeeDetail(id) {
    const e = person(id);
    if (!canSeeEmployee(e)) return denied('Không có quyền xem hồ sơ này');
    ui.main().innerHTML = ui.pageHeader('Hồ sơ nhân sự', e.code, `<a class="button" href="#/ho-so/danh-sach">Danh sách</a>${canEditEmployee(e) ? action('Chỉnh sửa', 'edit') : ''}${session.isHR && e.status !== 'nghi-viec' ? action('Cho thôi việc', 'offboard') : ''}`) +
      `<div class="panel panel-pad hs-profile"><div class="cell-person">${ui.avatar(e, true)}<div><h2>${esc(e.name)}</h2><p>${esc(name('vi_tri_cong_viec', e.positionId))} · ${esc(name('phong_ban', e.departmentId))}</p><span class="muted small">${esc(e.email || e.phone || e.code)}</span></div></div>${ui.badge(e.status, employeeStatuses[e.status])}</div><div data-hs-tabs></div><div data-hs-content></div>`;
    const content = $('[data-hs-content]');
    const renderTab = tab => {
      if (tab === 'general') employeeGeneral(person(id), content);
      if (tab === 'work') workHistory(person(id), content);
      if (tab === 'contracts') contractTable(content, id);
      if (tab === 'decisions') decisionTable(content, null, id);
      if (tab === 'procedures') proceduresTab(person(id), content);
      if (tab === 'requests') ui.dataTable(content, { rows: () => store.list('requests').filter(r => r.employeeId === id && session.canSee(r)), filename: 'aceo-don-nhan-su.csv', columns: [
        { key: 'code', label: 'Mã đơn' }, { key: 'type', label: 'Loại đơn', value: r => H.donTu?.types?.[r.type]?.label || r.type }, { key: 'description', label: 'Nội dung' }, { key: 'createdAt', label: 'Ngày tạo', value: r => u.date(r.createdAt) }, { key: 'status', label: 'Trạng thái', render: r => ui.badge(r.status) }
      ], onRow: r => H.donTu?.detailDrawer ? H.donTu.detailDrawer(r.id) : H.navigate(`don-tu/chi-tiet/${r.id}`) });
    };
    ui.tabs($('[data-hs-tabs]'), [{ id: 'general', label: 'Thông tin chung' }, { id: 'work', label: 'Công việc' }, { id: 'contracts', label: 'Hợp đồng' }, { id: 'decisions', label: 'Quyết định' }, { id: 'requests', label: 'Đơn từ' }, { id: 'procedures', label: 'Thủ tục' }], renderTab, 'general');
    renderTab('general');
    if (canEditEmployee(e)) $('[data-hs-edit]').onclick = () => employeeForm(e);
    if ($('[data-hs-offboard]')) $('[data-hs-offboard]').onclick = () => decisionForm('cham-dut-hdld', null, id, true);
  }
  function contractColumns() {
    const amount = (c, value) => canSeeSalary(c.employeeId) ? u.money(value) : '••••••';
    return [
      { key: 'code', label: 'Số HĐ' }, { key: 'employeeId', label: 'Nhân sự', value: c => person(c.employeeId)?.name, render: c => `<div class="cell-person">${ui.avatar(c.employeeId)}<span>${esc(person(c.employeeId)?.name)}</span></div>` },
      { key: 'typeId', label: 'Loại HĐ', value: c => name('loai_hop_dong', c.typeId) },
      { key: 'term', label: 'Từ – Đến', value: c => `${u.date(c.startDate)} – ${c.endDate ? u.date(c.endDate) : 'Không xác định'}` },
      { key: 'baseSalary', label: 'Lương cơ bản', value: c => amount(c, c.baseSalary) },
      { key: 'allowances', label: 'Phụ cấp', value: c => amount(c, arr(c.allowances).reduce((sum, a) => sum + Number(a.amount || 0), 0)) },
      { key: 'status', label: 'Trạng thái', value: c => contractStatuses[contractState(c)], render: c => ui.badge(contractState(c), contractStatuses[contractState(c)]) },
      { key: 'warning', label: 'Cảnh báo', value: c => expiring(c, Number(settings('contract').expiryDays)) ? `Còn ${u.diffDays(c.endDate, u.today())} ngày` : '', render: c => expiring(c, Number(settings('contract').expiryDays)) ? `<span class="hs-warning">Còn ${u.diffDays(c.endDate, u.today())} ngày</span>` : '' }
    ];
  }
  function contractTable(container, employeeId) {
    container.innerHTML = (employeeId && session.isHR ? `<div class="hs-section-title"><h3>Hợp đồng lao động</h3>${action('Tạo hợp đồng', 'create-contract', true)}</div>` : '') + '<div data-hs-contract-table></div>';
    const table = ui.dataTable($('[data-hs-contract-table]', container), { rows: () => store.list('contracts').filter(c => (!employeeId || c.employeeId === employeeId) && canSeeEmployee(person(c.employeeId))), columns: contractColumns(), filename: 'aceo-hop-dong.csv', searchText: c => `${c.code} ${person(c.employeeId)?.name} ${person(c.employeeId)?.code} ${name('loai_hop_dong', c.typeId)}`, filters: [
      { key: 'status', label: 'Trạng thái', options: Object.entries(contractStatuses).map(([value, label]) => ({ value, label })), test: (c, v) => contractState(c) === v },
      { key: 'typeId', label: 'Loại hợp đồng', options: opts('loai_hop_dong') },
      { key: 'expiry', label: 'Sắp hết hạn', options: [{ value: 'yes', label: 'Trong 30 ngày' }], test: c => expiring(c, 30) }
    ], onRow: c => contractDetail(c.id) });
    if (employeeId && session.isHR) $('[data-hs-create-contract]', container).onclick = () => contractForm(null, employeeId);
    return table;
  }
  function contractsPage() {
    ui.main().innerHTML = ui.pageHeader('Hợp đồng lao động', 'Theo dõi thời hạn, phụ cấp và gia hạn hợp đồng.', session.isHR ? action('Tạo hợp đồng', 'new-contract', true) : '') + '<div data-hs-table></div>';
    contractTable($('[data-hs-table]'));
    if (session.isHR) $('[data-hs-new-contract]').onclick = () => contractForm();
  }
  function validateContract(v, record) {
    const errors = {};
    if (!session.isHR) errors._form = 'Cần quyền HR.';
    const e = person(v.employeeId), type = lookup('loai_hop_dong', v.typeId);
    if (!e || e.status === 'nghi-viec') errors.employeeId = 'Chọn nhân sự đang làm việc.';
    if (!type) errors.typeId = 'Chọn loại hợp đồng.';
    if (!validDate(v.startDate)) errors.startDate = 'Chọn ngày bắt đầu hợp lệ.';
    if (v.endDate && (!validDate(v.endDate) || v.endDate < v.startDate)) errors.endDate = 'Ngày kết thúc phải từ ngày bắt đầu.';
    if (!validDate(v.signedDate)) errors.signedDate = 'Chọn ngày ký hợp lệ.';
    if (store.list('contracts').some(c => c.id !== record?.id && u.fold(c.code) === u.fold(v.code))) errors.code = 'Số hợp đồng đã tồn tại.';
    if (!String(v.code || '').trim()) errors.code = 'Nhập số hợp đồng.';
    if (!['nhap', 'hieu-luc'].includes(v.status)) errors.status = 'Chỉ lưu nháp hoặc có hiệu lực.';
    const min = checkMinimumSalary(v);
    if (!min.ok) errors.baseSalary = min.error;
    if (!lookup('hinh_thuc_luong', v.salaryFormId)) errors.salaryFormId = 'Chọn hình thức lương.';
    if (arr(v.allowances).some(a => !lookup('loai_phu_cap', a.typeId) || !Number.isFinite(a.amount) || a.amount < 0)) errors._form = 'Kiểm tra loại phụ cấp và số tiền không âm.';
    if (new Set(arr(v.allowances).map(a => a.typeId)).size !== arr(v.allowances).length) errors._form = 'Mỗi loại phụ cấp chỉ thêm một dòng.';
    if (record?.status === 'cham-dut' || contractState(record || {}) === 'het-han') errors._form = 'Hợp đồng đã đóng; hãy tạo hợp đồng mới hoặc gia hạn.';
    if (record?.status === 'hieu-luc' && !settings('contract').editActive) errors._form = 'Cấu hình không cho sửa hợp đồng đã hiệu lực.';
    return errors;
  }
  function contractForm(record, employeeId, renewFrom) {
    if (!session.isHR) return fail('Cần quyền HR.');
    if (record && (!canSeeSalary(record.employeeId) || record.status === 'cham-dut' || contractState(record) === 'het-han' || record.status === 'hieu-luc' && !settings('contract').editActive)) return fail('Không thể sửa hợp đồng này theo quyền lương / cài đặt hiện tại.');
    if (renewFrom && (!renewFrom.endDate || renewFrom.renewedContractId || renewFrom.status === 'cham-dut' || renewFrom.status === 'nhap')) return fail('Hợp đồng không đủ điều kiện gia hạn hoặc đã được gia hạn.');
    const s = settings('contract'), source = record || renewFrom;
    const values = source ? clone(source) : { employeeId: employeeId || '', startDate: u.today(), signedDate: u.today(), status: 'nhap', baseSalary: 0, allowances: [] };
    if (!record) {
      delete values.id;
      values.code = nextCode('contracts', s.codePrefix, 3, true);
      if (renewFrom) { values.startDate = u.addDays(renewFrom.endDate, 1); values.endDate = contractEndDate(values.startDate, lookup('loai_hop_dong', values.typeId)?.months); values.signedDate = u.today(); values.status = 'nhap'; }
    }
    const fields = [
      { name: 'code', label: 'Số hợp đồng', required: true }, { name: 'employeeId', label: 'Nhân sự', type: 'select', options: employeeOptions().filter(o => person(o.value)?.status !== 'nghi-viec' && canSeeSalary(o.value)), required: true, disabled: !!record || !!renewFrom },
      selectField('typeId', 'Loại hợp đồng', 'loai_hop_dong', true), { name: 'signedDate', label: 'Ngày ký', type: 'date', required: true },
      { name: 'startDate', label: 'Từ ngày', type: 'date', required: true }, { name: 'endDate', label: 'Đến ngày', type: 'date', hint: 'Tự tính theo số tháng; không thời hạn để trống.', disabled: true },
      selectField('salaryFormId', 'Hình thức lương', 'hinh_thuc_luong', true), selectField('gradeId', 'Ngạch bậc lương', 'ngach_bac_luong'),
      { name: 'baseSalary', label: 'Lương cơ bản (VNĐ)', type: 'money', min: 0, required: true },
      { name: 'status', label: 'Trạng thái', type: 'select', options: [{ value: 'nhap', label: 'Bản nháp' }, { value: 'hieu-luc', label: 'Hiệu lực' }], required: true }
    ];
    const dialog = formDialog(renewFrom ? `Gia hạn ${renewFrom.code}` : record ? 'Chỉnh sửa hợp đồng' : 'Tạo hợp đồng lao động', fields, values, (v, errors, view) => {
      if (record || renewFrom) v.employeeId = source.employeeId;
      if (!canSeeSalary(v.employeeId)) errors._form = 'Không có quyền lương trong phòng ban này.';
      v.endDate = contractEndDate(v.startDate, lookup('loai_hop_dong', v.typeId)?.months);
      v.code = String(v.code).trim(); v.allowances = allowances.values();
      Object.assign(errors, validateContract(v, record));
      if (allowances.validate()) errors._form = 'Kiểm tra các dòng phụ cấp.';
      if (renewFrom && store.get('contracts', renewFrom.id)?.renewedContractId) errors._form = 'Hợp đồng gốc đã được gia hạn.';
      if (Object.keys(errors).length) return;
      store.transaction(() => {
        const saved = record ? store.update('contracts', record.id, v) : store.insert('contracts', { ...v, ...(renewFrom ? { renewedFromId: renewFrom.id } : {}) });
        if (renewFrom) store.update('contracts', renewFrom.id, { renewedContractId: saved.id });
      });
      view.close(); ui.toast('Đã lưu hợp đồng.'); refresh();
    });
    const hint = document.createElement('div'); hint.className = 'info-banner'; hint.setAttribute('role', 'status'); dialog.view.body.append(hint);
    const repeated = document.createElement('div'); dialog.view.body.append(repeated);
    const allowances = repeatedRows(repeated, 'Phụ cấp', [selectField('typeId', 'Loại phụ cấp', 'loai_phu_cap', true), { name: 'amount', label: 'Số tiền (VNĐ)', type: 'money', min: 0, required: true }], values.allowances, { amount: 0 }, (form, event) => {
      if (event?.target.name === 'typeId') form.set('amount', lookup('loai_phu_cap', form.values().typeId)?.amount || 0);
    });
    function suggestions(event) {
      const v = dialog.form.values();
      if (['startDate', 'typeId'].includes(event?.target.name)) dialog.form.set('endDate', contractEndDate(v.startDate, lookup('loai_hop_dong', v.typeId)?.months) || '');
      const grade = lookup('ngach_bac_luong', v.gradeId), suggested = Number(grade?.coefficient || 0) * Number(s.salaryBase || 0);
      if (event?.target.name === 'gradeId' && grade) dialog.form.set('baseSalary', suggested.toLocaleString('vi-VN'));
      const min = minimumSalary(v.employeeId, v.startDate);
      hint.textContent = `${grade ? `Gợi ý ngạch bậc: ${u.money(suggested)}. ` : ''}${min.row ? `Mức tối thiểu ${min.region}: ${u.money(min.amount)} (số liệu minh hoạ).` : 'Chọn nhân sự và gán vùng tại Cài đặt đối tượng → Lương tối thiểu vùng.'}`;
    }
    dialog.form.el.addEventListener('change', suggestions); suggestions();
  }
  function contractDetail(id) {
    const c = store.get('contracts', id);
    if (!c || !canSeeEmployee(person(c.employeeId))) return fail('Không có quyền xem hợp đồng.');
    const canPay = canSeeSalary(c.employeeId), state = contractState(c);
    const editable = session.isHR && canPay && (c.status === 'nhap' || state === 'hieu-luc' && settings('contract').editActive);
    const renewable = session.isHR && canPay && c.endDate && !c.renewedContractId && !['nhap', 'cham-dut'].includes(state);
    const view = ui.drawer({ title: c.code, subtitle: 'Hợp đồng lao động', footer: action('Đóng', 'close') + (editable ? action('Sửa', 'edit') : '') + (renewable ? action('Gia hạn', 'renew', true) : '') + (session.isHR && state === 'hieu-luc' ? action('Chấm dứt', 'terminate') : '') + action('Xem bản in', 'print') });
    view.body.innerHTML = `<div class="detail-summary"><div class="cell-person">${ui.avatar(c.employeeId, true)}<strong>${esc(person(c.employeeId)?.name)}</strong></div>${ui.badge(state, contractStatuses[state])}</div><div class="detail-grid">${[
      ['Loại hợp đồng', name('loai_hop_dong', c.typeId)], ['Ngày ký', u.date(c.signedDate)], ['Từ ngày', u.date(c.startDate)], ['Đến ngày', c.endDate ? u.date(c.endDate) : 'Không xác định thời hạn'],
      ['Hình thức lương', name('hinh_thuc_luong', c.salaryFormId)], ['Ngạch bậc lương', canPay ? name('ngach_bac_luong', c.gradeId) : '••••••'], ['Lương cơ bản', canPay ? u.money(c.baseSalary) : '••••••'],
      ['Phụ cấp', canPay ? arr(c.allowances).map(a => `${name('loai_phu_cap', a.typeId)}: ${u.money(a.amount)}`).join('; ') || 'Không có' : '••••••'],
      ['HĐ nối tiếp', store.get('contracts', c.renewedContractId)?.code], ['Gia hạn từ', store.get('contracts', c.renewedFromId)?.code]
    ].map(([k, v]) => fieldInfo(k, v)).join('')}</div>${!canPay ? '<p class="info-banner">Lương và phụ cấp được ẩn theo phạm vi truy cập.</p>' : ''}${expiring(c, Number(settings('contract').expiryDays)) ? `<p class="info-banner warning">Hợp đồng còn ${u.diffDays(c.endDate, u.today())} ngày.</p>` : ''}`;
    $('[data-hs-close]', view.el).onclick = view.close;
    if (editable) $('[data-hs-edit]', view.el).onclick = () => { view.close(); contractForm(c); };
    if (renewable) $('[data-hs-renew]', view.el).onclick = () => { view.close(); contractForm(null, c.employeeId, c); };
    if ($('[data-hs-terminate]', view.el)) $('[data-hs-terminate]', view.el).onclick = () => { view.close(); decisionForm('cham-dut-hdld', null, c.employeeId, true); };
    $('[data-hs-print]', view.el).onclick = () => contractPrint(c);
  }
  function contractPrint(c) {
    if (!canSeeEmployee(person(c.employeeId))) return fail('Không có quyền xem.');
    const e = person(c.employeeId), pay = canSeeSalary(e.id);
    const view = ui.modal({ title: `Bản in ${c.code}`, footer: action('Đóng', 'close') + action('In hợp đồng', 'print', true) });
    view.el.querySelector('.modal').style.width = '860px';
    const sheet = `<article class="hs-print"><p style="text-align:center">CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM<br><strong>Độc lập – Tự do – Hạnh phúc</strong></p><h1 style="text-align:center">HỢP ĐỒNG LAO ĐỘNG</h1><p style="text-align:center">Số: ${esc(c.code)}</p><p><strong>Bên sử dụng lao động:</strong> ${esc(store.data.company.name)}</p><p><strong>Người lao động:</strong> ${esc(e.name)} · Mã ${esc(e.code)}</p><p>CCCD: ${esc(e.cccd || 'Chưa cập nhật')}</p><p>Vị trí: ${esc(name('vi_tri_cong_viec', e.positionId))} · Phòng ban: ${esc(name('phong_ban', e.departmentId))}</p><p>Địa điểm làm việc: ${esc(name('noi_lam_viec', e.workplaceId))}</p><p>Loại hợp đồng: ${esc(name('loai_hop_dong', c.typeId))}</p><p>Thời hạn: ${u.date(c.startDate)} đến ${c.endDate ? u.date(c.endDate) : 'không xác định thời hạn'}.</p><p>Hình thức lương: ${esc(name('hinh_thuc_luong', c.salaryFormId))}.</p><p>Lương cơ bản: ${pay ? u.money(c.baseSalary) : '•••••• (ẩn theo phân quyền)'}</p><p>Phụ cấp: ${pay ? arr(c.allowances).map(a => `${esc(name('loai_phu_cap', a.typeId))}: ${u.money(a.amount)}`).join('; ') || 'Không có' : '•••••• (ẩn theo phân quyền)'}</p><p>Hai bên thực hiện công việc, thanh toán tiền lương và các quyền, nghĩa vụ theo nội dung đã thoả thuận.</p><p>Ngày ký: ${u.date(c.signedDate)}</p><div style="display:flex;justify-content:space-around;margin-top:40px"><strong>ĐẠI DIỆN CÔNG TY</strong><strong>NGƯỜI LAO ĐỘNG</strong></div><p style="margin-top:65px;color:#777">Mẫu minh hoạ phục vụ chạy thử ACEO HRM.</p></article>`;
    view.body.innerHTML = sheet;
    $('[data-hs-close]', view.el).onclick = view.close;
    $('[data-hs-print]', view.el).onclick = () => {
      const frame = document.createElement('iframe'); frame.className = 'hs-print-frame'; frame.title = 'In hợp đồng';
      const cleanup = () => frame.remove();
      frame.onload = () => {
        if (!frame.contentWindow || !frame.contentDocument?.querySelector('article')) return;
        frame.contentWindow.addEventListener('afterprint', cleanup, { once: true });
        frame.contentWindow.focus(); frame.contentWindow.print();
      };
      frame.srcdoc = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${esc(c.code)}</title><style>body{font:14px/1.8 Arial,sans-serif;color:#171717;margin:35px}h1{font-size:23px}@page{size:A4;margin:18mm}</style></head><body>${sheet}</body></html>`;
      document.body.append(frame); setTimeout(cleanup, 60000);
    };
  }
  function decisionForm(kind, record, employeeId, offboarding = false) {
    if (!session.isHR || !kinds[kind]) return fail('Cần quyền HR và loại quyết định hợp lệ.');
    if (record && record.status !== 'nhap') return fail('Chỉ được sửa quyết định nháp.');
    const reward = ['khen-thuong', 'ky-luat'].includes(kind), k = kinds[kind], s = settings('decision');
    const initialEmployee = employeeId || record?.employeeId;
    const values = record || { code: nextCode('decisions', s[`prefix_${kind}`], 3, true), employeeId: initialEmployee || '', effectiveDate: u.today(), signerId: s.defaultSigner || '', amount: 0, fromDepartmentId: person(initialEmployee)?.departmentId || '', content: offboarding ? 'Chấm dứt hợp đồng lao động và thực hiện bàn giao theo quy trình.' : '' };
    const fields = [
      { name: 'code', label: 'Số quyết định', required: true }, { name: 'employeeId', label: 'Nhân sự', type: 'select', options: employeeOptions(), required: true },
      selectField('reasonId', reward ? 'Hình thức' : 'Lý do', k.catalog, true),
      { name: 'effectiveDate', label: 'Ngày hiệu lực', type: 'date', required: true },
      { name: 'signerId', label: 'Người ký', type: 'select', options: employeeOptions(), required: true }
    ];
    if (kind === 'dieu-chuyen') fields.push(selectField('fromDepartmentId', 'Phòng ban hiện tại', 'phong_ban'), selectField('toDepartmentId', 'Phòng ban mới', 'phong_ban', true));
    if (['bo-nhiem', 'mien-nhiem'].includes(kind)) fields.push(selectField('toTitleId', 'Chức vụ sau quyết định', 'chuc_vu', true));
    if (kind === 'tiep-nhan') fields.push(selectField('toDepartmentId', 'Phòng ban tiếp nhận', 'phong_ban'), selectField('toTitleId', 'Chức vụ tiếp nhận', 'chuc_vu'));
    if (reward) fields.push({ name: 'amount', label: 'Số tiền (VNĐ)', type: 'money', min: 0, required: true });
    if (offboarding) fields.push(selectField('procedureId', 'Thủ tục thôi việc', 'thu_tuc_thoi_viec', true));
    fields.push({ name: 'content', label: 'Nội dung', type: 'textarea', full: true, required: true });
    const dialog = formDialog(record ? `Sửa quyết định ${k.label}` : `Tạo quyết định ${k.label}`, fields, { ...values, procedureId: values.procedureId || cat('thu_tuc_thoi_viec').find(r => r.active !== false)?.id }, (v, errors, view) => {
      v.kind = kind; v.code = v.code.trim();
      if (kind === 'dieu-chuyen') v.fromDepartmentId = person(v.employeeId)?.departmentId;
      if (reward) v.formId = v.reasonId;
      Object.assign(errors, decisionValidation(v));
      if (store.list('decisions').some(d => d.id !== record?.id && u.fold(d.code) === u.fold(v.code))) errors.code = 'Số quyết định đã tồn tại.';
      if (!v.code) errors.code = 'Nhập số quyết định.';
      if (record && store.get('decisions', record.id)?.status !== 'nhap') errors._form = 'Quyết định đã chuyển trạng thái; vui lòng mở lại.';
      if (Object.keys(errors).length) return;
      let saved;
      store.transaction(() => {
        const history = [...arr(record?.history), { at: new Date().toISOString(), by: session.employeeId, action: record ? 'Sửa bản nháp' : 'Tạo quyết định' }];
        saved = record ? store.update('decisions', record.id, { ...v, history }) : store.insert('decisions', { ...v, status: 'nhap', history });
        if (offboarding && !person(v.employeeId)?.procedures?.thu_tuc_thoi_viec) startProcedure(v.employeeId, 'thu_tuc_thoi_viec', v.procedureId);
      });
      view.close(); ui.toast('Đã lưu quyết định nháp. Gửi duyệt để tiếp tục.'); refresh(); decisionDetail(saved.id);
    });
    dialog.form.el.addEventListener('change', e => { if (e.target.name === 'employeeId' && kind === 'dieu-chuyen') dialog.form.set('fromDepartmentId', person(dialog.form.values().employeeId)?.departmentId || ''); });
  }
  function decisionColumns() {
    return [
      { key: 'code', label: 'Số quyết định' }, { key: 'kind', label: 'Loại', value: d => kinds[d.kind]?.label },
      { key: 'employeeId', label: 'Nhân sự', value: d => person(d.employeeId)?.name },
      { key: 'reasonId', label: 'Lý do / Hình thức', value: d => name(kinds[d.kind]?.catalog || '', d.reasonId) },
      { key: 'effectiveDate', label: 'Ngày hiệu lực', value: d => u.date(d.effectiveDate) },
      { key: 'signerId', label: 'Người ký', value: d => person(d.signerId)?.name },
      { key: 'status', label: 'Trạng thái', render: d => ui.badge(d.status), value: d => ({ nhap: 'Bản nháp', 'cho-duyet': 'Chờ duyệt', 'da-duyet': 'Đã duyệt', huy: 'Đã huỷ' })[d.status] },
      { key: 'applied', label: 'Áp dụng', value: d => d.status === 'da-duyet' ? d.effectiveDate > u.today() ? 'Chờ ngày hiệu lực' : 'Đã có hiệu lực' : '—' }
    ];
  }
  function decisionTable(container, kind, employeeId) {
    return ui.dataTable(container, { rows: () => store.list('decisions').filter(d => (!kind || d.kind === kind) && (!employeeId || d.employeeId === employeeId) && canSeeEmployee(person(d.employeeId))), columns: decisionColumns(), filename: 'aceo-quyet-dinh.csv', searchText: d => `${d.code} ${person(d.employeeId)?.name} ${d.content}`, filters: [
      { key: 'status', label: 'Trạng thái', options: [{ value: 'nhap', label: 'Bản nháp' }, { value: 'cho-duyet', label: 'Chờ duyệt' }, { value: 'da-duyet', label: 'Đã duyệt' }, { value: 'huy', label: 'Đã huỷ' }] }
    ], onRow: d => decisionDetail(d.id) });
  }
  let activeDecisionKind = 'khen-thuong';
  function decisionsPage() {
    ui.main().innerHTML = ui.pageHeader('Quyết định nhân sự', 'Biến động được ghi vào lịch sử công việc sau khi có hiệu lực.', session.isHR ? action('Tạo quyết định', 'new-decision', true) : '') + '<div data-hs-tabs></div><div data-hs-table></div>';
    ui.tabs($('[data-hs-tabs]'), Object.entries(kinds).map(([id, k]) => ({ id, label: k.label })), id => { activeDecisionKind = id; decisionTable($('[data-hs-table]'), id); }, activeDecisionKind);
    decisionTable($('[data-hs-table]'), activeDecisionKind);
    if (session.isHR) $('[data-hs-new-decision]').onclick = () => decisionForm(activeDecisionKind);
  }
  function decisionDetail(id) {
    const d = store.get('decisions', id);
    if (!d || !canSeeEmployee(person(d.employeeId))) return fail('Không có quyền xem quyết định.');
    const editable = session.isHR && d.status === 'nhap';
    const awaitingDate = d.status === 'da-duyet' && !d.appliedAt && !!d.managedByHoSo;
    const actions = session.isHR ? (editable ? action('Sửa', 'edit') + action('Gửi duyệt', 'send', true) + (!settings('decision').requireApproval ? action('Phát hành', 'approve') : '') : d.status === 'cho-duyet' ? action('Duyệt', 'approve', true) : '') + (['nhap', 'cho-duyet'].includes(d.status) || awaitingDate ? action('Huỷ', 'cancel') : '') : '';
    const view = ui.drawer({ title: d.code, subtitle: kinds[d.kind]?.label, footer: action('Đóng', 'close') + actions });
    view.body.innerHTML = `<div class="detail-summary"><div class="cell-person">${ui.avatar(d.employeeId, true)}<strong>${esc(person(d.employeeId)?.name)}</strong></div>${ui.badge(d.status)}</div><div class="detail-grid">${[
      ['Loại quyết định', kinds[d.kind]?.label], ['Lý do / Hình thức', name(kinds[d.kind]?.catalog || '', d.reasonId)], ['Ngày hiệu lực', u.date(d.effectiveDate)], ['Người ký', person(d.signerId)?.name],
      ...(d.amount !== undefined ? [['Số tiền', canSeeSalary(d.employeeId) ? u.money(d.amount) : '••••••']] : []),
      ...(d.toDepartmentId ? [['Phòng ban mới', name('phong_ban', d.toDepartmentId)]] : []), ...(d.toTitleId ? [['Chức vụ mới', name('chuc_vu', d.toTitleId)]] : [])
    ].map(([k, v]) => fieldInfo(k, v)).join('')}</div><h3>Nội dung</h3><p class="hs-prewrap">${esc(d.content)}</p>${awaitingDate ? `<div class="info-banner">Đã duyệt; biến động được áp dụng từ ${u.date(d.effectiveDate)} khi ứng dụng đang mở hoặc được mở lại.</div>` : ''}<hr class="section-divider"><h3>Lịch sử xử lý</h3>${ui.timeline(d.history)}`;
    $('[data-hs-close]', view.el).onclick = view.close;
    if (editable) $('[data-hs-edit]', view.el).onclick = () => { view.close(); decisionForm(d.kind, d); };
    [['send', 'cho-duyet'], ['approve', 'da-duyet'], ['cancel', 'huy']].forEach(([key, target]) => {
      const button = $(`[data-hs-${key}]`, view.el);
      if (button) button.onclick = async () => {
        const note = await ui.confirmDialog({ title: button.textContent + ' quyết định', message: `${d.code} · ${person(d.employeeId)?.name}${target === 'da-duyet' ? ' · Biến động sẽ cập nhật hồ sơ và hợp đồng từ ngày hiệu lực.' : ''}`, confirmLabel: button.textContent, requireNote: target === 'huy', danger: target === 'huy' });
        if (!note) return;
        const result = transitionDecision(id, target, typeof note === 'string' ? note : '');
        if (result.error) return fail(result.error);
        view.close(); ui.toast(result.scheduled ? 'Đã duyệt. Chờ đến ngày hiệu lực để áp dụng.' : 'Đã cập nhật quyết định và hồ sơ.'); refresh(); decisionDetail(id);
      };
    });
  }
  function overview() {
    const employees = visibleEmployees(), ids = new Set(employees.map(e => e.id)), today = u.today();
    const contracts = store.list('contracts').filter(c => ids.has(c.employeeId));
    const exp = contracts.filter(c => expiring(c, 30)).sort((a, b) => a.endDate.localeCompare(b.endDate));
    const decisions = store.list('decisions').filter(d => ids.has(d.employeeId));
    const leavers = employees.filter(e => e.status === 'nghi-viec' && (String(e.terminationDate || '').slice(0, 4) === today.slice(0, 4) || decisions.some(d => d.employeeId === e.id && d.kind === 'cham-dut-hdld' && d.status === 'da-duyet' && d.effectiveDate <= today && d.effectiveDate.slice(0, 4) === today.slice(0, 4))));
    const stats = [['Nhân sự đang làm', employees.filter(e => e.status !== 'nghi-viec').length, 'users', '#6A4BEA'], ['Đang thử việc', employees.filter(e => e.status === 'thu-viec').length, 'user', '#1463E6'], ['Nghỉ việc năm nay', leavers.length, 'briefcase', '#E5484D'], ['HĐ hết hạn trong 30 ngày', exp.length, 'clock', '#D99600']];
    const working = employees.filter(e => e.status !== 'nghi-viec');
    ui.main().innerHTML = ui.pageHeader('Tổng quan nhân sự', `Tình hình nhân sự đến ngày ${u.date(today)}`, `<span class="prototype-tag">DỮ LIỆU CHẠY THỬ</span>${session.isHR ? action('Tiếp nhận', 'onboard', true) : ''}`) + `<div class="stats-grid">${stats.map(([label, value, icon, tone]) => `<div class="panel stat-card"><span class="stat-icon" style="--tone:${tone};--tint:${tone}14">${ui.icon(icon)}</span><div><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-note">Trong phạm vi được xem</div></div></div>`).join('')}</div><div class="hs-two-col"><section class="panel panel-pad"><div class="panel-title"><h2>Cơ cấu theo phòng ban</h2><small>${working.length} nhân sự</small></div><div class="hs-departments">${cat('phong_ban').map(d => {
      const count = working.filter(e => e.departmentId === d.id).length;
      return `<div><div class="hs-bar-label"><span>${esc(d.name)}</span><strong>${count}</strong></div><div class="hs-bar-track"><span style="width:${working.length ? count / working.length * 100 : 0}%"></span></div></div>`;
    }).join('')}</div></section><section class="panel panel-pad"><div class="panel-title"><h2>Sinh nhật tháng ${Number(today.slice(5, 7))}</h2></div>${settings('employee').birthdayReminder ? working.filter(e => String(e.dob).slice(5, 7) === today.slice(5, 7)).sort((a, b) => a.dob.slice(8).localeCompare(b.dob.slice(8))).map(e => `<a class="hs-birthday" href="#/ho-so/chi-tiet/${esc(e.id)}"><span class="cell-person">${ui.avatar(e)}<span>${esc(e.name)}<small>${esc(name('phong_ban', e.departmentId))}</small></span></span><strong>${u.date(e.dob).slice(0, 5)}</strong></a>`).join('') || ui.empty('Không có sinh nhật tháng này') : '<p class="muted">Nhắc sinh nhật đã tắt trong cài đặt hồ sơ.</p>'}</section></div><div class="hs-section-title"><h2>Hợp đồng sắp hết hạn</h2><a href="#/ho-so/hop-dong">Xem tất cả</a></div><div data-hs-expiring></div><div class="hs-section-title"><h2>Quyết định chờ duyệt</h2><a href="#/ho-so/quyet-dinh">Xem tất cả</a></div><div data-hs-pending></div>`;
    ui.dataTable($('[data-hs-expiring]'), { rows: exp, columns: contractColumns().filter(c => !['baseSalary', 'allowances', 'status'].includes(c.key)), onRow: c => contractDetail(c.id), selectable: false, export: false });
    ui.dataTable($('[data-hs-pending]'), { rows: decisions.filter(d => d.status === 'cho-duyet'), columns: decisionColumns().filter(c => !['reasonId', 'applied'].includes(c.key)), onRow: d => decisionDetail(d.id), selectable: false, export: false });
    if (session.isHR) $('[data-hs-onboard]').onclick = () => employeeForm(null, true);
  }
  function catalogSpec(key) {
    const numeric = (name, label, min = 0) => ({ name, label, type: 'number', min });
    const fields = {
      phong_ban: [selectField('parentId', 'Phòng ban cha', 'phong_ban')],
      vi_tri_cong_viec: [selectField('departmentId', 'Phòng ban', 'phong_ban')],
      chuc_vu: [numeric('level', 'Cấp chức vụ', 1)],
      noi_lam_viec: [{ name: 'address', label: 'Địa chỉ', full: true }],
      lich_su_cong_viec: [{ name: 'kind', label: 'Loại quyết định liên kết', type: 'select', options: Object.entries(kinds).map(([value, k]) => ({ value, label: k.label })) }],
      loai_hop_dong: [numeric('months', 'Thời hạn (tháng; để trống nếu không xác định)', 1), { name: 'insurance', label: 'Tham gia bảo hiểm', type: 'toggle', default: true }],
      loai_phu_cap: [{ name: 'amount', label: 'Số tiền mặc định (VNĐ)', type: 'money', min: 0, required: true }, { name: 'taxable', label: 'Tính thuế', type: 'toggle', default: false }, { name: 'insurance', label: 'Tính bảo hiểm', type: 'toggle', default: false }],
      ngach_bac_luong: [{ name: 'grade', label: 'Ngạch', required: true }, { ...numeric('step', 'Bậc', 1), required: true }, { ...numeric('coefficient', 'Hệ số', 0.01), required: true }],
      luong_toi_thieu_vung: [{ name: 'region', label: 'Vùng', type: 'select', options: regions, required: true }, { name: 'amount', label: 'Mức lương (VNĐ)', type: 'money', min: 1, required: true }, { name: 'effectiveFrom', label: 'Hiệu lực từ', type: 'date', required: true }]
    };
    const columns = {
      phong_ban: [{ key: 'parentId', label: 'Phòng ban cha', value: r => name('phong_ban', r.parentId) }],
      vi_tri_cong_viec: [{ key: 'departmentId', label: 'Phòng ban', value: r => name('phong_ban', r.departmentId) }],
      chuc_vu: [{ key: 'level', label: 'Cấp' }], noi_lam_viec: [{ key: 'address', label: 'Địa chỉ' }],
      lich_su_cong_viec: [{ key: 'kind', label: 'Liên kết quyết định', value: r => kinds[r.kind]?.label || '—' }],
      loai_hop_dong: [{ key: 'months', label: 'Số tháng', value: r => r.months || 'Không xác định' }, { key: 'insurance', label: 'Bảo hiểm', value: r => r.insurance ? 'Có' : 'Không' }],
      loai_phu_cap: [{ key: 'amount', label: 'Số tiền', value: r => u.money(r.amount) }, { key: 'taxable', label: 'Tính thuế', value: r => r.taxable ? 'Có' : 'Không' }, { key: 'insurance', label: 'Bảo hiểm', value: r => r.insurance ? 'Có' : 'Không' }],
      ngach_bac_luong: [{ key: 'grade', label: 'Ngạch' }, { key: 'step', label: 'Bậc' }, { key: 'coefficient', label: 'Hệ số' }],
      luong_toi_thieu_vung: [{ key: 'region', label: 'Vùng' }, { key: 'amount', label: 'Mức lương', value: r => u.money(r.amount) }, { key: 'effectiveFrom', label: 'Hiệu lực từ', value: r => u.date(r.effectiveFrom) }]
    };
    return { fields: fields[key] || [], columns: columns[key] || [] };
  }
  // Local catalog editor adds validation/transforms unavailable in core's generic editor.
  function structuredCatalog(key) {
    const isSteps = ['thu_tuc_tiep_nhan', 'thu_tuc_thoi_viec'].includes(key), spec = catalogSpec(key);
    ui.main().innerHTML = ui.pageHeader(labels[key], key === 'luong_toi_thieu_vung' ? 'Số liệu minh hoạ. Mức áp dụng theo vùng, ngày hiệu lực và nơi làm việc.' : 'Danh mục dùng cho hồ sơ nhân sự.', action('Thêm mới', 'add-catalog', true)) + '<div data-hs-catalog></div>';
    const fields = [
      { name: 'code', label: 'Mã danh mục', required: true }, { name: 'name', label: 'Tên danh mục', required: true }, ...spec.fields,
      ...(isSteps ? [{ name: 'stepsText', label: 'Danh sách bước (mỗi dòng một bước)', type: 'textarea', rows: 8, full: true, required: true }] : []),
      { name: 'note', label: 'Ghi chú', type: 'textarea', full: true }, { name: 'active', label: 'Đang sử dụng', type: 'toggle', default: true }
    ];
    function edit(record) {
      const dialog = formDialog(record ? `Sửa ${labels[key].toLowerCase()}` : `Thêm ${labels[key].toLowerCase()}`, fields, record ? { ...record, stepsText: arr(record.steps).join('\n') } : {}, (v, errors, view) => {
        if (!session.isHR) { errors._form = 'Cần quyền HR.'; return; }
        v.code = v.code.trim().toUpperCase(); v.name = v.name.trim();
        if (!v.code) errors.code = 'Nhập mã danh mục.';
        if (!v.name) errors.name = 'Nhập tên danh mục.';
        if (cat(key).some(r => r.id !== record?.id && u.fold(r.code) === u.fold(v.code))) errors.code = 'Mã danh mục đã tồn tại.';
        if (isSteps) {
          v.steps = v.stepsText.split('\n').map(s => s.trim()).filter(Boolean); delete v.stepsText;
          if (!v.steps.length) errors.stepsText = 'Cần ít nhất một bước.';
        }
        if (key === 'loai_hop_dong') {
          if (v.months === '') v.months = null;
          if (v.months !== null && (!Number.isInteger(v.months) || v.months < 1 || v.months > 1200)) errors.months = 'Nhập số tháng nguyên từ 1 đến 1200, hoặc để trống.';
        }
        if (key === 'ngach_bac_luong' && !Number.isInteger(v.step)) errors.step = 'Bậc phải là số nguyên dương.';
        if (key === 'luong_toi_thieu_vung' && cat(key).some(r => r.id !== record?.id && r.region === v.region && r.effectiveFrom === v.effectiveFrom)) errors.effectiveFrom = 'Vùng này đã có một mức lương tại ngày hiệu lực đã chọn.';
        if (Object.keys(errors).length) return;
        record ? store.update(`catalogs.${key}`, record.id, v) : store.insert(`catalogs.${key}`, v);
        view.close(); ui.toast('Đã lưu danh mục.'); table.refresh();
      });
      if (record) {
        dialog.view.footer.insertAdjacentHTML('afterbegin', '<button class="button danger" style="margin-right:auto" data-hs-delete>Xoá</button>');
        $('[data-hs-delete]', dialog.view.el).onclick = async () => {
          if (!session.isHR) return;
          const used = store.isUsed(record.id, key);
          if (await ui.confirmDialog({ title: used ? 'Danh mục đang được sử dụng' : 'Xoá danh mục', message: used ? 'Ngừng sử dụng để giữ dữ liệu và lịch sử đã liên kết.' : `Xoá ${record.name}?`, confirmLabel: used ? 'Ngừng sử dụng' : 'Xoá', danger: !used })) {
            used ? store.update(`catalogs.${key}`, record.id, { active: false }) : store.remove(`catalogs.${key}`, record.id);
            dialog.view.close(); table.refresh();
          }
        };
      }
    }
    const table = ui.dataTable($('[data-hs-catalog]'), { rows: () => cat(key), filename: `aceo-${key}.csv`, columns: [
      { key: 'code', label: 'Mã' }, { key: 'name', label: 'Tên danh mục' }, ...spec.columns,
      ...(isSteps ? [{ key: 'steps', label: 'Các bước', value: r => arr(r.steps).join(' → ') }] : []),
      { key: 'active', label: 'Trạng thái', render: r => ui.badge(r.active !== false ? 'active' : 'inactive'), value: r => r.active !== false ? 'Đang sử dụng' : 'Ngừng sử dụng' }, { key: 'note', label: 'Ghi chú' }
    ], onRow: edit });
    $('[data-hs-add-catalog]').onclick = () => edit();
  }
  function workplaceRegionEditor() {
    const box = document.createElement('section'); box.className = 'panel panel-pad hs-region-panel';
    box.innerHTML = '<h2>Gán nơi làm việc ↔ vùng</h2><p class="muted small">Áp dụng khi kiểm tra lương cơ bản của hợp đồng theo ngày bắt đầu. Gán mặc định Vùng I chỉ phục vụ dữ liệu chạy thử.</p><div data-hs-region-form></div>' + action('Lưu gán vùng', 'save-regions', true);
    ui.main().append(box);
    const mapping = store.setting('hoSo.workplaceRegions', {});
    const form = ui.formBuilder($('[data-hs-region-form]', box), cat('noi_lam_viec').map(w => ({ name: w.id, label: w.name, type: 'select', options: regions, required: w.active !== false })), mapping);
    $('[data-hs-save-regions]', box).onclick = () => {
      if (!session.isHR || Object.keys(form.validate()).length) return;
      store.saveSetting('hoSo.workplaceRegions', form.values()); ui.toast('Đã lưu vùng cho nơi làm việc.');
    };
  }
  function catalogRoute(key) {
    if (!session.isHR) return denied();
    if (!labels[key]) return denied('Danh mục không tồn tại');
    const spec = catalogSpec(key);
    const specialized = ['thu_tuc_tiep_nhan', 'thu_tuc_thoi_viec', 'loai_hop_dong', 'loai_phu_cap', 'ngach_bac_luong', 'luong_toi_thieu_vung'];
    if (specialized.includes(key)) structuredCatalog(key);
    else ui.catalogPage(key, spec.columns, spec.fields);
    if (key === 'luong_toi_thieu_vung') workplaceRegionEditor();
  }
  function salaryPermissionsPage() {
    if (!session.isHR) return denied();
    ui.main().innerHTML = ui.pageHeader('Phân quyền lương theo phạm vi', 'Mỗi dòng cấp quyền cho một người hoặc vai trò, trong các phòng ban đã chọn. Không có dòng khớp nghĩa là không được xem lương.') + '<section class="panel panel-pad"><div class="hs-section-title"><h3>Người / vai trò × phạm vi phòng ban</h3>' + action('Thêm phạm vi', 'add-permission') + '</div><div class="table-scroll" data-hs-permissions></div><p class="field-error" data-hs-permission-error role="alert"></p><div class="hs-section-title"><span class="muted small">Áp dụng cho bảng, CSV, bản in và chi tiết hợp đồng.</span>' + action('Lưu phân quyền', 'save-permissions', true) + '</div></section>';
    const subjects = [...Object.entries(session.roleLabels).map(([key, label]) => ({ value: `role:${key}`, label: `Vai trò: ${label}` })), ...employeeOptions().map(o => ({ value: `person:${o.value}`, label: o.label }))];
    let values = arr(store.setting('hoSo.salaryPermissions', [])).map(r => ({ ...r, subject: /^(role|person):/.test(r.subject) ? r.subject : `person:${r.subject}` })), forms = [];
    const read = () => forms.map(([subject, scope]) => ({ ...subject.values(), ...scope.values() }));
    function render() {
      const wrap = $('[data-hs-permissions]');
      wrap.innerHTML = `<table class="hs-permissions"><thead><tr><th>Người / vai trò</th><th>Phòng ban được xem lương</th><th></th></tr></thead><tbody>${values.map((r, i) => `<tr data-hs-permission-row="${i}"><td data-hs-subject></td><td data-hs-scope></td><td><button class="icon-button" type="button" data-hs-remove-permission aria-label="Xoá phạm vi">${ui.icon('trash')}</button></td></tr>`).join('')}</tbody></table>${values.length ? '' : '<p class="muted">Chưa cấp quyền xem lương cho người hoặc vai trò nào.</p>'}`;
      forms = $$('[data-hs-permission-row]', wrap).map((tr, i) => {
        const subject = ui.formBuilder($('[data-hs-subject]', tr), [{ name: 'subject', label: 'Người / vai trò', type: 'select', options: subjects, required: true, full: true }], values[i]);
        const scope = ui.formBuilder($('[data-hs-scope]', tr), [{ name: 'departments', label: 'Phạm vi phòng ban', type: 'multiselect', options: [{ value: '*', label: 'Toàn công ty' }, ...opts('phong_ban')], required: true, full: true }], values[i]);
        $('[data-hs-remove-permission]', tr).onclick = () => { values = read(); values.splice(i, 1); render(); };
        return [subject, scope];
      });
    }
    render();
    $('[data-hs-add-permission]').onclick = () => { values = read(); values.push({ subject: 'role:employee', departments: [] }); render(); };
    $('[data-hs-save-permissions]').onclick = () => {
      if (!session.isHR) return;
      const invalid = forms.flat().map(form => form.validate()).some(errors => Object.keys(errors).length);
      values = read();
      if (invalid || values.some(r => !subjects.some(s => s.value === r.subject) || !r.departments.length)) { $('[data-hs-permission-error]').textContent = 'Chọn người / vai trò và ít nhất một phạm vi cho mỗi dòng.'; return; }
      $('[data-hs-permission-error]').textContent = '';
      store.saveSetting('hoSo.salaryPermissions', values); ui.toast('Đã lưu phạm vi xem lương.');
    };
  }
  function settingsRoute(group) {
    if (!session.isHR) return denied();
    if (!definitions[group]) return denied('Cài đặt không tồn tại');
    const items = definitions[group].map(item => item.key === 'defaultSigner' ? { ...item, options: employeeOptions() } : item);
    ui.settingsPage({ title: `Cài đặt chung · ${{ employee: 'Hồ sơ nhân sự', contract: 'Hợp đồng lao động', decision: 'Quyết định' }[group]}`, path: `hoSo.${group}`, items });
  }
  const catalogLink = key => ({ label: labels[key], path: `ho-so/danh-muc/${key.replace(/_/g, '-')}` });
  const settingsLink = group => ({ label: 'Cài đặt chung', path: `ho-so/cai-dat/${group}` });
  H.hoSo = { kinds, definitions, settings, ensureDefaults, canSeeEmployee, canSeeSalary, nextCode, contractEndDate, minimumSalary, checkMinimumSalary, validateContract, contractState, expiring, decisionValidation, transitionDecision, processDueDecisions, procedureSnapshot, startProcedure, employeeForm, employeeDetail, contractForm, contractDetail, decisionForm, decisionDetail };
  ensureDefaults();
  H.registerModule({
    id: 'ho-so', label: 'Hồ sơ nhân sự', color: '#6A4BEA', icon: 'users',
    nav: () => [
      { label: 'Tổng quan', icon: 'grid', path: 'ho-so/tong-quan' },
      { label: 'Quản lý nhân sự', icon: 'users', path: 'ho-so/danh-sach' },
      { label: 'Hợp đồng', icon: 'file', path: 'ho-so/hop-dong' },
      { label: 'Quyết định', icon: 'briefcase', path: 'ho-so/quyet-dinh', count: () => session.isHR ? store.list('decisions').filter(d => d.status === 'cho-duyet').length || '' : '' },
      { label: 'Cài đặt chung', icon: 'settings', hrOnly: true, children: ['vi_tri_cong_viec', 'chuc_vu', 'noi_lam_viec', 'phong_ban'].map(catalogLink) },
      { label: 'Cài đặt đối tượng', icon: 'box', hrOnly: true, tree: true, children: [
        { label: 'Hồ sơ nhân sự', children: [settingsLink('employee'), { label: 'Phân quyền lương theo phạm vi', path: 'ho-so/phan-quyen-luong' }, ...['loai_chung_chi', 'loai_lao_dong', 'lich_su_cong_viec', 'thu_tuc_tiep_nhan', 'thu_tuc_thoi_viec', 'luong_toi_thieu_vung', 'noi_cap_ho_chieu', 'trinh_do_hoc_van'].map(catalogLink)] },
        { label: 'Hợp đồng lao động', children: [settingsLink('contract'), ...['loai_hop_dong', 'loai_phu_cap', 'hinh_thuc_luong', 'ngach_bac_luong'].map(catalogLink)] },
        { label: 'Quyết định', children: [settingsLink('decision'), ...['hinh_thuc_khen_thuong', 'hinh_thuc_ky_luat', 'ly_do_dieu_chuyen', 'ly_do_tiep_nhan', 'ly_do_bo_nhiem', 'ly_do_mien_nhiem', 'ly_do_cham_dut_hdld'].map(catalogLink)] }
      ] }
    ],
    routes: {
      'tong-quan': () => page(overview), 'danh-sach': () => page(employeeList), 'quan-ly-nhan-su': () => page(employeeList),
      'chi-tiet/:id': ({ params }) => page(() => employeeDetail(params.id)),
      'hop-dong': () => page(contractsPage), 'hop-dong/:id': ({ params }) => { page(contractsPage); contractDetail(params.id); },
      'quyet-dinh': () => page(decisionsPage), 'quyet-dinh/:id': ({ params }) => { page(decisionsPage); decisionDetail(params.id); },
      'danh-muc/:key': ({ params }) => page(() => catalogRoute(params.key.replace(/-/g, '_'))),
      'cai-dat/:group': ({ params }) => page(() => settingsRoute(params.group)),
      'phan-quyen-luong': () => page(salaryPermissionsPage)
    }
  });
  if (typeof document !== 'undefined') {
    const style = document.createElement('style');
    style.textContent = `
      .hs-two-col{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin:20px 0}
      .hs-section-title{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:24px 0 14px}
      .hs-section-title h2,.hs-section-title h3{margin:0}.hs-profile{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:20px}
      .hs-profile h2{margin:0 0 6px}.hs-profile p{margin:4px 0 8px}.hs-repeat-row{display:grid;grid-template-columns:1fr 34px;gap:8px;border-bottom:1px solid #edf0f4;padding:12px 0;align-items:center}
      .hs-repeat-row .form-grid{margin:0}.hs-check{display:flex;align-items:flex-start;gap:10px;padding:12px 0;border-bottom:1px solid #edf0f4;line-height:1.6;cursor:pointer}.hs-check input{margin-top:4px;accent-color:#6A4BEA}
      .hs-inline{display:flex;gap:8px;align-items:center;margin:16px 0}.hs-inline select{min-width:0;flex:1}.hs-bar-label{display:flex;justify-content:space-between;gap:12px;margin-bottom:8px;font-size:12px}
      .hs-departments{display:grid;gap:19px;margin-top:22px}.hs-bar-track{height:8px;background:#f0ecfc;border-radius:8px;overflow:hidden}.hs-bar-track span{display:block;height:100%;border-radius:8px;background:#6A4BEA}
      .hs-birthday{display:flex;justify-content:space-between;align-items:center;gap:15px;padding:15px 0;border-bottom:1px solid #edf0f4;color:inherit}.hs-birthday strong{font-size:12px;color:#6A4BEA}
      .hs-warning{color:#a36800;font-size:12px;font-weight:600;white-space:nowrap}.hs-prewrap{white-space:pre-wrap;line-height:1.8;overflow-wrap:anywhere}.hs-region-panel{margin-top:24px}.hs-print{color:#222;font:14px/1.8 Arial,sans-serif;padding:12px}
      .hs-print-frame{position:fixed;left:0;bottom:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none}
      .hs-permissions{min-width:650px}.hs-permissions td:first-child{min-width:220px}.hs-permissions td:nth-child(2){min-width:320px}.hs-permissions .field{margin:0}.hs-permissions .field-label{font-size:11px;color:#738098}
      .hs-repeat-row select[multiple]{min-height:115px}.hs-check input:checked+span{color:#738073;text-decoration:line-through}
      @media(max-width:1000px){.hs-two-col{grid-template-columns:1fr}.hs-profile{align-items:flex-start;flex-wrap:wrap}.hs-inline{flex-wrap:wrap}}
    `;
    document.head.append(style);
    processDueDecisions();
    setInterval(() => {
      if (processDueDecisions() && window.location.hash.startsWith('#/ho-so/')) refresh();
    }, 60000);
  }
})(window);
