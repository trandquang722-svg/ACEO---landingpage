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
      { key: 'codePrefix', label: 'Tiền tố mã nhân sự', control: 'text', default: 'NV', description: 'Tiền tố tự động khi sinh mã nhân sự mới (VD: NV001).' },
      { key: 'codeDigits', label: 'Độ dài phần số (1–10)', control: 'number', min: 1, max: 10, default: 3, placeholder: 'Số chữ số', description: 'Số chữ số đệm sau tiền tố mã nhân sự.' },
      { key: 'requireCCCD', label: 'Bắt buộc CCCD', control: 'toggle', default: false, description: 'Khi bật, bắt buộc nhập số CCCD 12 chữ số khi tạo/sửa hồ sơ.' },
      { key: 'requireEmail', label: 'Bắt buộc email', control: 'toggle', default: true, description: 'Khi bật, bắt buộc nhập địa chỉ email hợp lệ cho nhân sự.' },
      { key: 'selfEdit', label: 'Cho nhân viên tự sửa hồ sơ', control: 'toggle', default: false, description: 'Chỉ sửa thông tin cá nhân của chính mình; thông tin công việc do HR quản lý.' },
      { key: 'birthdayReminder', label: 'Nhắc sinh nhật', control: 'toggle', default: true, description: 'Hiện danh sách sinh nhật tháng này ở màn hình Dashboard.' }
    ],
    contract: [
      { key: 'codePrefix', label: 'Tiền tố số hợp đồng', control: 'text', default: 'HĐ', description: 'Tiền tố tự động khi sinh số hợp đồng mới (VD: HĐ-2026-001).' },
      { key: 'expiryDays', label: 'Nhắc trước hết hạn (ngày)', control: 'number', default: 30, placeholder: 'Số ngày cảnh báo', description: 'Số ngày trước khi hết hạn để gắn cảnh báo hợp đồng sắp hết hạn.' },
      { key: 'salaryBase', label: 'Lương cơ sở cho ngạch bậc (VNĐ)', control: 'number', default: 2340000, placeholder: 'Lương cơ sở', description: 'Giá trị minh hoạ; dùng để gợi ý lương = hệ số × lương cơ sở.' },
      { key: 'editActive', label: 'Cho phép sửa hợp đồng đã hiệu lực', control: 'toggle', default: false, description: 'Khi tắt, chỉ được sửa hợp đồng ở trạng thái bản nháp.' }
    ],
    decision: [
      ...Object.entries(kinds).map(([key, k]) => ({ key: `prefix_${key}`, label: `Tiền tố QĐ ${k.label.toLowerCase()}`, control: 'text', default: 'QĐ', description: `Tiền tố mã tự sinh cho quyết định ${k.label.toLowerCase()}.` })),
      { key: 'requireApproval', label: 'Bắt buộc duyệt trước khi hiệu lực', control: 'toggle', default: true, description: 'Khi tắt, HR có thể phát hành trực tiếp từ bản nháp. Biến động áp dụng từ ngày hiệu lực.' },
      { key: 'defaultSigner', label: 'Người ký mặc định', control: 'select', options: employeeOptions(), default: '', description: 'Tự điền người ký khi tạo quyết định mới.' }
    ]
  };

  function settings(group) {
    return Object.fromEntries(definitions[group].map(d => [d.key, store.setting(`hoSo.${group}.${d.key}`, d.default)]));
  }
  const regions = ['Vùng I', 'Vùng II', 'Vùng III', 'Vùng IV'];
  const PAY_MASK = '•••';
  const PAY_MASK_TITLE = 'Chỉ người có quyền lương được xem';
  const payMaskHTML = () => `<span class="pay-masked" title="${PAY_MASK_TITLE}">${PAY_MASK}</span>`;

  function defaultSalaryPermissions() {
    const list = [{ subject: 'role:hr', departments: ['*'] }];
    const seen = new Set();
    const activeEmps = store.list('employees').filter(e => e.status !== 'nghi-viec');
    const titles = cat('chuc_vu');
    const positions = cat('vi_tri_cong_viec');
    const depts = cat('phong_ban');
    const titleOf = e => titles.find(t => t.id === e.titleId);
    const posOf = e => positions.find(p => p.id === e.positionId);
    const deptOf = e => depts.find(d => d.id === e.departmentId);
    const isDirector = text => { const f = u.fold(text); return /\bgiam doc\b/.test(f) && !/\bpho\b/.test(f); };
    const isChiefAcc = text => /\bke toan truong\b/.test(u.fold(text));
    const isFinanceDept = text => /\b(ke toan|tai chinh)\b/.test(u.fold(text));
    const isDeptHead = text => /\btruong phong\b/.test(u.fold(text));

    activeEmps.forEach(e => {
      if (isDirector(titleOf(e)?.name) || isDirector(posOf(e)?.name)) seen.add(e.id);
    });
    let foundChiefAcc = false;
    activeEmps.forEach(e => {
      if (isChiefAcc(titleOf(e)?.name) || isChiefAcc(posOf(e)?.name)) { seen.add(e.id); foundChiefAcc = true; }
    });
    if (!foundChiefAcc) {
      activeEmps.forEach(e => {
        if (isDeptHead(titleOf(e)?.name) && isFinanceDept(deptOf(e)?.name)) { seen.add(e.id); foundChiefAcc = true; }
      });
    }
    if (!foundChiefAcc) {
      cat('khoi_luong').forEach(b => {
        arr(b.approvalFlow).forEach(st => {
          if (isChiefAcc(st.label) && activeEmps.some(e => e.id === st.employeeId)) seen.add(st.employeeId);
        });
      });
    }
    seen.forEach(id => list.push({ subject: `person:${id}`, departments: ['*'] }));
    return list;
  }

  function salaryPermissionRules() {
    const saved = store.setting('hoSo.salaryPermissions');
    return arr(saved === undefined ? defaultSalaryPermissions() : saved);
  }

  function isLegacyDefaultSalaryPermissions(rules) {
    return Array.isArray(rules) && rules.length === 1 &&
      rules[0]?.subject === 'role:hr' &&
      Array.isArray(rules[0]?.departments) && rules[0].departments.length === 1 && rules[0].departments[0] === '*';
  }

  function ensureDefaults() {
    store.transaction(() => {
      if (!Array.isArray(store.data.catalogs.lich_su_cong_viec)) Object.entries(kinds).forEach(([kind, k]) => store.insert('catalogs.lich_su_cong_viec', { id: `HSBD-${kind}`, code: kind.toUpperCase(), name: k.label, kind, active: true }));
      const savedPerms = store.setting('hoSo.salaryPermissions');
      if (savedPerms === undefined) {
        store.saveSetting('hoSo.salaryPermissions', defaultSalaryPermissions());
        if (!store.setting('hoSo.salaryPermissionsV2')) store.saveSetting('hoSo.salaryPermissionsV2', true);
      } else if (!store.setting('hoSo.salaryPermissionsV2')) {
        if (isLegacyDefaultSalaryPermissions(savedPerms)) store.saveSetting('hoSo.salaryPermissions', defaultSalaryPermissions());
        store.saveSetting('hoSo.salaryPermissionsV2', true);
      }
      if (store.setting('hoSo.workplaceRegions') === undefined) store.saveSetting('hoSo.workplaceRegions', Object.fromEntries(cat('noi_lam_viec').map(w => [w.id, regions[0]])));
    });
  }

  function canSeeSalary(employeeId) {
    const e = person(employeeId);
    if (!e) return false;
    return salaryPermissionRules().some(r =>
      [session.employeeId, `person:${session.employeeId}`, `role:${session.role}`].includes(r.subject) &&
      (arr(r.departments).includes('*') || arr(r.departments).includes(e.departmentId)));
  }

  function canSeePay(employeeId) {
    if (!employeeId) return false;
    return employeeId === session.employeeId || canSeeSalary(employeeId);
  }

  function canSeeAnySalary() {
    return salaryPermissionRules().some(r =>
      [session.employeeId, `person:${session.employeeId}`, `role:${session.role}`].includes(r.subject) &&
      arr(r.departments).length > 0);
  }

  const canSeeEmployee = e => !!e && (session.isHR || e.id === session.employeeId || canSeeSalary(e.id) || (session.isManager && (e.departmentId === session.employee.departmentId || e.managerId === session.employeeId)));
  const visibleEmployees = () => store.list('employees').filter(canSeeEmployee);

  const canEditEmployee = e => session.isHR || (e?.id === session.employeeId && settings('employee').selfEdit);

  function nextCode(collection, prefix, digits = 3, year = false) {
    const start = `${String(prefix || (collection === 'employees' ? 'NV' : collection === 'contracts' ? 'HĐ' : 'QĐ')).trim()}${year ? `-${u.today().slice(0, 4)}-` : ''}`;
    const n = store.list(collection).filter(r => String(r.code).startsWith(start)).reduce((max, r) => Math.max(max, Number(String(r.code).slice(start.length)) || 0), 0) + 1;
    return start + String(n).padStart(Math.min(10, Math.max(1, Number(digits) || 3)), '0');
  }

  const validDate = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s)) && u.iso(u.day(s)) === s;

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

  function procedureSteps(row) {
    const steps = H.fieldConfig?.procedureSteps ? H.fieldConfig.procedureSteps(row) : arr(row?.steps).map((step, i) => ({ id: `step-${i}`, owner: 'hr', ownerLabel: 'HCNS', dueDays: null, required: true, needsFile: false, ...(typeof step === 'string' ? { label: step } : step) }));
    return steps.map((step, i) => ({ ...step, ...(typeof row?.steps?.[i] === 'object' ? row.steps[i] : {}), label: step.label || row?.steps?.[i]?.label || String(row?.steps?.[i] || '') }));
  }
  function procedureSnapshot(key, catalogId) {
    const row = lookup(key, catalogId) || cat(key).find(r => r.active !== false);
    return row ? { catalogId: row.id, name: row.name, startedAt: new Date().toISOString(), steps: procedureSteps(row).map(step => ({ ...step, done: false })) } : { name: labels[key], steps: [] };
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
  let currentRender = null;
  function refresh() { H.refresh(); if (typeof document !== 'undefined' && currentRender) currentRender(); }
  function page(render) { ensureDefaults(); processDueDecisions(); currentRender = render; render(); }
  function selectField(fieldName, label, key, required = false) { return { name: fieldName, label, type: 'select', options: opts(key), required }; }
  function action(label, key, primary = false) { return `<button class="button ${primary ? 'primary' : ''}" type="button" data-hs-${key}>${esc(label)}</button>`; }

  let employeeWs = null;
  const profilePopups = new Set();
  function newChildPopup(options = {}) {
    const parent = [...profilePopups].filter(p => p.el.isConnected).pop();
    const view = ui.recordPopup({ size: 'lg', ...options, onClose: () => { options.onClose?.(); if (parent?.el.isConnected) parent.refreshProfile?.(); } });
    view.parentProfile = parent;
    setRecordBack(view);
    return view;
  }
  function setRecordBack(view) {
    const parent = view.parentProfile;
    view.setBack(parent?.el.isConnected ? { label: `Quay lại hồ sơ ${parent.employeeName}`, onClick: view.close } : null);
  }
  function formDialog(title, fields, values, onSave, { popup = null, onBack = null, size = 'lg' } = {}) {
    const subject = fields.some(f => f.name === 'signedDate') ? 'HỢP ĐỒNG LAO ĐỘNG' : /nhân sự/i.test(title) ? 'NHÂN SỰ' : fields.some(f => f.name === 'effectiveDate') ? 'QUYẾT ĐỊNH' : title.replace(/^(Sửa|Thêm|Chỉnh sửa) /, '').toLocaleUpperCase('vi-VN');
    const view = popup || newChildPopup({ size });
    if (popup && size) view.setSize(size);
    view.setTitle(`THÔNG TIN ${subject}`, `${title}${values.code ? ' · ' + values.code : ''}`);
    view.setContent(''); view.setNav(null); view.setShortcuts({});
    view.setFooter('', action('Huỷ', 'cancel') + action('Lưu', 'save', true));
    if (onBack) view.setBack({ label: /nhân sự/i.test(title) ? 'Quay lại hồ sơ' : 'Quay lại chi tiết', onClick: onBack });
    const form = ui.formBuilder(view.body, fields, values);
    $('[data-hs-cancel]', view.el).onclick = onBack || view.close;
    $('[data-hs-save]', view.el).onclick = () => {
      const errors = form.validate(); onSave(form.values(), errors, view, form); form.errors(errors);
    };
    return { view, form };
  }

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

  /* ========== EMPLOYEES ========== */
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
      { name: 'taxCode', label: 'Mã số thuế cá nhân' }, { name: 'bhxhNo', label: 'Mã số BHXH' },
      { name: 'bankName', label: 'Ngân hàng' }, { name: 'bankAccount', label: 'Số tài khoản nhận lương' },
      { name: 'commit08', label: 'Cam kết thu nhập thấp (mẫu 08)', type: 'toggle', default: false, hint: 'Hợp đồng dưới 3 tháng đã nộp cam kết thì không khấu trừ 10% thuế.' },
      { name: 'insuranceSalary', label: 'Mức lương đóng BH ghi đè (VNĐ)', type: 'money', min: 0, hint: 'Để trống để tự tính từ hợp đồng và phụ cấp đóng BH.' },
      { name: 'avatarColor', label: 'Màu avatar', type: 'color', default: '#0A74BB' }
    ];
  }

  function employeeForm(record, onboarding = false, popup = null, onBack = null) {
    if (!canEditEmployee(record) || (!record && !session.isHR)) return fail('Bạn không có quyền sửa hồ sơ này.');
    if (record && !popup) return employeeDetail(record.id, null, true);
    const s = settings('employee'), personal = !session.isHR;
    const allowMoney = record ? canSeePay(record.id) : canSeeAnySalary();
    const baseFields = employeeFields();
    const fields = (H.fieldConfig?.resolveForm ? H.fieldConfig.resolveForm('employee', baseFields, { employeeId: record?.id || '' }) : baseFields)
      .filter(f => (!personal || !f.name || privateFields.includes(f.name)) && (allowMoney || f.type !== 'money'));
    const values = record || { code: nextCode('employees', s.codePrefix, s.codeDigits), startDate: u.today(), status: 'thu-viec', leaveQuota: 0, avatarColor: '#0A74BB' };
    if (onboarding && !personal) fields.push(selectField('procedureId', 'Mẫu thủ tục tiếp nhận', 'thu_tuc_tiep_nhan', true));
    let savedId;
    const dialog = formDialog(record ? 'Chỉnh sửa hồ sơ nhân sự' : onboarding ? 'Tiếp nhận nhân sự' : 'Thêm nhân sự', fields, { ...values, procedureId: cat('thu_tuc_tiep_nhan').find(r => r.active !== false)?.id }, (v, errors, view) => {
      v = { ...clone(values), ...v };
      if (!allowMoney && record) {
        const moneyKeys = new Set(['insuranceSalary', ...arr(H.fieldConfig?.get?.('employee')?.fields).filter(f => f.type === 'money').map(f => f.name)]);
        moneyKeys.forEach(k => { if (Object.prototype.hasOwnProperty.call(record, k)) v[k] = clone(record[k]); else delete v[k]; });
      }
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
      ui.toast('Đã lưu hồ sơ nhân sự.'); refresh();
      employeeDetail(record?.id || savedId, view);
    }, { popup, onBack, size: 'xl' });
    const extra = document.createElement('div'); dialog.view.body.append(extra);
    const certificates = repeatedRows(extra, 'Chứng chỉ', [selectField('typeId', 'Loại chứng chỉ', 'loai_chung_chi', true), { name: 'issuedDate', label: 'Ngày cấp', type: 'date', required: true }], record?.certificates);
  }

  const employeeContracts = id => store.list('contracts').filter(c => c.employeeId === id);
  const employeeDecisions = id => store.list('decisions').filter(d => d.employeeId === id);
  function currentContract(e) {
    const rows = employeeContracts(e.id).filter(c => c.status !== 'cham-dut');
    const effective = c => contractState(c) === 'hieu-luc' && c.startDate <= u.today();
    return rows.sort((a, b) => Number(effective(b)) - Number(effective(a)) || b.startDate.localeCompare(a.startDate) || String(b.signedDate || '').localeCompare(String(a.signedDate || '')))[0];
  }
  const renewableContract = c => !!c && session.isHR && canSeeSalary(c.employeeId) && person(c.employeeId)?.status !== 'nghi-viec' && !!c.endDate && !c.renewedContractId && !['nhap', 'cham-dut'].includes(contractState(c));
  const editableContract = c => session.isHR && canSeeSalary(c.employeeId) && (c.status === 'nhap' || (contractState(c) === 'hieu-luc' && settings('contract').editActive));
  function employeeHasData(e) {
    const contains = value => Array.isArray(value) ? value.some(contains) : value && typeof value === 'object' ? Object.values(value).some(contains) : value === e.id;
    return !!(arr(e.workHistory).length || arr(e.certificates).length || Object.keys(e.procedures || {}).length ||
      ['requests', 'contracts', 'decisions', 'activityLogs'].some(key => contains(store.list(key))) ||
      contains(store.list('employees').filter(x => x.id !== e.id)) || contains(store.data.settings) || contains(store.data.catalogs));
  }
  async function deleteEmployee(e) {
    if (!session.isHR || employeeHasData(e) || e.id === session.employeeId) return;
    if (!await ui.confirmDialog({ title: 'Xoá nhân sự', message: `Xoá hồ sơ ${e.code} · ${e.name}?`, confirmLabel: 'Xoá', danger: true })) return;
    if (!session.isHR || employeeHasData(e) || e.id === session.employeeId) return;
    store.remove('employees', e.id); refresh(); ui.toast('Đã xoá hồ sơ nhân sự.');
  }
  function employeeActions() {
    const workingHR = e => session.isHR && e.status !== 'nghi-viec';
    return [
      { id: 'view', icon: 'eye', label: 'Xem hồ sơ', tone: 'blue', group: 'profile', onClick: e => employeeDetail(e.id) },
      { id: 'edit', icon: 'edit', label: 'Sửa hồ sơ', tone: 'blue', group: 'profile', visible: canEditEmployee, onClick: e => employeeForm(e) },
      { id: 'files', icon: 'file', label: 'Xem file hồ sơ', tone: 'blue', group: 'profile', badge: e => employeeFileGroups(e, false).reduce((sum, group) => sum + group.files.length, 0), onClick: e => employeeFiles(e.id) },
      { id: 'contract', icon: 'contract', label: 'Tạo hợp đồng', tone: 'blue', group: 'contract', visible: e => workingHR(e) && canSeeSalary(e.id), onClick: e => contractForm(null, e.id) },
      { id: 'renew', icon: 'renew', label: 'Gia hạn HĐ', tone: 'green', group: 'contract', visible: e => workingHR(e) && contractState(currentContract(e) || {}) === 'hieu-luc' && renewableContract(currentContract(e)), onClick: e => contractForm(null, e.id, currentContract(e)) },
      { id: 'offboard', icon: 'offboard', label: 'Cho thôi việc (chấm dứt HĐLĐ)', tone: 'red', group: 'end', visible: workingHR, onClick: e => decisionForm('cham-dut-hdld', null, e.id, true) },
      { id: 'delete', icon: 'trash', label: 'Xoá', tone: 'red', group: 'end', visible: e => session.isHR && e.id !== session.employeeId && !employeeHasData(e), onClick: deleteEmployee }
    ];
  }
  function contractActions() {
    return [
      { id: 'view', icon: 'eye', label: 'Xem', tone: 'blue', onClick: c => contractDetail(c.id) },
      { id: 'print', icon: 'file', label: 'Xem / In', tone: 'gray', onClick: contractPrint },
      { id: 'edit', icon: 'edit', label: 'Sửa', tone: 'blue', visible: editableContract, onClick: c => contractForm(c) },
      { id: 'renew', icon: 'renew', label: 'Gia hạn', tone: 'green', visible: renewableContract, onClick: c => contractForm(null, c.employeeId, c) },
      { id: 'appendix', icon: 'doc', label: 'Phụ lục điều chỉnh lương', tone: 'blue', visible: c => session.isHR && canSeeSalary(c.employeeId) && contractState(c) === 'hieu-luc', onClick: c => appendixForm(c) },
      { id: 'terminate', icon: 'offboard', label: 'Chấm dứt', tone: 'red', visible: c => session.isHR && person(c.employeeId)?.status !== 'nghi-viec' && contractState(c) === 'hieu-luc', onClick: c => decisionForm('cham-dut-hdld', null, c.employeeId, true) }
    ];
  }
  async function changeDecision(d, target) {
    const label = { 'cho-duyet': 'Gửi duyệt', 'da-duyet': 'Duyệt', huy: 'Huỷ' }[target];
    const note = await ui.confirmDialog({ title: `${label} quyết định`, message: `${d.code} · ${person(d.employeeId)?.name}`, confirmLabel: label, requireNote: target === 'huy', danger: target === 'huy' });
    if (!note) return;
    const result = transitionDecision(d.id, target, typeof note === 'string' ? note : '');
    if (result.error) return fail(result.error);
    refresh(); ui.toast(result.scheduled ? 'Đã duyệt. Chờ ngày hiệu lực để áp dụng.' : 'Đã cập nhật quyết định và hồ sơ.');
  }
  function decisionActions() {
    return [
      { id: 'view', icon: 'eye', label: 'Xem', tone: 'blue', onClick: d => decisionDetail(d.id) },
      { id: 'edit', icon: 'edit', label: 'Sửa', tone: 'blue', visible: d => session.isHR && d.status === 'nhap' && (!(['khen-thuong', 'ky-luat'].includes(d.kind) && Number(d.amount) > 0) || canSeeSalary(d.employeeId)), onClick: d => decisionForm(d.kind, d) },
      { id: 'send', icon: 'send', label: 'Gửi duyệt', tone: 'blue', visible: d => session.isHR && d.status === 'nhap', onClick: d => changeDecision(d, 'cho-duyet') },
      { id: 'approve', icon: 'approve', label: 'Duyệt', tone: 'green', visible: d => session.isHR && (d.status === 'cho-duyet' || (d.status === 'nhap' && !settings('decision').requireApproval)), onClick: d => changeDecision(d, 'da-duyet') },
      { id: 'cancel', icon: 'reject', label: 'Huỷ', tone: 'red', visible: d => session.isHR && (['nhap', 'cho-duyet'].includes(d.status) || (d.status === 'da-duyet' && d.managedByHoSo && !d.appliedAt && d.effectiveDate > u.today())), onClick: d => changeDecision(d, 'huy') }
    ];
  }
  function employeeExpanded(target, e) {
    target.innerHTML = '<div class="hs-expanded-block"><h3>Hợp đồng</h3><div data-employee-contracts></div></div><div class="hs-expanded-block"><h3>Quyết định</h3><div data-employee-decisions></div></div>';
    ui.dataTable($('[data-employee-contracts]', target), { rows: () => employeeContracts(e.id), columns: contractColumns().filter(c => !['employeeId', 'baseSalary', 'allowances', 'warning'].includes(c.key)), rowActions: contractActions(), selectable: false, export: false, onRow: c => contractDetail(c.id) });
    ui.dataTable($('[data-employee-decisions]', target), { rows: () => employeeDecisions(e.id), columns: decisionColumns().filter(c => !['employeeId', 'reasonId', 'signerId', 'applied'].includes(c.key)), rowActions: decisionActions(), selectable: false, export: false, onRow: d => decisionDetail(d.id) });
  }
  function employeeColumns() {
    return [
      { key: 'code', label: 'Mã' },
      { key: 'name', label: 'Họ tên', render: e => `<div class="cell-person">${ui.avatar(e)}<span>${esc(e.name)}<small>${esc(name('phong_ban', e.departmentId))}</small></span></div>` },
      { key: 'positionId', label: 'Vị trí / Chức vụ', value: e => `${name('vi_tri_cong_viec', e.positionId)} / ${name('chuc_vu', e.titleId)}`, render: e => `<span>${esc(name('vi_tri_cong_viec', e.positionId))}<small class="cell-subline">${esc(name('chuc_vu', e.titleId))}</small></span>` },
      { key: 'currentContract', label: 'Hợp đồng hiện tại', value: e => currentContract(e)?.code || 'Chưa có HĐ', render: e => {
        const c = currentContract(e);
        if (!c) return '<span class="muted">Chưa có HĐ</span>';
        const days = c.endDate ? u.diffDays(c.endDate, u.today()) : null;
        return `<strong>${esc(c.code)}</strong><small class="cell-subline">${esc(name('loai_hop_dong', c.typeId))}</small><small class="cell-subline">${c.endDate ? `đến ${u.date(c.endDate)}` : 'Không xác định thời hạn'}</small>${c.status === 'nhap' ? ui.badge('nhap') : c.startDate > u.today() ? ui.badge('nhap', 'Chưa đến hiệu lực') : ''}${c.status !== 'nhap' && days !== null && days <= 30 ? `<span class="alert-pill ${days < 0 ? 'danger' : 'warn'}">${days < 0 ? 'Đã hết hạn' : `Còn ${days} ngày`}</span>` : ''}`;
      } },
      { key: 'latestDecision', label: 'Quyết định gần nhất', value: e => employeeDecisions(e.id).slice().sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate))[0]?.code || '', render: e => {
        const rows = employeeDecisions(e.id), latest = rows.slice().sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate))[0], pending = rows.filter(d => d.status === 'cho-duyet').length;
        return `${latest ? `${esc(kinds[latest.kind]?.label)}<small class="cell-subline">${u.date(latest.effectiveDate)}</small>` : '<span class="muted">Chưa có QĐ</span>'}${pending ? ui.badge('cho-duyet', `${pending} chờ duyệt`) : ''}`;
      } },
      { key: 'startDate', label: 'Ngày vào', defaultHidden: true, value: e => u.date(e.startDate) },
      ...(H.fieldConfig?.listColumns?.('employee') || []),
      { key: 'status', label: 'Trạng thái', value: e => employeeStatuses[e.status], render: e => `${ui.badge(e.status, employeeStatuses[e.status])}<small class="cell-subline">Vào ${esc(u.date(e.startDate))}</small>` }
    ];
  }

  function findCatalogByCodeOrName(key, raw) {
    const q = u.fold(String(raw || '').trim());
    if (!q) return null;
    return cat(key).find(r => r.active !== false && (u.fold(r.code) === q || u.fold(r.name) === q));
  }

  function employeeImportSpec() {
    const s = settings('employee');
    const dept = cat('phong_ban')[1] || cat('phong_ban')[0];
    const pos = cat('vi_tri_cong_viec')[0];
    const title = cat('chuc_vu').slice(-1)[0];
    const wp = cat('noi_lam_viec')[0];
    const lt = cat('loai_lao_dong')[0];
    return {
      title: 'Nhân sự',
      templateFilename: 'aceo-mau-nhan-su.csv',
      columns: [
        { key: 'code', label: 'Mã NV' },
        { key: 'name', label: 'Họ tên' },
        { key: 'gender', label: 'Giới tính' },
        { key: 'dob', label: 'Ngày sinh (yyyy-mm-dd)' },
        { key: 'phone', label: 'Điện thoại' },
        { key: 'email', label: 'Email' },
        { key: 'departmentCode', label: 'Mã phòng ban' },
        { key: 'positionCode', label: 'Mã vị trí' },
        { key: 'titleCode', label: 'Mã chức vụ' },
        { key: 'workplaceCode', label: 'Mã nơi làm việc' },
        { key: 'laborTypeCode', label: 'Mã loại lao động' },
        { key: 'startDate', label: 'Ngày vào làm' },
        { key: 'status', label: 'Trạng thái (chinh-thuc/thu-viec)' },
        { key: 'leaveQuota', label: 'Quỹ phép' }
      ],
      sampleRows: () => [
        { code: nextCode('employees', s.codePrefix, s.codeDigits), name: 'Nguyễn Văn An', gender: 'Nam', dob: '1995-04-12', phone: '0912349901', email: 'an.nv@demo.aceo.vn', departmentCode: dept?.code || 'KD', positionCode: pos?.code || 'NV_KD', titleCode: title?.code || 'NV', workplaceCode: wp?.code || 'VP_HN', laborTypeCode: lt?.code || 'FULLTIME', startDate: u.today(), status: 'thu-viec', leaveQuota: 0 },
        { code: 'NV999', name: 'Trần Thị Bình', gender: 'Nữ', dob: '1993-08-20', phone: '0912349902', email: 'binh.tt@demo.aceo.vn', departmentCode: dept?.code || 'KD', positionCode: pos?.code || 'NV_KD', titleCode: title?.code || 'NV', workplaceCode: wp?.code || 'VP_HN', laborTypeCode: lt?.code || 'FULLTIME', startDate: u.today(), status: 'chinh-thuc', leaveQuota: 12 }
      ],
      validateRow(raw, lineNo, seen) {
        if (!session.isHR) return { error: 'Cần quyền HR để nhập nhân sự' };
        const code = String(raw.code || '').trim().toUpperCase();
        const fullName = String(raw.name || '').trim();
        if (!code) return { error: 'Thiếu mã nhân sự' };
        if (!fullName) return { error: 'Thiếu họ tên' };
        if (seen.has(u.fold(code)) || store.list('employees').some(e => u.fold(e.code) === u.fold(code))) return { error: `Mã ${code} đã tồn tại` };
        if (raw.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.email)) return { error: 'Email không hợp lệ' };
        if (s.requireEmail && !raw.email) return { error: 'Cài đặt yêu cầu nhập email' };
        const d = findCatalogByCodeOrName('phong_ban', raw.departmentCode) || cat('phong_ban')[0];
        const p = findCatalogByCodeOrName('vi_tri_cong_viec', raw.positionCode) || cat('vi_tri_cong_viec')[0];
        const t = findCatalogByCodeOrName('chuc_vu', raw.titleCode) || cat('chuc_vu').slice(-1)[0];
        const w = findCatalogByCodeOrName('noi_lam_viec', raw.workplaceCode) || cat('noi_lam_viec')[0];
        const l = findCatalogByCodeOrName('loai_lao_dong', raw.laborTypeCode) || cat('loai_lao_dong')[0];
        if (!d || !p || !t || !w || !l) return { error: 'Không khớp danh mục phòng ban / vị trí / chức vụ' };
        const startDate = validDate(raw.startDate) ? raw.startDate : u.today();
        const status = employeeStatuses[raw.status] ? raw.status : 'thu-viec';
        seen.add(u.fold(code));
        return {
          record: {
            code, name: fullName, gender: raw.gender === 'Nữ' ? 'Nữ' : 'Nam',
            dob: validDate(raw.dob) ? raw.dob : '', phone: raw.phone || '', email: raw.email || '',
            departmentId: d.id, positionId: p.id, titleId: t.id, workplaceId: w.id, laborTypeId: l.id,
            managerId: null, startDate, status, leaveQuota: Math.max(0, Number(raw.leaveQuota || 0)), avatarColor: '#0A74BB'
          }
        };
      },
      commit(records) {
        store.transaction(() => {
          records.forEach(r => store.insert('employees', r));
          store.logActivity({ module: 'ho-so', section: 'Danh sách nhân sự', action: `Import CSV (${records.length} nhân sự)`, detail: records.map(r => `${r.code} – ${r.name}`).slice(0, 6).join(', ') });
        });
        return records.length;
      }
    };
  }

  function employeeList(initialTab = 'dang-lam-viec', query = new URLSearchParams()) {
    const workspace = ui.listWorkspace(ui.main(), {
      id: 'ho-so-employees',
      rowActions: employeeActions(),
      renderExpanded: employeeExpanded,
      expandedRows: query.get('employee') ? [query.get('employee')] : [],
      tabIconPosition: 'top',
      onTabChange: tab => { query.delete('employee'); query.set('tab', tab); window.history.replaceState(null, '', `#/ho-so/danh-sach?${query}`); },
      initialFilters: { contractState: query.get('contract') || '', decisionKind: query.get('decision') || '' },
      entity: 'employees',
      title: 'Danh sách nhân sự',
      addTitle: 'Thêm mới',
      onAdd: session.isHR ? () => employeeForm() : null,
      addMenu: session.isHR ? [
        { heading: 'Nhân sự' },
        { label: 'Thêm nhân sự', icon: 'user', onClick: () => employeeForm() },
        { label: 'Tiếp nhận nhân sự (kèm thủ tục)', icon: 'users', onClick: () => employeeForm(null, true) },
        { heading: 'Hợp đồng' }, { label: 'Hợp đồng lao động', icon: 'contract', onClick: () => contractForm() },
        { heading: 'Quyết định' },
        ...Object.entries(kinds).map(([kind, item]) => ({ label: item.label, icon: kind === 'khen-thuong' ? 'reward' : kind === 'ky-luat' ? 'discipline' : 'file', onClick: () => decisionForm(kind, null, null, kind === 'cham-dut-hdld') }))
      ] : null,
      searchPlaceholder: 'Tìm kiếm',
      searchText: e => `${e.code} ${e.name} ${e.email} ${e.phone} ${name('phong_ban', e.departmentId)} ${name('vi_tri_cong_viec', e.positionId)}`,
      rows: () => visibleEmployees().filter(e => !query.get('employee') || e.id === query.get('employee')),
      activeTab: initialTab,
      dateOf: e => e.startDate,
      tabs: [
        { id: 'dang-lam-viec', label: 'Đang làm việc', icon: 'users', test: e => e.status !== 'nghi-viec' },
        { id: 'thu-viec', label: 'Thử việc', icon: 'clock', test: e => e.status === 'thu-viec' },
        { id: 'hd-sap-het-han', label: 'HĐ sắp hết hạn', icon: 'contract', test: e => e.status !== 'nghi-viec' && expiring(currentContract(e) || {}, 30) },
        { id: 'chua-co-hd', label: 'Chưa có HĐ', icon: 'alert', test: e => e.status !== 'nghi-viec' && !currentContract(e) },
        { id: 'qd-cho-duyet', label: 'QĐ chờ duyệt', icon: 'approve', test: e => employeeDecisions(e.id).some(d => d.status === 'cho-duyet') },
        { id: 'nghi-viec', label: 'Nghỉ việc', icon: 'offboard', test: e => e.status === 'nghi-viec' },
        { id: 'tat-ca', label: 'Tất cả', icon: 'menu', test: () => true }
      ],
      sideFilters: [
        {
          title: 'Phòng ban', key: 'dept',
          items: rows => cat('phong_ban').filter(d => d.active !== false).map(d => ({ value: d.id, label: d.name, count: rows.filter(e => e.departmentId === d.id).length })),
          test: (e, val) => e.departmentId === val
        },
        {
          title: 'Nơi làm việc', key: 'workplace',
          items: rows => cat('noi_lam_viec').filter(w => w.active !== false).map(w => ({ value: w.id, label: w.name, count: rows.filter(e => e.workplaceId === w.id).length })),
          test: (e, val) => e.workplaceId === val
        },
        {
          title: 'Loại lao động', key: 'labor',
          items: rows => cat('loai_lao_dong').filter(l => l.active !== false).map(l => ({ value: l.id, label: l.name, count: rows.filter(e => e.laborTypeId === l.id).length })),
          test: (e, val) => e.laborTypeId === val
        }
      ],
      filters: [
        { key: 'contractState', label: 'Hợp đồng', options: Object.entries(contractStatuses).map(([value, label]) => ({ value, label })), test: (e, value) => employeeContracts(e.id).some(c => contractState(c) === value) },
        { key: 'decisionKind', label: 'Loại quyết định', options: Object.entries(kinds).map(([value, k]) => ({ value, label: k.label })), test: (e, value) => employeeDecisions(e.id).some(d => d.kind === value) },
        { key: 'departmentId', label: 'Phòng ban', options: () => opts('phong_ban') },
        { key: 'workplaceId', label: 'Nơi làm việc', options: () => opts('noi_lam_viec') },
        { key: 'titleId', label: 'Chức vụ', options: () => opts('chuc_vu') },
        { key: 'from', label: 'Vào làm từ', type: 'date', test: (e, v) => e.startDate >= v },
        { key: 'to', label: 'Vào làm đến', type: 'date', test: (e, v) => e.startDate <= v }
      ],
      toolbarExtra: session.isHR ? `<button type="button" class="ws-tool-btn text" data-hs-import-contracts>${ui.icon('import')}<span>Nhập HĐ</span></button><button type="button" class="ws-tool-btn text" data-hs-import-decisions>${ui.icon('import')}<span>Nhập QĐ</span></button>` : '',
      bindToolbarExtra: el => {
        if ($('[data-hs-import-contracts]', el)) $('[data-hs-import-contracts]', el).onclick = () => ui.openImportModal({ ...contractImportSpec(), onDone: refresh });
        if ($('[data-hs-import-decisions]', el)) $('[data-hs-import-decisions]', el).onclick = () => ui.openImportModal({ ...decisionImportSpec(), onDone: refresh });
      },
      columns: employeeColumns(),
      importSpec: session.isHR ? employeeImportSpec() : null,
      filename: 'aceo-nhan-su.csv',
      settingsPath: 'ho-so/cai-dat/danh-muc/vi-tri-cong-viec',
      onRow: e => employeeDetail(e.id)
    });
    $('table.dense-table', ui.main()).classList.add('hs-employee-list');
    employeeWs = workspace;
    currentRender = () => workspace.refresh();
  }

  /* ========== EMPLOYEE DETAIL & WORK TIMELINE ========== */
  function fieldInfo(label, value) {
    const body = value === PAY_MASK ? payMaskHTML() : esc(value || '—');
    return `<div class="detail-field"><label>${esc(label)}</label><div>${body}</div></div>`;
  }

  const timelineKindTone = {
    'khen-thuong': 'green',
    'ky-luat': 'orange',
    'dieu-chuyen': 'blue',
    'bo-nhiem': 'purple',
    'mien-nhiem': 'orange',
    'tiep-nhan': 'teal',
    'cham-dut-hdld': 'red'
  };

  function timelineDiffText(before, after, d) {
    const parts = [];
    const fromDept = before?.departmentId || d?.fromDepartmentId;
    const toDept = after?.departmentId || d?.toDepartmentId;
    if (fromDept && toDept && fromDept !== toDept) {
      parts.push(`${name('phong_ban', fromDept)} → ${name('phong_ban', toDept)}`);
    } else if (toDept && d?.kind === 'dieu-chuyen') {
      parts.push(`Chuyển đến ${name('phong_ban', toDept)}`);
    }
    const fromTitle = before?.titleId;
    const toTitle = after?.titleId || d?.toTitleId;
    if (fromTitle && toTitle && fromTitle !== toTitle) {
      parts.push(`${name('chuc_vu', fromTitle)} → ${name('chuc_vu', toTitle)}`);
    } else if (toTitle && ['bo-nhiem', 'mien-nhiem'].includes(d?.kind)) {
      parts.push(`Chức vụ: ${name('chuc_vu', toTitle)}`);
    }
    const fromPos = before?.positionId;
    const toPos = after?.positionId;
    if (fromPos && toPos && fromPos !== toPos) {
      parts.push(`${name('vi_tri_cong_viec', fromPos)} → ${name('vi_tri_cong_viec', toPos)}`);
    }
    const fromWp = before?.workplaceId;
    const toWp = after?.workplaceId;
    if (fromWp && toWp && fromWp !== toWp) {
      parts.push(`${name('noi_lam_viec', fromWp)} → ${name('noi_lam_viec', toWp)}`);
    }
    const fromStatus = before?.status;
    const toStatus = after?.status;
    if (fromStatus && toStatus && fromStatus !== toStatus) {
      parts.push(`${employeeStatuses[fromStatus] || fromStatus} → ${employeeStatuses[toStatus] || toStatus}`);
    } else if (d?.kind === 'tiep-nhan') {
      parts.push('Thử việc → Chính thức');
    } else if (d?.kind === 'cham-dut-hdld') {
      parts.push('Đang làm việc → Nghỉ việc');
    }
    return parts.join(' · ');
  }

  function buildWorkTimeline(e) {
    if (!e) return [];
    const items = [];
    const historyRows = arr(e.workHistory);
    const approvedDecisions = employeeDecisions(e.id).filter(d => d.status === 'da-duyet' || d.appliedAt);
    const seenDecisionIds = new Set();
    let hasTerminationEvent = false;

    // 1. Quyết định đã duyệt / đã áp dụng (gộp dữ liệu before/after từ e.workHistory nếu trùng decisionId)
    approvedDecisions.forEach(d => {
      seenDecisionIds.add(d.id);
      if (d.kind === 'cham-dut-hdld') hasTerminationEvent = true;
      const wh = historyRows.find(h => h.decisionId === d.id);
      const variation = lookup('lich_su_cong_viec', wh?.variationTypeId) || cat('lich_su_cong_viec').find(r => r.kind === d.kind);
      const eventType = variation?.name || kinds[d.kind]?.label || 'Quyết định';
      const before = d.before || wh?.before || null;
      const after = d.after || wh?.after || null;
      const diffText = timelineDiffText(before, after, d);
      const reasonText = name(kinds[d.kind]?.catalog || '', d.reasonId || d.formId);
      const content = String(d.content || '').trim();
      const summary = content || (reasonText !== '—' ? reasonText : '');
      const actors = [];
      const signer = person(d.signerId)?.name;
      const approver = person(d.approvedBy)?.name || (wh?.by ? person(wh.by)?.name : '');
      if (signer) actors.push(`Người ký: ${signer}`);
      if (approver && approver !== signer) actors.push(`Người duyệt: ${approver}`);
      const metas = [];
      if (reasonText && reasonText !== '—' && !u.fold(summary).includes(u.fold(reasonText))) metas.push(reasonText);
      if (['khen-thuong', 'ky-luat'].includes(d.kind) && Number(d.amount) > 0) {
        metas.push(`Mức áp dụng: ${canSeePay(e.id) ? u.money(d.amount) : PAY_MASK}`);
      }
      if (d.status === 'da-duyet' && !d.appliedAt && d.managedByHoSo && d.effectiveDate > u.today()) {
        metas.push('Đã duyệt · Chờ ngày hiệu lực');
      }
      const careerKind = ['dieu-chuyen', 'bo-nhiem', 'mien-nhiem', 'tiep-nhan', 'cham-dut-hdld'].includes(d.kind);
      items.push({
        id: `dec:${d.id}`,
        date: String(d.effectiveDate || d.approvedAt || '').slice(0, 10),
        sortOrder: d.kind === 'cham-dut-hdld' ? 90 : 50,
        categories: careerKind ? ['quyet-dinh', 'cong-tac'] : ['quyet-dinh'],
        eventType,
        tone: timelineKindTone[d.kind] || 'blue',
        diffText,
        summary,
        refType: 'decision',
        refId: d.id,
        refCode: d.code,
        actorLabel: actors.join(' · '),
        meta: metas.join(' · ')
      });
    });

    // 2. Các mốc trong e.workHistory chưa có trong danh sách quyết định ở trên
    historyRows.forEach((h, idx) => {
      if (h.decisionId && seenDecisionIds.has(h.decisionId)) return;
      const linkedDec = h.decisionId ? store.get('decisions', h.decisionId) : null;
      const linkedCon = h.contractId ? store.get('contracts', h.contractId) : null;
      const variation = lookup('lich_su_cong_viec', h.variationTypeId) || (h.kind ? cat('lich_su_cong_viec').find(r => r.kind === h.kind) : null);
      const eventType = variation?.name || kinds[h.kind]?.label || h.action || 'Thay đổi trạng thái';
      const foldedType = u.fold(eventType);
      if (/cham dut|nghi viec|thoi viec/.test(foldedType)) hasTerminationEvent = true;
      const diffText = timelineDiffText(h.before, h.after, linkedDec);
      const dateStr = String(h.at || '').slice(0, 10);
      const tone = timelineKindTone[h.kind] || (/cham dut|nghi viec|thoi viec/.test(foldedType) ? 'red' : /thuong|tiep nhan|chinh thuc/.test(foldedType) ? 'green' : /ky luat|mien nhiem/.test(foldedType) ? 'orange' : 'blue');
      const actorName = h.by ? (person(h.by)?.name || 'Hệ thống') : '';
      items.push({
        id: `wh:${h.id || idx}:${dateStr}`,
        date: dateStr,
        sortOrder: 45,
        categories: linkedDec ? ['quyet-dinh', 'cong-tac'] : linkedCon ? ['hop-dong'] : ['cong-tac'],
        eventType,
        tone,
        diffText,
        summary: String(h.note || '').trim(),
        refType: linkedDec ? 'decision' : linkedCon ? 'contract' : null,
        refId: linkedDec?.id || linkedCon?.id || null,
        refCode: linkedDec?.code || linkedCon?.code || null,
        actorLabel: actorName ? `Người duyệt: ${actorName}` : '',
        meta: ''
      });
    });

    // 3. Toàn bộ hợp đồng lao động (ký mới / gia hạn / chấm dứt)
    const sortedContracts = employeeContracts(e.id).slice().sort((a, b) =>
      String(a.startDate || a.signedDate || '').localeCompare(String(b.startDate || b.signedDate || '')) ||
      String(a.signedDate || '').localeCompare(String(b.signedDate || ''))
    );
    sortedContracts.forEach((c, idx) => {
      const prev = (c.renewedFromId ? store.get('contracts', c.renewedFromId) : null) || (idx > 0 ? sortedContracts[idx - 1] : null);
      const isRenewal = Boolean(c.renewedFromId || (idx > 0 && sortedContracts[idx - 1].status !== 'nhap'));
      const cState = contractState(c);
      const typeLabel = name('loai_hop_dong', c.typeId);
      const diffParts = [];
      if (isRenewal && prev) {
        if (prev.typeId && prev.typeId !== c.typeId) diffParts.push(`${name('loai_hop_dong', prev.typeId)} → ${typeLabel}`);
        if (canSeePay(e.id) && Number(prev.baseSalary) > 0 && Number(c.baseSalary) > 0 && Number(prev.baseSalary) !== Number(c.baseSalary)) {
          diffParts.push(`Lương CB: ${u.money(prev.baseSalary)} → ${u.money(c.baseSalary)}`);
        }
      }
      const termText = `${u.date(c.startDate)} – ${c.endDate ? u.date(c.endDate) : 'Không xác định thời hạn'}`;
      const metas = [`Trạng thái: ${contractStatuses[cState] || cState}`];
      if (c.signedDate && c.signedDate !== c.startDate) metas.push(`Ngày ký: ${u.date(c.signedDate)}`);
      if (Number(c.baseSalary) > 0 && !diffParts.some(p => p.startsWith('Lương CB:'))) {
        metas.push(`Lương CB: ${canSeePay(e.id) ? u.money(isDailyContract(c) ? (c.dailyRate ?? c.baseSalary) : c.baseSalary) : PAY_MASK}`);
      }
      items.push({
        id: `con:${c.id}:start`,
        date: String(c.startDate || c.signedDate || '').slice(0, 10),
        sortOrder: isRenewal ? 35 : 30,
        categories: ['hop-dong'],
        eventType: isRenewal ? 'Gia hạn HĐ' : 'Ký HĐ',
        tone: isRenewal ? 'green' : 'blue',
        diffText: diffParts.join(' · '),
        summary: `${typeLabel} · ${termText}`,
        refType: 'contract',
        refId: c.id,
        refCode: c.code,
        actorLabel: '',
        meta: metas.join(' · ')
      });
      if (c.status === 'cham-dut' && !hasTerminationEvent) {
        items.push({
          id: `con:${c.id}:end`,
          date: String(c.terminatedAt || c.endDate || c.startDate || '').slice(0, 10),
          sortOrder: 80,
          categories: ['hop-dong'],
          eventType: 'Chấm dứt HĐ',
          tone: 'red',
          diffText: 'Hiệu lực → Chấm dứt',
          summary: `Chấm dứt ${typeLabel}`,
          refType: 'contract',
          refId: c.id,
          refCode: c.code,
          actorLabel: '',
          meta: ''
        });
      }
    });

    // 4. Mốc vào làm (e.startDate)
    if (validDate(e.startDate)) {
      const earliestTransfer = approvedDecisions
        .filter(d => d.kind === 'dieu-chuyen' && (d.before?.departmentId || d.fromDepartmentId))
        .sort((a, b) => String(a.effectiveDate || '').localeCompare(String(b.effectiveDate || '')))[0];
      const earliestTitleChange = approvedDecisions
        .filter(d => ['bo-nhiem', 'mien-nhiem'].includes(d.kind) && d.before?.titleId)
        .sort((a, b) => String(a.effectiveDate || '').localeCompare(String(b.effectiveDate || '')))[0];
      const initDept = earliestTransfer?.before?.departmentId || earliestTransfer?.fromDepartmentId || e.departmentId;
      const initTitle = earliestTitleChange?.before?.titleId || e.titleId;
      const wpName = name('noi_lam_viec', e.workplaceId);
      const mgrName = e.managerId ? person(e.managerId)?.name : '';
      items.push({
        id: `join:${e.id}:${e.startDate}`,
        date: String(e.startDate).slice(0, 10),
        sortOrder: 10,
        categories: ['cong-tac'],
        eventType: 'Vào làm',
        tone: 'teal',
        diffText: '',
        summary: `Gia nhập công ty tại ${name('phong_ban', initDept)} · ${name('vi_tri_cong_viec', e.positionId)} (${name('chuc_vu', initTitle)})`,
        refType: null,
        refId: null,
        refCode: null,
        actorLabel: mgrName ? `Quản lý trực tiếp: ${mgrName}` : '',
        meta: wpName !== '—' ? `Nơi làm việc: ${wpName}` : ''
      });
    }

    // 5. Mốc nghỉ việc / chấm dứt HĐLĐ từ e.terminationDate (nếu chưa có QĐ chấm dứt)
    if (validDate(e.terminationDate) && !hasTerminationEvent) {
      items.push({
        id: `term:${e.id}:${e.terminationDate}`,
        date: String(e.terminationDate).slice(0, 10),
        sortOrder: 90,
        categories: ['cong-tac'],
        eventType: 'Chấm dứt HĐLĐ',
        tone: 'red',
        diffText: 'Đang làm việc → Nghỉ việc',
        summary: 'Kết thúc quá trình làm việc tại công ty.',
        refType: null,
        refId: null,
        refCode: null,
        actorLabel: '',
        meta: ''
      });
    }

    // Bỏ trùng và sắp xếp mới nhất trên cùng
    const seenKeys = new Set();
    return items.filter(it => {
      if (!it.date) return false;
      const key = it.refType && it.refId
        ? `${it.refType}:${it.refId}:${it.eventType}:${it.date}`
        : `${u.fold(it.eventType)}:${it.date}:${u.fold(it.diffText)}:${u.fold(it.summary)}`;
      if (seenKeys.has(key)) return false;
      seenKeys.add(key);
      return true;
    }).sort((a, b) => String(b.date).localeCompare(String(a.date)) || b.sortOrder - a.sortOrder);
  }

  function tenureText(e) {
    if (!validDate(e?.startDate)) return '—';
    const end = e.status === 'nghi-viec' && validDate(e.terminationDate) ? e.terminationDate : u.today();
    const totalDays = Math.max(0, u.diffDays(end, e.startDate));
    const years = Math.floor(totalDays / 365);
    const months = Math.floor((totalDays % 365) / 30);
    if (years > 0 && months > 0) return `${years} năm ${months} tháng`;
    if (years > 0) return `${years} năm`;
    if (months > 0) return `${months} tháng`;
    return `${totalDays} ngày`;
  }

  function renderWorkTimeline(e, target, { showSummary = false } = {}) {
    const allItems = buildWorkTimeline(e);
    const filterDefs = [
      { id: 'all', label: 'Tất cả', empty: 'Chưa ghi nhận mốc nào trong quá trình làm việc.' },
      { id: 'hop-dong', label: 'Hợp đồng', empty: 'Chưa có mốc hợp đồng lao động nào.' },
      { id: 'quyet-dinh', label: 'Quyết định', empty: 'Chưa có quyết định nhân sự nào đã duyệt hoặc áp dụng.' },
      { id: 'cong-tac', label: 'Công tác', empty: 'Chưa có mốc quá trình công tác nào.' }
    ];
    let activeFilter = 'all';
    const countOf = fid => (fid === 'all' ? allItems.length : allItems.filter(it => it.categories.includes(fid)).length);

    const summaryHTML = showSummary ? `<section class="fc-detail-section hs-work-overview">
      <h4 class="fc-detail-heading">THÔNG TIN CÔNG VIỆC HIỆN TẠI</h4>
      <div class="detail-grid fc-detail-grid">
        ${fieldInfo('Phòng ban', name('phong_ban', e.departmentId))}
        ${fieldInfo('Vị trí công việc', name('vi_tri_cong_viec', e.positionId))}
        ${fieldInfo('Chức vụ', name('chuc_vu', e.titleId))}
        ${fieldInfo('Nơi làm việc', name('noi_lam_viec', e.workplaceId))}
        ${fieldInfo('Loại lao động', name('loai_lao_dong', e.laborTypeId))}
        ${fieldInfo('Quản lý trực tiếp', person(e.managerId)?.name || '—')}
        ${fieldInfo('Ngày vào làm', u.date(e.startDate))}
        ${fieldInfo('Thâm niên', tenureText(e))}
      </div>
    </section>` : '';

    target.innerHTML = `${summaryHTML}<section class="fc-detail-section hs-work-history-section">
      <div class="hs-tl-head">
        <h4 class="fc-detail-heading">QUÁ TRÌNH LÀM VIỆC</h4>
        <div class="hs-tl-filters" role="tablist" aria-label="Lọc quá trình làm việc">
          ${filterDefs.map(f => `<button type="button" role="tab" class="hs-tl-chip${f.id === activeFilter ? ' active' : ''}" aria-selected="${f.id === activeFilter}" data-tl-filter="${f.id}">${esc(f.label)} <span class="hs-tl-chip-count">${countOf(f.id)}</span></button>`).join('')}
        </div>
      </div>
      <div class="hs-tl-body" data-hs-tl-body></div>
    </section>`;

    const listEl = $('[data-hs-tl-body]', target);
    function renderList() {
      const visible = activeFilter === 'all' ? allItems : allItems.filter(it => it.categories.includes(activeFilter));
      if (!visible.length) {
        const emptyText = filterDefs.find(f => f.id === activeFilter)?.empty || 'Chưa có dữ liệu quá trình làm việc.';
        listEl.innerHTML = `<div class="hs-tl-empty">${ui.icon('history')}<div><strong>${esc(emptyText)}</strong><span>Các hợp đồng, quyết định đã duyệt và biến động nhân sự sẽ tự động cập nhật tại đây.</span></div></div>`;
        return;
      }
      listEl.innerHTML = `<ol class="hs-tl-list">${visible.map(it => `<li class="hs-tl-item">
        <time class="hs-tl-date">${u.date(it.date)}</time>
        <span class="hs-tl-rail" aria-hidden="true"><span class="hs-tl-dot tone-${esc(it.tone)}"></span></span>
        <div class="hs-tl-card">
          <div class="hs-tl-top">
            <span class="hs-tl-type tone-${esc(it.tone)}">${esc(it.eventType)}</span>
            ${it.refCode && it.refId ? `<button type="button" class="hs-tl-ref" data-tl-ref-type="${esc(it.refType)}" data-tl-ref-id="${esc(it.refId)}">${ui.icon(it.refType === 'contract' ? 'contract' : 'file', 'xs')}<span>${esc(it.refCode)}</span></button>` : ''}
          </div>
          ${it.diffText ? `<div class="hs-tl-diff">${esc(it.diffText)}</div>` : ''}
          ${it.summary ? `<p class="hs-tl-summary">${esc(it.summary)}</p>` : ''}
          ${(it.actorLabel || it.meta) ? `<div class="hs-tl-meta">${[it.actorLabel, it.meta].filter(Boolean).map(m => `<span>${esc(m).split(PAY_MASK).join(payMaskHTML())}</span>`).join('<span class="hs-tl-sep">·</span>')}</div>` : ''}
        </div>
      </li>`).join('')}</ol>`;
      $$('[data-tl-ref-id]', listEl).forEach(btn => {
        btn.onclick = () => {
          const refType = btn.dataset.tlRefType, refId = btn.dataset.tlRefId;
          if (refType === 'contract') contractDetail(refId);
          else if (refType === 'decision') decisionDetail(refId);
        };
      });
    }

    $$('[data-tl-filter]', target).forEach(btn => {
      btn.onclick = () => {
        activeFilter = btn.dataset.tlFilter;
        $$('[data-tl-filter]', target).forEach(b => {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', String(on));
        });
        renderList();
      };
    });
    renderList();
  }

  function employeeGeneral(e, target) {
    const certSection = `<section class="fc-detail-section">
      <h4 class="fc-detail-heading">CHỨNG CHỈ</h4>
      <div class="hs-cert-list">${arr(e.certificates).map(c => `<p class="hs-cert-item">${esc(name('loai_chung_chi', c.typeId))} · <span class="muted">Ngày cấp ${u.date(c.issuedDate)}</span></p>`).join('') || '<p class="muted small" style="margin:0">Chưa cập nhật chứng chỉ.</p>'}</div>
    </section>`;
    if (H.fieldConfig?.detailHTML) {
      const format = (field, row) => {
        const catalogs = { departmentId: 'phong_ban', positionId: 'vi_tri_cong_viec', titleId: 'chuc_vu', workplaceId: 'noi_lam_viec', laborTypeId: 'loai_lao_dong', educationId: 'trinh_do_hoc_van', passportIssuerId: 'noi_cap_ho_chieu' };
        if (catalogs[field.name]) return name(catalogs[field.name], row[field.name]);
        if (field.name === 'managerId') return person(row.managerId)?.name || '—';
        if (field.name === 'status') return employeeStatuses[row.status];
        if (['dob', 'cccdDate', 'startDate'].includes(field.name)) return u.date(row[field.name]);
        if (field.name === 'leaveQuota') return `${u.number(row.leaveQuota)} ngày`;
        if (field.name === 'insuranceSalary') return !canSeePay(row.id) ? PAY_MASK : Number(row.insuranceSalary) > 0 ? u.money(row.insuranceSalary) : 'Tự tính từ hợp đồng';
        if (field.name === 'bankAccount' && !canSeePay(row.id)) return row.bankAccount ? PAY_MASK : '—';
        if (field.name === 'commit08') return row.commit08 ? 'Đã nộp cam kết' : 'Chưa có';
        if (field.name.endsWith('Id')) return Object.values(store.data.catalogs).flat().find(item => item.id === row[field.name])?.name || person(row[field.name])?.name;
        return undefined;
      };
      target.innerHTML = `<div class="hs-general-stack">${H.fieldConfig.detailHTML('employee', e, format)}${certSection}<div data-hs-work-timeline></div></div>`;
    } else {
      target.innerHTML = `<div class="hs-general-stack"><section class="fc-detail-section"><h4 class="fc-detail-heading">THÔNG TIN CHUNG</h4><div class="detail-grid fc-detail-grid">${[
        ['Mã nhân sự', e.code], ['Họ tên', e.name], ['Giới tính', e.gender], ['Ngày sinh', u.date(e.dob)], ['Điện thoại', e.phone], ['Email', e.email],
        ['CCCD', e.cccd], ['Ngày cấp CCCD', u.date(e.cccdDate)], ['Nơi cấp CCCD', e.cccdPlace], ['Số hộ chiếu', e.passportNumber], ['Nơi cấp hộ chiếu', name('noi_cap_ho_chieu', e.passportIssuerId)],
        ['Trình độ học vấn', name('trinh_do_hoc_van', e.educationId)], ['Địa chỉ', e.address], ['Phòng ban', name('phong_ban', e.departmentId)],
        ['Vị trí', name('vi_tri_cong_viec', e.positionId)], ['Chức vụ', name('chuc_vu', e.titleId)], ['Nơi làm việc', name('noi_lam_viec', e.workplaceId)], ['Loại lao động', name('loai_lao_dong', e.laborTypeId)],
        ['Quản lý', person(e.managerId)?.name], ['Ngày vào làm', u.date(e.startDate)], ['Trạng thái', employeeStatuses[e.status]], ['Quỹ phép còn lại', `${u.number(e.leaveQuota)} ngày`]
      ].map(([k, v]) => fieldInfo(k, v)).join('')}</div></section>${certSection}<div data-hs-work-timeline></div></div>`;
    }
    renderWorkTimeline(e, $('[data-hs-work-timeline]', target), { showSummary: false });
  }

  function workHistory(e, target) {
    target.innerHTML = '<div class="hs-general-stack" data-hs-work-full></div>';
    renderWorkTimeline(e, $('[data-hs-work-full]', target), { showSummary: true });
  }

  function proceduresTab(e, target) {
    target.innerHTML = '<div class="hs-two-col">' + ['thu_tuc_tiep_nhan', 'thu_tuc_thoi_viec'].map(key => {
      const snapshot = e.procedures?.[key], p = snapshot ? { ...snapshot, steps: procedureSteps(snapshot) } : null;
      return `<section class="panel panel-pad" data-hs-procedure="${key}"><h3>${labels[key]}</h3>${session.isHR ? `<div class="hs-inline"><select aria-label="Mẫu ${labels[key]}" data-hs-template>${opts(key).map(o => `<option value="${esc(o.value)}" ${p?.catalogId === o.value ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>${action(p ? 'Áp dụng lại mẫu' : 'Bắt đầu', 'start')}</div>` : ''}${p ? `<p class="muted small">${esc(p.name)} · ${p.steps.filter(s => s.done).length}/${p.steps.length} bước hoàn thành</p>${p.steps.map((step, i) => { const due = step.dueDays != null && p.startedAt ? u.addDays(String(p.startedAt).slice(0, 10), Number(step.dueDays)) : ''; return `<div><label class="hs-check"><input type="checkbox" data-hs-step="${i}" ${step.done ? 'checked' : ''} ${session.isHR || e.id === session.employeeId ? '' : 'disabled'}><span>${esc(step.label)}<small class="rp-procedure-meta${due && due < u.today() && !step.done ? ' overdue' : ''}">${esc(step.ownerLabel || (step.owner === 'employee' ? e.name : step.owner === 'manager' ? person(e.managerId)?.name || 'Quản lý' : 'HCNS'))}${due ? ` · Hạn: ${u.date(due)}${due < u.today() && !step.done ? ' · Quá hạn' : ''}` : ''}${step.required ? ' · Bắt buộc' : ''}${step.needsFile ? ' · Cần đính kèm' : ''}</small></span></label>${step.needsFile ? `<label class="rp-procedure-meta">📎 ${esc(arr(step.files).map(f => f.name).join(', ') || 'Chưa đính kèm (lưu tên tệp mô phỏng)')}<input type="file" multiple data-hs-step-files="${i}" ${session.isHR || e.id === session.employeeId ? '' : 'disabled'} aria-label="Tệp cho bước ${esc(step.label)}"></label>` : ''}</div>`; }).join('') || '<p>Danh mục chưa có bước; HR có thể bổ sung ở cài đặt.</p>'}` : '<p class="muted">Chưa bắt đầu thủ tục.</p>'}</section>`;
    }).join('') + '</div>';
    $$('[data-hs-procedure]', target).forEach(section => {
      const key = section.dataset.hsProcedure;
      if (session.isHR) $('[data-hs-start]', section).onclick = async () => {
        if (e.procedures?.[key] && !(await ui.confirmDialog({ title: 'Áp dụng lại thủ tục', message: 'Tiến độ checklist hiện tại sẽ được thay bằng mẫu đã chọn.', confirmLabel: 'Áp dụng' }))) return;
        if (!$('[data-hs-template]', section).value) return fail('Hãy tạo danh mục thủ tục có các bước trước.');
        startProcedure(e.id, key, $('[data-hs-template]', section).value); proceduresTab(person(e.id), target);
      };
      $$('[data-hs-step-files]', section).forEach(input => input.onchange = () => {
        if (!session.isHR && e.id !== session.employeeId) return;
        const procedures = clone(person(e.id).procedures || {}); procedures[key].steps = procedureSteps(procedures[key]);
        const step = procedures[key].steps[Number(input.dataset.hsStepFiles)]; step.files = Array.from(input.files).map(f => ({ name: f.name }));
        store.update('employees', e.id, { procedures }); proceduresTab(person(e.id), target);
      });
      $$('[data-hs-step]', section).forEach(input => {
        input.onchange = () => {
          if (!session.isHR && e.id !== session.employeeId) return;
          const procedures = clone(person(e.id).procedures || {}); procedures[key].steps = procedureSteps(procedures[key]);
          const step = procedures[key].steps[Number(input.dataset.hsStep)];
          step.done = input.checked; step.updatedAt = new Date().toISOString(); step.by = session.employeeId;
          store.update('employees', e.id, { procedures }); proceduresTab(person(e.id), target);
        };
      });
    });
  }

  function employeeDetail(id, existingView = null, edit = false, navigationIds = null) {
    const e = person(id);
    if (!canSeeEmployee(e)) return fail('Không có quyền xem hồ sơ này.');
    const ids = navigationIds || (employeeWs && /#\/ho-so\/(danh-sach|chi-tiet)\b/.test(window.location.hash) ? employeeWs.rows.map(row => row.id) : [id]);
    if (!ids.includes(id)) ids.push(id);
    const view = existingView || ui.recordPopup({ size: 'xl', onClose: () => { profilePopups.delete(view); if (window.location.hash.startsWith('#/ho-so/chi-tiet/')) H.replace('ho-so/danh-sach'); } });
    if (!profilePopups.has(view)) view.el.addEventListener('rp:close', () => profilePopups.delete(view), { once: true });
    profilePopups.add(view); view.employeeName = e.name;
    view.refreshProfile = () => employeeDetail(id, view, false, ids);
    view.setSize('xl'); view.setTitle(`${e.name} · ${e.code}`, `${name('vi_tri_cong_viec', e.positionId)} · ${name('phong_ban', e.departmentId)}`, ui.badge(e.status, employeeStatuses[e.status]));
    view.setBack({ label: 'Danh sách nhân sự', onClick: view.close });
    const position = ids.indexOf(id);
    view.setNav({ index: position, total: ids.length, onPrev: () => employeeDetail(ids[position - 1], view, false, ids), onNext: () => employeeDetail(ids[position + 1], view, false, ids) });
    view.setFooter(action('‹ Quay lại danh sách nhân sự', 'list') + action('Xem file hồ sơ', 'files'), canEditEmployee(e) ? action('Sửa hồ sơ', 'edit-profile', true) : '');
    const current = currentContract(e), procedures = Object.values(e.procedures || {}), steps = procedures.flatMap(p => arr(p.steps));
    view.setContent(`<div class="rp-employee-layout"><aside class="rp-employee-card">${ui.avatar(e, true)}<h3>${esc(e.name)}</h3><p>${esc(e.code)} · ${esc(name('chuc_vu', e.titleId))}</p><p>${esc(e.email || 'Chưa có email')}<br>${esc(e.phone || 'Chưa có số điện thoại')}</p><p>Ngày vào: <b>${u.date(e.startDate)}</b></p><p>Quản lý trực tiếp:<br><b>${esc(person(e.managerId)?.name || 'Chưa cập nhật')}</b></p><p>Hợp đồng hiện tại:<br>${current ? `<button type="button" class="link-btn" data-profile-contract>${esc(current.code)}</button><br>${ui.badge(contractState(current), contractStatuses[contractState(current)])}` : 'Chưa có hợp đồng'}</p><p>Thủ tục: <b>${steps.filter(st => st.done).length}/${steps.length}</b> bước</p></aside><div class="rp-employee-tabs"><div data-hs-tabs></div><div data-hs-content></div></div></div>`);
    if (current) $('[data-profile-contract]', view.el).onclick = () => contractDetail(current.id);
    const content = $('[data-hs-content]', view.el);
    const renderTab = tab => {
      if (tab === 'general') employeeGeneral(person(id), content);
      if (tab === 'work') workHistory(person(id), content);
      if (tab === 'contracts') contractTable(content, id);
      if (tab === 'decisions') decisionTable(content, null, id);
      if (tab === 'procedures') proceduresTab(person(id), content);
      if (tab === 'dependents') dependentsTab(person(id), content);
      if (tab === 'requests') ui.dataTable(content, {
        rows: () => store.list('requests').filter(r => r.employeeId === id && session.canSee(r)),
        filename: 'aceo-don-nhan-su.csv',
        rowActions: H.donTu?.requestActions() || [],
        columns: [
          { key: 'code', label: 'Mã đơn' },
          { key: 'type', label: 'Loại đơn', value: r => H.donTu?.types?.[r.type]?.label || r.type },
          { key: 'description', label: 'Nội dung' },
          { key: 'createdAt', label: 'Ngày tạo', value: r => u.date(r.createdAt) },
          { key: 'status', label: 'Trạng thái', render: r => ui.badge(r.status) }
        ],
        onRow: r => (H.donTu?.detailDrawer ? H.donTu.detailDrawer(r.id) : H.navigate(`don-tu/chi-tiet/${r.id}`))
      });
    };
    ui.tabs($('[data-hs-tabs]', view.el), [{ id: 'general', label: 'Thông tin chung' }, { id: 'work', label: 'Công việc' }, { id: 'contracts', label: 'Hợp đồng' }, { id: 'decisions', label: 'Quyết định' }, { id: 'dependents', label: `Người phụ thuộc${arr(e.dependents).length ? ` (${arr(e.dependents).length})` : ''}` }, { id: 'requests', label: 'Đơn từ' }, { id: 'procedures', label: 'Thủ tục' }], tab => { view.profileTab = tab; renderTab(tab); }, view.profileTab || 'general');
    renderTab(view.profileTab || 'general');
    $('[data-hs-list]', view.el).onclick = view.close;
    $('[data-hs-files]', view.el).onclick = () => employeeFiles(id);
    const editProfile = () => { if (canEditEmployee(person(id))) employeeForm(person(id), false, view, () => employeeDetail(id, view, false, ids)); };
    if ($('[data-hs-edit-profile]', view.el)) $('[data-hs-edit-profile]', view.el).onclick = editProfile;
    view.setShortcuts({ e: editProfile });
    if (edit) editProfile();
    return view;
  }

  /* ========== NGƯỜI PHỤ THUỘC (giảm trừ gia cảnh) ========== */
  const relationLabels = { con: 'Con', 'vo-chong': 'Vợ/chồng', 'cha-me': 'Cha/mẹ', khac: 'Khác' };
  const thisMonth = () => u.today().slice(0, 7);
  const monthText = m => (/^\d{4}-\d{2}$/.test(m || '') ? `${m.slice(5)}/${m.slice(0, 4)}` : '—');
  const activeDependent = d => (d.from || '0000-00') <= thisMonth() && (!d.to || d.to >= thisMonth());
  function dependentsTab(e, container) {
    const list = arr(e.dependents), rate = Number(H.bangLuong?.params?.()?.gtDependent || 6200000), active = list.filter(activeDependent).length, editable = session.isHR, canPay = canSeePay(e.id);
    container.innerHTML = `<div class="hs-section-title"><h3>Người phụ thuộc</h3><div class="hs-tab-actions">${editable ? action('Thêm người phụ thuộc', 'add-dependent', true) : ''}</div></div>
      <p class="info-banner">${active ? (canPay ? `Đang giảm trừ <strong>${active}</strong> người × ${esc(u.money(rate))} = <strong>${esc(u.money(active * rate))}</strong> mỗi tháng khi tính thuế TNCN.` : `Đang giảm trừ <strong>${active}</strong> người (mức giảm trừ thuế: ${payMaskHTML()}).`) : 'Chưa có người phụ thuộc đang được giảm trừ gia cảnh.'} Giảm trừ chỉ áp dụng trong khoảng tháng đã đăng ký.</p><div data-hs-dep-table></div>`;
    ui.dataTable($('[data-hs-dep-table]', container), {
      rows: () => arr(person(e.id)?.dependents),
      filename: 'aceo-nguoi-phu-thuoc.csv', selectable: false,
      columns: [
        { key: 'name', label: 'Họ tên', render: d => `<strong>${esc(d.name)}</strong>` },
        { key: 'relation', label: 'Quan hệ', value: d => relationLabels[d.relation] || d.relation || '—' },
        { key: 'dob', label: 'Ngày sinh', value: d => u.date(d.dob) },
        { key: 'idNo', label: 'Số định danh / MST', value: d => [d.idNo, d.taxCode].filter(Boolean).join(' · ') || '—' },
        { key: 'period', label: 'Giảm trừ', value: d => `Từ ${monthText(d.from)}${d.to ? ` đến ${monthText(d.to)}` : ''}` },
        { key: 'state', label: 'Trạng thái', value: d => (activeDependent(d) ? 'Đang giảm trừ' : 'Không giảm trừ'), render: d => (activeDependent(d) ? ui.badge('hieu-luc', 'Đang giảm trừ') : ui.badge('het-han', 'Không giảm trừ')) }
      ],
      rowActions: editable ? [
        { id: 'edit', icon: 'edit', label: 'Sửa', tone: 'blue', onClick: d => dependentForm(e.id, d) },
        { id: 'delete', icon: 'trash', label: 'Xoá', tone: 'red', onClick: d => removeDependent(e.id, d) }
      ] : [],
      onRow: editable ? d => dependentForm(e.id, d) : undefined
    });
    if (editable) $('[data-hs-add-dependent]', container).onclick = () => dependentForm(e.id, null);
  }
  function dependentForm(employeeId, record) {
    if (!session.isHR) return fail('Cần quyền HR.');
    const e = person(employeeId);
    const values = record ? clone(record) : { relation: 'con', from: thisMonth(), to: '' };
    const fields = [
      { name: 'name', label: 'Họ tên người phụ thuộc', required: true }, { name: 'relation', label: 'Quan hệ', type: 'select', required: true, options: Object.entries(relationLabels).map(([value, label]) => ({ value, label })) },
      { name: 'dob', label: 'Ngày sinh', type: 'date' }, { name: 'idNo', label: 'Số định danh / CCCD' },
      { name: 'taxCode', label: 'MST người phụ thuộc' }, { name: 'from', label: 'Giảm trừ từ tháng', type: 'month', required: true },
      { name: 'to', label: 'Đến tháng', type: 'month', hint: 'Để trống nếu chưa kết thúc.' }
    ];
    formDialog(record ? 'Sửa người phụ thuộc' : 'Thêm người phụ thuộc', fields, values, (v, errors, view) => {
      if (v.to && v.from && v.to < v.from) errors.to = 'Tháng kết thúc phải sau tháng bắt đầu.';
      if (Object.keys(errors).length) return;
      const list = arr(person(employeeId).dependents).slice();
      const rec = { ...(record || {}), ...v, name: String(v.name).trim(), id: record?.id || `NPT-${employeeId}-${Date.now().toString(36)}` };
      const i = list.findIndex(x => x.id === rec.id); if (i >= 0) list[i] = rec; else list.push(rec);
      store.transaction(() => { store.update('employees', employeeId, { dependents: list }); store.logActivity({ module: 'ho-so', section: 'Người phụ thuộc', action: record ? 'Sửa người phụ thuộc' : 'Thêm người phụ thuộc', detail: `${e.name} · ${rec.name}` }); });
      ui.toast('Đã lưu người phụ thuộc.'); view.close();
    }, { size: 'md' });
  }
  async function removeDependent(employeeId, d) {
    const e = person(employeeId);
    if (!(await ui.confirmDialog({ title: 'Xoá người phụ thuộc', message: `${d.name} sẽ không còn được giảm trừ gia cảnh khi tính thuế của ${e.name}.`, confirmLabel: 'Xoá', danger: true }))) return;
    store.transaction(() => { store.update('employees', employeeId, { dependents: arr(e.dependents).filter(x => x.id !== d.id) }); store.logActivity({ module: 'ho-so', section: 'Người phụ thuộc', action: 'Xoá người phụ thuộc', detail: `${e.name} · ${d.name}` }); });
    ui.toast('Đã xoá người phụ thuộc.');
    [...profilePopups].filter(p => p.el.isConnected).pop()?.refreshProfile?.();
  }

  /* ========== PHỤ LỤC ĐIỀU CHỈNH LƯƠNG ========== */
  const isDailyContract = c => c?.salaryFormId === 'HTL05';
  function currentPay(c, date = u.today()) {
    const ap = arr(c.appendices).filter(a => a.status === 'hieu-luc' && a.effectiveDate <= date).sort((a, b) => String(b.effectiveDate).localeCompare(String(a.effectiveDate)))[0] || null;
    return { baseSalary: ap?.baseSalary ?? c.baseSalary, dailyRate: ap?.dailyRate ?? c.dailyRate ?? c.baseSalary, gradeId: ap?.gradeId || c.gradeId, allowances: clone(arr(ap?.allowances || c.allowances)), appendix: ap };
  }
  function appendixForm(c, popup = null, onBack = null) {
    if (!session.isHR || !canSeeSalary(c.employeeId)) return fail('Cần quyền HR và quyền xem lương.');
    const daily = isDailyContract(c), cur = currentPay(c), n = arr(c.appendices).length + 1;
    const values = { code: `PL-${c.code}-${String(n).padStart(2, '0')}`, effectiveDate: u.today(), signedDate: u.today(), status: 'hieu-luc', baseSalary: cur.baseSalary, dailyRate: cur.dailyRate, gradeId: cur.gradeId || '', note: '' };
    const fields = [
      { name: 'code', label: 'Số phụ lục', required: true }, { name: 'effectiveDate', label: 'Ngày hiệu lực', type: 'date', required: true },
      daily ? { name: 'dailyRate', label: 'Đơn giá ngày mới (VNĐ)', type: 'money', min: 0, required: true } : { name: 'baseSalary', label: 'Lương cơ bản mới (VNĐ)', type: 'money', min: 0, required: true },
      selectField('gradeId', 'Ngạch bậc lương', 'ngach_bac_luong'), { name: 'signedDate', label: 'Ngày ký', type: 'date', required: true },
      { name: 'status', label: 'Trạng thái', type: 'select', required: true, options: [{ value: 'nhap', label: 'Bản nháp' }, { value: 'hieu-luc', label: 'Hiệu lực' }] },
      { name: 'note', label: 'Nội dung điều chỉnh', type: 'textarea', full: true, placeholder: 'Ví dụ: điều chỉnh lương sau đánh giá năng lực kỳ 2/2026' }
    ];
    const dialog = formDialog(`Phụ lục điều chỉnh lương · ${c.code}`, fields, values, (v, errors, view) => {
      if (v.effectiveDate < c.startDate || (c.endDate && v.effectiveDate > c.endDate)) errors.effectiveDate = 'Ngày hiệu lực phải nằm trong thời hạn hợp đồng.';
      if (arr(store.get('contracts', c.id).appendices).some(a => a.code === String(v.code).trim())) errors.code = 'Số phụ lục đã tồn tại.';
      if (allowances.validate()) errors._form = 'Kiểm tra các dòng phụ cấp.';
      if (Object.keys(errors).length) return;
      const amount = Number(daily ? v.dailyRate : v.baseSalary) || 0;
      const rec = { id: `PL-${c.id}-${Date.now().toString(36)}`, code: String(v.code).trim(), effectiveDate: v.effectiveDate, baseSalary: amount, ...(daily ? { dailyRate: amount } : {}), gradeId: v.gradeId || '', allowances: allowances.values(), signedDate: v.signedDate, status: v.status, note: String(v.note || '').trim(), createdAt: new Date().toISOString(), createdBy: session.employeeId };
      store.transaction(() => {
        store.update('contracts', c.id, { appendices: [...arr(store.get('contracts', c.id).appendices), rec] });
        store.logActivity({ module: 'ho-so', section: 'Hợp đồng', action: 'Tạo phụ lục điều chỉnh lương', detail: `${c.code} · ${rec.code} · ${u.money(amount)} từ ${u.date(rec.effectiveDate)}` });
      });
      ui.toast('Đã lưu phụ lục điều chỉnh lương.'); refresh(); contractDetail(c.id, view);
    }, { popup, onBack });
    dialog.view.setTitle('PHỤ LỤC ĐIỀU CHỈNH LƯƠNG', `${c.code} · ${person(c.employeeId)?.name || ''}`);
    const hint = document.createElement('div'); hint.className = 'info-banner'; hint.textContent = `Đang áp dụng: ${daily ? `đơn giá ${u.money(cur.dailyRate)}/ngày` : u.money(cur.baseSalary)}${cur.appendix ? ` theo ${cur.appendix.code}` : ' theo hợp đồng gốc'}. Bảng lương sẽ chia đoạn theo ngày hiệu lực của phụ lục.`; dialog.view.body.prepend(hint);
    const repeated = document.createElement('div'); dialog.view.body.append(repeated);
    const allowances = repeatedRows(repeated, 'Phụ cấp áp dụng từ ngày hiệu lực', [selectField('typeId', 'Loại phụ cấp', 'loai_phu_cap', true), { name: 'amount', label: 'Số tiền (VNĐ)', type: 'money', min: 0, required: true }], cur.allowances, { amount: 0 }, (form, event) => {
      if (event?.target.name === 'typeId') form.set('amount', lookup('loai_phu_cap', form.values().typeId)?.amount || 0);
    });
  }
  function appendixPrintHTML(c, a, kind = 'phu-luc') {
    const e = person(c.employeeId), daily = isDailyContract(c), pay = canSeePay(e.id);
    const money = v => (pay ? esc(u.money(v)) : payMaskHTML());
    const allowances = pay ? (arr(a.allowances).map(x => `${esc(name('loai_phu_cap', x.typeId))}: ${esc(u.money(x.amount))}`).join('; ') || 'Không có') : payMaskHTML();
    const head = `<p style="text-align:center">CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM<br><strong>Độc lập – Tự do – Hạnh phúc</strong></p>`;
    if (kind === 'quyet-dinh') return `<article class="hs-print">${head}<h1 style="text-align:center">QUYẾT ĐỊNH</h1><p style="text-align:center">Về việc điều chỉnh lương<br>Số: QĐ-${esc(a.code)}</p><p><strong>GIÁM ĐỐC ${esc(String(store.data.company.name).toLocaleUpperCase('vi-VN'))}</strong></p><p>Căn cứ Bộ luật Lao động 2019; căn cứ hợp đồng lao động số ${esc(c.code)} và phụ lục số ${esc(a.code)};</p><p><strong>QUYẾT ĐỊNH:</strong></p><p>Điều 1. Điều chỉnh ${daily ? 'đơn giá tiền lương ngày' : 'mức lương cơ bản'} của ông/bà <strong>${esc(e.name)}</strong> (mã ${esc(e.code)}), ${esc(name('vi_tri_cong_viec', e.positionId))}, ${esc(name('phong_ban', e.departmentId))} thành <strong>${money(daily ? a.dailyRate : a.baseSalary)}${pay ? (daily ? '/ngày' : '/tháng') : ''}</strong>; phụ cấp: ${allowances}.</p><p>Điều 2. Quyết định có hiệu lực từ ngày ${esc(u.date(a.effectiveDate))}.${a.note ? ` ${esc(a.note)}` : ''}</p><p>Điều 3. Phòng Hành chính – Nhân sự, Phòng Tài chính – Kế toán và ông/bà có tên tại Điều 1 chịu trách nhiệm thi hành.</p><p style="text-align:right">Ngày ${esc(u.date(a.signedDate))}<br><strong>GIÁM ĐỐC</strong></p></article>`;
    return `<article class="hs-print">${head}<h1 style="text-align:center">PHỤ LỤC HỢP ĐỒNG LAO ĐỘNG</h1><p style="text-align:center">Số: ${esc(a.code)}<br>Kèm theo hợp đồng lao động số ${esc(c.code)}</p><p><strong>Bên sử dụng lao động:</strong> ${esc(store.data.company.name)}</p><p><strong>Người lao động:</strong> ${esc(e.name)} · Mã ${esc(e.code)} · CCCD ${esc(e.cccd || 'chưa cập nhật')}</p><p>Hai bên thoả thuận sửa đổi nội dung tiền lương của hợp đồng như sau:</p><p>1. ${daily ? 'Đơn giá tiền lương ngày' : 'Mức lương cơ bản'}: <strong>${money(daily ? a.dailyRate : a.baseSalary)}${pay ? (daily ? '/ngày' : '/tháng') : ''}</strong>${pay && a.gradeId ? ` (ngạch bậc ${esc(name('ngach_bac_luong', a.gradeId))})` : ''}.</p><p>2. Phụ cấp: ${allowances}.</p><p>3. Thời điểm áp dụng: từ ngày <strong>${esc(u.date(a.effectiveDate))}</strong>. Các nội dung khác của hợp đồng giữ nguyên.</p>${a.note ? `<p>Ghi chú: ${esc(a.note)}</p>` : ''}<p>Phụ lục là bộ phận không tách rời của hợp đồng lao động, lập thành 02 bản có giá trị như nhau, mỗi bên giữ 01 bản.</p><table style="width:100%;margin-top:28px;text-align:center"><tr><td><strong>NGƯỜI LAO ĐỘNG</strong></td><td><strong>NGƯỜI SỬ DỤNG LAO ĐỘNG</strong><br>Ngày ${esc(u.date(a.signedDate))}</td></tr></table></article>`;
  }
  function appendixFiles(c, a, includeHTML = true) {
    const base = { date: a.signedDate || a.effectiveDate, size: '96 KB (mô phỏng)', kind: 'html' };
    return [
      { ...base, id: `appendix-${c.id}-${a.id}`, name: `${a.code} · Phụ lục hợp đồng.html`, ...(includeHTML ? { html: appendixPrintHTML(c, a, 'phu-luc') } : {}) },
      { ...base, id: `appendix-qd-${c.id}-${a.id}`, name: `${a.code} · Quyết định điều chỉnh lương.html`, ...(includeHTML ? { html: appendixPrintHTML(c, a, 'quyet-dinh') } : {}) }
    ];
  }
  function appendixPrint(c, a) {
    if (!canSeeEmployee(person(c.employeeId))) return fail('Không có quyền xem.');
    return ui.fileViewer({ title: `PHỤ LỤC ${a.code}`, subtitle: `${c.code} · ${person(c.employeeId)?.name || ''}`, groups: [{ label: 'Văn bản điều chỉnh lương', files: appendixFiles(c, a) }] });
  }

  /* ========== CONTRACTS ========== */
  function contractColumns() {
    const amount = (c, value) => (canSeePay(c.employeeId) ? u.money(value) : PAY_MASK);
    const amountRender = (c, value) => (canSeePay(c.employeeId) ? esc(u.money(value)) : payMaskHTML());
    const showMoneyCol = rows => (rows.length ? rows.some(c => canSeePay(c.employeeId)) : canSeeAnySalary());
    return [
      { key: 'code', label: 'Số HĐ', render: c => `<span style="color:var(--aceo-brand);font-weight:500">${esc(c.code)}</span>` },
      { key: 'employeeId', label: 'Nhân sự', value: c => person(c.employeeId)?.name, render: c => `<div class="cell-person">${ui.avatar(c.employeeId)}<span>${esc(person(c.employeeId)?.name)}<small>${esc(name('phong_ban', person(c.employeeId)?.departmentId))}</small></span></div>` },
      { key: 'typeId', label: 'Loại HĐ', value: c => name('loai_hop_dong', c.typeId) },
      { key: 'term', label: 'Từ – Đến', value: c => `${u.date(c.startDate)} – ${c.endDate ? u.date(c.endDate) : 'Không xác định'}` },
      { key: 'baseSalary', label: 'Lương cơ bản', visible: showMoneyCol, value: c => amount(c, isDailyContract(c) ? (c.dailyRate ?? c.baseSalary) : c.baseSalary), render: c => amountRender(c, isDailyContract(c) ? (c.dailyRate ?? c.baseSalary) : c.baseSalary) },
      { key: 'allowances', label: 'Phụ cấp', visible: showMoneyCol, value: c => amount(c, arr(c.allowances).reduce((sum, a) => sum + Number(a.amount || 0), 0)), render: c => amountRender(c, arr(c.allowances).reduce((sum, a) => sum + Number(a.amount || 0), 0)) },
      { key: 'status', label: 'Trạng thái', value: c => contractStatuses[contractState(c)], render: c => ui.badge(contractState(c), contractStatuses[contractState(c)]) },
      { key: 'warning', label: 'Cảnh báo', value: c => (expiring(c, Number(settings('contract').expiryDays)) ? `Còn ${u.diffDays(c.endDate, u.today())} ngày` : ''), render: c => (expiring(c, Number(settings('contract').expiryDays)) ? `<span class="hs-warning">Còn ${u.diffDays(c.endDate, u.today())} ngày</span>` : '') }
    ];
  }

  function contractTable(container, employeeId) {
    const current = employeeId ? currentContract(person(employeeId)) : null;
    const canRenew = renewableContract(current);
    const canCreate = employeeId && session.isHR && canSeeSalary(employeeId);
    container.innerHTML = (canCreate ? `<div class="hs-section-title"><h3>Hợp đồng lao động</h3><div class="hs-tab-actions">${canRenew ? action('Gia hạn hợp đồng', 'renew-contract') : ''}${action('Tạo hợp đồng', 'create-contract', true)}</div></div>` : '') + '<div data-hs-contract-table></div>';
    const table = ui.dataTable($('[data-hs-contract-table]', container), {
      rows: () => store.list('contracts').filter(c => (!employeeId || c.employeeId === employeeId) && canSeeEmployee(person(c.employeeId))),
      columns: employeeId ? contractColumns().filter(c => c.key !== 'employeeId') : contractColumns(),
      rowActions: contractActions(),
      filename: 'aceo-hop-dong.csv',
      searchText: c => `${c.code} ${person(c.employeeId)?.name} ${person(c.employeeId)?.code} ${name('loai_hop_dong', c.typeId)}`,
      filters: [
        { key: 'status', label: 'Trạng thái', options: Object.entries(contractStatuses).map(([value, label]) => ({ value, label })), test: (c, v) => contractState(c) === v },
        { key: 'typeId', label: 'Loại hợp đồng', options: opts('loai_hop_dong') },
        { key: 'expiry', label: 'Sắp hết hạn', options: [{ value: 'yes', label: 'Trong 30 ngày' }], test: c => expiring(c, 30) }
      ],
      onRow: c => contractDetail(c.id)
    });
    if (canCreate) $('[data-hs-create-contract]', container).onclick = () => contractForm(null, employeeId);
    if (canRenew) $('[data-hs-renew-contract]', container).onclick = () => contractForm(null, employeeId, current);
    return table;
  }

  function contractImportSpec() {
    const firstEmp = store.list('employees').find(e => e.status !== 'nghi-viec');
    const firstType = cat('loai_hop_dong')[1] || cat('loai_hop_dong')[0];
    const firstForm = cat('hinh_thuc_luong')[0];
    return {
      title: 'Hợp đồng lao động',
      templateFilename: 'aceo-mau-hop-dong.csv',
      columns: [
        { key: 'code', label: 'Số hợp đồng' },
        { key: 'employeeCode', label: 'Mã nhân sự' },
        { key: 'typeCode', label: 'Mã loại HĐ' },
        { key: 'startDate', label: 'Từ ngày (yyyy-mm-dd)' },
        { key: 'signedDate', label: 'Ngày ký' },
        { key: 'salaryFormCode', label: 'Mã hình thức lương' },
        { key: 'baseSalary', label: 'Lương cơ bản' },
        { key: 'status', label: 'Trạng thái (nhap/hieu-luc)' }
      ],
      sampleRows: () => [
        { code: nextCode('contracts', settings('contract').codePrefix, 3, true), employeeCode: firstEmp?.code || 'NV004', typeCode: firstType?.code || 'HD_12T', startDate: u.today(), signedDate: u.today(), salaryFormCode: firstForm?.code || 'LUONG_THANG', baseSalary: 15000000, status: 'nhap' }
      ],
      validateRow(raw, lineNo, seen) {
        if (!session.isHR) return { error: 'Cần quyền HR' };
        const code = String(raw.code || '').trim();
        const emp = store.list('employees').find(e => u.fold(e.code) === u.fold(raw.employeeCode));
        const type = findCatalogByCodeOrName('loai_hop_dong', raw.typeCode);
        const sf = findCatalogByCodeOrName('hinh_thuc_luong', raw.salaryFormCode) || cat('hinh_thuc_luong')[0];
        if (!code) return { error: 'Thiếu số hợp đồng' };
        if (seen.has(u.fold(code))) return { error: `Trùng số hợp đồng ${code} trong file` };
        if (!emp) return { error: `Không tìm thấy nhân sự ${raw.employeeCode}` };
        if (!canSeeSalary(emp.id)) return { error: `Không có quyền lương trong phòng ban của ${emp.code}` };
        if (!type) return { error: `Không tìm thấy loại HĐ ${raw.typeCode}` };
        const startDate = validDate(raw.startDate) ? raw.startDate : u.today();
        const signedDate = validDate(raw.signedDate) ? raw.signedDate : startDate;
        const rec = { code, employeeId: emp.id, typeId: type.id, startDate, endDate: contractEndDate(startDate, type.months), signedDate, salaryFormId: sf?.id || '', gradeId: '', baseSalary: Number(String(raw.baseSalary || 0).replace(/[^\d]/g, '')), allowances: [], status: raw.status === 'hieu-luc' ? 'hieu-luc' : 'nhap' };
        const errs = validateContract(rec, null);
        if (Object.keys(errs).length) return { error: Object.values(errs)[0] };
        seen.add(u.fold(code));
        return { record: rec };
      },
      commit(records) {
        store.transaction(() => {
          records.forEach(r => store.insert('contracts', r));
          store.logActivity({ module: 'ho-so', section: 'Hợp đồng lao động', action: `Import CSV (${records.length} hợp đồng)` });
        });
        return records.length;
      }
    };
  }

  function contractsPage(initialTab = 'hieu-luc') {
    const expiryDays = () => Number(settings('contract').expiryDays || 30);
    ui.listWorkspace(ui.main(), {
      id: 'ho-so-contracts',
      entity: 'contracts',
      title: 'Danh sách hợp đồng',
      addTitle: 'Tạo hợp đồng lao động',
      onAdd: session.isHR ? () => contractForm() : null,
      searchPlaceholder: 'Tìm kiếm',
      searchText: c => `${c.code} ${person(c.employeeId)?.name} ${person(c.employeeId)?.code} ${name('loai_hop_dong', c.typeId)}`,
      rows: () => store.list('contracts').filter(c => canSeeEmployee(person(c.employeeId))),
      activeTab: initialTab,
      dateOf: c => c.startDate,
      tabs: [
        { id: 'hieu-luc', label: 'Hiệu lực', test: c => contractState(c) === 'hieu-luc' },
        { id: 'sap-het-han', label: 'Sắp hết hạn', test: c => expiring(c, expiryDays()) },
        { id: 'het-han', label: 'Hết hạn', test: c => contractState(c) === 'het-han' },
        { id: 'cham-dut', label: 'Chấm dứt', test: c => contractState(c) === 'cham-dut' },
        { id: 'tat-ca', label: 'Tất cả', test: () => true }
      ],
      sideFilters: [
        {
          title: 'Loại hợp đồng', key: 'typeId',
          items: rows => cat('loai_hop_dong').filter(t => t.active !== false).map(t => ({ value: t.id, label: t.name, count: rows.filter(c => c.typeId === t.id).length })),
          test: (c, v) => c.typeId === v
        },
        {
          title: 'Phòng ban', key: 'dept',
          items: rows => cat('phong_ban').filter(d => d.active !== false).map(d => ({ value: d.id, label: d.name, count: rows.filter(c => person(c.employeeId)?.departmentId === d.id).length })),
          test: (c, v) => person(c.employeeId)?.departmentId === v
        }
      ],
      filters: [
        { key: 'typeId', label: 'Loại hợp đồng', options: () => opts('loai_hop_dong') },
        { key: 'departmentId', label: 'Phòng ban', options: () => opts('phong_ban'), test: (c, v) => person(c.employeeId)?.departmentId === v },
        { key: 'status', label: 'Trạng thái', options: Object.entries(contractStatuses).map(([value, label]) => ({ value, label })), test: (c, v) => contractState(c) === v },
        { key: 'from', label: 'Hiệu lực từ', type: 'date', test: (c, v) => c.startDate >= v },
        { key: 'to', label: 'Hiệu lực đến', type: 'date', test: (c, v) => c.startDate <= v }
      ],
      columns: contractColumns(),
      importSpec: session.isHR ? contractImportSpec() : null,
      filename: 'aceo-hop-dong.csv',
      settingsPath: 'ho-so/cai-dat/contract',
      onRow: c => contractDetail(c.id)
    });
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

  function contractForm(record, employeeId, renewFrom, popup = null, onBack = null) {
    if (!session.isHR) return fail('Cần quyền HR.');
    if (record && (!canSeeSalary(record.employeeId) || record.status === 'cham-dut' || contractState(record) === 'het-han' || (record.status === 'hieu-luc' && !settings('contract').editActive))) return fail('Không thể sửa hợp đồng này theo quyền lương / cài đặt hiện tại.');
    if (employeeId && !canSeeSalary(employeeId)) return fail('Không có quyền lương trong phòng ban này.');
    if (renewFrom && (!canSeeSalary(renewFrom.employeeId) || !renewFrom.endDate || renewFrom.renewedContractId || renewFrom.status === 'cham-dut' || renewFrom.status === 'nhap')) return fail('Hợp đồng không đủ điều kiện gia hạn hoặc bạn không có quyền lương.');
    if (record && !popup) return contractDetail(record.id, null, true);
    const s = settings('contract'), source = record || renewFrom;
    const values = source ? clone(source) : { employeeId: employeeId || '', startDate: u.today(), signedDate: u.today(), status: 'nhap', baseSalary: 0, allowances: [] };
    if (!record) {
      delete values.id;
      values.code = nextCode('contracts', s.codePrefix, 3, true);
      if (renewFrom) { values.startDate = u.addDays(renewFrom.endDate, 1); values.endDate = contractEndDate(values.startDate, lookup('loai_hop_dong', values.typeId)?.months); values.signedDate = u.today(); values.status = 'nhap'; }
    }
    const baseFields = [
      { name: 'employeeId', label: 'Nhân sự', type: 'employee', employeeFilter: e => canSeeEmployee(e) && canSeeSalary(e.id), required: true, disabled: !!record || !!renewFrom || !!employeeId }, { name: 'code', label: 'Số hợp đồng', required: true },
      selectField('typeId', 'Loại hợp đồng', 'loai_hop_dong', true), { name: 'signedDate', label: 'Ngày ký', type: 'date', required: true },
      { name: 'startDate', label: 'Từ ngày', type: 'date', required: true }, { name: 'endDate', label: 'Đến ngày', type: 'date', hint: 'Tự tính theo số tháng; không thời hạn để trống.', disabled: true },
      selectField('salaryFormId', 'Hình thức lương', 'hinh_thuc_luong', true), selectField('gradeId', 'Ngạch bậc lương', 'ngach_bac_luong'),
      { name: 'baseSalary', label: 'Lương cơ bản (VNĐ)', type: 'money', min: 0, required: true },
      { name: 'status', label: 'Trạng thái', type: 'select', options: [{ value: 'nhap', label: 'Bản nháp' }, { value: 'hieu-luc', label: 'Hiệu lực' }], required: true }
    ];
    const fields = H.fieldConfig?.resolveForm ? H.fieldConfig.resolveForm('contract', baseFields) : baseFields;
    if (!record && !employeeId && !renewFrom) { const i = fields.findIndex(f => f.name === 'employeeId'); if (i > 0) fields.unshift(fields.splice(i, 1)[0]); }
    const dialog = formDialog(renewFrom ? `Gia hạn ${renewFrom.code}` : record ? 'Chỉnh sửa hợp đồng' : 'Tạo hợp đồng lao động', fields, values, (v, errors, view) => {
      v = { ...clone(values), ...v };
      if (record || renewFrom || employeeId) v.employeeId = source?.employeeId || employeeId;
      if (!canSeeSalary(v.employeeId)) errors._form = 'Không có quyền lương trong phòng ban này.';
      v.endDate = contractEndDate(v.startDate, lookup('loai_hop_dong', v.typeId)?.months);
      v.code = String(v.code).trim(); v.allowances = allowances.values();
      if (isDailyContract(v)) v.dailyRate = Number(v.baseSalary) || 0; else delete v.dailyRate;
      Object.assign(errors, validateContract(v, record));
      if (allowances.validate()) errors._form = 'Kiểm tra các dòng phụ cấp.';
      if (renewFrom && store.get('contracts', renewFrom.id)?.renewedContractId) errors._form = 'Hợp đồng gốc đã được gia hạn.';
      if (Object.keys(errors).length) return;
      let saved;
      store.transaction(() => {
        saved = record ? store.update('contracts', record.id, v) : store.insert('contracts', { ...v, ...(renewFrom ? { renewedFromId: renewFrom.id } : {}) });
        if (renewFrom) store.update('contracts', renewFrom.id, { renewedContractId: saved.id });
      });
      ui.toast('Đã lưu hợp đồng.'); refresh(); contractDetail(saved.id, view);
    }, { popup, onBack });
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
      const salaryLabel = dialog.form.el.querySelector('[data-field="baseSalary"] .field-label');
      if (salaryLabel?.firstChild) salaryLabel.firstChild.textContent = isDailyContract(v) ? 'Đơn giá ngày – công nhật (VNĐ)' : 'Lương cơ bản (VNĐ)';
      const min = minimumSalary(v.employeeId, v.startDate);
      hint.textContent = `${grade ? `Gợi ý ngạch bậc: ${u.money(suggested)}. ` : ''}${min.row ? `Mức tối thiểu ${min.region}: ${u.money(min.amount)} (số liệu minh hoạ).` : 'Chọn nhân sự và gán vùng tại Cài đặt đối tượng → Lương tối thiểu vùng.'}`;
    }
    dialog.form.el.addEventListener('change', suggestions); suggestions();
  }

  function contractDetail(id, existingView = null, edit = false) {
    const c = store.get('contracts', id);
    if (!c || !canSeeEmployee(person(c.employeeId))) return fail('Không có quyền xem hợp đồng.');
    const canPay = canSeePay(c.employeeId), canManagePay = session.isHR && canSeeSalary(c.employeeId), state = contractState(c);
    const editable = canManagePay && (c.status === 'nhap' || (state === 'hieu-luc' && settings('contract').editActive));
    const renewable = canManagePay && c.endDate && !c.renewedContractId && !['nhap', 'cham-dut'].includes(state);
    const view = existingView || newChildPopup();
    view.setTitle('THÔNG TIN HỢP ĐỒNG LAO ĐỘNG', c.code, ui.badge(state, contractStatuses[state]));
    view.setNav(null); view.setShortcuts({}); setRecordBack(view);
    view.setFooter('', action('Đóng', 'close') + (editable ? action('Sửa', 'edit') : '') + (renewable ? action('Gia hạn', 'renew', true) : '') + (canManagePay && state === 'hieu-luc' ? action('Phụ lục lương', 'appendix') : '') + (session.isHR && state === 'hieu-luc' ? action('Chấm dứt', 'terminate') : '') + action('Xem bản in', 'print'));
    view.body.innerHTML = `<div class="detail-summary"><div class="cell-person">${ui.avatar(c.employeeId, true)}<strong>${esc(person(c.employeeId)?.name)}</strong></div>${ui.badge(state, contractStatuses[state])}</div><div class="detail-grid">${[
      ['Loại hợp đồng', name('loai_hop_dong', c.typeId)], ['Ngày ký', u.date(c.signedDate)], ['Từ ngày', u.date(c.startDate)], ['Đến ngày', c.endDate ? u.date(c.endDate) : 'Không xác định thời hạn'],
      ['Hình thức lương', name('hinh_thuc_luong', c.salaryFormId)], ['Ngạch bậc lương', canPay ? name('ngach_bac_luong', c.gradeId) : PAY_MASK], [isDailyContract(c) ? 'Đơn giá ngày (công nhật)' : 'Lương cơ bản', canPay ? u.money(isDailyContract(c) ? (c.dailyRate ?? c.baseSalary) : c.baseSalary) : PAY_MASK],
      ['Phụ cấp', canPay ? arr(c.allowances).map(a => `${name('loai_phu_cap', a.typeId)}: ${u.money(a.amount)}`).join('; ') || 'Không có' : PAY_MASK],
      ['HĐ nối tiếp', store.get('contracts', c.renewedContractId)?.code], ['Gia hạn từ', store.get('contracts', c.renewedFromId)?.code]
    ].map(([k, v]) => fieldInfo(k, v)).join('')}</div>${!canPay ? '<p class="info-banner">Lương và phụ cấp được ẩn theo phạm vi truy cập.</p>' : ''}${expiring(c, Number(settings('contract').expiryDays)) ? `<p class="info-banner warning">Hợp đồng còn ${u.diffDays(c.endDate, u.today())} ngày.</p>` : ''}`;
    $('[data-hs-close]', view.el).onclick = view.close;
    $('[data-hs-terminate]', view.el)?.classList.add('danger');
    const editRecord = () => contractForm(store.get('contracts', id), null, null, view, () => contractDetail(id, view));
    if (editable) $('[data-hs-edit]', view.el).onclick = editRecord;
    if (renewable) $('[data-hs-renew]', view.el).onclick = () => contractForm(null, c.employeeId, c, view, () => contractDetail(id, view));
    if ($('[data-hs-terminate]', view.el)) $('[data-hs-terminate]', view.el).onclick = () => decisionForm('cham-dut-hdld', null, c.employeeId, true);
    $('[data-hs-print]', view.el).onclick = () => contractPrint(c);
    const appendices = arr(c.appendices).slice().sort((a, b) => String(b.effectiveDate).localeCompare(String(a.effectiveDate)));
    if (canPay && appendices.length) {
      const cur = currentPay(c), daily = isDailyContract(c);
      view.body.insertAdjacentHTML('beforeend', `<hr class="section-divider"><div class="hs-section-title"><h3>Phụ lục điều chỉnh lương (${appendices.length})</h3><span class="muted small">Đang áp dụng: <strong>${esc(daily ? `${u.money(cur.dailyRate)}/ngày` : u.money(cur.baseSalary))}</strong>${cur.appendix ? ` · ${esc(cur.appendix.code)}` : ' · hợp đồng gốc'}</span></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Số phụ lục</th><th>Hiệu lực</th><th>${daily ? 'Đơn giá ngày' : 'Lương cơ bản'}</th><th>Phụ cấp</th><th>Trạng thái</th><th class="row-actions-head">THAO TÁC</th></tr></thead><tbody>${appendices.map(a => `<tr><td><strong>${esc(a.code)}</strong>${a.note ? `<small class="cell-subline">${esc(a.note)}</small>` : ''}</td><td>${esc(u.date(a.effectiveDate))}</td><td class="num">${esc(u.money(daily ? (a.dailyRate ?? a.baseSalary) : a.baseSalary))}</td><td>${esc(arr(a.allowances).map(x => `${name('loai_phu_cap', x.typeId)}: ${u.money(x.amount)}`).join('; ') || '—')}</td><td>${ui.badge(a.status === 'hieu-luc' ? 'hieu-luc' : 'nhap', a.status === 'hieu-luc' ? 'Hiệu lực' : 'Bản nháp')}</td><td class="row-actions-cell"><button type="button" class="row-action tone-blue" data-hs-appendix-print="${esc(a.id)}" title="Xem / In phụ lục và quyết định" aria-label="Xem / In ${esc(a.code)}">${ui.icon('print')}</button></td></tr>`).join('')}</tbody></table></div>`);
      view.body.querySelectorAll('[data-hs-appendix-print]').forEach(btn => { btn.onclick = () => appendixPrint(c, appendices.find(a => a.id === btn.dataset.hsAppendixPrint)); });
    }
    if ($('[data-hs-appendix]', view.el)) $('[data-hs-appendix]', view.el).onclick = () => appendixForm(store.get('contracts', id), view, () => contractDetail(id, view));
    if (editable && edit) editRecord();
    return view;
  }

  function contractPrintHTML(c) {
    const e = person(c.employeeId), pay = canSeePay(e.id), daily = isDailyContract(c);
    return `<article class="hs-print"><p style="text-align:center">CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM<br><strong>Độc lập – Tự do – Hạnh phúc</strong></p><h1 style="text-align:center">HỢP ĐỒNG LAO ĐỘNG</h1><p style="text-align:center">Số: ${esc(c.code)}</p><p><strong>Bên sử dụng lao động:</strong> ${esc(store.data.company.name)}</p><p><strong>Người lao động:</strong> ${esc(e.name)} · Mã ${esc(e.code)}</p><p>CCCD: ${esc(e.cccd || 'Chưa cập nhật')}</p><p>Vị trí: ${esc(name('vi_tri_cong_viec', e.positionId))} · Phòng ban: ${esc(name('phong_ban', e.departmentId))}</p><p>Địa điểm làm việc: ${esc(name('noi_lam_viec', e.workplaceId))}</p><p>Loại hợp đồng: ${esc(name('loai_hop_dong', c.typeId))}</p><p>Thời hạn: ${u.date(c.startDate)} đến ${c.endDate ? u.date(c.endDate) : 'không xác định thời hạn'}.</p><p>Hình thức lương: ${esc(name('hinh_thuc_luong', c.salaryFormId))}.</p><p>${daily ? 'Đơn giá ngày (công nhật)' : 'Lương cơ bản'}: ${pay ? esc(u.money(daily ? (c.dailyRate ?? c.baseSalary) : c.baseSalary)) : payMaskHTML()}</p><p>Phụ cấp: ${pay ? arr(c.allowances).map(a => `${esc(name('loai_phu_cap', a.typeId))}: ${esc(u.money(a.amount))}`).join('; ') || 'Không có' : payMaskHTML()}</p><p>Hai bên thực hiện công việc, thanh toán tiền lương và các quyền, nghĩa vụ theo nội dung đã thoả thuận.</p><p>Ngày ký: ${u.date(c.signedDate)}</p><div style="display:flex;justify-content:space-around;margin-top:40px"><strong>ĐẠI DIỆN CÔNG TY</strong><strong>NGƯỜI LAO ĐỘNG</strong></div><p style="margin-top:65px;color:#777">Mẫu minh hoạ phục vụ chạy thử ACEO HRM.</p></article>`;
  }

  function contractPrint(c) {
    if (!canSeeEmployee(person(c.employeeId))) return fail('Không có quyền xem.');
    const view = ui.modal({ size: 'lg', title: `Bản in ${c.code}`, footer: action('Đóng', 'close') + action('In hợp đồng', 'print', true) });
    const sheet = contractPrintHTML(c);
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

  function decisionPrintHTML(d) {
    const e = person(d.employeeId), canPay = canSeePay(d.employeeId);
    return `<article class="hs-print"><p style="text-align:center">CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM<br><strong>Độc lập – Tự do – Hạnh phúc</strong></p><h1 style="text-align:center">QUYẾT ĐỊNH</h1><p style="text-align:center">Số: ${esc(d.code)}<br>Về việc: ${esc(kinds[d.kind]?.label)}</p><p><strong>${esc(store.data.company.name)}</strong></p><p>Căn cứ: ${esc(d.cf_can_cu_phap_ly || 'Điều lệ công ty và thẩm quyền quản lý nhân sự.')}</p><p>Căn cứ ${esc(name(kinds[d.kind]?.catalog || '', d.reasonId || d.formId))} và tình hình thực tế của công ty.</p><h2>QUYẾT ĐỊNH</h2><p><strong>Điều 1.</strong> ${esc(kinds[d.kind]?.label)} đối với ${esc(e?.name)} · Mã ${esc(e?.code)}.</p><p>${esc(d.content || 'Nội dung chưa cập nhật.').replace(/\n/g, '<br>')}</p>${d.toDepartmentId ? `<p>Phòng ban: ${esc(name('phong_ban', d.toDepartmentId))}</p>` : ''}${d.toTitleId ? `<p>Chức vụ: ${esc(name('chuc_vu', d.toTitleId))}</p>` : ''}${Number(d.amount) ? `<p>Mức áp dụng: ${canPay ? esc(u.money(d.amount)) : payMaskHTML()}</p>` : ''}<p><strong>Điều 2.</strong> Quyết định có hiệu lực từ ngày ${u.date(d.effectiveDate)}.</p><p><strong>Điều 3.</strong> Các bộ phận liên quan và ông/bà ${esc(e?.name)} chịu trách nhiệm thi hành quyết định này.</p><p>Trạng thái: ${esc(({ nhap: 'Bản nháp', 'cho-duyet': 'Chờ duyệt', 'da-duyet': 'Đã duyệt', huy: 'Đã huỷ' })[d.status] || d.status)}</p><div style="text-align:right;margin-top:40px"><strong>NGƯỜI KÝ</strong><p style="margin-top:65px">${esc(person(d.signerId)?.name || 'Chưa cập nhật')}</p></div><p>Mẫu minh hoạ phục vụ chạy thử ACEO HRM.</p></article>`;
  }

  function employeeFileGroups(e, includeHTML = true) {
    const file = (id, filename, date, extra = {}) => ({ id, name: filename, kind: /\.(png|jpe?g|gif|webp)$/i.test(filename) ? 'img' : /\.docx?$/i.test(filename) ? 'doc' : /\.html?$/i.test(filename) ? 'html' : 'pdf', date, size: '128 KB (mô phỏng)', ...extra });
    const contracts = store.list('contracts').filter(c => c.employeeId === e.id).flatMap(c => [file(`contract-${c.id}`, `${c.code}.html`, c.signedDate || c.startDate, includeHTML ? { html: contractPrintHTML(c) } : {}), ...arr(c.appendices).flatMap(a => appendixFiles(c, a, includeHTML))]);
    const decisions = store.list('decisions').filter(d => d.employeeId === e.id).map(d => file(`decision-${d.id}`, `${d.code} · ${kinds[d.kind]?.label || 'Quyết định'}.html`, d.effectiveDate, includeHTML ? { html: decisionPrintHTML(d) } : {}));
    const personal = [
      file(`personal-${e.id}`, `Sơ yếu lý lịch · ${e.name}.pdf`, e.startDate),
      file(`cccd-${e.id}`, `CCCD · ${e.name}.pdf`, e.cccdDate || e.startDate),
      ...arr(e.certificates).map((c, i) => file(`certificate-${e.id}-${i}`, c.fileName || `${name('loai_chung_chi', c.typeId)} · ${e.name}.pdf`, c.issuedDate))
    ];
    const procedures = Object.entries(e.procedures || {}).flatMap(([key, p]) => arr(p.steps).flatMap((step, i) => [...arr(step.files), ...arr(step.attachments)].map((f, j) => {
      const data = typeof f === 'string' ? { name: f } : f;
      return file(`procedure-${key}-${i}-${j}`, data.name || data.fileName || `Tệp · ${step.label}.pdf`, data.date || step.completedAt || p.startedAt, { size: typeof data.size === 'string' ? data.size : '128 KB (mô phỏng)' });
    })));
    return [{ label: 'Hợp đồng lao động', files: contracts }, { label: 'Quyết định', files: decisions }, { label: 'Giấy tờ cá nhân', files: personal }, { label: 'Thủ tục', files: procedures }];
  }

  function employeeFiles(id) {
    const e = person(id);
    if (!canSeeEmployee(e)) return fail('Không có quyền xem file hồ sơ này.');
    return ui.fileViewer({ title: `FILE HỒ SƠ · ${e.name} · ${e.code}`, groups: employeeFileGroups(e) });
  }

  /* ========== DECISIONS ========== */
  function decisionForm(kind, record, employeeId, offboarding = false, popup = null, onBack = null) {
    if (!session.isHR || !kinds[kind]) return fail('Cần quyền HR và loại quyết định hợp lệ.');
    if (record && record.status !== 'nhap') return fail('Chỉ được sửa quyết định nháp.');
    const reward = ['khen-thuong', 'ky-luat'].includes(kind), k = kinds[kind], s = settings('decision');
    if (record && reward && Number(record.amount) > 0 && !canSeeSalary(record.employeeId)) return fail('Không có quyền lương để sửa quyết định có số tiền.');
    if (record && !popup) return decisionDetail(record.id, null, true);
    const initialEmployee = employeeId || record?.employeeId;
    const allowMoney = initialEmployee ? canSeeSalary(initialEmployee) : canSeeAnySalary();
    const values = record || { code: nextCode('decisions', s[`prefix_${kind}`], 3, true), employeeId: initialEmployee || '', effectiveDate: u.today(), signerId: s.defaultSigner || '', amount: 0, fromDepartmentId: person(initialEmployee)?.departmentId || '', content: offboarding ? 'Chấm dứt hợp đồng lao động và thực hiện bàn giao theo quy trình.' : '' };
    const baseFields = [
      { name: 'employeeId', label: 'Nhân sự', type: 'employee', employeeFilter: e => canSeeEmployee(e) && (!reward || canSeeSalary(e.id)), required: true, disabled: !!record || !!employeeId }, { name: 'code', label: 'Số quyết định', required: true },
      selectField('reasonId', reward ? 'Hình thức' : 'Lý do', k.catalog, true),
      { name: 'effectiveDate', label: 'Ngày hiệu lực', type: 'date', required: true },
      { name: 'signerId', label: 'Người ký', type: 'select', options: employeeOptions(), required: true }
    ];
    if (kind === 'dieu-chuyen') baseFields.push(selectField('fromDepartmentId', 'Phòng ban hiện tại', 'phong_ban'), selectField('toDepartmentId', 'Phòng ban mới', 'phong_ban', true));
    if (['bo-nhiem', 'mien-nhiem'].includes(kind)) baseFields.push(selectField('toTitleId', 'Chức vụ sau quyết định', 'chuc_vu', true));
    if (kind === 'tiep-nhan') baseFields.push(selectField('toDepartmentId', 'Phòng ban tiếp nhận', 'phong_ban'), selectField('toTitleId', 'Chức vụ tiếp nhận', 'chuc_vu'));
    if (reward && allowMoney) baseFields.push({ name: 'amount', label: 'Số tiền (VNĐ)', type: 'money', min: 0, required: true });
    if (offboarding) baseFields.push(selectField('procedureId', 'Thủ tục thôi việc', 'thu_tuc_thoi_viec', true));
    baseFields.push({ name: 'content', label: 'Nội dung', type: 'textarea', full: true, required: true });
    const fields = (H.fieldConfig?.resolveForm ? H.fieldConfig.resolveForm('decision', baseFields, { kind, employeeId: initialEmployee || '' }) : baseFields)
      .filter(f => allowMoney || f.type !== 'money');
    if (!record && !employeeId) { const i = fields.findIndex(f => f.name === 'employeeId'); if (i > 0) fields.unshift(fields.splice(i, 1)[0]); }
    const dialog = formDialog(record ? `Sửa quyết định ${k.label}` : `Tạo quyết định ${k.label}`, fields, { ...values, procedureId: values.procedureId || cat('thu_tuc_thoi_viec').find(r => r.active !== false)?.id }, (v, errors, view) => {
      v = { ...clone(values), ...v };
      v.kind = kind; v.code = v.code.trim();
      if (record || employeeId) v.employeeId = record?.employeeId || employeeId;
      if (reward && Number(v.amount) > 0 && !canSeeSalary(v.employeeId)) errors.amount = 'Không có quyền lương trong phòng ban này.';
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
      ui.toast('Đã lưu quyết định nháp. Gửi duyệt để tiếp tục.'); refresh();
      if (view.returnToProfileAfterSave && view.parentProfile?.el.isConnected) view.close();
      else decisionDetail(saved.id, view);
    }, { popup, onBack });
    dialog.form.el.addEventListener('change', e => { if (e.target.name === 'employeeId' && kind === 'dieu-chuyen') dialog.form.set('fromDepartmentId', person(dialog.form.values().employeeId)?.departmentId || ''); });
  }

  function decisionColumns() {
    return [
      { key: 'code', label: 'Số quyết định', render: d => `<span style="color:var(--aceo-brand);font-weight:500">${esc(d.code)}</span>` },
      { key: 'kind', label: 'Loại', value: d => kinds[d.kind]?.label },
      { key: 'employeeId', label: 'Nhân sự', value: d => person(d.employeeId)?.name, render: d => `<div class="cell-person">${ui.avatar(d.employeeId)}<span>${esc(person(d.employeeId)?.name)}</span></div>` },
      { key: 'reasonId', label: 'Lý do / Hình thức', value: d => name(kinds[d.kind]?.catalog || '', d.reasonId) },
      { key: 'effectiveDate', label: 'Ngày hiệu lực', value: d => u.date(d.effectiveDate) },
      { key: 'signerId', label: 'Người ký', value: d => person(d.signerId)?.name },
      { key: 'status', label: 'Trạng thái', render: d => ui.badge(d.status), value: d => ({ nhap: 'Bản nháp', 'cho-duyet': 'Chờ duyệt', 'da-duyet': 'Đã duyệt', huy: 'Đã huỷ' })[d.status] },
      { key: 'applied', label: 'Áp dụng', value: d => (d.status === 'da-duyet' ? (d.effectiveDate > u.today() ? 'Chờ ngày hiệu lực' : 'Đã có hiệu lực') : '—') }
    ];
  }

  function decisionTable(container, kind, employeeId) {
    const canCreate = session.isHR && employeeId && person(employeeId)?.status !== 'nghi-viec';
    container.innerHTML = (employeeId ? `<div class="hs-section-title"><h3>Quyết định</h3>${canCreate ? '<div class="ws-add-split"><button type="button" class="button primary" data-hs-create-decision aria-haspopup="menu" aria-expanded="false">Tạo quyết định</button><button type="button" class="button primary" data-hs-decision-menu aria-label="Chọn loại quyết định" aria-haspopup="menu" aria-expanded="false">▾</button></div>' : ''}</div>` : '') + '<div data-hs-decision-table></div>';
    if (canCreate) {
      const openMenu = event => {
        event.stopPropagation();
        const icons = ['reward', 'discipline', 'transfer', 'appoint', 'dismiss', 'briefcase', 'offboard'];
        const tones = ['green', 'orange', 'blue', 'purple', 'orange', 'blue', 'red'];
        const order = ['khen-thuong', 'ky-luat', 'dieu-chuyen', 'bo-nhiem', 'mien-nhiem', 'tiep-nhan', 'cham-dut-hdld'];
        const anchor = event.currentTarget.closest('.ws-add-split') || event.currentTarget;
        const pop = ui.openPopover(anchor, `<div class="popover-title">Tạo quyết định</div><div class="popover-list" role="menu">${order.map((key, i) => `<button type="button" class="popover-item" role="menuitem" data-decision-kind="${key}"><span class="tone-${tones[i]}">${ui.icon(icons[i])}</span><span>${key === 'cham-dut-hdld' ? 'Chấm dứt HĐLĐ / Thôi việc' : esc(kinds[key].label)}</span></button>`).join('')}</div>`, { width: 235, align: 'right', className: 'decision-menu-pop' });
        $$('[data-decision-kind]', pop).forEach(button => button.onclick = () => {
          const selected = button.dataset.decisionKind; ui.closePopovers();
          if (!session.isHR || person(employeeId)?.status === 'nghi-viec') return;
          const child = newChildPopup(); child.returnToProfileAfterSave = true;
          decisionForm(selected, null, employeeId, selected === 'cham-dut-hdld', child);
        });
        event.currentTarget.setAttribute('aria-expanded', 'true');
        const trigger = event.currentTarget;
        const observer = new MutationObserver(() => { if (!pop.isConnected) { trigger.setAttribute('aria-expanded', 'false'); observer.disconnect(); } });
        observer.observe(document.body, { childList: true });
      };
      $('[data-hs-create-decision]', container).onclick = openMenu;
      $('[data-hs-decision-menu]', container).onclick = openMenu;
    }
    return ui.dataTable($('[data-hs-decision-table]', container), {
      rows: () => store.list('decisions').filter(d => (!kind || d.kind === kind) && (!employeeId || d.employeeId === employeeId) && canSeeEmployee(person(d.employeeId))),
      columns: employeeId ? decisionColumns().filter(c => c.key !== 'employeeId') : decisionColumns(),
      rowActions: decisionActions(),
      filename: 'aceo-quyet-dinh.csv',
      searchText: d => `${d.code} ${person(d.employeeId)?.name} ${d.content}`,
      filters: [{ key: 'status', label: 'Trạng thái', options: [{ value: 'nhap', label: 'Bản nháp' }, { value: 'cho-duyet', label: 'Chờ duyệt' }, { value: 'da-duyet', label: 'Đã duyệt' }, { value: 'huy', label: 'Đã huỷ' }] }],
      onRow: d => decisionDetail(d.id)
    });
  }

  function decisionImportSpec() {
    const emp = store.list('employees').find(e => e.status !== 'nghi-viec');
    const signer = store.list('employees').find(e => e.titleId === 'CV01') || emp;
    return {
      title: 'Quyết định nhân sự',
      templateFilename: 'aceo-mau-quyet-dinh.csv',
      columns: [
        { key: 'code', label: 'Số quyết định' },
        { key: 'kind', label: 'Loại (khen-thuong/ky-luat/...)' },
        { key: 'employeeCode', label: 'Mã nhân sự' },
        { key: 'reasonCode', label: 'Mã lý do / hình thức' },
        { key: 'effectiveDate', label: 'Ngày hiệu lực' },
        { key: 'signerCode', label: 'Mã người ký' },
        { key: 'amount', label: 'Số tiền' },
        { key: 'content', label: 'Nội dung' }
      ],
      sampleRows: () => [
        { code: nextCode('decisions', 'QĐ', 3, true), kind: 'khen-thuong', employeeCode: emp?.code || 'NV004', reasonCode: 'XS_QUY', effectiveDate: u.today(), signerCode: signer?.code || 'NV002', amount: 2000000, content: 'Khen thưởng thành tích hoàn thành xuất sắc công việc.' }
      ],
      validateRow(raw, lineNo, seen) {
        if (!session.isHR) return { error: 'Cần quyền HR' };
        const kind = String(raw.kind || '').trim();
        if (!kinds[kind]) return { error: `Loại quyết định "${kind}" không hợp lệ` };
        const empObj = store.list('employees').find(e => u.fold(e.code) === u.fold(raw.employeeCode));
        const signerObj = store.list('employees').find(e => u.fold(e.code) === u.fold(raw.signerCode)) || store.list('employees')[0];
        const rs = findCatalogByCodeOrName(kinds[kind].catalog, raw.reasonCode) || cat(kinds[kind].catalog)[0];
        const code = String(raw.code || '').trim();
        if (!code) return { error: 'Thiếu số quyết định' };
        if (seen.has(u.fold(code)) || store.list('decisions').some(d => u.fold(d.code) === u.fold(code))) return { error: `Số quyết định ${code} đã tồn tại` };
        const rec = { code, kind, employeeId: empObj?.id || '', reasonId: rs?.id || '', effectiveDate: validDate(raw.effectiveDate) ? raw.effectiveDate : u.today(), signerId: signerObj?.id || '', amount: Number(String(raw.amount || 0).replace(/[^\d]/g, '')), content: raw.content || '', status: 'nhap', history: [{ at: new Date().toISOString(), by: session.employeeId, action: 'Import CSV' }] };
        if (['khen-thuong', 'ky-luat'].includes(kind) && rec.amount > 0 && empObj && !canSeeSalary(empObj.id)) return { error: `Không có quyền lương trong phòng ban của ${empObj.code}` };
        const errs = decisionValidation(rec);
        if (Object.keys(errs).length) return { error: Object.values(errs)[0] };
        seen.add(u.fold(code));
        return { record: rec };
      },
      commit(records) {
        store.transaction(() => {
          records.forEach(r => store.insert('decisions', r));
          store.logActivity({ module: 'ho-so', section: 'Quyết định nhân sự', action: `Import CSV (${records.length} quyết định)` });
        });
        return records.length;
      }
    };
  }

  function decisionsPage(initialTab = 'tat-ca') {
    const decisionAddMenu = session.isHR ? Object.entries(kinds).map(([kind, k]) => ({
      label: `Quyết định ${k.label.toLowerCase()}`,
      icon: 'briefcase',
      onClick: () => decisionForm(kind)
    })) : null;
    ui.listWorkspace(ui.main(), {
      id: 'ho-so-decisions',
      entity: 'decisions',
      title: 'Danh sách quyết định',
      addTitle: 'Tạo quyết định mới',
      addMenu: decisionAddMenu,
      searchPlaceholder: 'Tìm kiếm',
      searchText: d => `${d.code} ${person(d.employeeId)?.name} ${kinds[d.kind]?.label} ${d.content}`,
      rows: () => store.list('decisions').filter(d => canSeeEmployee(person(d.employeeId))),
      activeTab: initialTab,
      dateOf: d => d.effectiveDate,
      tabs: [
        { id: 'tat-ca', label: 'Tất cả', test: () => true },
        ...Object.entries(kinds).map(([id, k]) => ({ id, label: k.label, test: d => d.kind === id }))
      ],
      sideFilters: [
        {
          title: 'Trạng thái', key: 'status',
          items: rows => [['nhap', 'Bản nháp'], ['cho-duyet', 'Chờ duyệt'], ['da-duyet', 'Đã duyệt'], ['huy', 'Đã huỷ']].map(([val, lbl]) => ({ value: val, label: lbl, count: rows.filter(d => d.status === val).length })),
          test: (d, v) => d.status === v
        },
        {
          title: 'Phòng ban', key: 'dept',
          items: rows => cat('phong_ban').filter(pb => pb.active !== false).map(pb => ({ value: pb.id, label: pb.name, count: rows.filter(d => person(d.employeeId)?.departmentId === pb.id).length })),
          test: (d, v) => person(d.employeeId)?.departmentId === v
        }
      ],
      filters: [
        { key: 'status', label: 'Trạng thái', options: [{ value: 'nhap', label: 'Bản nháp' }, { value: 'cho-duyet', label: 'Chờ duyệt' }, { value: 'da-duyet', label: 'Đã duyệt' }, { value: 'huy', label: 'Đã huỷ' }] },
        { key: 'departmentId', label: 'Phòng ban', options: () => opts('phong_ban'), test: (d, v) => person(d.employeeId)?.departmentId === v },
        { key: 'from', label: 'Hiệu lực từ', type: 'date', test: (d, v) => d.effectiveDate >= v },
        { key: 'to', label: 'Hiệu lực đến', type: 'date', test: (d, v) => d.effectiveDate <= v }
      ],
      columns: decisionColumns(),
      importSpec: session.isHR ? decisionImportSpec() : null,
      filename: 'aceo-quyet-dinh.csv',
      settingsPath: 'ho-so/cai-dat/decision',
      onRow: d => decisionDetail(d.id)
    });
  }

  function decisionDetail(id, existingView = null, edit = false) {
    const d = store.get('decisions', id);
    if (!d || !canSeeEmployee(person(d.employeeId))) return fail('Không có quyền xem quyết định.');
    const editable = session.isHR && d.status === 'nhap' && (!(['khen-thuong', 'ky-luat'].includes(d.kind) && Number(d.amount) > 0) || canSeeSalary(d.employeeId));
    const awaitingDate = d.status === 'da-duyet' && !d.appliedAt && !!d.managedByHoSo;
    const actions = session.isHR ? (editable ? action('Sửa', 'edit') + action('Gửi duyệt', 'send', true) + (!settings('decision').requireApproval ? action('Phát hành', 'approve') : '') : d.status === 'cho-duyet' ? action('Duyệt', 'approve', true) : '') + (['nhap', 'cho-duyet'].includes(d.status) || awaitingDate ? action('Huỷ', 'cancel') : '') : '';
    const view = existingView || newChildPopup();
    view.setTitle('THÔNG TIN QUYẾT ĐỊNH', `${d.code} · ${kinds[d.kind]?.label || ''}`, ui.badge(d.status));
    view.setNav(null); view.setShortcuts({}); setRecordBack(view);
    view.setFooter('', action('Đóng', 'close') + actions);
    view.body.innerHTML = `<div class="detail-summary"><div class="cell-person">${ui.avatar(d.employeeId, true)}<strong>${esc(person(d.employeeId)?.name)}</strong></div>${ui.badge(d.status)}</div><div class="detail-grid">${[
      ['Loại quyết định', kinds[d.kind]?.label], ['Lý do / Hình thức', name(kinds[d.kind]?.catalog || '', d.reasonId)], ['Ngày hiệu lực', u.date(d.effectiveDate)], ['Người ký', person(d.signerId)?.name],
      ...(d.amount !== undefined ? [['Số tiền', canSeePay(d.employeeId) ? u.money(d.amount) : PAY_MASK]] : []),
      ...(d.toDepartmentId ? [['Phòng ban mới', name('phong_ban', d.toDepartmentId)]] : []), ...(d.toTitleId ? [['Chức vụ mới', name('chuc_vu', d.toTitleId)]] : [])
    ].map(([k, v]) => fieldInfo(k, v)).join('')}</div><h3>Nội dung</h3><p class="hs-prewrap">${esc(d.content)}</p>${awaitingDate ? `<div class="info-banner">Đã duyệt; biến động được áp dụng từ ${u.date(d.effectiveDate)} khi ứng dụng đang mở hoặc được mở lại.</div>` : ''}<hr class="section-divider"><h3>Lịch sử xử lý</h3>${ui.timeline(d.history)}`;
    $('[data-hs-close]', view.el).onclick = view.close;
    $('[data-hs-approve]', view.el)?.classList.add('success');
    $('[data-hs-cancel]', view.el)?.classList.add('danger');
    const editRecord = () => decisionForm(d.kind, store.get('decisions', id), null, false, view, () => decisionDetail(id, view));
    if (editable) $('[data-hs-edit]', view.el).onclick = editRecord;
    [['send', 'cho-duyet'], ['approve', 'da-duyet'], ['cancel', 'huy']].forEach(([key, target]) => {
      const button = $(`[data-hs-${key}]`, view.el);
      if (button) button.onclick = async () => {
        const note = await ui.confirmDialog({ title: button.textContent + ' quyết định', message: `${d.code} · ${person(d.employeeId)?.name}${target === 'da-duyet' ? ' · Biến động sẽ cập nhật hồ sơ và hợp đồng từ ngày hiệu lực.' : ''}`, confirmLabel: button.textContent, requireNote: target === 'huy', danger: target === 'huy' });
        if (!note) return;
        const result = transitionDecision(id, target, typeof note === 'string' ? note : '');
        if (result.error) return fail(result.error);
        ui.toast(result.scheduled ? 'Đã duyệt. Chờ đến ngày hiệu lực để áp dụng.' : 'Đã cập nhật quyết định và hồ sơ.'); refresh(); decisionDetail(id, view);
      };
    });
    if (editable && edit) editRecord();
    return view;
  }

  /* ========== ALERTS & DASHBOARD ========== */
  function computeAlerts() {
    const todayStr = u.today();
    const employees = visibleEmployees();
    const ids = new Set(employees.map(e => e.id));
    const expiryDays = Number(settings('contract').expiryDays || 30);
    const contracts = store.list('contracts').filter(c => ids.has(c.employeeId));

    const expiringContracts = contracts.filter(c => expiring(c, expiryDays, todayStr))
      .map(c => ({ contract: c, daysLeft: u.diffDays(c.endDate, todayStr) }))
      .sort((a, b) => a.daysLeft - b.daysLeft);

    const probationEnding = employees.filter(e => e.status === 'thu-viec').map(e => {
      const probC = contracts.find(c => c.employeeId === e.id && c.status === 'hieu-luc' && c.endDate);
      const daysLeft = probC ? u.diffDays(probC.endDate, todayStr) : Math.max(0, 60 - u.diffDays(todayStr, e.startDate));
      return daysLeft <= 40 ? { employee: e, contract: probC, daysLeft } : null;
    }).filter(Boolean).sort((a, b) => a.daysLeft - b.daysLeft);

    const pendingDecisions = store.list('decisions').filter(d => ids.has(d.employeeId) && d.status === 'cho-duyet');

    const incompleteProfiles = employees.filter(e => e.status !== 'nghi-viec').map(e => {
      const missing = [];
      if (!e.cccd) missing.push('CCCD');
      if (!e.dob) missing.push('Ngày sinh');
      if (!e.phone) missing.push('Điện thoại');
      if (!e.email) missing.push('Email');
      if (!e.address) missing.push('Địa chỉ');
      if (!contracts.some(c => c.employeeId === e.id && contractState(c, todayStr) === 'hieu-luc')) missing.push('HĐ hiệu lực');
      return missing.length ? { employee: e, missing } : null;
    }).filter(Boolean);

    return {
      expiringContracts,
      probationEnding,
      pendingDecisions,
      incompleteProfiles,
      total: expiringContracts.length + probationEnding.length + pendingDecisions.length + incompleteProfiles.length
    };
  }

  function alertsPage() {
    ui.setHeader({
      title: 'Cảnh báo nhân sự',
      addTitle: 'Thêm mới',
      addMenu: session.isHR ? [
        { label: 'Thêm nhân sự', icon: 'user', onClick: () => employeeForm() },
        { label: 'Tạo hợp đồng', icon: 'file', onClick: () => contractForm() },
        { label: 'Tạo quyết định tiếp nhận', icon: 'briefcase', onClick: () => decisionForm('tiep-nhan') }
      ] : null
    });
    const data = computeAlerts();
    ui.main().innerHTML = `<div class="ws-content-pad">
      <div class="stats-grid">
        <div class="panel stat-card"><span class="stat-icon" style="--tone:var(--aceo-warning);--tint:var(--aceo-warning-soft)">${ui.icon('clock')}</span><div><div class="stat-label">HĐ sắp hết hạn</div><div class="stat-value">${data.expiringContracts.length}</div><div class="stat-note">Trong ${settings('contract').expiryDays} ngày tới</div></div></div>
        <div class="panel stat-card"><span class="stat-icon" style="--tone:var(--aceo-brand);--tint:var(--aceo-brand-soft)">${ui.icon('user')}</span><div><div class="stat-label">Thử việc sắp hết</div><div class="stat-value">${data.probationEnding.length}</div><div class="stat-note">Cần đánh giá tiếp nhận</div></div></div>
        <div class="panel stat-card"><span class="stat-icon" style="--tone:var(--aceo-purple);--tint:var(--aceo-surface-muted)">${ui.icon('briefcase')}</span><div><div class="stat-label">Quyết định chờ duyệt</div><div class="stat-value">${data.pendingDecisions.length}</div><div class="stat-note">Đang chờ HR duyệt</div></div></div>
        <div class="panel stat-card"><span class="stat-icon" style="--tone:var(--aceo-danger);--tint:var(--aceo-danger-soft)">${ui.icon('alert')}</span><div><div class="stat-label">Hồ sơ thiếu thông tin</div><div class="stat-value">${data.incompleteProfiles.length}</div><div class="stat-note">Thiếu CCCD / địa chỉ / HĐ</div></div></div>
      </div>
      <div class="alert-groups">
        <section class="alert-card">
          <div class="alert-card-head"><h2>${ui.icon('file')} Hợp đồng sắp hết hạn</h2><span class="badge cho-duyet">${data.expiringContracts.length}</span></div>
          ${data.expiringContracts.map(({ contract: c, daysLeft }) => `<div class="alert-row"><a class="alert-row-link" href="#/ho-so/danh-sach?tab=hd-sap-het-han"><div class="alert-row-main">${ui.avatar(c.employeeId)}<div><strong>${esc(c.code)} · ${esc(person(c.employeeId)?.name)}</strong><small>${esc(name('loai_hop_dong', c.typeId))} · Hết hạn ${u.date(c.endDate)}</small></div></div><span class="alert-pill ${daysLeft <= 10 ? 'danger' : 'warn'}">Còn ${daysLeft} ngày</span></a><div data-contract-actions="${esc(c.id)}">${ui.rowActionsHTML(contractActions(), c)}</div></div>`).join('') || ui.emptyInline('Không có hợp đồng sắp hết hạn')}
        </section>

        <section class="alert-card">
          <div class="alert-card-head"><h2>${ui.icon('user')} Nhân sự thử việc sắp hết hạn</h2><span class="badge cho-duyet">${data.probationEnding.length}</span></div>
          ${data.probationEnding.map(({ employee: e, contract, daysLeft }) => `<a class="alert-row" href="#/ho-so/chi-tiet/${esc(e.id)}"><div class="alert-row-main">${ui.avatar(e)}<div><strong>${esc(e.name)} · ${esc(e.code)}</strong><small>${esc(name('phong_ban', e.departmentId))} · Vào làm ${u.date(e.startDate)}${contract?.endDate ? ` · Hết thử việc ${u.date(contract.endDate)}` : ''}</small></div></div><span class="alert-pill ${daysLeft <= 10 ? 'danger' : 'info'}">${daysLeft <= 0 ? 'Đã đến hạn' : `Còn ${daysLeft} ngày`}</span></a>`).join('') || ui.emptyInline('Không có nhân sự thử việc sắp hết hạn')}
        </section>

        <section class="alert-card">
          <div class="alert-card-head"><h2>${ui.icon('briefcase')} Quyết định chờ duyệt</h2><span class="badge cho-duyet">${data.pendingDecisions.length}</span></div>
          ${data.pendingDecisions.map(d => `<div class="alert-row"><a class="alert-row-link" href="#/ho-so/danh-sach?tab=qd-cho-duyet"><div class="alert-row-main">${ui.avatar(d.employeeId)}<div><strong>${esc(d.code)} · ${esc(kinds[d.kind]?.label)} — ${esc(person(d.employeeId)?.name)}</strong><small>Ngày hiệu lực ${u.date(d.effectiveDate)} · ${esc(d.content.slice(0, 80))}</small></div></div><span class="alert-pill warn">Chờ duyệt</span></a><div data-decision-actions="${esc(d.id)}">${ui.rowActionsHTML(decisionActions(), d)}</div></div>`).join('') || ui.emptyInline('Không có quyết định chờ duyệt')}
        </section>

        <section class="alert-card">
          <div class="alert-card-head"><h2>${ui.icon('alert')} Hồ sơ thiếu thông tin</h2><span class="badge khong-duyet">${data.incompleteProfiles.length}</span></div>
          ${data.incompleteProfiles.slice(0, 15).map(({ employee: e, missing }) => `<a class="alert-row" href="#/ho-so/chi-tiet/${esc(e.id)}"><div class="alert-row-main">${ui.avatar(e)}<div><strong>${esc(e.name)} · ${esc(e.code)}</strong><small>${esc(name('phong_ban', e.departmentId))} · Thiếu: ${esc(missing.join(', '))}</small></div></div><span class="alert-pill warn">Thiếu ${missing.length} mục</span></a>`).join('') || ui.emptyInline('Tất cả hồ sơ đã đầy đủ thông tin')}
        </section>
      </div>
    </div>`;
    $$('[data-contract-actions]').forEach(el => ui.bindRowActions(el, contractActions(), [store.get('contracts', el.dataset.contractActions)]));
    $$('[data-decision-actions]').forEach(el => ui.bindRowActions(el, decisionActions(), [store.get('decisions', el.dataset.decisionActions)]));
  }

  function overview() {
    ui.setHeader({
      title: 'Dashboard hồ sơ nhân sự',
      addTitle: 'Thêm mới',
      addMenu: session.isHR ? [
        { label: 'Thêm nhân sự', icon: 'user', onClick: () => employeeForm() },
        { label: 'Tiếp nhận nhân sự', icon: 'users', onClick: () => employeeForm(null, true) },
        { label: 'Tạo hợp đồng lao động', icon: 'file', onClick: () => contractForm() }
      ] : null
    });
    const employees = visibleEmployees(), ids = new Set(employees.map(e => e.id)), today = u.today();
    const contracts = store.list('contracts').filter(c => ids.has(c.employeeId));
    const exp = contracts.filter(c => expiring(c, Number(settings('contract').expiryDays))).sort((a, b) => a.endDate.localeCompare(b.endDate));
    const decisions = store.list('decisions').filter(d => ids.has(d.employeeId));
    const leavers = employees.filter(e => e.status === 'nghi-viec' && (String(e.terminationDate || '').slice(0, 4) === today.slice(0, 4) || decisions.some(d => d.employeeId === e.id && d.kind === 'cham-dut-hdld' && d.status === 'da-duyet' && d.effectiveDate <= today && d.effectiveDate.slice(0, 4) === today.slice(0, 4))));
    const stats = [
      ['Nhân sự đang làm', employees.filter(e => e.status !== 'nghi-viec').length, 'users', 'var(--aceo-brand)'],
      ['Đang thử việc', employees.filter(e => e.status === 'thu-viec').length, 'user', 'var(--aceo-purple)'],
      ['Nghỉ việc năm nay', leavers.length, 'briefcase', 'var(--aceo-danger)'],
      ['HĐ hết hạn trong ' + settings('contract').expiryDays + ' ngày', exp.length, 'clock', 'var(--aceo-warning)']
    ];
    const working = employees.filter(e => e.status !== 'nghi-viec');
    ui.main().innerHTML = `<div class="ws-content-pad">
      <div class="stats-grid">${stats.map(([label, value, icon, tone]) => `<div class="panel stat-card"><span class="stat-icon" style="--tone:${tone};--tint:color-mix(in srgb, ${tone} 10%, var(--aceo-surface))">${ui.icon(icon)}</span><div><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-note">Trong phạm vi được xem</div></div></div>`).join('')}</div>
      <div class="hs-two-col">
        <section class="panel panel-pad">
          <div class="panel-title"><h2>Cơ cấu theo phòng ban</h2><small>${working.length} nhân sự</small></div>
          <div class="hs-departments">${cat('phong_ban').map(d => {
            const count = working.filter(e => e.departmentId === d.id).length;
            return `<div><div class="hs-bar-label"><span>${esc(d.name)}</span><strong>${count}</strong></div><div class="hs-bar-track"><span style="width:${working.length ? count / working.length * 100 : 0}%"></span></div></div>`;
          }).join('')}</div>
        </section>
        <section class="panel panel-pad">
          <div class="panel-title"><h2>Sinh nhật tháng ${Number(today.slice(5, 7))}</h2></div>
          ${settings('employee').birthdayReminder ? working.filter(e => String(e.dob).slice(5, 7) === today.slice(5, 7)).sort((a, b) => a.dob.slice(8).localeCompare(b.dob.slice(8))).map(e => `<a class="hs-birthday" href="#/ho-so/chi-tiet/${esc(e.id)}"><span class="cell-person">${ui.avatar(e)}<span>${esc(e.name)}<small>${esc(name('phong_ban', e.departmentId))}</small></span></span><strong>${u.date(e.dob).slice(0, 5)}</strong></a>`).join('') || ui.emptyInline('Không có sinh nhật tháng này') : '<p class="muted">Nhắc sinh nhật đã tắt trong cài đặt hồ sơ.</p>'}
        </section>
      </div>
      <div class="hs-section-title"><h2>Hợp đồng sắp hết hạn</h2><a href="#/ho-so/danh-sach?tab=hd-sap-het-han">Xem tất cả</a></div>
      <div data-hs-expiring></div>
      <div class="hs-section-title"><h2>Quyết định chờ duyệt</h2><a href="#/ho-so/danh-sach?tab=qd-cho-duyet">Xem tất cả</a></div>
      <div data-hs-pending></div>
    </div>`;
    ui.dataTable($('[data-hs-expiring]'), { rows: exp, rowActions: contractActions(), columns: contractColumns().filter(c => !['baseSalary', 'allowances', 'status'].includes(c.key)), onRow: c => contractDetail(c.id), selectable: false, export: false });
    ui.dataTable($('[data-hs-pending]'), { rows: decisions.filter(d => d.status === 'cho-duyet'), rowActions: decisionActions(), columns: decisionColumns().filter(c => !['reasonId', 'applied'].includes(c.key)), onRow: d => decisionDetail(d.id), selectable: false, export: false });
  }

  /* ========== SETTINGS & CATALOGS ========== */
  function catalogSpec(key) {
    const numeric = (fieldName, label, min = 0) => ({ name: fieldName, label, type: 'number', min });
    const fields = {
      phong_ban: [selectField('parentId', 'Phòng ban cha', 'phong_ban')],
      vi_tri_cong_viec: [selectField('departmentId', 'Phòng ban', 'phong_ban')],
      chuc_vu: [numeric('level', 'Cấp chức vụ', 1)],
      noi_lam_viec: [{ name: 'address', label: 'Địa chỉ', full: true }],
      lich_su_cong_viec: [{ name: 'kind', label: 'Loại quyết định liên kết', type: 'select', options: Object.entries(kinds).map(([value, k]) => ({ value, label: k.label })) }],
      loai_hop_dong: [numeric('months', 'Thời hạn (tháng; để trống nếu không xác định)', 1), { name: 'insurance', label: 'Tham gia bảo hiểm', type: 'toggle', default: true }],
      loai_phu_cap: [{ name: 'amount', label: 'Số tiền mặc định (VNĐ)', type: 'money', min: 0, required: true }, { name: 'taxable', label: 'Tính thuế', type: 'toggle', default: false }, { name: 'insurance', label: 'Tính bảo hiểm', type: 'toggle', default: false }, { name: 'calcMethod', label: 'Cách tính trên bảng lương', type: 'select', required: true, default: 'co-dinh', options: [{ value: 'co-dinh', label: 'Cố định cả tháng' }, { value: 'theo-cong', label: 'Theo công hưởng lương' }, { value: 'theo-ngay-di-lam', label: 'Theo ngày đi làm thực tế' }, { value: 'theo-ngay-cong-trinh', label: 'Theo ngày có mặt ở công trình (số tiền là mức/ngày)' }] }, { name: 'taxExemptCap', label: 'Trần miễn thuế (VNĐ)', type: 'money', min: 0, hint: 'Ví dụ ăn giữa ca 730.000; để 0 nếu không áp dụng.' }],
      ngach_bac_luong: [{ name: 'grade', label: 'Ngạch', required: true }, { ...numeric('step', 'Bậc', 1), required: true }, { ...numeric('coefficient', 'Hệ số', 0.01), required: true }],
      luong_toi_thieu_vung: [{ name: 'region', label: 'Vùng', type: 'select', options: regions, required: true }, { name: 'amount', label: 'Mức lương (VNĐ)', type: 'money', min: 1, required: true }, { name: 'effectiveFrom', label: 'Hiệu lực từ', type: 'date', required: true }]
    };
    const columns = {
      phong_ban: [{ key: 'parentId', label: 'Phòng ban cha', value: r => name('phong_ban', r.parentId) }],
      vi_tri_cong_viec: [{ key: 'departmentId', label: 'Phòng ban', value: r => name('phong_ban', r.departmentId) }],
      chuc_vu: [{ key: 'level', label: 'Cấp' }], noi_lam_viec: [{ key: 'address', label: 'Địa chỉ' }],
      lich_su_cong_viec: [{ key: 'kind', label: 'Liên kết quyết định', value: r => kinds[r.kind]?.label || '—' }],
      loai_hop_dong: [{ key: 'months', label: 'Số tháng', value: r => r.months || 'Không xác định' }, { key: 'insurance', label: 'Bảo hiểm', value: r => (r.insurance ? 'Có' : 'Không') }],
      loai_phu_cap: [{ key: 'amount', label: 'Số tiền', value: r => u.money(r.amount) }, { key: 'taxable', label: 'Tính thuế', value: r => (r.taxable ? 'Có' : 'Không') }, { key: 'insurance', label: 'Bảo hiểm', value: r => (r.insurance ? 'Có' : 'Không') }, { key: 'calcMethod', label: 'Cách tính', value: r => ({ 'co-dinh': 'Cố định', 'theo-cong': 'Theo công', 'theo-ngay-di-lam': 'Theo ngày đi làm', 'theo-ngay-cong-trinh': 'Theo ngày ở công trình' })[r.calcMethod || 'co-dinh'] }, { key: 'taxExemptCap', label: 'Trần miễn thuế', value: r => (Number(r.taxExemptCap) ? u.money(r.taxExemptCap) : '—') }],
      ngach_bac_luong: [{ key: 'grade', label: 'Ngạch' }, { key: 'step', label: 'Bậc' }, { key: 'coefficient', label: 'Hệ số' }],
      luong_toi_thieu_vung: [{ key: 'region', label: 'Vùng' }, { key: 'amount', label: 'Mức lương', value: r => u.money(r.amount) }, { key: 'effectiveFrom', label: 'Hiệu lực từ', value: r => u.date(r.effectiveFrom) }]
    };
    return { fields: fields[key] || [], columns: columns[key] || [] };
  }

  function structuredCatalogImportSpec(key, isSteps, spec) {
    const title = labels[key];
    const cols = [
      { key: 'code', label: 'Mã danh mục' },
      { key: 'name', label: 'Tên danh mục' },
      ...spec.fields.map(f => ({ key: f.name, label: f.label })),
      ...(isSteps ? [{ key: 'steps', label: 'Các bước (cách nhau bằng |)' }] : []),
      { key: 'active', label: 'Đang sử dụng (true/false)' },
      { key: 'note', label: 'Ghi chú' }
    ];
    return {
      title,
      templateFilename: `aceo-mau-${key}.csv`,
      columns: cols,
      sampleRows: () => [
        Object.fromEntries(cols.map(c => [c.key, c.key === 'code' ? 'MA_MOI_1' : c.key === 'name' ? `${title} mẫu 1` : c.key === 'steps' ? 'Bước 1 | Bước 2 | Bước 3' : c.key === 'region' ? 'Vùng I' : c.key === 'effectiveFrom' ? u.today() : c.key === 'amount' ? 500000 : c.key === 'months' ? 12 : c.key === 'grade' ? 'CV' : c.key === 'step' ? 5 : c.key === 'coefficient' ? 3.0 : c.key === 'active' ? 'true' : '']))
      ],
      validateRow(raw, lineNo, seen) {
        const code = String(raw.code || '').trim().toUpperCase();
        const nm = String(raw.name || '').trim();
        if (!code) return { error: 'Thiếu mã danh mục' };
        if (!nm) return { error: 'Thiếu tên danh mục' };
        if (seen.has(u.fold(code)) || cat(key).some(r => u.fold(r.code) === u.fold(code))) return { error: `Mã ${code} đã tồn tại` };
        const rec = { code, name: nm, note: raw.note || '', active: !['false', '0', 'khong', 'no'].includes(u.fold(raw.active || 'true')) };
        if (isSteps) {
          rec.steps = String(raw.steps || '').split('|').map(s => s.trim()).filter(Boolean);
          if (!rec.steps.length) return { error: 'Thiếu danh sách bước (ngăn cách bằng |)' };
        }
        if (key === 'loai_hop_dong') {
          rec.months = raw.months === '' ? null : Number(raw.months);
          if (rec.months !== null && (!Number.isInteger(rec.months) || rec.months < 1)) return { error: 'Số tháng không hợp lệ' };
          rec.insurance = !['false', '0', 'khong'].includes(u.fold(raw.insurance || 'true'));
        }
        if (key === 'loai_phu_cap') {
          rec.amount = Number(String(raw.amount || 0).replace(/[^\d]/g, ''));
          rec.taxable = ['true', '1', 'co'].includes(u.fold(raw.taxable || 'false'));
          rec.insurance = ['true', '1', 'co'].includes(u.fold(raw.insurance || 'false'));
        }
        if (key === 'ngach_bac_luong') {
          rec.grade = String(raw.grade || '').trim();
          rec.step = Number(raw.step || 0);
          rec.coefficient = Number(raw.coefficient || 0);
          if (!rec.grade || !Number.isInteger(rec.step) || rec.step < 1 || !(rec.coefficient > 0)) return { error: 'Kiểm tra ngạch, bậc nguyên dương, hệ số > 0' };
        }
        if (key === 'luong_toi_thieu_vung') {
          rec.region = regions.includes(raw.region) ? raw.region : '';
          rec.amount = Number(String(raw.amount || 0).replace(/[^\d]/g, ''));
          rec.effectiveFrom = raw.effectiveFrom || '';
          if (!rec.region || !(rec.amount > 0) || !validDate(rec.effectiveFrom)) return { error: 'Kiểm tra Vùng, Mức lương > 0 và Hiệu lực từ (yyyy-mm-dd)' };
          if (cat(key).some(r => r.region === rec.region && r.effectiveFrom === rec.effectiveFrom)) return { error: 'Trùng vùng và ngày hiệu lực' };
        }
        seen.add(u.fold(code));
        return { record: rec };
      },
      commit(records) {
        store.transaction(() => {
          records.forEach(r => store.insert(`catalogs.${key}`, r));
          store.logActivity({ module: 'ho-so', section: title, action: `Import CSV (${records.length} mục)`, detail: records.map(r => `${r.code} – ${r.name}`).slice(0, 6).join(', ') });
        });
        return records.length;
      }
    };
  }

  function structuredCatalog(key) {
    const isSteps = ['thu_tuc_tiep_nhan', 'thu_tuc_thoi_viec'].includes(key), spec = catalogSpec(key);
    ui.main().innerHTML = `<section class="panel panel-pad"><div class="settings-card-header"><div><h2 class="catalog-title">Danh sách ${esc(labels[key])}</h2><p class="setting-desc">${esc(key === 'luong_toi_thieu_vung' ? 'Số liệu minh hoạ. Mức áp dụng theo vùng, ngày hiệu lực và nơi làm việc.' : 'Danh mục dùng cho hồ sơ nhân sự.')}</p></div><button class="button primary small" type="button" data-hs-add-catalog>${ui.icon('plus')}Thêm mới</button></div><div data-hs-catalog></div></section>`;
    if (isSteps) $('[data-hs-catalog]').insertAdjacentHTML('beforebegin', '<p class="info-banner">Cấu hình chi tiết từng bước tại <a href="#/ho-so/cai-dat/truong/procedure">Cài đặt đối tượng › Thủ tục › Cấu hình bước thủ tục</a></p>');
    const fields = [
      { name: 'code', label: 'Mã danh mục', required: true }, { name: 'name', label: 'Tên danh mục', required: true }, ...spec.fields,
      ...(isSteps ? [{ name: 'stepsText', label: 'Danh sách bước (mỗi dòng một bước)', type: 'textarea', rows: 8, full: true, required: true }] : []),
      { name: 'note', label: 'Ghi chú', type: 'textarea', full: true }, { name: 'active', label: 'Đang sử dụng', type: 'toggle', default: true }
    ];
    function edit(record) {
      const dialog = formDialog(record ? `Sửa ${labels[key].toLowerCase()}` : `Thêm ${labels[key].toLowerCase()}`, fields, record ? { ...record, stepsText: procedureSteps(record).map(step => step.label).join('\n') } : {}, (v, errors, view) => {
        if (!session.isHR) { errors._form = 'Cần quyền HR.'; return; }
        v.code = v.code.trim().toUpperCase(); v.name = v.name.trim();
        if (!v.code) errors.code = 'Nhập mã danh mục.';
        if (!v.name) errors.name = 'Nhập tên danh mục.';
        if (cat(key).some(r => r.id !== record?.id && u.fold(r.code) === u.fold(v.code))) errors.code = 'Mã danh mục đã tồn tại.';
        if (isSteps) {
          v.steps = v.stepsText.split('\n').map(s => s.trim()).filter(Boolean).map((label, i) => { const old = record?.steps?.[i]; return typeof old === 'object' ? { ...old, label } : label; }); delete v.stepsText;
          if (!v.steps.length) errors.stepsText = 'Cần ít nhất một bước.';
        }
        if (key === 'loai_hop_dong') {
          if (v.months === '') v.months = null;
          if (v.months !== null && (!Number.isInteger(v.months) || v.months < 1 || v.months > 1200)) errors.months = 'Nhập số tháng nguyên từ 1 đến 1200, hoặc để trống.';
        }
        if (key === 'ngach_bac_luong' && !Number.isInteger(v.step)) errors.step = 'Bậc phải là số nguyên dương.';
        if (key === 'luong_toi_thieu_vung' && cat(key).some(r => r.id !== record?.id && r.region === v.region && r.effectiveFrom === v.effectiveFrom)) errors.effectiveFrom = 'Vùng này đã có một mức lương tại ngày hiệu lực đã chọn.';
        if (Object.keys(errors).length) return;
        store.transaction(() => {
          if (record) {
            store.update(`catalogs.${key}`, record.id, v);
            store.logActivity({ module: 'ho-so', section: labels[key], action: `Cập nhật danh mục ${v.code}`, detail: v.name });
          } else {
            store.insert(`catalogs.${key}`, v);
            store.logActivity({ module: 'ho-so', section: labels[key], action: `Thêm danh mục ${v.code}`, detail: v.name });
          }
        });
        view.close(); ui.toast('Đã lưu danh mục.'); table.refresh();
      }, { size: 'md' });
      if (record) {
        dialog.view.footer.insertAdjacentHTML('afterbegin', '<button class="button danger" style="margin-right:auto" data-hs-delete>Xoá</button>');
        $('[data-hs-delete]', dialog.view.el).onclick = async () => {
          if (!session.isHR) return;
          const used = store.isUsed(record.id, key);
          if (await ui.confirmDialog({ title: used ? 'Danh mục đang được sử dụng' : 'Xoá danh mục', message: used ? 'Ngừng sử dụng để giữ dữ liệu và lịch sử đã liên kết.' : `Xoá ${record.name}?`, confirmLabel: used ? 'Ngừng sử dụng' : 'Xoá', danger: !used })) {
            store.transaction(() => {
              if (used) {
                store.update(`catalogs.${key}`, record.id, { active: false });
                store.logActivity({ module: 'ho-so', section: labels[key], action: `Ngừng sử dụng ${record.code}`, detail: record.name });
              } else {
                store.remove(`catalogs.${key}`, record.id);
                store.logActivity({ module: 'ho-so', section: labels[key], action: `Xoá danh mục ${record.code}`, detail: record.name });
              }
            });
            dialog.view.close(); table.refresh();
          }
        };
      }
    }
    const table = ui.dataTable($('[data-hs-catalog]'), {
      rows: () => cat(key),
      rowActions: ui.catalogRowActions(key, 'ho-so', labels[key], edit, () => table.refresh()),
      filename: `aceo-${key}.csv`,
      importSpec: structuredCatalogImportSpec(key, isSteps, spec),
      columns: [
        { key: 'code', label: 'Mã' }, { key: 'name', label: 'Tên danh mục' }, ...spec.columns,
        ...(isSteps ? [{ key: 'steps', label: 'Số bước', value: r => `${procedureSteps(r).length} bước`, render: r => `${procedureSteps(r).length} bước<small class="cell-subline">${esc(procedureSteps(r).map(step => step.label).join(' → '))}</small>` }] : []),
        { key: 'active', label: 'Trạng thái', render: r => ui.badge(r.active !== false ? 'active' : 'inactive'), value: r => (r.active !== false ? 'Đang sử dụng' : 'Ngừng sử dụng') },
        { key: 'note', label: 'Ghi chú' }
      ],
      onRow: edit
    });
    $('[data-hs-add-catalog]').onclick = () => edit();
  }

  function workplaceRegionEditor() {
    const box = document.createElement('section'); box.className = 'settings-card hs-region-panel';
    box.innerHTML = `<header class="settings-card-head"><div><h2>Gán nơi làm việc ↔ vùng</h2><p class="setting-desc">Áp dụng khi kiểm tra lương cơ bản của hợp đồng theo ngày bắt đầu.</p></div></header><div style="padding:18px 26px" data-hs-region-form></div><footer class="settings-card-foot"><button class="button primary btn-cap-nhat" type="button" data-hs-save-regions>CẬP NHẬT</button></footer>`;
    ui.main().append(box);
    const mapping = store.setting('hoSo.workplaceRegions', {});
    const form = ui.formBuilder($('[data-hs-region-form]', box), cat('noi_lam_viec').map(w => ({ name: w.id, label: w.name, type: 'select', options: regions, required: w.active !== false })), mapping);
    $('[data-hs-save-regions]', box).onclick = () => {
      if (!session.isHR || Object.keys(form.validate()).length) return;
      const prev = store.setting('hoSo.workplaceRegions', {});
      const next = form.values();
      store.transaction(() => {
        store.saveSetting('hoSo.workplaceRegions', next);
        store.logActivity({ module: 'ho-so', section: 'Lương tối thiểu vùng', action: 'Cập nhật gán vùng nơi làm việc', changes: Object.keys(next).filter(k => prev[k] !== next[k]).map(k => ({ field: name('noi_lam_viec', k), from: prev[k], to: next[k] })) });
      });
      ui.toast('Đã cập nhật vùng cho nơi làm việc.');
    };
  }

  function catalogRoute(key) {
    if (!session.isHR) return denied();
    if (!labels[key]) return denied('Danh mục không tồn tại');
    const spec = catalogSpec(key);
    const specialized = ['thu_tuc_tiep_nhan', 'thu_tuc_thoi_viec', 'loai_hop_dong', 'loai_phu_cap', 'ngach_bac_luong', 'luong_toi_thieu_vung'];
    if (specialized.includes(key)) {
      structuredCatalog(key);
    } else {
      ui.main().innerHTML = '<section class="panel panel-pad" data-hs-std-cat></section>';
      ui.catalogPage(key, spec.columns, spec.fields, { container: $('[data-hs-std-cat]'), moduleId: 'ho-so' });
    }
    if (key === 'luong_toi_thieu_vung') workplaceRegionEditor();
  }

  function salaryPermissionsPage() {
    if (!session.isHR) return denied();
    ui.main().innerHTML = `<section class="settings-card">
      <header class="settings-card-head">
        <div><h2>Phân quyền lương theo phạm vi</h2><p class="setting-desc">Mỗi dòng cấp quyền xem lương cho một người hoặc vai trò trong các phòng ban đã chọn. Nhân viên luôn xem được lương của chính mình.</p></div>
        ${action('Thêm phạm vi', 'add-permission')}
      </header>
      <div style="padding:18px 24px">
        <div class="table-scroll" data-hs-permissions></div>
        <p class="field-error" data-hs-permission-error role="alert"></p>
      </div>
      <footer class="settings-card-foot">
        <button class="button primary btn-cap-nhat" type="button" data-hs-save-permissions>CẬP NHẬT</button>
        <span class="muted small">Áp dụng cho Hồ sơ, Đơn từ, Bảng lương, CSV, bản in và tìm kiếm.</span>
      </footer>
    </section>`;
    const subjects = [...Object.entries(session.roleLabels).map(([key, label]) => ({ value: `role:${key}`, label: `Vai trò: ${label}` })), ...employeeOptions().map(o => ({ value: `person:${o.value}`, label: o.label }))];
    let values = salaryPermissionRules().map(r => ({ ...r, subject: /^(role|person):/.test(r.subject) ? r.subject : `person:${r.subject}` })), forms = [];
    const read = () => forms.map(([subject, scope]) => ({ ...subject.values(), ...scope.values() }));
    function render() {
      const wrap = $('[data-hs-permissions]');
      wrap.innerHTML = `<table class="hs-permissions"><thead><tr><th>Người / vai trò</th><th>Phòng ban được xem lương</th><th class="row-actions-cell">THAO TÁC</th></tr></thead><tbody>${values.map((r, i) => `<tr data-hs-permission-row="${i}"><td data-hs-subject></td><td data-hs-scope></td><td class="row-actions-cell"><button class="row-action tone-red" type="button" data-hs-remove-permission aria-label="Xoá phạm vi">${ui.icon('trash')}</button></td></tr>`).join('')}</tbody></table>${values.length ? '' : '<p class="muted">Chưa cấp quyền xem lương cho người hoặc vai trò nào.</p>'}`;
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
      const prev = arr(store.setting('hoSo.salaryPermissions', []));
      store.transaction(() => {
        store.saveSetting('hoSo.salaryPermissions', values);
        store.logActivity({ module: 'ho-so', section: 'Phân quyền lương theo phạm vi', action: 'Cập nhật phân quyền lương', changes: [{ field: 'Số dòng phạm vi', from: `${prev.length} dòng`, to: `${values.length} dòng` }] });
      });
      ui.toast('Đã cập nhật phạm vi xem lương.');
    };
  }

  function settingsRoute(group) {
    if (!session.isHR) return denied();
    if (!definitions[group]) return denied('Cài đặt không tồn tại');
    const items = definitions[group].map(item => (item.key === 'defaultSigner' ? { ...item, options: employeeOptions() } : item));
    const title = `Cài đặt chung · ${{ employee: 'Hồ sơ nhân sự', contract: 'Hợp đồng lao động', decision: 'Quyết định' }[group]}`;
    ui.settingsCardsPage({ moduleId: 'ho-so', sections: [{ id: group, title, path: `hoSo.${group}`, items }], showToc: false });
  }

  const catalogLink = key => ({ label: labels[key], path: `ho-so/cai-dat/danh-muc/${key.replace(/_/g, '-')}` });
  const settingsLink = group => ({ label: `Quy tắc & mã ${{ employee: 'hồ sơ', contract: 'hợp đồng', decision: 'quyết định' }[group]}`, path: `ho-so/cai-dat/${group}` });

  H.hoSo = { employeeActions, contractActions, decisionActions, employeeColumns, currentContract, employeeHasData, employeeExpanded, buildWorkTimeline, kinds, definitions, settings, ensureDefaults, defaultSalaryPermissions, canSeeEmployee, canSeeSalary, canSeePay, nextCode, contractEndDate, minimumSalary, checkMinimumSalary, validateContract, contractState, expiring, decisionValidation, transitionDecision, processDueDecisions, procedureSnapshot, startProcedure, employeeForm, employeeDetail, contractForm, contractDetail, decisionForm, decisionDetail };
  ensureDefaults();

  H.registerModule({
    id: 'ho-so',
    label: 'Hồ sơ nhân sự',
    color: 'var(--aceo-purple)',
    icon: 'users',
    defaultRoute: 'ho-so/danh-sach',
    rail: () => [
      { id: 'tong-quan', label: 'Dashboard', icon: 'dashboard', path: 'ho-so/tong-quan' },
      { id: 'danh-sach', label: 'Nhân sự', icon: 'users', path: 'ho-so/danh-sach', match: ['ho-so/danh-sach', 'ho-so/quan-ly-nhan-su', 'ho-so/chi-tiet'] },
      { id: 'canh-bao', label: 'Cảnh báo', icon: 'alert', path: 'ho-so/canh-bao', count: () => computeAlerts().total || '' }
    ],
    settings: {
      backPath: 'ho-so/danh-sach',
      defaultPath: 'ho-so/cai-dat/danh-muc/vi-tri-cong-viec',
      tree: () => [
        {
          id: 'ho-so-chung', label: 'Cài đặt chung', icon: 'settings', hrOnly: true, expanded: true,
          children: ['vi_tri_cong_viec', 'chuc_vu', 'noi_lam_viec', 'phong_ban'].map(catalogLink)
        },
        {
          id: 'ho-so-doi-tuong', label: 'Cài đặt đối tượng', icon: 'box', hrOnly: true, expanded: true,
          children: [
            {
              label: 'Hồ sơ nhân sự', flyout: true,
              children: [
                { label: 'Cấu hình trường thông tin', path: 'ho-so/cai-dat/truong/employee' },
                settingsLink('employee'),
                { label: 'Phân quyền lương theo phạm vi', path: 'ho-so/cai-dat/phan-quyen-luong' },
                ...['loai_chung_chi', 'loai_lao_dong', 'lich_su_cong_viec', 'luong_toi_thieu_vung', 'noi_cap_ho_chieu', 'trinh_do_hoc_van'].map(catalogLink)
              ]
            },
            {
              label: 'Hợp đồng lao động', flyout: true,
              children: [
                { label: 'Cấu hình trường thông tin', path: 'ho-so/cai-dat/truong/contract' },
                settingsLink('contract'),
                ...['loai_hop_dong', 'loai_phu_cap', 'hinh_thuc_luong', 'ngach_bac_luong'].map(catalogLink)
              ]
            },
            {
              label: 'Quyết định', flyout: true,
              children: [
                { label: 'Cấu hình trường thông tin', path: 'ho-so/cai-dat/truong/decision' },
                settingsLink('decision'),
                ...['hinh_thuc_khen_thuong', 'hinh_thuc_ky_luat', 'ly_do_dieu_chuyen', 'ly_do_tiep_nhan', 'ly_do_bo_nhiem', 'ly_do_mien_nhiem', 'ly_do_cham_dut_hdld'].map(catalogLink)
              ]
            },
            { label: 'Thủ tục', flyout: true, children: [
              { label: 'Cấu hình bước thủ tục', path: 'ho-so/cai-dat/truong/procedure' },
              catalogLink('thu_tuc_tiep_nhan'), catalogLink('thu_tuc_thoi_viec')
            ] }
          ]
        }
      ]
    },
    routes: {
      'tong-quan': () => page(overview),
      'danh-sach': ({ query }) => page(() => employeeList(query.get('tab') || 'dang-lam-viec', query)),
      'quan-ly-nhan-su': () => H.replace('ho-so/danh-sach'),
      'chi-tiet/:id': ({ params }) => page(() => { employeeList('tat-ca'); employeeDetail(params.id); }),
      'hop-dong': ({ query }) => H.replace(`ho-so/danh-sach?tab=${query.get('tab') === 'sap-het-han' ? 'hd-sap-het-han' : 'tat-ca'}${contractStatuses[query.get('tab') || 'hieu-luc'] ? `&contract=${query.get('tab') || 'hieu-luc'}` : ''}`),
      'hop-dong/:id': ({ params }) => {
        const c = store.get('contracts', params.id);
        H.replace(`ho-so/danh-sach?tab=${params.id === 'sap-het-han' ? 'hd-sap-het-han' : 'tat-ca'}${contractStatuses[params.id] ? `&contract=${params.id}` : ''}${c && canSeeEmployee(person(c.employeeId)) ? `&employee=${encodeURIComponent(c.employeeId)}` : ''}`);
      },
      'quyet-dinh': ({ query }) => H.replace(`ho-so/danh-sach?tab=${query.get('tab') === 'cho-duyet' ? 'qd-cho-duyet' : 'tat-ca'}${kinds[query.get('tab')] ? `&decision=${query.get('tab')}` : ''}`),
      'quyet-dinh/:id': ({ params }) => {
        const d = store.get('decisions', params.id);
        H.replace(`ho-so/danh-sach?tab=${params.id === 'cho-duyet' ? 'qd-cho-duyet' : 'tat-ca'}${kinds[params.id] ? `&decision=${params.id}` : ''}${d && canSeeEmployee(person(d.employeeId)) ? `&employee=${encodeURIComponent(d.employeeId)}` : ''}`);
      },
      'canh-bao': () => page(alertsPage),
      // Settings routes
      'cai-dat': () => H.replace('ho-so/cai-dat/danh-muc/vi-tri-cong-viec'),
      'cai-dat/danh-muc/:key': ({ params }) => page(() => catalogRoute(params.key.replace(/-/g, '_'))),
      'cai-dat/phan-quyen-luong': () => page(salaryPermissionsPage),
      'cai-dat/truong/:object': ({ params }) => page(() => session.isHR ? (H.fieldConfig?.designerPage ? H.fieldConfig.designerPage(params.object) : denied('Chưa nạp bộ cấu hình trường')) : denied()),
      'cai-dat/:group': ({ params }) => page(() => settingsRoute(params.group)),
      // Legacy settings redirects
      'danh-muc/:key': ({ params }) => H.replace(`ho-so/cai-dat/danh-muc/${params.key}`),
      'phan-quyen-luong': () => H.replace('ho-so/cai-dat/phan-quyen-luong')
    }
  });

  if (typeof document !== 'undefined') {
    document.addEventListener('hrm:requests-changed', () => { [...profilePopups].filter(view => view.el.isConnected).forEach(view => view.refreshProfile?.()); });
    processDueDecisions();
    setInterval(() => {
      if (processDueDecisions() && window.location.hash.startsWith('#/ho-so/')) refresh();
    }, 60000);
  }
})(window);
