/**
 * ACEO HRM buildless core.
 * registerModule({
 *   id, label, icon, color, defaultRoute?,
 *   rail: Array<{id?,label,icon,path,match?,count?}> | (HRM)=>Array,
 *   routes: { 'pattern/:id': ({params,query,container,hrm})=>void },
 *   settings?: { backPath, defaultPath, tree: Array<SettingsNode> | (HRM)=>Array }
 * })
 * SettingsNode: { id?, label, icon?, path?, children?, flyout?, expanded?, hrOnly? }
 * Workspace routes render the ACEO global header, accordion sidebar and page action bar.
 * Settings routes (#/<module>/cai-dat/...) preserve the settings tree, flyouts and activity log.
 * store CRUD returns live records; mutate through APIs; transaction(fn) batches saves/events.
 * store.logActivity / store.tags / store.getRecordTags / store.toggleRecordTags persist in localStorage.
 * ui.listWorkspace(container, config) provides the unified list layout (tabs, side filter, toolbar, tags, CSV import/export, columns).
 * ui.settingsCardsPage({moduleId, sections, showToc}) renders card-based settings with sticky save & activity logging.
 * ui.catalogPage(key, columns, fields, opts); ui.openImportModal(spec); ui.openActivityDrawer(moduleId).
 */
(function (window) {
  'use strict';

  const clone = value => JSON.parse(JSON.stringify(value));
  const arr = value => (Array.isArray(value) ? value : []);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fold = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const iso = date => {
    const d = date instanceof Date ? date : new Date(date);
    return Number.isNaN(+d) ? '' : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const day = value => (/^\d{4}-\d{2}-\d{2}$/.test(String(value)) ? new Date(`${value}T12:00:00`) : new Date(NaN));
  const today = () => iso(new Date());
  const diffDays = (a, b) => Math.round((Date.UTC(...String(a).split('-').map((n, i) => Number(n) - (i === 1 ? 1 : 0))) - Date.UTC(...String(b).split('-').map((n, i) => Number(n) - (i === 1 ? 1 : 0)))) / 86400000);
  const addDays = (value, n) => { const d = day(value); d.setDate(d.getDate() + n); return iso(d); };
  const dates = (from, to) => { const count = diffDays(to, from); return Number.isFinite(count) && count >= 0 && count <= 3660 ? Array.from({ length: count + 1 }, (_, i) => addDays(from, i)) : []; };

  const defaultTags = [
    { id: 'TAG_URGENT', name: 'Gấp', color: '#DB3543' },
    { id: 'TAG_IMPORTANT', name: 'Quan trọng', color: '#BD7600' },
    { id: 'TAG_CHECKED', name: 'Đã đối soát', color: '#13864F' },
    { id: 'TAG_FOLLOW', name: 'Theo dõi', color: '#0A74BB' }
  ];

  const fallback = {
    version: 1,
    company: { name: 'Công ty Cổ phần Demo ACEO' },
    calendar: { weeklyOff: [0], holidays: [{ date: '2027-01-01', name: 'Tết Dương lịch' }] },
    employees: [
      { id: 'E001', code: 'NV001', name: 'Nguyễn Minh Anh', departmentId: 'PB01', managerId: 'E002', leaveQuota: 12, status: 'chinh-thuc', email: 'minhanh@demo.aceo.vn', avatarColor: '#0A74BB' },
      { id: 'E002', code: 'NV002', name: 'Trần Hoàng Nam', departmentId: 'PB01', managerId: 'E003', leaveQuota: 10, status: 'chinh-thuc', email: 'hoangnam@demo.aceo.vn', avatarColor: '#7952B3' },
      { id: 'E003', code: 'NV003', name: 'Lê Thu Hà', departmentId: 'PB02', managerId: null, leaveQuota: 12, status: 'chinh-thuc', email: 'thuha@demo.aceo.vn', avatarColor: '#13864F' }
    ],
    catalogs: {
      phong_ban: [{ id: 'PB01', code: 'KD', name: 'Kinh doanh', active: true }, { id: 'PB02', code: 'HCNS', name: 'Hành chính nhân sự', active: true }],
      loai_nghi: [{ id: 'LN01', code: 'PN', name: 'Nghỉ phép năm', paid: true, useLeaveQuota: true, active: true }, { id: 'LN02', code: 'NB', name: 'Nghỉ bù', paid: true, useLeaveQuota: false, active: true }, { id: 'LN03', code: 'KL', name: 'Nghỉ không lương', paid: false, useLeaveQuota: false, active: true }],
      ca_lam_viec: [{ id: 'CA01', code: 'HC', name: 'Hành chính', start: '08:00', end: '17:30', breakStart: '12:00', breakEnd: '13:30', workDays: 1, active: true }],
      ly_do_xin_nghi: [{ id: 'LR01', code: 'CN', name: 'Việc cá nhân', active: true }],
      ly_do_vang_mat: [{ id: 'VM01', code: 'KH', name: 'Gặp khách hàng', active: true }],
      ly_do_lam_them: [{ id: 'OT01', code: 'DA', name: 'Hoàn thành dự án', requireCheck: 'co', active: true }, { id: 'OT02', code: 'HT', name: 'Hỗ trợ vận hành', requireCheck: 'khong', active: true }],
      ly_do_checkin_out: [{ id: 'CI01', code: 'QC', name: 'Quên chấm công', active: true }],
      ly_do_cong_tac: [{ id: 'CT01', code: 'KH', name: 'Làm việc với đối tác', active: true }],
      cong_tac_phi: [{ id: 'CP01', code: 'KS', name: 'Lưu trú', amount: 500000, unit: 'ngày', active: true }],
      phuong_tien_cong_tac: [{ id: 'PT01', code: 'MB', name: 'Máy bay', active: true }, { id: 'PT02', code: 'OT', name: 'Ô tô', active: true }],
      ly_do_che_do: [{ id: 'CD01', code: 'TS', name: 'Chế độ thai sản', active: true }],
      ly_do_thoi_viec: [{ id: 'TV01', code: 'CN', name: 'Nguyện vọng cá nhân', active: true }]
    },
    contracts: [],
    decisions: [],
    requests: [],
    settings: { donTu: {} },
    tags: clone(defaultTags),
    recordTags: {},
    activityLogs: []
  };

  ['xin-nghi', 'lam-them', 'checkin-out', 'cong-tac', 'vang-mat', 'dang-ky-ca'].forEach((type, i) => {
    const date = addDays(today(), i - 2);
    const d = { date, reasonId: ({ 'xin-nghi': 'LR01', 'lam-them': 'OT01', 'checkin-out': 'CI01', 'cong-tac': 'CT01', 'vang-mat': 'VM01' })[type], fromTime: '18:00', toTime: '20:00', hours: 2 };
    if (type === 'xin-nghi') Object.assign(d, { from: date, to: date, leaveTypeId: 'LN01', part: 'ca-ngay', days: 1 });
    if (type === 'cong-tac') Object.assign(d, { from: date, to: date, place: 'Hà Nội', vehicleId: 'PT01', costs: [] });
    if (type === 'checkin-out') Object.assign(d, { kind: 'ca-hai', checkinTime: '08:00', checkoutTime: '17:30' });
    if (type === 'dang-ky-ca') Object.assign(d, { from: date, to: addDays(date, 5), shiftId: 'CA01', weekdays: [1, 2, 3, 4, 5, 6] });
    fallback.requests.push({
      id: `DTDEMO${i}`, code: `DT-${String(i + 1).padStart(6, '0')}`, type,
      employeeId: i % 2 ? 'E002' : 'E001', createdBy: i % 2 ? 'E002' : 'E001', approverId: i % 2 ? 'E003' : 'E002',
      createdAt: `${today()}T08:00:00+07:00`, followerIds: [],
      description: 'Dữ liệu chạy thử để trải nghiệm quy trình duyệt.', data: d,
      status: i < 4 ? 'cho-duyet' : i === 4 ? 'da-duyet' : 'khong-duyet',
      history: [{ at: `${today()}T08:00:00+07:00`, by: i % 2 ? 'E002' : 'E001', action: 'Tạo đơn' }]
    });
  });

  function merge(base, over) {
    const out = clone(base);
    if (!over || typeof over !== 'object') return out;
    Object.keys(over).forEach(k => {
      const v = over[k];
      if (v === null || v === undefined) return;
      out[k] = !Array.isArray(v) && typeof v === 'object' && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])
        ? merge(out[k], v)
        : clone(v);
    });
    return out;
  }

  function normalize(raw) {
    const result = merge(fallback, raw);
    ['employees', 'requests', 'contracts', 'decisions', 'activityLogs'].forEach(k => { result[k] = arr(result[k]); });
    if (!result.employees.length) result.employees = clone(fallback.employees);
    result.employees = result.employees.map(e => ({ ...e, leaveQuota: Number(e.leaveQuota ?? 12), name: e.name || e.code || e.id, managerId: e.managerId ?? null }));
    Object.keys(result.catalogs).forEach(k => { result.catalogs[k] = arr(result.catalogs[k]).map(e => ({ active: true, ...e })); });
    result.requests = result.requests.map(r => ({ ...r, data: r.data || {}, history: arr(r.history), followerIds: arr(r.followerIds) }));
    result.calendar.weeklyOff = arr(result.calendar.weeklyOff);
    result.calendar.holidays = arr(result.calendar.holidays);
    if (!Array.isArray(result.tags) || !result.tags.length) result.tags = clone(defaultTags);
    if (!result.recordTags || typeof result.recordTags !== 'object' || Array.isArray(result.recordTags)) result.recordTags = {};
    return result;
  }

  const storageKey = 'aceo-hrm-v1';
  let state, storageError = false, batch = 0, dirty = false;
  const listeners = new Set();
  try {
    const saved = window.localStorage.getItem(storageKey);
    state = normalize(saved ? JSON.parse(saved) : window.HRM_SEED);
  } catch (_) {
    state = normalize(window.HRM_SEED);
    storageError = true;
  }

  function notify() {
    if (batch) { dirty = true; return; }
    try { window.localStorage.setItem(storageKey, JSON.stringify(state)); } catch (_) { storageError = true; }
    listeners.forEach(fn => fn(state));
    if (window.dispatchEvent && window.CustomEvent) window.dispatchEvent(new window.CustomEvent('hrm:change', { detail: state }));
  }

  const atPath = (object, path) => String(path).split('.').reduce((v, k) => v?.[k], object);
  function setPath(object, path, value) {
    const keys = String(path).split('.');
    const last = keys.pop();
    let target = object;
    keys.forEach(k => { if (!target[k] || typeof target[k] !== 'object') target[k] = {}; target = target[k]; });
    target[last] = clone(value);
  }
  function collection(col) {
    if (col.startsWith('catalogs.')) return state.catalogs[col.slice(9)] || (state.catalogs[col.slice(9)] = []);
    if (!Array.isArray(state[col])) state[col] = [];
    return state[col];
  }

  const store = {
    list: collection,
    get: (col, id) => collection(col).find(x => x.id === id),
    insert(col, obj) {
      const rows = collection(col);
      const prefix = ({ requests: 'DT', employees: 'NV', contracts: 'HĐ', decisions: 'QĐ' })[col] || 'DM';
      const n = rows.reduce((max, x) => Math.max(max, Number(String(x.code || '').match(/(\d+)$/)?.[1] || 0)), 0) + 1;
      const code = col === 'requests'
        ? `${prefix}-${String(n).padStart(6, '0')}`
        : col === 'contracts' || col === 'decisions'
          ? `${prefix}-${new Date().getFullYear()}-${String(n).padStart(3, '0')}`
          : `${prefix}${String(n).padStart(3, '0')}`;
      const record = { ...clone(obj), id: obj.id || `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`, code: obj.code || code };
      if (rows.some(r => r.id === record.id)) throw new Error('ID đã tồn tại.');
      rows.push(record);
      notify();
      return record;
    },
    update(col, id, patch) {
      const item = store.get(col, id);
      if (!item) throw new Error('Không tìm thấy bản ghi.');
      Object.assign(item, clone(patch), { id });
      notify();
      return item;
    },
    remove(col, id) {
      const rows = collection(col);
      const index = rows.findIndex(x => x.id === id);
      if (index >= 0) { rows.splice(index, 1); notify(); return true; }
      return false;
    },
    catalog: key => collection(`catalogs.${key}`),
    setting: (path, def) => atPath(state.settings, path) ?? def,
    saveSetting(path, value) { setPath(state.settings, path, value); notify(); },
    get data() { return state; },
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    transaction(fn) {
      const snapshot = clone(state);
      batch++;
      try {
        const result = fn();
        batch--;
        if (!batch && dirty) { dirty = false; notify(); }
        return result;
      } catch (error) {
        state = snapshot;
        batch--;
        dirty = false;
        throw error;
      }
    },
    reset() { state = normalize(window.HRM_SEED); notify(); },
    isUsed(id, key) {
      let found = false;
      const visit = x => {
        if (Array.isArray(x)) x.forEach(visit);
        else if (x && typeof x === 'object') Object.values(x).forEach(visit);
        else if (x === id) found = true;
      };
      ['requests', 'employees', 'contracts', 'decisions'].forEach(k => visit(state[k]));
      Object.keys(state.catalogs).filter(k => k !== key).forEach(k => visit(state.catalogs[k]));
      return found;
    },
    activityLogs(moduleId) {
      const all = arr(state.activityLogs);
      return moduleId ? all.filter(x => x.module === moduleId) : all;
    },
    logActivity({ module = activeModule, section = '', action = '', detail = '', changes = [] } = {}) {
      if (!Array.isArray(state.activityLogs)) state.activityLogs = [];
      state.activityLogs.unshift({
        id: `LOG-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        at: new Date().toISOString(),
        by: session.employeeId,
        module,
        section,
        action,
        detail,
        changes: arr(changes).map(c => ({ field: String(c.field || ''), from: c.from, to: c.to }))
      });
      if (state.activityLogs.length > 500) state.activityLogs.length = 500;
      notify();
    },
    tags() { return arr(state.tags); },
    addTag(name, color = '#0A74BB') {
      const clean = String(name || '').trim();
      if (!clean) return null;
      if (!Array.isArray(state.tags)) state.tags = [];
      const tag = { id: `TAG_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`, name: clean, color };
      state.tags.push(tag);
      notify();
      return tag;
    },
    removeTag(tagId) {
      state.tags = arr(state.tags).filter(t => t.id !== tagId);
      Object.keys(state.recordTags || {}).forEach(entity => {
        const map = state.recordTags[entity] || {};
        Object.keys(map).forEach(id => {
          map[id] = arr(map[id]).filter(t => t !== tagId);
          if (!map[id].length) delete map[id];
        });
      });
      notify();
    },
    getRecordTags(entity, id) {
      return arr(state.recordTags?.[entity]?.[id]);
    },
    toggleRecordTags(entity, ids, tagId, add) {
      if (!state.recordTags || typeof state.recordTags !== 'object') state.recordTags = {};
      if (!state.recordTags[entity]) state.recordTags[entity] = {};
      arr(ids).forEach(id => {
        const cur = new Set(arr(state.recordTags[entity][id]));
        if (add) cur.add(tagId); else cur.delete(tagId);
        if (cur.size) state.recordTags[entity][id] = [...cur];
        else delete state.recordTags[entity][id];
      });
      notify();
    }
  };

  function requestSteps(request) {
    if (Array.isArray(request?.approvalSteps) && request.approvalSteps.length) return request.approvalSteps;
    return [{
      label: 'Quản lý trực tiếp',
      approverType: 'manager',
      approverId: request?.approverId || '',
      status: request?.status === 'da-duyet' ? 'da-duyet' : request?.status === 'khong-duyet' ? 'khong-duyet' : 'cho-duyet',
      at: null,
      note: ''
    }];
  }
  function currentRequestStep(request) {
    const steps = requestSteps(request);
    const idx = Number.isInteger(request?.currentStep) ? request.currentStep : 0;
    const clamped = Math.max(0, Math.min(idx, steps.length - 1));
    return { steps, index: clamped, step: steps[clamped] };
  }
  function isStepApprover(step, employeeId, role) {
    if (!step) return false;
    if (step.approverId && step.approverId === employeeId) return true;
    if (step.approverRole === 'hr' && role === 'hr') return true;
    return false;
  }

  const roleLabels = { employee: 'Nhân viên', manager: 'Quản lý', hr: 'HR / Quản trị' };
  let currentRole = 'hr';
  let currentEmployee = state.employees.find(e => /nhan su|hr|hcns/.test(fold(store.catalog('phong_ban').find(d => d.id === e.departmentId)?.name)))?.id || state.employees[state.employees.length - 1].id;

  const session = {
    get employee() { return store.get('employees', currentEmployee) || state.employees[0]; },
    get employeeId() { return session.employee.id; },
    get role() { return currentRole; },
    get isHR() { return currentRole === 'hr'; },
    get isManager() { return currentRole === 'manager'; },
    roleLabels,
    requestSteps,
    currentRequestStep,
    isStepApprover,
    switch(employeeId, role) {
      if (!store.get('employees', employeeId) || !roleLabels[role]) return;
      currentEmployee = employeeId;
      currentRole = role;
      if (typeof document !== 'undefined') { ui.closeAll(); route(); }
      listeners.forEach(fn => fn(state));
    },
    isCurrentApprover(request) {
      if (!request || request.status !== 'cho-duyet') return false;
      return isStepApprover(currentRequestStep(request).step, session.employeeId, session.role);
    },
    canApprove(request) {
      return session.isCurrentApprover(request);
    },
    canSee(request) {
      if (!request) return false;
      if (session.isHR) return true;
      if (request.employeeId === session.employeeId || request.createdBy === session.employeeId) return true;
      if (arr(request.followerIds).includes(session.employeeId)) return true;
      if (request.approverId === session.employeeId) return true;
      if (requestSteps(request).some(s => isStepApprover(s, session.employeeId, session.role))) return true;
      const emp = store.get('employees', request.employeeId);
      if (session.isManager && emp && (emp.managerId === session.employeeId || emp.departmentId === session.employee.departmentId)) return true;
      return false;
    }
  };

  function parseCSV(text) {
    const clean = String(text || '').replace(/^\uFEFF/, '');
    const rows = [];
    let row = [], cell = '', inQuotes = false;
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i], next = clean[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') { cell += '"'; i++; }
        else if (ch === '"') inQuotes = false;
        else cell += ch;
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cell); cell = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(cell); rows.push(row); row = []; cell = ''; i++;
      } else if (ch === '\n' || ch === '\r') {
        row.push(cell); rows.push(row); row = []; cell = '';
      } else {
        cell += ch;
      }
    }
    if (cell.length || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(r => r.some(c => String(c).trim() !== ''));
  }

  function matchQuickDate(dateStr, quickKey) {
    if (!quickKey || quickKey === 'all') return true;
    const d = String(dateStr || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
    const now = today();
    if (quickKey === 'today') return d === now;
    if (quickKey === 'this-week') {
      const dow = day(now).getDay();
      const start = addDays(now, -(dow === 0 ? 6 : dow - 1));
      const end = addDays(start, 6);
      return d >= start && d <= end;
    }
    if (quickKey === 'this-month') return d.slice(0, 7) === now.slice(0, 7);
    if (quickKey === 'last-month') {
      const [y, m] = now.split('-').map(Number);
      const prevY = m === 1 ? y - 1 : y;
      const prevM = m === 1 ? 12 : m - 1;
      return d.slice(0, 7) === `${prevY}-${String(prevM).padStart(2, '0')}`;
    }
    if (quickKey === 'this-quarter') {
      const y = now.slice(0, 4);
      const q = Math.floor((Number(now.slice(5, 7)) - 1) / 3);
      const m = Number(d.slice(5, 7)) - 1;
      return d.slice(0, 4) === y && Math.floor(m / 3) === q;
    }
    if (quickKey === 'this-year') return d.slice(0, 4) === now.slice(0, 4);
    return true;
  }

  function formatVal(v) {
    if (v === true) return 'Bật';
    if (v === false) return 'Tắt';
    if (v === null || v === undefined || v === '') return 'Trống';
    if (Array.isArray(v)) {
      if (!v.length) return 'Trống';
      if (typeof v[0] === 'object') return `${v.length} mục`;
      return v.join(', ');
    }
    return String(v);
  }

  const util = {
    clone, arr, esc, fold, today, iso, day, dates, addDays, diffDays,
    compareDates: (a, b) => diffDays(a, b),
    date: value => { const x = String(value || '').slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(x) ? x.split('-').reverse().join('/') : '—'; },
    dateTime: value => {
      if (!value) return '—';
      const d = util.date(value);
      const t = String(value).slice(11, 16);
      return t ? `${d} ${t}` : d;
    },
    money: value => `${Number(value || 0).toLocaleString('vi-VN')} ₫`,
    payMask: '•••',
    payMaskTitle: 'Chỉ người có quyền lương được xem',
    number: value => Number(value || 0).toLocaleString('vi-VN', { maximumFractionDigits: 2 }),
    isWorkingDay(value, calendar = state.calendar) {
      return !arr(calendar.weeklyOff).map(Number).includes(day(value).getDay()) && !arr(calendar.holidays).some(h => (typeof h === 'string' ? h : h.date) === value);
    },
    workingDays(from, to, calendar = state.calendar) { return dates(from, to).filter(d => util.isWorkingDay(d, calendar)).length; },
    hours(from, to) {
      const minutes = s => { if (!/^\d{2}:\d{2}$/.test(s || '')) return NaN; const [h, m] = s.split(':').map(Number); return h < 24 && m < 60 ? h * 60 + m : NaN; };
      return Math.round((minutes(to) - minutes(from)) / 60 * 100) / 100;
    },
    initials: name => String(name || '?').trim().split(/\s+/).slice(-2).map(n => n[0]).join('').toUpperCase(),
    parseCSV,
    matchQuickDate,
    formatVal
  };

  const iconPaths = {
    chat: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H7l-5 3 2-6a8.5 8.5 0 1 1 17-5.5z"/><path d="M8 11h.01M12 11h.01M16 11h.01"/>',
    'arrow-left': '<path d="M20 12H4m6-6-6 6 6 6"/>',
    keyboard: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h1M10 9h1M14 9h1M18 9h0.5M6 12h1M10 12h1M14 12h1M18 12h0.5M7 15.5h10"/>',
    maximize: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
    minimize: '<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>',
    print: '<path d="M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11h.01"/>',
    'user-plus': '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M20 7v8m-4-4h8"/>',
    contract: '<path d="M14 3H5v18h14V8zM14 3v5h5M8 12h8M8 16h4"/><path d="m14 18 2 2 5-5"/>',
    renew: '<path d="M20 8a8 8 0 1 0 0 8M20 3v5h-5"/><path d="M12 7v5l3 2"/>',
    reward: '<circle cx="12" cy="8" r="5"/><path d="m8 12-2 9 6-3 6 3-2-9"/>',
    discipline: '<path d="m12 3 9 17H3zM12 9v4m0 3h.01"/>',
    transfer: '<path d="M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4"/>',
    appoint: '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a7 7 0 0 1 12-5M18 21V11m-4 4 4-4 4 4"/>',
    dismiss: '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a7 7 0 0 1 12-5M18 11v10m-4-4 4 4 4-4"/>',
    offboard: '<path d="M10 3H3v18h7M10 12h11m-4-4 4 4-4 4"/>',
    approve: '<circle cx="12" cy="12" r="9"/><path d="m7 12 3 3 7-7"/>',
    reject: '<circle cx="12" cy="12" r="9"/><path d="m8 8 8 8m-8 0 8-8"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    send: '<path d="m22 2-7 20-4-9-9-4zM11 13 22 2"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    play: '<path d="m7 4 14 8-14 8z"/>',
    grid9: '<rect x="3" y="3" width="4" height="4" rx="1"/><rect x="10" y="3" width="4" height="4" rx="1"/><rect x="17" y="3" width="4" height="4" rx="1"/><rect x="3" y="10" width="4" height="4" rx="1"/><rect x="10" y="10" width="4" height="4" rx="1"/><rect x="17" y="10" width="4" height="4" rx="1"/><rect x="3" y="17" width="4" height="4" rx="1"/><rect x="10" y="17" width="4" height="4" rx="1"/><rect x="17" y="17" width="4" height="4" rx="1"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    dashboard: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 14l3-3 3 2 4-5"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
    doc: '<path d="M9 4h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M10 2h4v3h-4zM10 11h4M10 15h4"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/><circle cx="9" cy="7" r="4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    chevronLeft: '<path d="m15 5-7 7 7 7"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
    settings: '<path d="m9 3-1 3-3 1-2 3 2 2-1 3 2 3 3-1 2 3h4l1-3 3-1 2-3-2-2 1-3-2-3-3 1-2-3z"/><circle cx="12" cy="12" r="3"/>',
    box: '<path d="m12 3 9 5v9l-9 5-9-5V8zM3 8l9 5 9-5M12 13v9"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    panel: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18m7-13-3 4 3 4"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    upload: '<path d="M12 15V3m-5 5 5-5 5 5M4 16v5h16v-5"/>',
    import: '<path d="M12 3v11m-4-4 4 4 4-4"/><path d="M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/>',
    export: '<path d="M12 14V3m-4 4 4-4 4 4"/><path d="M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/>',
    edit: '<path d="m16 3 5 5-12 12-6 1 1-6zM14 5l5 5"/>',
    trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5m0 3.5h.01"/>',
    refresh: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5 8a8 8 0 0 1 13-4l2 3M4 17l2 3a8 8 0 0 0 13-4"/>',
    sort: '<path d="m8 4-4 4h8M8 4v16m8 0 4-4h-8m4 4V4"/>',
    briefcase: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V3h8v4M3 12a20 20 0 0 0 18 0M12 12v4"/>',
    sliders: '<path d="M4 7h10m4 0h2M4 17h4m4 0h8M4 12h16"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    columns: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M10 4v16"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    tag: '<path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.8 2.1c-.9.5-1.3 1-1.3 2"/><path d="M12 17h.01"/>',
    workflow: '<rect x="3" y="4" width="6" height="5" rx="1.5"/><rect x="15" y="4" width="6" height="5" rx="1.5"/><rect x="9" y="15" width="6" height="5" rx="1.5"/><path d="M9 6.5h6M18 9v3a2 2 0 0 1-2 2h-4v1"/>',
    arrowUp: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
    arrowDown: '<path d="M12 5v14m-6-6 6 6 6-6"/>'
  };

  const icon = (name = 'file', extra = '') => `<svg class="icon ${extra}" viewBox="0 0 24 24" aria-hidden="true">${iconPaths[name] || iconPaths.file}</svg>`;
  const avatar = (employee, large = false) => {
    const e = typeof employee === 'string' ? store.get('employees', employee) : employee;
    return `<span class="avatar${large ? ' large' : ''}" style="${e?.avatarColor ? `color:var(--aceo-text-inverse);background:${esc(e.avatarColor)}` : ''}">${esc(util.initials(e?.name))}</span>`;
  };
  const statusNames = {
    'cho-duyet': 'Chờ duyệt', 'da-duyet': 'Đã duyệt', 'khong-duyet': 'Không duyệt', huy: 'Đã huỷ',
    'hieu-luc': 'Hiệu lực', 'het-han': 'Hết hạn', 'cham-dut': 'Chấm dứt', nhap: 'Bản nháp',
    'thu-viec': 'Thử việc', 'chinh-thuc': 'Chính thức', 'nghi-viec': 'Nghỉ việc',
    active: 'Đang sử dụng', inactive: 'Ngừng sử dụng'
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const modules = new Map();
  let activeModule = 'don-tu';
  let activeRelative = 'danh-sach';
  let isSettingsMode = false;
  let booted = false;
  let flyTimer;
  let closeStack = [];
  const expandedBranches = new Map();

  function closePopovers() {
    $$('.hrm-popover').forEach(el => el.remove());
  }

  function positionPopover(el, trigger, { width = 260, align = 'left', upward = false } = {}) {
    const rect = trigger.getBoundingClientRect();
    const popW = Math.max(width, el.offsetWidth || width);
    const popH = el.offsetHeight || 200;
    let left = align === 'right' ? rect.right - popW : rect.left;
    left = Math.max(10, Math.min(left, window.innerWidth - popW - 10));
    let top = upward ? rect.top - popH - 8 : rect.bottom + 6;
    if (top + popH > window.innerHeight - 10) top = Math.max(10, rect.top - popH - 6);
    if (top < 10) top = 10;
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }

  function openPopover(trigger, html, opts = {}) {
    const { width = 260, align = 'left', className = '', upward = false } = opts;
    closePopovers();
    const el = document.createElement('div');
    el.className = `hrm-popover ${className}`;
    el.innerHTML = html;
    el.style.minWidth = `${width}px`;
    el.style.zIndex = String(Math.max(80, ...$$('.record-overlay').map(node => Number(node.style.zIndex) || 90)) + 1);
    el.addEventListener('click', e => e.stopPropagation());
    document.body.append(el);
    positionPopover(el, trigger, { width, align, upward });
    return el;
  }

  function closeFlyout() {
    clearTimeout(flyTimer);
    $('#hrm-flyout')?.remove();
    $$('.fly-active').forEach(el => { el.classList.remove('fly-active'); el.setAttribute('aria-expanded', 'false'); });
  }

  function openFlyout(item, trigger) {
    clearTimeout(flyTimer);
    if ($('#hrm-flyout')?.dataset.key === item.label) return;
    closeFlyout();
    const el = document.createElement('nav');
    el.id = 'hrm-flyout';
    el.className = 'flyout';
    el.dataset.key = item.label;
    el.setAttribute('aria-label', item.label);
    const currentHash = location.hash.split('?')[0];
    el.innerHTML = arr(item.children)
      .filter(x => !x.hrOnly || session.isHR)
      .map(x => `<a href="#/${esc(x.path)}" class="${currentHash === `#/${x.path}` ? 'active' : ''}">${esc(x.label)}</a>`)
      .join('');
    document.body.append(el);
    const rect = trigger.getBoundingClientRect();
    const isMobile = window.innerWidth < 900;
    if (isMobile) {
      el.style.left = '16px';
      el.style.right = '16px';
      el.style.width = 'auto';
      el.style.top = `${Math.max(66, Math.min(rect.bottom + 6, window.innerHeight - el.offsetHeight - 16))}px`;
    } else {
      el.style.left = `${rect.right + 4}px`;
      el.style.top = `${Math.max(60, Math.min(rect.top - 8, window.innerHeight - el.offsetHeight - 16))}px`;
    }
    trigger.classList.add('fly-active');
    trigger.setAttribute('aria-expanded', 'true');
    el.onpointerenter = () => clearTimeout(flyTimer);
    el.onpointerleave = () => { flyTimer = setTimeout(closeFlyout, 200); };
    el.addEventListener('click', e => {
      if (e.target.closest('a')) {
        closeFlyout();
        document.body.classList.remove('settings-drawer-open');
      }
    });
  }

  const ui = {
    icon, avatar, esc, $, $$,
    main: () => $('#main'),
    payMask: () => `<span class="pay-masked" title="${util.payMaskTitle}">${util.payMask}</span>`,
    badge: (status, label) => `<span class="badge ${esc(status)}">${esc(label || statusNames[status] || status)}</span>`,
    empty: (title = 'Không tìm thấy kết quả nào', description = '', action = '') =>
      `<div class="empty">${icon('file')}<h3>${esc(title)}</h3>${description ? `<p>${esc(description)}</p>` : ''}${action}</div>`,
    emptyInline: (title = 'Không tìm thấy kết quả nào') =>
      `<div class="empty-inline">${icon('file')}<span>${esc(title)}</span></div>`,
    pageHeader(title, description = '', actions = '') {
      return `<div class="page-header"><div><h1>${esc(title)}</h1>${description ? `<p>${esc(description)}</p>` : ''}</div><div class="page-actions">${actions}</div></div>`;
    },
    toast(message, type = 'success') {
      const box = $('#hrm-toasts');
      if (!box) return;
      const node = document.createElement('div');
      node.className = `toast ${type}`;
      node.innerHTML = icon(type === 'error' ? 'info' : 'check') + `<span>${esc(message)}</span>`;
      box.append(node);
      setTimeout(() => node.remove(), 4000);
    },
    closeAll() {
      [...closeStack].reverse().forEach(close => close());
      closePopovers();
      closeFlyout();
    },
    openPopover,
    closePopovers,
    recordPopup(options = {}) { return overlay(options); },
    drawer(options = {}) { return ui.recordPopup({ size: 'lg', ...options }); },
    modal(options = {}) { return ui.recordPopup({ size: 'md', ...options }); },
    confirmDialog({ title = 'Xác nhận', message = '', requireNote = false, confirmLabel = 'Đồng ý', danger = false } = {}) {
      return new Promise(resolve => {
        let done = false;
        const view = ui.modal({
          size: 'sm',
          rememberMax: false,
          title: 'Thông báo',
          content: `<h3>${esc(title)}</h3><p class="secondary">${esc(message)}</p>${requireNote ? '<div class="field"><label class="field-label" for="confirm-note">Ghi chú <span class="required">*</span></label><textarea id="confirm-note" rows="3"></textarea><div class="field-error" id="note-error"></div></div>' : ''}`,
          footer: `<button class="button" data-no>Đóng</button><button class="button ${danger ? 'danger' : 'primary'}" data-yes>${esc(confirmLabel)}</button>`,
          onClose: () => { if (!done) resolve(false); }
        });
        $('[data-no]', view.el).onclick = () => view.close();
        $('[data-yes]', view.el).onclick = () => {
          const note = $('#confirm-note', view.el)?.value.trim() || '';
          if (requireNote && !note) { $('#note-error', view.el).textContent = 'Vui lòng nhập ghi chú.'; return; }
          done = true;
          view.close();
          resolve(requireNote ? note : true);
        };
      });
    },
    tabs(container, items, onChange, active) {
      const el = typeof container === 'string' ? $(container) : container;
      el.innerHTML = `<div class="tabs" role="tablist">${items.map((item, i) => `<button type="button" role="tab" aria-selected="${(active ?? items[0]?.id) === item.id}" class="tab ${item.iconPosition === 'top' ? 'icon-top ' : ''}${(active ?? items[0]?.id) === item.id ? 'active' : ''}" data-tab="${i}">${item.icon ? icon(item.icon) : ''}<span>${esc(item.label)}${item.count !== undefined ? ` (${esc(typeof item.count === 'function' ? item.count() : item.count)})` : ''}</span></button>`).join('')}</div>`;
      $$('[data-tab]', el).forEach(button => {
        button.onclick = () => {
          const item = items[Number(button.dataset.tab)];
          $$('[data-tab]', el).forEach(b => { b.classList.toggle('active', b === button); b.setAttribute('aria-selected', String(b === button)); });
          onChange?.(item.id);
        };
      });
    },
    timeline(history) {
      return `<div class="timeline">${arr(history).slice().reverse().map(h => `<div class="timeline-item">${avatar(h.by)}<div><p><strong>${esc(store.get('employees', h.by)?.name || 'Hệ thống')}</strong> · ${esc(h.action)}</p><small>${util.date(h.at)} ${esc(String(h.at || '').slice(11, 16))}</small>${h.note ? `<div class="timeline-note">${esc(h.note)}</div>` : ''}</div></div>`).join('') || ui.empty('Chưa có lịch sử')}</div>`;
    },
    downloadCSV(filename, columns, rows) {
      const safeRows = arr(rows);
      const cols = arr(columns).filter(c => !c.visible || c.visible(safeRows));
      const quote = v => `"${String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
      const data = '\ufeff' + [cols.map(c => quote(c.label)).join(','), ...safeRows.map(row => cols.map(c => quote(c.value ? c.value(row) : row[c.key])).join(','))].join('\r\n');
      const url = URL.createObjectURL(new Blob([data], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    setHeader(config = {}) {
      if (isSettingsMode) return;
      const titleEl = $('#ws-title');
      const addWrap = $('#ws-add-wrap');
      const searchInput = $('#ws-search-input');
      const filterBtn = $('#ws-search-filter');
      if (titleEl) { titleEl.textContent = config.title || modules.get(activeModule)?.label || 'HRM'; titleEl.title = titleEl.textContent; }
      if (addWrap) {
        const hasAdd = Boolean(config.onAdd || (Array.isArray(config.addMenu) && config.addMenu.length));
        if (hasAdd) {
          addWrap.innerHTML = `<div class="ws-add-split"><button type="button" class="button primary" id="ws-add-primary" title="${esc(config.addTitle || 'Thêm mới')}">${icon('plus')}Thêm mới</button>${(config.addMenu?.length || config.onAdd) ? `<button type="button" class="button primary" id="ws-plus-btn" aria-label="Chọn chức năng thêm mới" aria-haspopup="menu">${icon('down')}</button>` : ''}</div>`;
          $('#ws-add-primary').onclick = () => (config.onAdd || config.addMenu?.find(item => !item.heading)?.onClick)?.();
          if ($('#ws-plus-btn')) $('#ws-plus-btn').onclick = e => {
            e.stopPropagation();
            const anchor = e.currentTarget.closest('.ws-add-split') || e.currentTarget;
            if (Array.isArray(config.addMenu) && config.addMenu.length) {
              const pop = openPopover(anchor, `<div class="popover-title">${esc(config.addTitle || 'Tạo mới')}</div><div class="popover-list">${config.addMenu.map((item, i) => item.heading ? `<div class="popover-title popover-group">${esc(item.heading)}</div>` : `<button type="button" class="popover-item" data-add-idx="${i}">${item.marker || (item.icon ? icon(item.icon) : '')}<span>${esc(item.label)}</span></button>`).join('')}</div>`, { width: 250, align: 'right' });
              $$('[data-add-idx]', pop).forEach(btn => {
                btn.onclick = () => { closePopovers(); config.addMenu[Number(btn.dataset.addIdx)]?.onClick?.(); };
              });
            } else if (config.onAdd) {
              const pop = openPopover(anchor, `<button type="button" class="popover-item" data-add-single>${icon('plus')}<span>${esc(config.addTitle || 'Thêm mới')}</span></button>`, { width: 240, align: 'right' });
              $('[data-add-single]', pop).onclick = () => { closePopovers(); config.onAdd(); };
            }
          };
        } else {
          addWrap.innerHTML = '';
        }
      }
      if (searchInput) {
        searchInput.placeholder = config.searchPlaceholder || 'Tìm kiếm';
        if (config.searchValue !== undefined && searchInput.value !== config.searchValue) searchInput.value = config.searchValue;
        else if (!config.onSearch && searchInput.value !== '') searchInput.value = '';
        searchInput.oninput = () => {
          if (config.onSearch) config.onSearch(searchInput.value);
        };
        searchInput.onkeydown = e => {
          if (e.key === 'Enter' && !config.onSearch) {
            e.preventDefault();
            searchDialog(searchInput.value);
          }
        };
      }
      const submit = $('#ws-search-submit');
      if (submit) submit.onclick = () => config.onSearch ? config.onSearch(searchInput?.value || '') : searchDialog(searchInput?.value || '');
      const total = $('#ws-total');
      if (total) total.hidden = true;
      if (filterBtn) {
        filterBtn.title = config.onFilterToggle ? 'Bộ lọc nâng cao' : 'Tìm kiếm nhanh (⌘K)';
        filterBtn.onclick = e => {
          e.stopPropagation();
          if (config.onFilterToggle) config.onFilterToggle();
          else searchDialog(searchInput?.value || '');
        };
      }
    }
  };

  const POPUP_MAX_KEY = 'aceo-hrm-popup-max';
  let popupSequence = 0;
  function readPopupMax() {
    try { return window.localStorage.getItem(POPUP_MAX_KEY) === '1'; } catch (_) { return false; }
  }
  function writePopupMax(value) {
    try { window.localStorage.setItem(POPUP_MAX_KEY, value ? '1' : '0'); } catch (_) {}
  }
  function overlay(options = {}) {
    const previous = document.activeElement;
    const el = document.createElement('div'), titleId = `record-popup-${++popupSequence}`;
    let nav = options.nav, back = options.back, shortcuts = options.shortcuts || {};
    let maximized = options.rememberMax === false ? false : readPopupMax();
    el.className = 'overlay record-overlay';
    el.style.zIndex = String(Math.max(90, ...$$('.record-overlay').map(node => Number(node.style.zIndex) || 90)) + 10);
    // Keep the legacy content/footer selectors for existing consumers.
    el.innerHTML = `<section class="modal record-popup" role="dialog" aria-modal="true" aria-labelledby="${titleId}" tabindex="-1"><header class="drawer-header rp-header"><div class="rp-heading"><div data-rp-back></div><div class="rp-title-line"><h2 id="${titleId}"></h2><span data-rp-badge></span></div><small data-rp-subtitle></small></div><div class="rp-header-actions">${options.headerActions || ''}<div class="rp-nav" data-rp-nav></div><button type="button" class="icon-button rp-max-btn" data-rp-max aria-label="Phóng to toàn màn hình" title="Phóng to (F)" aria-pressed="false">${icon('maximize')}</button><button type="button" class="icon-button" aria-label="Đóng" title="Đóng (Esc)" data-overlay-close>${icon('close')}</button></div></header><div class="drawer-content rp-body"></div><footer class="drawer-footer rp-footer"></footer></section>`;
    $('#hrm-overlays').append(el);
    const body = $('.rp-body', el), footer = $('.rp-footer', el), dialog = $('.record-popup', el), maxBtn = $('[data-rp-max]', el);
    document.body.style.overflow = 'hidden';
    function applyMaximized(next, persist = false) {
      maximized = Boolean(next);
      el.classList.toggle('is-maximized', maximized);
      dialog.classList.toggle('is-maximized', maximized);
      if (maxBtn) {
        maxBtn.innerHTML = icon(maximized ? 'minimize' : 'maximize');
        maxBtn.setAttribute('aria-pressed', String(maximized));
        maxBtn.setAttribute('aria-label', maximized ? 'Thu nhỏ popup' : 'Phóng to toàn màn hình');
        maxBtn.title = maximized ? 'Thu nhỏ (F)' : 'Phóng to (F)';
      }
      if (persist) writePopupMax(maximized);
    }
    const api = {
      el, body, footer,
      setTitle(title, subtitle = '', badgeHtml = '') {
        $('h2', el).textContent = title || 'Chi tiết';
        $('[data-rp-subtitle]', el).textContent = subtitle;
        $('[data-rp-subtitle]', el).hidden = !subtitle;
        $('[data-rp-badge]', el).innerHTML = badgeHtml || '';
      },
      setContent(content) { el.dispatchEvent(new CustomEvent('rp:content')); body.replaceChildren(); if (typeof content === 'string') body.innerHTML = content; else if (content) body.append(content); body.scrollTop = 0; },
      setFooter(left = '', right = '') { footer.innerHTML = `<div class="rp-footer-left">${left}</div><div class="rp-footer-right">${right}</div>`; },
      setSize(size) {
        const clean = ['sm', 'md', 'lg', 'xl'].includes(size) ? size : 'lg';
        dialog.classList.remove('rp-size-sm', 'rp-size-md', 'rp-size-lg', 'rp-size-xl');
        dialog.classList.add(`rp-size-${clean}`);
        dialog.dataset.size = clean;
        dialog.style.width = '';
      },
      setMaximized(next, persist = true) { applyMaximized(next, persist); },
      toggleMaximize() { applyMaximized(!maximized, true); },
      setNav(value) {
        nav = value;
        const box = $('[data-rp-nav]', el); box.hidden = !nav;
        box.innerHTML = nav ? `<button type="button" class="icon-button" data-rp-prev aria-label="Bản ghi trước" ${nav.index <= 0 ? 'disabled' : ''}>‹</button><span>${Number(nav.index) + 1} / ${Number(nav.total)}</span><button type="button" class="icon-button" data-rp-next aria-label="Bản ghi tiếp theo" ${nav.index >= nav.total - 1 ? 'disabled' : ''}>›</button>` : '';
        if (nav) { $('[data-rp-prev]', el).onclick = () => nav.index > 0 && nav.onPrev?.(); $('[data-rp-next]', el).onclick = () => nav.index < nav.total - 1 && nav.onNext?.(); }
      },
      setBack(value) {
        back = value;
        const box = $('[data-rp-back]', el);
        box.innerHTML = back ? `<button type="button" class="link-btn rp-back">‹ ${esc(back.label)}</button>` : '';
        if (back) $('button', box).onclick = () => back.onClick?.();
      },
      setShortcuts(map) { shortcuts = map || {}; },
      close() {
        if (!el.isConnected) return;
        const wasTop = closeStack[closeStack.length - 1] === api.close;
        closePopovers();
        el.dispatchEvent(new CustomEvent('rp:close'));
        el.remove(); closeStack = closeStack.filter(fn => fn !== api.close);
        if (!closeStack.length) document.body.style.overflow = '';
        document.removeEventListener('keydown', keydown);
        options.onClose?.();
        if (wasTop) { const dialogs = $$('.record-popup'); (previous?.isConnected ? previous : dialogs[dialogs.length - 1] || ui.main())?.focus(); }
      }
    };
    function keydown(event) {
      if (closeStack[closeStack.length - 1] !== api.close || event.defaultPrevented) return;
      if (event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); api.close(); return; }
      if (event.key === 'Tab') {
        const nodes = $$('button,input,select,textarea,a[href],[tabindex="0"]', el).filter(x => !x.disabled && x.getClientRects().length);
        const first = nodes[0], last = nodes[nodes.length - 1];
        if (!nodes.length) { event.preventDefault(); dialog.focus(); }
        else if (event.shiftKey && (document.activeElement === first || !nodes.includes(document.activeElement))) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && (document.activeElement === last || !nodes.includes(document.activeElement))) { event.preventDefault(); first.focus(); }
      }
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.isComposing || event.target.isContentEditable || event.target.closest('input,textarea,select,[contenteditable],[role="textbox"]')) return;
      const lower = event.key.toLowerCase();
      if (lower === 'f') { event.preventDefault(); api.toggleMaximize(); return; }
      let fn = shortcuts[lower];
      if (event.key === 'ArrowLeft' && nav && nav.index > 0) fn = nav.onPrev;
      if (event.key === 'ArrowRight' && nav && nav.index < nav.total - 1) fn = nav.onNext;
      if (fn) { event.preventDefault(); fn(); }
    }
    api.setSize(options.size || 'lg'); api.setTitle(options.title, options.subtitle, options.badge);
    api.setContent(options.content); api.setFooter(options.footerLeft, options.footerRight ?? options.footer);
    api.setNav(nav); api.setBack(back); applyMaximized(maximized, false);
    closeStack.push(api.close); document.addEventListener('keydown', keydown);
    if (maxBtn) maxBtn.onclick = () => api.toggleMaximize();
    $('[data-overlay-close]', el).onclick = api.close;
    el.addEventListener('click', event => { if (event.target === el) api.close(); });
    dialog.focus(); return api;
  }

  // Shared, local-only viewer. Supplied HTML is isolated in a script-free frame.
  ui.fileViewer = function ({ title = 'XEM FILE', subtitle = '', groups = [], initialFileId } = {}) {
    const files = groups.flatMap(group => arr(group.files));
    const view = ui.recordPopup({ size: 'xl', title, subtitle, footerRight: '<button type="button" class="button" data-file-close>Đóng</button>' });
    view.el.querySelector('.record-popup').classList.add('rp-file-viewer');
    let selected = Math.max(0, files.findIndex(file => file.id === initialFileId));
    const documentHTML = file => `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${esc(file.name)}</title><style>body{font:14px/1.8 Arial,sans-serif;color:#333;margin:0;padding:30px;background:#fff;overflow-wrap:anywhere}h1{font-size:22px}h2{font-size:18px}article{max-width:760px;margin:auto}.file-simulation{border:1px solid #ddd;min-height:460px;padding:35px;text-align:center}.file-simulation p{color:#64748b}@page{size:A4;margin:18mm}@media print{body{padding:0}.file-simulation{border:0}}</style></head><body>${file.html || `<article class="file-simulation"><p>${esc(({ pdf: 'PDF', doc: 'DOC', img: 'ẢNH', html: 'HTML' })[file.kind] || 'FILE')}</p><h2>${esc(file.name)}</h2><p>Bản xem trước mô phỏng</p><p>Ngày: ${util.date(file.date)} · ${esc(file.size || '128 KB (mô phỏng)')}</p></article>`}</body></html>`;
    let offset = 0;
    view.setContent(files.length ? `<div class="file-viewer"><nav class="file-viewer-list" aria-label="Danh sách file">${groups.map(group => `<section><h3>${esc(group.label)} (${arr(group.files).length})</h3>${arr(group.files).map(file => { const index = offset++; return `<button type="button" class="file-viewer-item" data-file-index="${index}"><span class="file-kind tone-${file.kind === 'pdf' ? 'red' : file.kind === 'img' ? 'purple' : 'blue'}">${icon('file')}<small>${esc(({ pdf: 'PDF', doc: 'DOC', img: 'ẢNH', html: 'HTML' })[file.kind] || 'FILE')}</small></span><span><strong>${esc(file.name)}</strong><small>${util.date(file.date)} · ${esc(file.size || '128 KB (mô phỏng)')}</small></span></button>`; }).join('') || '<p class="muted small">Chưa có file trong nhóm này.</p>'}</section>`).join('')}</nav><section class="file-viewer-preview" aria-label="Xem trước file"><div class="file-viewer-toolbar"><div><small>XEM TRƯỚC</small><strong data-file-name></strong></div><button type="button" class="button small" data-file-print>${icon('print')}In</button><button type="button" class="button small" data-file-download>${icon('download')}Tải xuống</button><button type="button" class="icon-button" data-file-prev aria-label="File trước">‹</button><span data-file-position></span><button type="button" class="icon-button" data-file-next aria-label="File tiếp theo">›</button></div><iframe class="file-viewer-frame" title="Bản xem trước file" sandbox="allow-same-origin allow-modals"></iframe></section></div>` : ui.empty('Chưa có file', 'Các file hồ sơ và tệp đính kèm sẽ xuất hiện tại đây.'));
    $('[data-file-close]', view.el).onclick = view.close;
    if (!files.length) return view;
    const frame = $('.file-viewer-frame', view.el), print = $('[data-file-print]', view.el);
    function select(index) {
      selected = Math.max(0, Math.min(files.length - 1, index));
      const file = files[selected];
      $$('[data-file-index]', view.el).forEach(button => { const active = Number(button.dataset.fileIndex) === selected; button.classList.toggle('active', active); button.setAttribute('aria-current', String(active)); });
      $('[data-file-name]', view.el).textContent = file.name;
      $('[data-file-position]', view.el).textContent = `${selected + 1} / ${files.length}`;
      $('[data-file-prev]', view.el).disabled = selected === 0;
      $('[data-file-next]', view.el).disabled = selected === files.length - 1;
      print.disabled = true;
      frame.srcdoc = documentHTML(file); frame.title = `Xem trước ${file.name}`;
    }
    frame.onload = () => { print.disabled = false; };
    $$('[data-file-index]', view.el).forEach(button => button.onclick = () => select(Number(button.dataset.fileIndex)));
    $('[data-file-prev]', view.el).onclick = () => select(selected - 1);
    $('[data-file-next]', view.el).onclick = () => select(selected + 1);
    print.onclick = () => { frame.contentWindow.focus(); frame.contentWindow.print(); };
    $('[data-file-download]', view.el).onclick = () => {
      const file = files[selected], url = URL.createObjectURL(new Blob([documentHTML(file)], { type: 'text/html;charset=utf-8' }));
      const link = document.createElement('a'); link.href = url; link.download = `${String(file.name).replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]/g, '-')}.html`;
      document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    view.setShortcuts({ arrowleft: () => select(selected - 1), arrowright: () => select(selected + 1) });
    select(selected);
    return view;
  };

  const chatMessages = record => arr(Array.isArray(record?.chat) ? record.chat : record?.chat?.messages);
  ui.chatUnread = record => chatMessages(record).filter(m => m.by !== session.employeeId && Date.parse(m.at) > (Date.parse(record?.chatRead?.[session.employeeId]) || 0)).length;
  ui.chatPanel = function (container, { entity, id, title }) {
    const record = store.get(entity, id);
    if (!record) return;
    const previousRead = record.chatRead?.[session.employeeId] || '';
    const names = ids => arr(ids).map(eid => store.get('employees', eid)?.name || eid).join(', ') || '—';
    const localInput = value => { const date = new Date(value); return Number.isNaN(+date) ? '' : `${iso(date)}T${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`; };
    const stamp = (at, full = false) => { const local = localInput(at); return local ? `${util.date(local).slice(0, full ? 10 : 5)} ${local.slice(11, 16)}` : '—'; };
    const current = () => {
      const r = store.get(entity, id), old = Array.isArray(r.chat) ? { messages: r.chat } : r.chat || {};
      return { status: 'dang-xu-ly', priority: 'binh-thuong', deadlineFrom: r.createdAt || new Date().toISOString(), deadlineTo: '', to: [...new Set([r.createdBy || r.employeeId, session.currentRequestStep(r)?.step?.approverId || r.approverId].filter(Boolean))], cc: [], ...clone(old), messages: clone(arr(old.messages)) };
    };
    const canEditDeadline = () => { const r = store.get(entity, id); return !!r && (session.isHR || r.createdBy === session.employeeId || r.employeeId === session.employeeId || session.isCurrentApprover(r)); };
    let chat = current(), draftTo = [...chat.to], draftCc = [...chat.cc], files = [], disposed = false;
    const markRead = () => { const r = store.get(entity, id); store.update(entity, id, { chatRead: { ...r.chatRead, [session.employeeId]: new Date().toISOString() } }); };
    const persist = patch => { chat = { ...current(), ...patch }; store.update(entity, id, { chat }); };
    container.classList.add('aceo-chat');
    container.innerHTML = `<div class="chat-heading"><strong>${esc(title || 'Chat ACEO')}</strong><div class="chat-window-actions"><button type="button" class="icon-button" data-chat-close title="Đóng khung chat" aria-label="Đóng khung chat">✖</button><button type="button" class="icon-button" data-chat-full title="Phóng to / thu nhỏ" aria-label="Phóng to / thu nhỏ">⤢</button><button type="button" class="icon-button" data-chat-collapse title="Thu gọn / mở rộng" aria-label="Thu gọn / mở rộng">⌄</button></div><small>Chat ACEO · tạo bởi <b>${esc(names([record.createdBy || record.employeeId]))}</b> <i>${stamp(record.createdAt)}</i></small></div>
      <div class="chat-properties"><div class="chat-deadline"><button type="button" class="link-btn" data-chat-dates aria-label="Thời hạn xử lý"></button><div class="chat-deadline-edit" data-chat-date-edit hidden><span>📅</span><input type="datetime-local" data-chat-from aria-label="Bắt đầu xử lý"><span>~</span><input type="datetime-local" data-chat-to aria-label="Hạn xử lý"></div></div><select data-chat-priority aria-label="Mức độ"><option value="binh-thuong">! Bình thường</option><option value="gap">! Gấp</option></select><label class="chat-state"><span class="chat-status-dot"></span><select data-chat-status aria-label="Trạng thái luồng trao đổi"><option value="dang-xu-ly">Đang xử lý</option><option value="da-xu-ly">Đã xử lý</option><option value="hoan-thanh">Hoàn thành</option></select></label></div>
      <div class="chat-recipients"><div data-chat-recipient="to"></div><div data-chat-recipient="cc"></div></div>
      <div class="chat-messages" role="log" aria-label="Luồng trao đổi Chat ACEO" aria-live="polite"></div>
      <div class="chat-composer">${session.isHR ? `<div class="chat-quick">${['Đã nhận, đang xử lý', 'Vui lòng bổ sung giấy tờ', 'Đã duyệt, chúc bạn nghỉ vui vẻ'].map(t => `<button type="button" class="chip" data-chat-quick="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}<div class="chat-reply-hint" data-chat-reply hidden></div><div class="chat-format" hidden><button type="button" data-format="bold" aria-label="Chữ đậm"><b>B</b></button><button type="button" data-format="italic" aria-label="Chữ nghiêng"><i>I</i></button><button type="button" data-format="list">• Danh sách</button></div><textarea data-chat-text rows="3" placeholder="Nhập nội dung công việc hoặc email" aria-label="Nội dung công việc hoặc email"></textarea><div class="chat-files" data-chat-files></div><div class="field-error" data-chat-error role="alert"></div><div class="chat-compose-tools"><button type="button" class="button primary" data-chat-send>Gửi</button><button type="button" class="icon-button chat-format-toggle" data-chat-format title="Định dạng" aria-label="Định dạng"><u>A</u></button><button type="button" class="icon-button" data-chat-attach title="Đính kèm tệp (mô phỏng)" aria-label="Đính kèm tệp (mô phỏng)">📎</button><input type="file" multiple data-chat-file-input hidden><span class="muted small">Ctrl/⌘ + Enter</span><button type="button" class="icon-button chat-discard" data-chat-discard title="Xoá nháp" aria-label="Xoá nháp">${icon('trash')}</button></div></div>`;
    const textarea = $('[data-chat-text]', container), messagesBox = $('.chat-messages', container), popup = container.closest('.record-popup');
    function recipients() {
      ['to', 'cc'].forEach(key => {
        const ids = key === 'to' ? draftTo : draftCc, box = $(`[data-chat-recipient="${key}"]`, container);
        box.innerHTML = `<span>${key === 'to' ? 'Tới:' : 'Cc:'}</span>${ids.map(eid => `<button type="button" class="chip" data-remove="${esc(eid)}" title="Bỏ người nhận ${esc(names([eid]))}">${esc(names([eid]))} ×</button>`).join('')}<button type="button" class="icon-button" data-add title="Thêm người nhận" aria-label="Thêm người nhận ${key === 'to' ? 'Tới' : 'Cc'}">${icon('user-plus')}</button>`;
        $$('[data-remove]', box).forEach(b => b.onclick = () => { if (key === 'to') draftTo = draftTo.filter(x => x !== b.dataset.remove); else draftCc = draftCc.filter(x => x !== b.dataset.remove); persist({ to: draftTo, cc: draftCc }); recipients(); });
        $('[data-add]', box).onclick = () => {
          const picker = ui.recordPopup({ size: 'sm', rememberMax: false, title: 'Thêm người nhận', footerRight: '<button type="button" class="button primary" data-chat-pick>Thêm</button>' });
          const form = ui.formBuilder(picker.body, [{ name: 'employeeId', label: 'Nhân sự', type: 'employee', required: true }]);
          $('[data-chat-pick]', picker.el).onclick = () => { if (Object.keys(form.validate()).length) return; const eid = form.values().employeeId; if (key === 'to') draftTo = [...new Set([...draftTo, eid])]; else draftCc = [...new Set([...draftCc, eid])]; persist({ to: draftTo, cc: draftCc }); recipients(); picker.close(); };
        };
      });
    }
    const filesHTML = list => arr(list).map(f => `<span class="chip">📎 ${esc(f.name)} <small>(mô phỏng)</small></span>`).join('');
    // Render only escaped text, including the small subset of composer formatting.
    const messageHTML = text => esc(text).replace(/\*\*([^\n]+?)\*\*/g, '<strong>$1</strong>').replace(/_([^\n]+?)_/g, '<em>$1</em>').replace(/\n/g, '<br>');
    function renderMessages() {
      chat = current();
      const messages = chat.messages.slice().sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
      messagesBox.innerHTML = messages.map((m, i) => `<article class="chat-mail${m.by !== session.employeeId && Date.parse(m.at) > (Date.parse(previousRead) || 0) ? ' unread' : ''}"><header>${avatar(m.by)}<div><strong>${esc(names([m.by]))}</strong><small>Tới: ${esc(names(m.to))}${arr(m.cc).length ? ` · Cc: ${esc(names(m.cc))}` : ''}</small></div><time>${stamp(m.at)}</time></header><div class="chat-mail-text">${messageHTML(m.text || '')}</div><div class="chat-files">${filesHTML(m.files)}</div><div class="chat-mail-reply"><button type="button" class="link-btn" data-reply="${i}">↩ Trả lời</button><button type="button" class="link-btn" data-reply-all="${i}">↩↩ Trả lời tất cả</button></div></article>`).join('') || '<p class="muted chat-empty">Chưa có trao đổi. Gửi tin đầu tiên cho luồng công việc này.</p>';
      function reply(m, all) {
        draftTo = [...new Set([m.by, ...(all ? arr(m.to) : [])].filter(eid => eid && eid !== session.employeeId))];
        draftCc = all ? arr(m.cc).filter(eid => eid !== session.employeeId && !draftTo.includes(eid)) : [];
        recipients(); const hint = $('[data-chat-reply]', container); hint.hidden = false; hint.textContent = `Đang trả lời ${names([m.by])} · ${stamp(m.at)}`; textarea.focus();
      }
      $$('[data-reply]', container).forEach(b => b.onclick = () => reply(messages[Number(b.dataset.reply)], false));
      $$('[data-reply-all]', container).forEach(b => b.onclick = () => reply(messages[Number(b.dataset.replyAll)], true));
      messagesBox.scrollTop = messagesBox.scrollHeight;
    }
    function clearDraft() { textarea.value = ''; files = []; $('[data-chat-files]', container).innerHTML = ''; $('[data-chat-error]', container).textContent = ''; $('[data-chat-reply]', container).hidden = true; $('[data-chat-file-input]', container).value = ''; }
    function send() {
      const text = textarea.value.trim();
      if ((!text && !files.length) || !draftTo.length) { $('[data-chat-error]', container).textContent = !draftTo.length ? 'Chọn ít nhất một người nhận.' : 'Nhập nội dung hoặc đính kèm tệp.'; textarea.focus(); return; }
      const latest = current(), message = { id: `CHAT-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, by: session.employeeId, at: new Date().toISOString(), to: [...draftTo], cc: [...draftCc], text, files: clone(files) };
      persist({ to: draftTo, cc: draftCc, messages: [...latest.messages, message] }); markRead(); clearDraft(); renderMessages(); textarea.focus();
    }
    $('[data-chat-send]', container).onclick = send;
    textarea.onkeydown = e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); send(); } };
    $('[data-chat-discard]', container).onclick = clearDraft;
    $('[data-chat-format]', container).onclick = () => { const bar = $('.chat-format', container); bar.hidden = !bar.hidden; };
    $$('[data-format]', container).forEach(b => b.onclick = () => { const from = textarea.selectionStart, to = textarea.selectionEnd, value = textarea.value.slice(from, to) || 'Nội dung', token = b.dataset.format; textarea.setRangeText(token === 'bold' ? `**${value}**` : token === 'italic' ? `_${value}_` : `• ${value.replace(/\n/g, '\n• ')}`, from, to, 'select'); textarea.focus(); });
    $$('[data-chat-quick]', container).forEach(b => b.onclick = () => { textarea.value = b.dataset.chatQuick; textarea.focus(); });
    $('[data-chat-attach]', container).onclick = () => $('[data-chat-file-input]', container).click();
    $('[data-chat-file-input]', container).onchange = e => { files.push(...Array.from(e.target.files).map(f => ({ name: f.name }))); $('[data-chat-files]', container).innerHTML = filesHTML(files); };
    function propertyValues() {
      chat = current();
      $('[data-chat-priority]', container).value = chat.priority; $('[data-chat-status]', container).value = chat.status;
      $('[data-chat-from]', container).value = localInput(chat.deadlineFrom); $('[data-chat-to]', container).value = localInput(chat.deadlineTo);
      $('[data-chat-dates]', container).textContent = `📅 ${stamp(chat.deadlineFrom, true)} ~ ${stamp(chat.deadlineTo, true)}`;
      $('[data-chat-dates]', container).disabled = !canEditDeadline();
    }
    [['priority', 'priority'], ['status', 'status']].forEach(([selector, key]) => { $(`[data-chat-${selector}]`, container).onchange = e => { persist({ [key]: e.target.value }); propertyValues(); }; });
    const datesButton = $('[data-chat-dates]', container), dateEditor = $('[data-chat-date-edit]', container);
    datesButton.onclick = () => {
      if (!canEditDeadline()) return;
      propertyValues(); datesButton.hidden = true; dateEditor.hidden = false;
      $('[data-chat-from]', container).focus();
    };
    function finishDates(save = true) {
      if (dateEditor.hidden) return;
      const from = $('[data-chat-from]', container), to = $('[data-chat-to]', container);
      if (save && canEditDeadline()) {
        if (!from.checkValidity() || !to.checkValidity() || (from.value && to.value && from.value > to.value)) {
          ui.toast('Thời hạn kết thúc phải từ thời điểm bắt đầu và ngày giờ phải hợp lệ.', 'error');
          to.focus(); return;
        }
        persist({ deadlineFrom: from.value ? new Date(from.value).toISOString() : '', deadlineTo: to.value ? new Date(to.value).toISOString() : '' });
      }
      dateEditor.hidden = true; datesButton.hidden = false; propertyValues();
    }
    dateEditor.addEventListener('focusout', e => { if (!dateEditor.contains(e.relatedTarget)) finishDates(); });
    dateEditor.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finishDates(e.key === 'Enter'); if (dateEditor.hidden) datesButton.focus(); }
    });
    $('[data-chat-full]', container).onclick = () => popup?.classList.toggle('rp-chat-full');
    $('[data-chat-collapse]', container).onclick = () => { container.classList.toggle('chat-collapsed'); };
    $('[data-chat-close]', container).onclick = () => { popup?.classList.remove('rp-chat-full'); container.dispatchEvent(new CustomEvent('chat:close', { bubbles: true })); };
    let signature = JSON.stringify(chatMessages(record));
    const unsubscribe = store.onChange(() => { if (disposed || !container.isConnected) return; const next = JSON.stringify(chatMessages(store.get(entity, id))); if (next !== signature) { signature = next; renderMessages(); markRead(); } });
    const overlayEl = container.closest('.overlay');
    const destroy = () => { if (disposed) return; disposed = true; unsubscribe(); popup?.classList.remove('rp-chat-full'); overlayEl?.removeEventListener('rp:close', destroy); overlayEl?.removeEventListener('rp:content', destroy); };
    overlayEl?.addEventListener('rp:close', destroy, { once: true });
    overlayEl?.addEventListener('rp:content', destroy, { once: true });
    recipients(); propertyValues(); renderMessages(); markRead();
    return { destroy, focus: () => textarea.focus() };
  };

  ui.formBuilder = function (container, fields, values = {}) {
    const el = document.createElement('form');
    el.className = 'form-grid';
    el.noValidate = true;
    container.append(el);
    const optionsOf = field => (typeof field.options === 'function' ? field.options() : arr(field.options)).map(o => (typeof o === 'object' ? { value: o.value ?? o.id, label: o.label ?? o.name } : { value: o, label: o }));
    const fieldId = name => `f-${Math.random().toString(36).slice(2, 8)}-${name}`;
    fields.forEach(field => {
      if (field.type === 'section') { el.insertAdjacentHTML('beforeend', `<div class="form-section">${esc(field.label)}</div>`); return; }
      const id = fieldId(field.name);
      const value = values[field.name] ?? field.default ?? '';
      const disabled = field.disabled ? ' disabled' : '';
      const required = field.required ? ' required' : '';
      let input = '';
      const attrs = `id="${id}" name="${esc(field.name)}"${disabled}${required} aria-describedby="${id}-error"`;
      if (field.type === 'textarea') input = `<textarea ${attrs} rows="${field.rows || 3}" placeholder="${esc(field.placeholder || '')}">${esc(value)}</textarea>`;
      else if (field.type === 'select' || field.type === 'multiselect') input = `<select ${attrs}${field.type === 'multiselect' ? ' multiple' : ''}>${field.type === 'select' ? '<option value="">Chọn giá trị</option>' : ''}${optionsOf(field).map(o => `<option value="${esc(o.value)}" ${(Array.isArray(value) ? value.map(String).includes(String(o.value)) : String(value) === String(o.value)) ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>`;
      else if (field.type === 'radio') input = `<div class="radio-options">${optionsOf(field).map(o => `<label><input type="radio" name="${esc(field.name)}" value="${esc(o.value)}" ${String(value) === String(o.value) ? 'checked' : ''}${disabled}>${esc(o.label)}</label>`).join('')}</div>`;
      else if (field.type === 'toggle') input = `<div class="toggle-line"><label class="switch"><input ${attrs} type="checkbox" ${value ? 'checked' : ''}><span class="switch-track"></span></label>${field.toggleLabel ? `<span>${esc(field.toggleLabel)}</span>` : '<span class="tg-on">Bật</span><span class="tg-off">Tắt</span>'}</div>`;
      else if (field.type === 'employee') input = `<div class="employee-picker"><input type="hidden" ${attrs} value="${esc(value)}"><button type="button" class="picker-button" ${disabled} data-picker-open>${value ? `${avatar(String(value))}<span>${esc(store.get('employees', value)?.name || 'Chọn nhân viên')}</span>` : '<span>Chọn nhân viên</span>'}${icon('down')}</button><div class="picker-options" hidden><input type="search" placeholder="Tìm tên, mã nhân viên…" aria-label="Tìm nhân viên"><div class="picker-list"></div></div></div>`;
      else if (field.type === 'file') input = `<label class="file-drop" for="${id}">${icon('download')}<span data-file-caption> Chọn tệp đính kèm (lưu tên tệp mô phỏng)</span><input ${attrs} type="file" multiple></label>`;
      else input = `<input ${attrs} type="${field.type === 'money' ? 'text' : field.type || 'text'}" ${field.type === 'money' ? 'inputmode="numeric"' : ''} value="${esc(field.type === 'money' && value !== '' ? Number(value).toLocaleString('vi-VN') : value)}" ${field.min !== undefined ? `min="${esc(field.min)}"` : ''} ${field.max !== undefined ? `max="${esc(field.max)}"` : ''} ${field.type === 'number' ? `step="${field.step || 'any'}"` : ''} placeholder="${esc(field.placeholder || '')}">`;
      el.insertAdjacentHTML('beforeend', `<div class="field ${field.full ? 'full' : ''}" data-field="${esc(field.name)}"><label class="field-label" for="${id}">${esc(field.label)}${field.required ? '<span class="required">*</span>' : ''}</label>${input}${field.hint ? `<div class="field-hint">${esc(field.hint)}</div>` : ''}<div class="field-error" id="${id}-error" aria-live="polite"></div></div>`);
    });
    $$('select[multiple]', el).forEach(select => {
      select.hidden = true;
      const box = document.createElement('div');
      box.className = 'chip-select';
      const many = select.options.length > 8;
      box.innerHTML = `${many ? '<input type="search" class="chip-search" placeholder="Tìm để chọn…">' : ''}<div class="chip-list">${Array.from(select.options).map((o, i) => `<button type="button" class="chip-opt${o.selected ? ' on' : ''}" data-i="${i}"${select.disabled ? ' disabled' : ''}>${esc(o.text)}</button>`).join('')}</div>`;
      select.after(box);
      box.addEventListener('click', e => {
        const b = e.target.closest('.chip-opt');
        if (!b || b.disabled) return;
        const o = select.options[+b.dataset.i];
        o.selected = !o.selected;
        b.classList.toggle('on', o.selected);
        select.dispatchEvent(new Event('change', { bubbles: true }));
      });
      const q = box.querySelector('.chip-search');
      if (q) q.oninput = () => {
        const t = fold(q.value);
        box.querySelectorAll('.chip-opt').forEach(b => { b.hidden = !!t && !fold(b.textContent).includes(t) && !b.classList.contains('on'); });
      };
    });

    function getValues() {
      const result = {};
      fields.filter(f => f.name).forEach(f => {
        const field = el.elements[f.name];
        if (!field) return;
        if (f.type === 'toggle') result[f.name] = field.checked;
        else if (f.type === 'multiselect') result[f.name] = Array.from(field.selectedOptions).map(o => o.value);
        else if (f.type === 'number' || f.type === 'money') result[f.name] = field.value === '' ? '' : Number(field.value.replace(f.type === 'money' ? /[^\d-]/g : /[^\d.-]/g, ''));
        else if (f.type === 'file') result[f.name] = Array.from(field.files || []).map(file => ({ name: file.name, size: file.size, type: file.type }));
        else result[f.name] = field.value;
      });
      return result;
    }
    function errors(map = {}) {
      $$('[data-field]', el).forEach(w => {
        const message = map[w.dataset.field];
        w.classList.toggle('invalid', !!message);
        $('.field-error', w).textContent = message || '';
        $$('input,select,textarea', w).forEach(c => c.setAttribute('aria-invalid', String(!!message)));
      });
      if (map._form) ui.toast(map._form, 'error');
    }
    function validate() {
      const vals = getValues(), map = {};
      fields.forEach(f => {
        if (!f.name || f.disabled) return;
        const v = vals[f.name];
        if (f.required && (v === '' || v == null || (Array.isArray(v) && !v.length))) map[f.name] = 'Vui lòng nhập ' + f.label.toLowerCase() + '.';
        if ((f.type === 'number' || f.type === 'money') && v !== '' && (!Number.isFinite(v) || (f.min !== undefined && v < f.min) || (f.max !== undefined && v > f.max))) map[f.name] = 'Giá trị không nằm trong khoảng cho phép.';
        if (f.type === 'date' && v && (Number.isNaN(+day(v)) || iso(day(v)) !== v)) map[f.name] = 'Ngày không hợp lệ.';
      });
      errors(map);
      return map;
    }
    $$('[data-field]', el).forEach(wrapper => {
      const field = fields.find(f => f.name === wrapper.dataset.field);
      if (field.type === 'money') $('input', wrapper).addEventListener('blur', event => { const n = Number(event.target.value.replace(/\D/g, '')); event.target.value = n ? n.toLocaleString('vi-VN') : ''; });
      if (field.type === 'file') $('input', wrapper).onchange = event => { $('[data-file-caption]', wrapper).textContent = Array.from(event.target.files).map(f => f.name).join(', ') || ' Chọn tệp đính kèm'; };
      if (field.type === 'employee') {
        const picker = $('.picker-options', wrapper), search = $('input[type=search]', picker), hidden = $('input[type=hidden]', wrapper), button = $('[data-picker-open]', wrapper);
        function render() {
          const rows = store.list('employees').filter(e => e.status !== 'nghi-viec' && (!field.employeeFilter || field.employeeFilter(e)) && fold(e.name + ' ' + e.code).includes(fold(search.value)));
          $('.picker-list', picker).innerHTML = rows.map(e => `<button type="button" data-person="${esc(e.id)}">${avatar(e)}<span>${esc(e.name)}<small>${esc(e.code)} · ${esc(store.catalog('phong_ban').find(d => d.id === e.departmentId)?.name || '')}</small></span></button>`).join('') || '<p class="muted small">Không tìm thấy nhân viên</p>';
          $$('[data-person]', picker).forEach(b => {
            b.onclick = () => {
              hidden.value = b.dataset.person;
              button.innerHTML = `${avatar(hidden.value)}<span>${esc(store.get('employees', hidden.value)?.name)}</span>${icon('down')}`;
              picker.hidden = true;
              hidden.dispatchEvent(new Event('change', { bubbles: true }));
            };
          });
        }
        button.onclick = () => { picker.hidden = !picker.hidden; if (!picker.hidden) { render(); search.focus(); } };
        search.oninput = render;
        wrapper.addEventListener('focusout', e => { if (!wrapper.contains(e.relatedTarget)) picker.hidden = true; });
      }
    });
    el.onsubmit = e => e.preventDefault();
    return {
      el, values: getValues, errors, validate,
      set(name, value) { const f = el.elements[name]; if (f) f.type === 'checkbox' ? (f.checked = !!value) : (f.value = value); },
      field: name => $$('[data-field]', el).find(x => x.dataset.field === name)
    };
  };

  const actionValue = (value, row) => typeof value === 'function' ? value(row) : value;
  ui.rowActionsHTML = function (actions, row, rowIndex = 0) {
    return `<div class="row-actions">${arr(actions).map((a, index) => {
      const divider = index > 0 && a.group !== actions[index - 1].group ? ' action-divider' : '';
      if (a.visible && !a.visible(row)) return `<span class="row-action-slot${divider}" aria-hidden="true"></span>`;
      const label = actionValue(a.label, row) || a.id;
      const tone = actionValue(a.tone, row) || 'blue';
      return `<button type="button" class="row-action tone-${esc(tone)}${divider}" data-row-action="${index}" data-action-row="${rowIndex}" data-action-id="${esc(a.id)}" title="${esc(label)}" aria-label="${esc(label)}" ${a.disabled?.(row) ? 'disabled' : ''}>${icon(actionValue(a.icon, row))}${Number(actionValue(a.badge, row)) > 0 ? `<span class="action-count">${Number(actionValue(a.badge, row))}</span>` : ''}</button>`;
    }).join('')}</div>`;
  };
  ui.bindRowActions = function (container, actions, rows) {
    $$('[data-row-action]', container).forEach(button => {
      button.onclick = event => {
        event.stopPropagation();
        const a = actions[Number(button.dataset.rowAction)], row = rows[Number(button.dataset.actionRow)];
        if (!row || !a || (a.visible && !a.visible(row)) || a.disabled?.(row)) return;
        return a.onClick?.(row);
      };
    });
  };

  function downloadImportTemplate(spec) {
    const samples = typeof spec.sampleRows === 'function' ? spec.sampleRows() : arr(spec.sampleRows);
    ui.downloadCSV(spec.templateFilename || 'aceo-mau-import.csv', arr(spec.columns).map(c => ({ key: c.key, label: c.key })), samples);
    ui.toast('Đã tải file CSV mẫu.');
  }

  function renderPager(container, prefix, page, total, change) {
    const first = $(`[data-${prefix}first]`, container), last = $(`[data-${prefix}last]`, container);
    first.disabled = page === 1; last.disabled = page === total;
    first.onclick = () => change(1); last.onclick = () => change(total);
    const start = Math.max(1, Math.min(page - 2, total - 4));
    const pages = Array.from({ length: Math.min(5, total) }, (_, i) => start + i);
    const numbers = $(`[data-${prefix}page]`, container);
    numbers.innerHTML = pages.map(n => `<button type="button" class="page-number${n === page ? ' active' : ''}" ${n === page ? 'aria-current="page"' : ''} aria-label="Trang ${n}" data-page-number="${n}">${n}</button>`).join('');
    $$('[data-page-number]', numbers).forEach(button => { button.onclick = () => change(Number(button.dataset.pageNumber)); });
  }

  ui.dataTable = function (container, options) {
    const columns = options.columns || [], selection = new Set();
    const visibleColumns = rows => columns.filter(c => !c.visible || c.visible(rows));
    let query = '', sortKey = '', direction = 1, page = 1, pageSize = options.pageSize || 10, filters = {}, visibleRows = [];
    container.innerHTML = `<div class="panel"><div class="table-toolbar"><label class="input-search">${icon('search')}<input type="search" data-table-search placeholder="${esc(options.searchPlaceholder || 'Tìm kiếm…')}" aria-label="Tìm trong bảng"></label>${arr(options.filters).map((f, i) => `<label class="filter-label">${f.type === 'date' ? esc(f.label) + ' ' : ''}${f.type === 'date' ? `<input class="filter-date" type="date" data-filter="${i}" aria-label="${esc(f.label)}">` : `<select class="filter-select" data-filter="${i}" aria-label="${esc(f.label)}"><option value="">${esc(f.label)}</option>${arr(f.options).map(x => `<option value="${esc(x.value ?? x.id ?? x)}">${esc(x.label ?? x.name ?? x)}</option>`).join('')}</select>`}</label>`).join('')}<div class="table-toolbar-right">${options.importSpec ? `<button class="button small" type="button" data-import>${icon('upload')}Nhập liệu excel</button><button class="button small" type="button" data-table-template>${icon('download')}Tải file excel mẫu</button>` : ''}${options.export !== false ? `<button class="button small" type="button" data-export>${icon('download')}Xuất dữ liệu</button>` : ''}</div></div><div class="bulk-bar" hidden></div><div class="table-scroll"><table><thead></thead><tbody></tbody></table></div><div data-empty></div><div class="table-footer"><span data-count></span><div class="pagination"><select data-page-size aria-label="Số dòng mỗi trang">${[10, 20, 50].map(n => `<option value="${n}" ${n === pageSize ? 'selected' : ''}>${n} / trang</option>`).join('')}</select><button class="icon-button" data-first aria-label="Trang đầu">«</button><button class="icon-button" data-prev aria-label="Trang trước">‹</button><span data-page></span><button class="icon-button" data-next aria-label="Trang sau">›</button><button class="icon-button" data-last aria-label="Trang cuối">»</button></div></div></div>`;

    function selectedUI() {
      const all = $('[data-select-all]', container);
      const onPage = visibleRows.slice((page - 1) * pageSize, page * pageSize);
      if (all) {
        all.checked = !!onPage.length && onPage.every(r => selection.has(r.id));
        all.indeterminate = onPage.some(r => selection.has(r.id)) && !all.checked;
      }
      const bulk = $('.bulk-bar', container);
      bulk.hidden = !selection.size;
      bulk.innerHTML = `<strong>Đã chọn ${selection.size} bản ghi</strong><button class="button small" data-export-selected>Xuất mục đã chọn</button><button class="button small" data-clear-selected>Bỏ chọn</button>`;
      $('[data-export-selected]', bulk).onclick = () => exportRows(visibleRows.filter(r => selection.has(r.id)));
      $('[data-clear-selected]', bulk).onclick = () => { selection.clear(); render(); };
      options.onSelection?.([...selection]);
    }
    function exportRows(rows) { ui.downloadCSV(options.filename || 'aceo-du-lieu.csv', visibleColumns(rows), rows); }
    function render() {
      const source = typeof options.rows === 'function' ? options.rows() : arr(options.rows);
      const searchCols = visibleColumns(source);
      visibleRows = source.filter(row =>
        (!query || fold(options.searchText ? options.searchText(row) : searchCols.map(c => (c.value ? c.value(row) : row[c.key])).join(' ')).includes(fold(query))) &&
        arr(options.filters).every((f, i) => !filters[i] || (f.test ? f.test(row, filters[i]) : String(row[f.key]) === filters[i]))
      );
      const cols = visibleColumns(visibleRows);
      if (sortKey) {
        const col = cols.find(c => c.key === sortKey);
        if (col) {
          visibleRows.sort((a, b) => {
            const av = col.value ? col.value(a) : a[sortKey], bv = col.value ? col.value(b) : b[sortKey];
            return (typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av ?? '').localeCompare(String(bv ?? ''), 'vi', { numeric: true })) * direction;
          });
        }
      }
      page = Math.max(1, Math.min(page, Math.ceil(visibleRows.length / pageSize) || 1));
      const rows = visibleRows.slice((page - 1) * pageSize, page * pageSize);
      $('thead', container).innerHTML = `<tr><th scope="col" class="stt-cell">STT</th>${options.selectable === false ? '' : '<th class="check-cell"><input type="checkbox" data-select-all aria-label="Chọn tất cả trang này"></th>'}${cols.map((c, i) => `<th data-col="${esc(c.key)}"${c.className ? ` class="${esc(c.className)}"` : ''}><button type="button" data-sort="${i}">${esc(c.label)}${c.sortable === false ? '' : icon('sort')}</button></th>`).join('')}${arr(options.rowActions).length ? '<th class="row-actions-cell" scope="col">THAO TÁC</th>' : ''}</tr>`;
      $('tbody', container).innerHTML = rows.map((r, i) => `<tr data-row="${i}" tabindex="0" aria-label="Mở ${esc(r.code || r.name || 'chi tiết')}"><td class="stt-cell">${(page - 1) * pageSize + i + 1}</td>${options.selectable === false ? '' : `<td class="check-cell"><input type="checkbox" data-select="${i}" ${selection.has(r.id) ? 'checked' : ''} aria-label="Chọn ${esc(r.code || r.name || 'bản ghi')}"></td>`}${cols.map(c => `<td data-col="${esc(c.key)}" class="${[options.onRow && ['code', 'name'].includes(c.key) ? 'record-main-cell' : '', c.className || ''].filter(Boolean).join(' ')}">${options.onRow && ['code', 'name'].includes(c.key) ? `<button type="button" class="record-link" data-record-open="${i}">${c.render ? c.render(r) : esc(c.value ? c.value(r) : r[c.key])}</button>` : c.render ? c.render(r) : esc(c.value ? c.value(r) : r[c.key])}</td>`).join('')}${arr(options.rowActions).length ? `<td class="row-actions-cell">${ui.rowActionsHTML(options.rowActions, r, i)}</td>` : ''}</tr>`).join('');
      $$('[data-sort]', container).forEach(b => { b.onclick = () => { const c = cols[Number(b.dataset.sort)]; if (!c || c.sortable === false) return; direction = sortKey === c.key ? -direction : 1; sortKey = c.key; render(); }; });
      if ($('[data-select-all]', container)) $('[data-select-all]', container).onchange = e => { visibleRows.slice((page - 1) * pageSize, page * pageSize).forEach(r => (e.target.checked ? selection.add(r.id) : selection.delete(r.id))); render(); };
      ui.bindRowActions($('tbody', container), options.rowActions || [], rows);
      $$('[data-record-open]', container).forEach(button => { button.onclick = event => { event.stopPropagation(); options.onRow?.(rows[Number(button.dataset.recordOpen)]); }; });
      $('[data-empty]', container).innerHTML = rows.length ? '' : ui.emptyInline('Không tìm thấy kết quả nào');
      $('[data-count]', container).textContent = visibleRows.length ? `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, visibleRows.length)} / ${visibleRows.length} bản ghi` : '0 bản ghi';
      renderPager(container, '', page, Math.max(1, Math.ceil(visibleRows.length / pageSize)), target => { page = target; render(); });
      $('[data-prev]', container).disabled = page <= 1;
      $('[data-next]', container).disabled = page * pageSize >= visibleRows.length;
      $$('[data-row]', container).forEach(tr => {
        const r = rows[Number(tr.dataset.row)];
        tr.onclick = e => { if (e.target.closest('input,button,a')) return; options.onRow?.(r); };
        tr.onkeydown = e => { if (e.target === tr && e.key === 'Enter') options.onRow?.(r); };
      });
      $$('[data-select]', container).forEach(c => {
        c.onchange = () => { const r = rows[Number(c.dataset.select)]; c.checked ? selection.add(r.id) : selection.delete(r.id); selectedUI(); };
      });
      selectedUI();
    }
    $('[data-table-search]', container).oninput = e => { query = e.target.value; page = 1; render(); };
    $$('[data-filter]', container).forEach(el => { el.onchange = () => { filters[el.dataset.filter] = el.value; page = 1; render(); }; });
    $('[data-page-size]', container).onchange = e => { pageSize = Number(e.target.value); page = 1; render(); };
    $('[data-prev]', container).onclick = () => { page--; render(); };
    $('[data-next]', container).onclick = () => { page++; render(); };
    if ($('[data-export]', container)) $('[data-export]', container).onclick = () => exportRows(visibleRows);
    if ($('[data-table-template]', container)) $('[data-table-template]', container).onclick = () => downloadImportTemplate(options.importSpec);
    if ($('[data-import]', container) && options.importSpec) $('[data-import]', container).onclick = () => ui.openImportModal({ ...options.importSpec, onDone: () => { render(); options.importSpec.onDone?.(); } });
    render();
    return { refresh: render, get rows() { return visibleRows; }, selection };
  };

  /**
   * Unified ACEO list workspace: tabs + side quick-filter + toolbar + advanced filter + column visibility + tags + CSV import/export + dense table.
   */
  ui.listWorkspace = function (container, config) {
    const colStorageKey = `aceo-hrm-cols-${config.id || 'default'}`;
    let hiddenCols = new Set();
    try {
      const saved = window.localStorage.getItem(colStorageKey);
      if (saved) hiddenCols = new Set(JSON.parse(saved));
      else arr(config.columns).filter(c => c.defaultHidden).forEach(c => hiddenCols.add(c.key));
    } catch (_) {}
    function saveCols() {
      try { window.localStorage.setItem(colStorageKey, JSON.stringify([...hiddenCols])); } catch (_) {}
    }

    const visibleTabs = () => arr(config.tabs).filter(t => !t.visible || t.visible());
    let activeTab = config.activeTab;
    if (!visibleTabs().some(t => t.id === activeTab)) activeTab = visibleTabs()[0]?.id || '';
    let searchQuery = '';
    let sideOpen = false;
    let advOpen = false, advancedPopup = null;
    let advValues = { ...config.initialFilters };
    let sideValues = {};
    let quickDate = 'all';
    let selectedTagFilter = '';
    let sortKey = '';
    let sortDir = 1;
    let page = 1;
    let pageSize = config.pageSize || 20;
    const selection = new Set(), expanded = new Set(arr(config.expandedRows));

    let activeYear = 'all';
    if (config.yearFilter) {
      const initRows = arr(typeof config.rows === 'function' ? config.rows() : config.rows);
      const yrs = config.yearFilter.years(initRows);
      const preferred = config.yearFilter.defaultYear || today().slice(0, 4);
      activeYear = yrs.includes(preferred) ? preferred : (yrs[0] || 'all');
    }

    const quickOptions = [
      { id: 'all', label: 'Tất cả thời gian' },
      { id: 'today', label: 'Hôm nay' },
      { id: 'this-week', label: 'Tuần này' },
      { id: 'this-month', label: 'Tháng này' },
      { id: 'last-month', label: 'Tháng trước' },
      { id: 'this-quarter', label: 'Quý này' },
      { id: 'this-year', label: 'Năm nay' }
    ];

    container.innerHTML = `
      <div class="ws-tabs-bar">
        <button type="button" class="ws-side-toggle" data-ws-side-toggle title="Đóng/mở bảng lọc nhanh" aria-label="Đóng/mở bảng lọc nhanh" aria-expanded="false">${icon('menu')}</button>
        <div class="ws-tabs" role="tablist" data-ws-tabs></div>
      </div>
      <div class="ws-toolbar" data-ws-toolbar>
        <div class="ws-toolbar-left"><button type="button" class="ws-tool-btn text reload-btn" data-ws-reload>${icon('refresh')}<span>Tải lại</span></button>
          <button type="button" class="ws-tool-btn" data-ws-adv-toggle title="Bộ lọc nâng cao">${icon('sliders')}<span class="ws-tool-dot" data-adv-dot hidden></span></button>
          <button type="button" class="ws-tool-btn" data-ws-cols-toggle title="Ẩn / hiện cột">${icon('columns')}</button>
          <div class="ws-toolbar-extra" data-ws-extra></div>
        </div>
        <div class="ws-toolbar-right">
          ${config.yearFilter ? `<button type="button" class="ws-tool-btn text" data-ws-year>${icon('calendar')}<span data-year-label></span>${icon('down', 'xs')}</button>` : ''}
          <button type="button" class="ws-tool-btn text" data-ws-quick>${icon('filter')}<span data-quick-label>Lọc nhanh</span>${icon('down', 'xs')}</button>
          <button type="button" class="ws-tool-btn text" data-ws-tags>${icon('tag')}<span data-tag-label>Nhãn</span></button>
          ${config.importSpec ? `<button type="button" class="ws-tool-btn text" data-ws-import>${icon('upload')}<span>Nhập liệu excel</span></button><button type="button" class="ws-tool-btn text" data-ws-template>${icon('download')}<span>Tải file excel mẫu</span></button>` : ''}
          <button type="button" class="ws-tool-btn text export-btn" data-ws-export>${icon('download')}<span>Xuất dữ liệu</span></button>
        </div>
      </div>
      <div class="ws-adv-bar" data-ws-adv hidden></div>
      <div data-ws-banner></div>
      <div class="ws-body" data-ws-body>
        <aside class="ws-side-panel" data-ws-side hidden></aside>
        <div class="ws-table-wrap">
          <div class="ws-table-card">
            <div class="bulk-bar" data-ws-bulk hidden></div>
            <div class="table-scroll">
              <table class="dense-table">
                <thead data-ws-thead></thead>
                <tbody data-ws-tbody></tbody>
              </table>
            </div>
            <div data-ws-empty></div>
            <div class="table-footer">
              <span data-ws-count></span>
              <div class="pagination">
                <select data-ws-page-size aria-label="Số dòng mỗi trang">${[10, 20, 50].map(n => `<option value="${n}" ${n === pageSize ? 'selected' : ''}>${n} / trang</option>`).join('')}</select>
                <button class="icon-button" data-ws-first aria-label="Trang đầu">«</button><button class="icon-button" data-ws-prev aria-label="Trang trước">‹</button>
                <span data-ws-page></span>
                <button class="icon-button" data-ws-next aria-label="Trang sau">›</button><button class="icon-button" data-ws-last aria-label="Trang cuối">»</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    if (config.toolbarExtra) {
      $('[data-ws-extra]', container).innerHTML = config.toolbarExtra;
      config.bindToolbarExtra?.($('[data-ws-extra]', container));
    }

    function updateHeader() {
      const title = typeof config.title === 'function' ? config.title({ year: activeYear, tab: activeTab }) : config.title;
      ui.setHeader({
        title,
        onAdd: config.onAdd,
        addMenu: typeof config.addMenu === 'function' ? config.addMenu() : config.addMenu,
        addTitle: config.addTitle,
        searchPlaceholder: config.searchPlaceholder || 'Tìm kiếm',
        searchValue: searchQuery,
        onSearch: val => { searchQuery = val; page = 1; renderTable(); },
        onFilterToggle: () => { advOpen = !advOpen; renderAdvBar(); }
      });
    }

    function baseRows() {
      let rows = arr(typeof config.rows === 'function' ? config.rows() : config.rows);
      if (config.yearFilter && activeYear !== 'all') {
        rows = rows.filter(r => config.yearFilter.test(r, activeYear));
      }
      return rows;
    }

    function filteredRows(ignoreTab = false) {
      let rows = baseRows();
      if (!ignoreTab) {
        const tabObj = visibleTabs().find(t => t.id === activeTab);
        if (tabObj?.test) rows = rows.filter(tabObj.test);
      }
      if (searchQuery.trim()) {
        const q = fold(searchQuery.trim());
        const searchCols = availableColumns(rows);
        rows = rows.filter(r => {
          const text = config.searchText ? config.searchText(r) : searchCols.map(c => (c.value ? c.value(r) : r[c.key])).join(' ');
          return fold(text).includes(q);
        });
      }
      if (quickDate !== 'all' && config.dateOf) {
        rows = rows.filter(r => matchQuickDate(config.dateOf(r), quickDate));
      }
      if (selectedTagFilter && config.entity) {
        rows = rows.filter(r => store.getRecordTags(config.entity, r.rootId || r.id).includes(selectedTagFilter));
      }
      arr(config.filters).forEach(f => {
        const val = advValues[f.key];
        if (!val) return;
        rows = rows.filter(r => (f.test ? f.test(r, val) : String(r[f.key] ?? '') === String(val)));
      });
      arr(config.sideFilters).forEach(group => {
        const val = sideValues[group.key];
        if (!val) return;
        rows = rows.filter(r => group.test(r, val));
      });
      return rows;
    }

    function availableColumns(rows = currentVisibleRows) {
      return config.columns.filter(c => !c.visible || c.visible(rows));
    }

    function activeColumns(rows = currentVisibleRows) {
      const avail = availableColumns(rows);
      const visible = avail.filter(c => !hiddenCols.has(c.key));
      return visible.length ? visible : avail.slice(0, 1);
    }

    function renderTabs(allBase) {
      const tabs = visibleTabs();
      if (!tabs.some(t => t.id === activeTab)) activeTab = tabs[0]?.id || '';
      const tabWrap = $('[data-ws-tabs]', container);
      tabWrap.innerHTML = tabs.map(t => {
        const count = t.test ? allBase.filter(t.test).length : allBase.length;
        return `<button type="button" role="tab" class="ws-tab${t.icon ? ' has-icon' : ''}${(t.iconPosition || config.tabIconPosition) === 'top' ? ' icon-top' : ''}${t.id === activeTab ? ' active' : ''}" aria-selected="${t.id === activeTab}" data-tab-id="${esc(t.id)}">${t.icon ? icon(t.icon) : ''}<span>${esc(t.label)} <span class="ws-tab-count">(${count})</span></span></button>`;
      }).join('');
      $$('[data-tab-id]', tabWrap).forEach(btn => {
        btn.onclick = () => {
          activeTab = btn.dataset.tabId;
          page = 1;
          selection.clear();
          config.onTabChange?.(activeTab);
          renderAll();
        };
      });
    }

    function renderSidePanel(allBase) {
      const side = $('[data-ws-side]', container);
      const toggleBtn = $('[data-ws-side-toggle]', container);
      side.hidden = !sideOpen;
      toggleBtn.classList.toggle('active', sideOpen);
      toggleBtn.setAttribute('aria-expanded', String(sideOpen));
      if (!sideOpen) return;
      const groups = arr(config.sideFilters);
      if (!groups.length) {
        side.innerHTML = '<div class="side-filter-empty muted small">Không có bộ lọc nhanh.</div>';
        return;
      }
      side.innerHTML = `<div class="side-filter-head"><strong>Lọc nhanh</strong>${Object.values(sideValues).some(Boolean) ? '<button type="button" class="link-btn small" data-side-clear>Xoá chọn</button>' : ''}</div>` +
        groups.map(g => {
          const items = arr(typeof g.items === 'function' ? g.items(allBase) : g.items);
          const cur = sideValues[g.key] || '';
          return `<div class="side-filter-group"><div class="side-filter-title">${esc(g.title)}</div><button type="button" class="side-filter-item${!cur ? ' active' : ''}" data-sg="${esc(g.key)}" data-sv=""><span>Tất cả</span><span class="side-count">${allBase.length}</span></button>${items.map(it => `<button type="button" class="side-filter-item${cur === String(it.value) ? ' active' : ''}" data-sg="${esc(g.key)}" data-sv="${esc(it.value)}"><span>${esc(it.label)}</span><span class="side-count">${it.count}</span></button>`).join('')}</div>`;
        }).join('');
      if ($('[data-side-clear]', side)) $('[data-side-clear]', side).onclick = () => { sideValues = {}; page = 1; renderAll(); };
      $$('[data-sg]', side).forEach(btn => {
        btn.onclick = () => {
          const k = btn.dataset.sg, v = btn.dataset.sv;
          sideValues[k] = sideValues[k] === v ? '' : v;
          page = 1;
          renderAll();
        };
      });
    }

    function renderAdvBar() {
      const inlineBar = $('[data-ws-adv]', container); inlineBar.hidden = true;
      const activeCount = Object.values(advValues).filter(Boolean).length + (selectedTagFilter ? 1 : 0) + (quickDate !== 'all' ? 1 : 0);
      const dot = $('[data-adv-dot]', container);
      if (dot) { dot.hidden = !activeCount; dot.textContent = activeCount; }
      $('[data-ws-adv-toggle]', container)?.classList.toggle('active', advOpen || activeCount > 0);
      if (!advOpen) { advancedPopup?.close(); return; }
      if (!advancedPopup?.el.isConnected) advancedPopup = ui.recordPopup({ size: 'md', rememberMax: false, title: 'Bộ lọc nâng cao', onClose: () => { advancedPopup = null; advOpen = false; renderAdvBar(); } });
      const bar = advancedPopup.body;
      const fieldsHtml = arr(config.filters).map(f => {
        const val = advValues[f.key] || '';
        const opts = typeof f.options === 'function' ? f.options() : arr(f.options);
        if (f.type === 'date') {
          return `<label class="adv-field"><span>${esc(f.label)}</span><input type="date" class="filter-date" data-adv-key="${esc(f.key)}" value="${esc(val)}"></label>`;
        }
        return `<label class="adv-field"><span>${esc(f.label)}</span><select class="filter-select" data-adv-key="${esc(f.key)}"><option value="">Tất cả</option>${opts.map(o => `<option value="${esc(o.value ?? o.id ?? o)}" ${String(val) === String(o.value ?? o.id ?? o) ? 'selected' : ''}>${esc(o.label ?? o.name ?? o)}</option>`).join('')}</select></label>`;
      }).join('');
      bar.innerHTML = `<div class="adv-fields">${fieldsHtml}</div>`;
      advancedPopup.setFooter('<button type="button" class="button" data-adv-clear>Xoá bộ lọc</button>', '<button type="button" class="button primary" data-adv-close>Áp dụng</button>');
      $$('[data-adv-key]', bar).forEach(el => {
        el.onchange = () => { advValues[el.dataset.advKey] = el.value; page = 1; renderTable(); renderToolbarLabels(); const dot = $('[data-adv-dot]', container); const count = Object.values(advValues).filter(Boolean).length + (selectedTagFilter ? 1 : 0) + (quickDate !== 'all' ? 1 : 0); if (dot) { dot.hidden = !count; dot.textContent = count; } };
      });
      $('[data-adv-clear]', advancedPopup.el).onclick = () => { advValues = {}; quickDate = 'all'; selectedTagFilter = ''; sideValues = {}; page = 1; renderAll(); };
      $('[data-adv-close]', advancedPopup.el).onclick = () => { advOpen = false; renderAdvBar(); };
    }

    function renderToolbarLabels() {
      if (config.yearFilter) {
        const yl = $('[data-year-label]', container);
        if (yl) yl.textContent = activeYear === 'all' ? 'Tất cả năm' : activeYear;
      }
      const ql = $('[data-quick-label]', container);
      if (ql) {
        const cur = quickOptions.find(o => o.id === quickDate);
        ql.textContent = quickDate === 'all' ? 'Lọc nhanh' : cur?.label || 'Lọc nhanh';
        $('[data-ws-quick]', container)?.classList.toggle('active', quickDate !== 'all');
      }
      const tl = $('[data-tag-label]', container);
      if (tl) {
        const tag = store.tags().find(t => t.id === selectedTagFilter);
        tl.textContent = tag ? `Nhãn: ${tag.name}` : 'Nhãn';
        $('[data-ws-tags]', container)?.classList.toggle('active', !!tag);
      }
    }

    function tagPillsHtml(row) {
      if (!config.entity) return '';
      const ids = store.getRecordTags(config.entity, row.rootId || row.id);
      if (!ids.length) return '';
      const allTags = store.tags();
      return `<div class="row-tags">${ids.map(tid => {
        const t = allTags.find(x => x.id === tid);
        return t ? `<span class="tag-pill" style="--tag-c:${esc(t.color)}">${esc(t.name)}</span>` : '';
      }).join('')}</div>`;
    }

    let currentVisibleRows = [];
    function renderBulk() {
      const bulk = $('[data-ws-bulk]', container);
      bulk.hidden = !selection.size;
      if (!selection.size) return;
      bulk.innerHTML = `<strong>Đã chọn ${selection.size} bản ghi</strong>${config.entity ? '<button type="button" class="button small" data-bulk-tag>' + icon('tag') + 'Gắn nhãn</button>' : ''}<button type="button" class="button small" data-bulk-export>${icon('export')}Xuất đã chọn</button><button type="button" class="button small" data-bulk-clear>Bỏ chọn</button>`;
      if ($('[data-bulk-tag]', bulk)) $('[data-bulk-tag]', bulk).onclick = e => { e.stopPropagation(); openTagsPopover(e.currentTarget); };
      $('[data-bulk-export]', bulk).onclick = () => exportCurrent(true);
      $('[data-bulk-clear]', bulk).onclick = () => { selection.clear(); renderTable(); };
    }

    function exportCurrent(onlySelected = false) {
      const rows = onlySelected ? currentVisibleRows.filter(r => selection.has(r.rootId || r.id)) : currentVisibleRows;
      const cols = activeColumns(rows);
      ui.downloadCSV(config.filename || 'aceo-du-lieu.csv', cols, rows);
      ui.toast(`Đã xuất ${rows.length} bản ghi ra file CSV.`);
    }

    function renderTable() {
      let rows = filteredRows(false);
      if (config.transformRows) rows = config.transformRows(rows);
      const cols = activeColumns(rows);
      if (sortKey) {
        const col = cols.find(c => c.key === sortKey);
        if (col) {
          rows = rows.slice().sort((a, b) => {
            const av = col.value ? col.value(a) : a[sortKey], bv = col.value ? col.value(b) : b[sortKey];
            return (typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av ?? '').localeCompare(String(bv ?? ''), 'vi', { numeric: true })) * sortDir;
          });
        }
      }
      currentVisibleRows = rows;
      page = Math.max(1, Math.min(page, Math.ceil(rows.length / pageSize) || 1));
      const slice = rows.slice((page - 1) * pageSize, page * pageSize);

      $('[data-ws-thead]', container).innerHTML = `<tr>${config.renderExpanded ? '<th class="row-expand-cell" aria-label="Mở rộng"></th>' : ''}<th scope="col" class="stt-cell">STT</th><th class="check-cell"><input type="checkbox" data-ws-select-all aria-label="Chọn tất cả trang này"></th>${cols.map(c => `<th data-col="${esc(c.key)}"${c.className ? ` class="${esc(c.className)}"` : ''}><button type="button" data-ws-sort="${esc(c.key)}">${esc(c.label)}${c.sortable === false ? '' : icon('sort')}</button></th>`).join('')}${arr(config.rowActions).length ? '<th class="row-actions-cell" scope="col">THAO TÁC</th>' : ''}</tr>`;
      $('[data-ws-tbody]', container).innerHTML = slice.map((r, i) => {
        const recId = r.rootId || r.id;
        return `<tr data-row="${i}" tabindex="0">${config.renderExpanded ? `<td class="row-expand-cell"><button type="button" class="row-action" data-expand="${i}" aria-expanded="${expanded.has(r.id)}" aria-label="${expanded.has(r.id) ? 'Thu gọn' : 'Mở rộng'} ${esc(r.name || r.code)}">${icon(expanded.has(r.id) ? 'down' : 'chevron')}</button></td>` : ''}<td class="stt-cell">${(page - 1) * pageSize + i + 1}</td><td class="check-cell"><input type="checkbox" data-ws-select="${esc(recId)}" ${selection.has(recId) ? 'checked' : ''} aria-label="Chọn ${esc(r.code || r.name || 'bản ghi')}"></td>${cols.map((c, ci) => `<td data-col="${esc(c.key)}" class="${[config.onRow && ['code', 'name'].includes(c.key) ? 'record-main-cell' : '', c.className || ''].filter(Boolean).join(' ')}">${config.onRow && ['code', 'name'].includes(c.key) ? `<button type="button" class="record-link" data-record-open="${i}">${c.render ? c.render(r) : esc(c.value ? c.value(r) : r[c.key])}</button>` : c.render ? c.render(r) : esc(c.value ? c.value(r) : r[c.key])}${ci === 0 ? tagPillsHtml(r) : ''}</td>`).join('')}${arr(config.rowActions).length ? `<td class="row-actions-cell">${ui.rowActionsHTML(config.rowActions, r, i)}</td>` : ''}</tr>${config.renderExpanded && expanded.has(r.id) ? `<tr class="expanded-row"><td colspan="${cols.length + 3 + (arr(config.rowActions).length ? 1 : 0)}"><div data-expanded-row="${i}"></div></td></tr>` : ''}`;
      }).join('');
      ui.bindRowActions($('[data-ws-tbody]', container), config.rowActions || [], slice);
      $$('[data-record-open]', $('[data-ws-tbody]', container)).forEach(button => { button.onclick = event => { event.stopPropagation(); config.onRow?.(slice[Number(button.dataset.recordOpen)]); }; });
      $$('[data-expand]', container).forEach(button => {
        button.onclick = event => {
          event.stopPropagation();
          const row = slice[Number(button.dataset.expand)];
          expanded.has(row.id) ? expanded.delete(row.id) : expanded.add(row.id);
          renderTable();
          $(`[data-expand="${button.dataset.expand}"]`, container)?.focus();
        };
      });
      $$('[data-expanded-row]', container).forEach(el => config.renderExpanded(el, slice[Number(el.dataset.expandedRow)]));

      $('[data-ws-empty]', container).innerHTML = slice.length ? '' : ui.emptyInline('Không tìm thấy kết quả nào');
      $('[data-ws-count]', container).textContent = rows.length ? `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, rows.length)} / ${rows.length} bản ghi` : '0 bản ghi';
      renderPager(container, 'ws-', page, Math.max(1, Math.ceil(rows.length / pageSize)), target => { page = target; renderTable(); });
      const total = $('#ws-total');
      if (total) { total.hidden = false; total.textContent = `Tổng số: ${rows.length}`; }
      $('[data-ws-prev]', container).disabled = page <= 1;
      $('[data-ws-next]', container).disabled = page * pageSize >= rows.length;

      const selectAll = $('[data-ws-select-all]', container);
      if (selectAll) {
        const pageIds = [...new Set(slice.map(r => r.rootId || r.id))];
        selectAll.checked = !!pageIds.length && pageIds.every(id => selection.has(id));
        selectAll.indeterminate = pageIds.some(id => selection.has(id)) && !selectAll.checked;
        selectAll.onchange = () => {
          pageIds.forEach(id => (selectAll.checked ? selection.add(id) : selection.delete(id)));
          renderTable();
        };
      }
      $$('[data-ws-sort]', container).forEach(b => {
        b.onclick = () => {
          const k = b.dataset.wsSort;
          const col = config.columns.find(c => c.key === k);
          if (col?.sortable === false) return;
          sortDir = sortKey === k ? -sortDir : 1;
          sortKey = k;
          renderTable();
        };
      });
      $$('[data-ws-tbody] > tr[data-row]', container).forEach(tr => {
        const r = slice[Number(tr.dataset.row)];
        tr.onclick = e => { if (e.target.closest('input,button,a')) return; config.onRow?.(r); };
        tr.onkeydown = e => { if (e.target === tr && e.key === 'Enter') config.onRow?.(r); };
      });
      $$('[data-ws-select]', container).forEach(cb => {
        cb.onchange = () => {
          const id = cb.dataset.wsSelect;
          if (cb.checked) selection.add(id); else selection.delete(id);
          renderBulk();
          const sa = $('[data-ws-select-all]', container);
          const pageIds = [...new Set(slice.map(r => r.rootId || r.id))];
          if (sa) {
            sa.checked = !!pageIds.length && pageIds.every(x => selection.has(x));
            sa.indeterminate = pageIds.some(x => selection.has(x)) && !sa.checked;
          }
        };
      });
      renderBulk();
    }

    function openTagsPopover(trigger) {
      const palette = ['#0A74BB', '#DB3543', '#BD7600', '#13864F', '#7952B3', '#0685D6'];
      let chosenColor = palette[0];
      const selectedIds = [...selection];
      function renderPop(pop) {
        const tags = store.tags();
        pop.innerHTML = `
          ${selectedIds.length && config.entity ? `<div class="popover-title">Gắn nhãn cho ${selectedIds.length} mục đã chọn</div><div class="popover-list">${tags.map(t => {
            const allHave = selectedIds.every(id => store.getRecordTags(config.entity, id).includes(t.id));
            return `<button type="button" class="popover-item${allHave ? ' active' : ''}" data-assign-tag="${esc(t.id)}"><span class="tag-dot" style="background:${esc(t.color)}"></span><span>${esc(t.name)}</span>${allHave ? icon('check', 'xs ml-auto') : ''}</button>`;
          }).join('')}</div><hr class="popover-sep">` : ''}
          <div class="popover-title">Lọc theo nhãn</div>
          <div class="popover-list">
            <button type="button" class="popover-item${!selectedTagFilter ? ' active' : ''}" data-filter-tag=""><span>Tất cả bản ghi</span>${!selectedTagFilter ? icon('check', 'xs ml-auto') : ''}</button>
            ${tags.map(t => `<div class="popover-tag-row"><button type="button" class="popover-item${selectedTagFilter === t.id ? ' active' : ''}" data-filter-tag="${esc(t.id)}"><span class="tag-dot" style="background:${esc(t.color)}"></span><span>${esc(t.name)}</span>${selectedTagFilter === t.id ? icon('check', 'xs ml-auto') : ''}</button><button type="button" class="icon-button tiny" data-del-tag="${esc(t.id)}" title="Xoá nhãn">${icon('close', 'xs')}</button></div>`).join('')}
          </div>
          <hr class="popover-sep">
          <div class="popover-new-tag">
            <input type="text" placeholder="Tên nhãn mới…" data-new-tag-name maxlength="28">
            <div class="tag-colors">${palette.map(c => `<button type="button" class="color-dot${c === chosenColor ? ' active' : ''}" style="background:${c}" data-tag-color="${c}" aria-label="Chọn màu ${c}"></button>`).join('')}</div>
            <button type="button" class="button primary small" data-create-tag style="width:100%">Thêm nhãn</button>
          </div>
        `;
        $$('[data-assign-tag]', pop).forEach(btn => {
          btn.onclick = () => {
            const tid = btn.dataset.assignTag;
            const allHave = selectedIds.every(id => store.getRecordTags(config.entity, id).includes(tid));
            store.toggleRecordTags(config.entity, selectedIds, tid, !allHave);
            renderTable();
            renderPop(pop);
          };
        });
        $$('[data-filter-tag]', pop).forEach(btn => {
          btn.onclick = () => {
            selectedTagFilter = btn.dataset.filterTag;
            page = 1;
            closePopovers();
            renderAll();
          };
        });
        $$('[data-del-tag]', pop).forEach(btn => {
          btn.onclick = () => {
            const tid = btn.dataset.delTag;
            if (selectedTagFilter === tid) selectedTagFilter = '';
            store.removeTag(tid);
            renderAll();
            renderPop(pop);
          };
        });
        $$('[data-tag-color]', pop).forEach(btn => {
          btn.onclick = () => { chosenColor = btn.dataset.tagColor; $$('[data-tag-color]', pop).forEach(b => b.classList.toggle('active', b === btn)); };
        });
        $('[data-create-tag]', pop).onclick = () => {
          const name = $('[data-new-tag-name]', pop).value.trim();
          if (!name) return;
          store.addTag(name, chosenColor);
          renderPop(pop);
        };
      }
      const pop = openPopover(trigger, '', { width: 255, align: 'right' });
      renderPop(pop);
      positionPopover(pop, trigger, { width: 255, align: 'right' });
    }

    function renderAll() {
      const allBase = baseRows();
      updateHeader();
      renderTabs(allBase);
      renderToolbarLabels();
      renderAdvBar();
      renderSidePanel(allBase);
      if (config.banner) $('[data-ws-banner]', container).innerHTML = config.banner() || '';
      renderTable();
    }

    $('[data-ws-reload]', container).onclick = () => { renderAll(); ui.toast('Tải dữ liệu thành công'); };
    if ($('[data-ws-template]', container)) $('[data-ws-template]', container).onclick = () => downloadImportTemplate(config.importSpec);
    $('[data-ws-side-toggle]', container).onclick = () => { sideOpen = !sideOpen; renderSidePanel(baseRows()); };
    $('[data-ws-adv-toggle]', container).onclick = () => { advOpen = !advOpen; renderAdvBar(); };
    $('[data-ws-cols-toggle]', container).onclick = e => {
      e.stopPropagation();
      const availCols = availableColumns(currentVisibleRows);
      const pop = openPopover(e.currentTarget, `<div class="popover-title">Hiển thị cột</div><div class="popover-cols">${availCols.map(c => `<label class="popover-check"><input type="checkbox" data-col-key="${esc(c.key)}" ${!hiddenCols.has(c.key) ? 'checked' : ''}><span>${esc(c.label)}</span></label>`).join('')}</div><div class="popover-foot"><button type="button" class="link-btn small" data-cols-reset>Hiện tất cả</button></div>`, { width: 220 });
      $$('[data-col-key]', pop).forEach(cb => {
        cb.onchange = () => {
          const k = cb.dataset.colKey;
          if (!cb.checked && activeColumns().length <= 1) { cb.checked = true; return; }
          if (cb.checked) hiddenCols.delete(k); else hiddenCols.add(k);
          saveCols();
          renderTable();
        };
      });
      $('[data-cols-reset]', pop).onclick = () => { hiddenCols.clear(); saveCols(); closePopovers(); renderTable(); };
    };
    if ($('[data-ws-year]', container)) {
      $('[data-ws-year]', container).onclick = e => {
        e.stopPropagation();
        const all = arr(typeof config.rows === 'function' ? config.rows() : config.rows);
        const yrs = config.yearFilter.years(all);
        const pop = openPopover(e.currentTarget, `<div class="popover-title">Chọn năm</div><div class="popover-list">${yrs.map(y => `<button type="button" class="popover-item${activeYear === y ? ' active' : ''}" data-pick-year="${esc(y)}"><span>Năm ${esc(y)}</span>${activeYear === y ? icon('check', 'xs ml-auto') : ''}</button>`).join('')}<button type="button" class="popover-item${activeYear === 'all' ? ' active' : ''}" data-pick-year="all"><span>Tất cả năm</span>${activeYear === 'all' ? icon('check', 'xs ml-auto') : ''}</button></div>`, { width: 170, align: 'right' });
        $$('[data-pick-year]', pop).forEach(btn => {
          btn.onclick = () => { activeYear = btn.dataset.pickYear; page = 1; closePopovers(); renderAll(); };
        });
      };
    }
    $('[data-ws-quick]', container).onclick = e => {
      e.stopPropagation();
      const pop = openPopover(e.currentTarget, `<div class="popover-title">Lọc nhanh theo thời gian</div><div class="popover-list">${quickOptions.map(o => `<button type="button" class="popover-item${quickDate === o.id ? ' active' : ''}" data-pick-quick="${esc(o.id)}"><span>${esc(o.label)}</span>${quickDate === o.id ? icon('check', 'xs ml-auto') : ''}</button>`).join('')}</div>`, { width: 200, align: 'right' });
      $$('[data-pick-quick]', pop).forEach(btn => {
        btn.onclick = () => { quickDate = btn.dataset.pickQuick; page = 1; closePopovers(); renderAll(); };
      });
    };
    $('[data-ws-tags]', container).onclick = e => { e.stopPropagation(); openTagsPopover(e.currentTarget); };
    if ($('[data-ws-import]', container) && config.importSpec) {
      $('[data-ws-import]', container).onclick = () => ui.openImportModal({ ...config.importSpec, onDone: () => { renderAll(); config.importSpec.onDone?.(); } });
    }
    $('[data-ws-export]', container).onclick = () => exportCurrent(false);
    $('[data-ws-page-size]', container).onchange = e => { pageSize = Number(e.target.value); page = 1; renderTable(); };
    $('[data-ws-prev]', container).onclick = () => { page--; renderTable(); };
    $('[data-ws-next]', container).onclick = () => { page++; renderTable(); };

    renderAll();
    return {
      refresh: renderAll,
      get rows() { return currentVisibleRows.slice(); },
      setTab(id) { activeTab = id; page = 1; renderAll(); },
      getState: () => ({ activeTab, activeYear, searchQuery, quickDate, selectedTagFilter })
    };
  };

  /**
   * CSV Import Wizard Modal: download template -> upload or paste CSV -> preview with validation -> batch import.
   */
  ui.openImportModal = function (spec) {
    if (!spec) return;
    let parsedRows = [];
    const view = ui.modal({
      size: 'lg',
      title: `Import CSV · ${spec.title || 'Dữ liệu'}`,
      subtitle: 'Tải file mẫu, chọn tệp CSV và xem trước trước khi nhập',
      footer: `<button type="button" class="button" data-imp-cancel>Đóng</button><button type="button" class="button primary" data-imp-run disabled>${icon('check')}Nhập dữ liệu</button>`
    });
    view.body.innerHTML = `
      <div class="import-steps">
        <div class="import-top-bar">
          <div>
            <strong>Bước 1:</strong> Tải tệp CSV mẫu đúng cấu trúc cột (${esc(arr(spec.columns).map(c => c.key).join(', '))}).
          </div>
          <button type="button" class="button small" data-imp-template>${icon('download')}Tải file mẫu (.csv)</button>
        </div>
        <div class="import-upload-box">
          <label class="file-drop" for="imp-file-input">
            ${icon('import')}
            <span data-imp-file-name>Bước 2: Chọn tệp CSV từ máy tính (.csv)</span>
            <input id="imp-file-input" type="file" accept=".csv,text/csv">
          </label>
          <details class="import-paste-details">
            <summary>Hoặc dán trực tiếp nội dung CSV tại đây</summary>
            <textarea rows="4" data-imp-paste placeholder="Dán dòng tiêu đề và dữ liệu CSV…"></textarea>
            <button type="button" class="button small" data-imp-parse-paste>Xem trước dữ liệu dán</button>
          </details>
        </div>
        <div data-imp-preview></div>
      </div>
    `;

    function downloadTemplate() {
      downloadImportTemplate(spec);
    }

    function processCSVText(text) {
      const matrix = parseCSV(text);
      const previewEl = $('[data-imp-preview]', view.el);
      const runBtn = $('[data-imp-run]', view.el);
      if (matrix.length < 2) {
        parsedRows = [];
        previewEl.innerHTML = '<div class="info-banner warning">Tệp CSV cần có ít nhất 1 dòng tiêu đề và 1 dòng dữ liệu.</div>';
        runBtn.disabled = true;
        return;
      }
      const rawHeaders = matrix[0].map(h => String(h || '').trim());
      const cols = arr(spec.columns);
      const colIndexes = cols.map(c => {
        const idx = rawHeaders.findIndex(h => fold(h) === fold(c.key) || fold(h) === fold(c.label));
        return idx;
      });
      const existingCheck = new Set();
      parsedRows = matrix.slice(1).map((line, i) => {
        const obj = {};
        cols.forEach((c, ci) => {
          const idx = colIndexes[ci];
          obj[c.key] = idx >= 0 ? String(line[idx] ?? '').trim() : '';
        });
        const checked = spec.validateRow(obj, i + 2, existingCheck);
        return { lineNo: i + 2, raw: obj, record: checked.record, error: checked.error || '' };
      });
      const validCount = parsedRows.filter(r => !r.error).length;
      const errCount = parsedRows.length - validCount;
      previewEl.innerHTML = `
        <div class="import-summary">
          <strong>Xem trước (${parsedRows.length} dòng):</strong>
          <span class="badge da-duyet">${validCount} hợp lệ</span>
          ${errCount ? `<span class="badge khong-duyet">${errCount} lỗi (sẽ bỏ qua)</span>` : ''}
        </div>
        <div class="table-scroll import-preview-table">
          <table class="dense-table">
            <thead><tr><th>Dòng</th>${cols.slice(0, 6).map(c => `<th>${esc(c.label)}</th>`).join('')}<th>Kết quả kiểm tra</th></tr></thead>
            <tbody>
              ${parsedRows.slice(0, 50).map(r => `<tr class="${r.error ? 'row-err' : ''}"><td>${r.lineNo}</td>${cols.slice(0, 6).map(c => `<td>${esc(r.raw[c.key] || '—')}</td>`).join('')}<td>${r.error ? `<span class="err-text">${esc(r.error)}</span>` : '<span class="ok-text">Hợp lệ</span>'}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
        ${parsedRows.length > 50 ? `<p class="small muted">Đang hiển thị 50/${parsedRows.length} dòng đầu.</p>` : ''}
      `;
      runBtn.disabled = validCount === 0;
      runBtn.innerHTML = `${icon('check')}Nhập ${validCount} dòng hợp lệ`;
    }

    $('[data-imp-template]', view.el).onclick = downloadTemplate;
    $('#imp-file-input', view.el).onchange = e => {
      const file = e.target.files?.[0];
      if (!file) return;
      $('[data-imp-file-name]', view.el).textContent = `Đã chọn: ${file.name}`;
      const reader = new FileReader();
      reader.onload = () => processCSVText(String(reader.result || ''));
      reader.readAsText(file, 'utf-8');
    };
    $('[data-imp-parse-paste]', view.el).onclick = () => processCSVText($('[data-imp-paste]', view.el).value);
    $('[data-imp-cancel]', view.el).onclick = view.close;
    $('[data-imp-run]', view.el).onclick = () => {
      const valid = parsedRows.filter(r => !r.error).map(r => r.record);
      if (!valid.length) return;
      try {
        const count = spec.commit(valid);
        view.close();
        ui.toast(`Đã nhập thành công ${count ?? valid.length} bản ghi.`);
        spec.onDone?.();
      } catch (err) {
        ui.toast(err.message || 'Không thể nhập dữ liệu.', 'error');
      }
    };
  };

  /**
   * Activity History Drawer for Settings & Catalog changes.
   */
  ui.openActivityDrawer = function (moduleId = activeModule) {
    if (!session.isHR) { ui.toast('Cần quyền HR / Quản trị.', 'error'); return; }
    const view = ui.drawer({
      title: 'Lịch sử hoạt động',
      subtitle: `${modules.get(moduleId)?.label || 'HRM'} · Nhật ký thay đổi cài đặt & danh mục`,
      footer: '<button type="button" class="button" data-act-close>Đóng</button>'
    });
    let filterMod = moduleId || 'all';
    let q = '';
    view.body.innerHTML = `
      <div class="activity-filters">
        <label class="input-search" style="flex:1">${icon('search')}<input type="search" data-act-q placeholder="Tìm theo cài đặt, người thực hiện…"></label>
        <select class="filter-select" data-act-mod>
          <option value="${esc(moduleId)}" ${filterMod === moduleId ? 'selected' : ''}>Phân hệ hiện tại</option>
          <option value="all" ${filterMod === 'all' ? 'selected' : ''}>Tất cả phân hệ</option>
        </select>
      </div>
      <div data-act-list></div>
    `;
    function render() {
      const logs = store.activityLogs(filterMod === 'all' ? null : filterMod).filter(item => {
        if (!q.trim()) return true;
        const emp = store.get('employees', item.by)?.name || '';
        const text = `${emp} ${item.section} ${item.action} ${item.detail} ${arr(item.changes).map(c => `${c.field} ${c.from} ${c.to}`).join(' ')}`;
        return fold(text).includes(fold(q.trim()));
      });
      $('[data-act-list]', view.el).innerHTML = logs.length
        ? `<div class="timeline">${logs.map(h => `
            <div class="timeline-item">
              ${avatar(h.by)}
              <div style="flex:1;min-width:0">
                <p><strong>${esc(store.get('employees', h.by)?.name || 'Hệ thống')}</strong> · ${esc(h.action)}${h.section ? ` <span class="muted">(${esc(h.section)})</span>` : ''}</p>
                <small>${util.dateTime(h.at)}</small>
                ${h.detail ? `<div class="timeline-note">${esc(h.detail)}</div>` : ''}
                ${arr(h.changes).length ? `<div class="activity-diffs">${h.changes.map(c => `<div class="diff-row"><span class="diff-field">${esc(c.field)}:</span> <span class="diff-old">${esc(formatVal(c.from))}</span> → <span class="diff-new">${esc(formatVal(c.to))}</span></div>`).join('')}</div>` : ''}
              </div>
            </div>
          `).join('')}</div>`
        : ui.empty('Chưa có lịch sử thay đổi', 'Mọi thao tác cập nhật cài đặt, quy trình duyệt hoặc danh mục sẽ được ghi lại tại đây.');
    }
    $('[data-act-q]', view.el).oninput = e => { q = e.target.value; render(); };
    $('[data-act-mod]', view.el).onchange = e => { filterMod = e.target.value; render(); };
    $('[data-act-close]', view.el).onclick = view.close;
    render();
  };

  function catalogImportSpec(key, fields, moduleId) {
    const title = HRM.catalogLabels?.[key] || key;
    const cols = [
      { key: 'code', label: 'Mã danh mục' },
      { key: 'name', label: 'Tên danh mục' },
      ...arr(fields).map(f => ({ key: f.name, label: f.label })),
      { key: 'active', label: 'Trạng thái (true/false)' },
      { key: 'note', label: 'Ghi chú' }
    ];
    return {
      title,
      templateFilename: `aceo-mau-${key}.csv`,
      columns: cols,
      sampleRows: () => [
        Object.fromEntries(cols.map(c => [c.key, c.key === 'code' ? 'MA_MAU_1' : c.key === 'name' ? `${title} mẫu 1` : c.key === 'active' ? 'true' : c.key === 'note' ? 'Dữ liệu nhập mẫu' : (fields.find(f => f.name === c.key)?.default ?? '')])),
        Object.fromEntries(cols.map(c => [c.key, c.key === 'code' ? 'MA_MAU_2' : c.key === 'name' ? `${title} mẫu 2` : c.key === 'active' ? 'true' : c.key === 'note' ? '' : (fields.find(f => f.name === c.key)?.default ?? '')]))
      ],
      validateRow(raw, lineNo, seen) {
        const code = String(raw.code || '').trim().toUpperCase();
        const name = String(raw.name || '').trim();
        if (!code) return { error: 'Thiếu mã danh mục' };
        if (!name) return { error: 'Thiếu tên danh mục' };
        if (seen.has(fold(code)) || store.catalog(key).some(r => fold(r.code) === fold(code))) return { error: `Mã ${code} đã tồn tại` };
        seen.add(fold(code));
        const record = { code, name, note: raw.note || '', active: !['false', '0', 'khong', 'no', 'ngung'].includes(fold(raw.active || 'true')) };
        for (const f of arr(fields)) {
          const val = raw[f.name];
          if (f.type === 'toggle') record[f.name] = ['true', '1', 'co', 'yes', 'bat'].includes(fold(val || String(f.default ?? false)));
          else if (f.type === 'number' || f.type === 'money') {
            if (val === '' || val === undefined) {
              if (f.required) return { error: `Thiếu ${f.label}` };
              record[f.name] = f.default ?? '';
            } else {
              const num = Number(String(val).replace(/[^\d.-]/g, ''));
              if (!Number.isFinite(num)) return { error: `${f.label} không phải số` };
              record[f.name] = num;
            }
          } else {
            if (f.required && !val) return { error: `Thiếu ${f.label}` };
            record[f.name] = val || f.default || '';
          }
        }
        return { record };
      },
      commit(records) {
        store.transaction(() => {
          records.forEach(r => store.insert(`catalogs.${key}`, r));
          store.logActivity({
            module: moduleId || activeModule,
            section: title,
            action: `Import CSV (${records.length} mục)`,
            detail: records.map(r => `${r.code} – ${r.name}`).slice(0, 6).join(', ')
          });
        });
        return records.length;
      }
    };
  }

  ui.catalogRowActions = function (key, moduleId, title, edit, onChange) {
    return [
      { id: 'edit', icon: 'edit', label: 'Sửa', tone: 'blue', visible: () => session.isHR, onClick: edit },
      { id: 'toggle', icon: r => r.active !== false ? 'pause' : 'play', label: r => r.active !== false ? 'Ngừng sử dụng' : 'Dùng lại', tone: 'orange', visible: () => session.isHR, onClick: r => {
        if (!session.isHR) return;
        const active = r.active === false;
        store.transaction(() => {
          store.update(`catalogs.${key}`, r.id, { active });
          store.logActivity({ module: moduleId, section: title, action: `${active ? 'Dùng lại' : 'Ngừng sử dụng'} ${r.code}`, detail: r.name });
        });
        onChange?.();
      } },
      { id: 'delete', icon: 'trash', label: 'Xoá', tone: 'red', visible: r => session.isHR && !store.isUsed(r.id, key), onClick: async r => {
        if (!session.isHR || store.isUsed(r.id, key)) return;
        if (!await ui.confirmDialog({ title: 'Xoá danh mục', message: `Xoá “${r.name}”?`, confirmLabel: 'Xoá', danger: true })) return;
        if (!session.isHR || store.isUsed(r.id, key)) return;
        store.transaction(() => {
          store.remove(`catalogs.${key}`, r.id);
          store.logActivity({ module: moduleId, section: title, action: `Xoá danh mục ${r.code}`, detail: r.name });
        });
        onChange?.();
      } }
    ];
  };

  ui.catalogPage = function (key, columns = [], fields = [], opts = {}) {
    const target = opts.container || ui.main();
    if (!session.isHR) { target.innerHTML = ui.empty('Cần quyền HR / Quản trị', 'Đổi người đăng nhập để quản lý danh mục.'); return null; }
    const title = HRM.catalogLabels?.[key] || key;
    const modId = opts.moduleId || activeModule;
    target.innerHTML = `
      <div class="settings-card-header">
        <div><h2 class="catalog-title">Danh sách ${esc(title)}</h2><p class="setting-desc">Quản lý danh mục dùng chung trong biểu mẫu và báo cáo.</p></div>
        <button class="button primary small" type="button" data-add>${icon('plus')}Thêm mới</button>
      </div>
      <div data-catalog-table></div>
    `;
    const baseFields = [
      { name: 'code', label: 'Mã danh mục', required: true },
      { name: 'name', label: 'Tên danh mục', required: true },
      { name: 'note', label: 'Ghi chú', type: 'textarea', full: true },
      { name: 'active', label: 'Trạng thái sử dụng', type: 'toggle', default: true }
    ];
    function edit(record) {
      const view = ui.drawer({
        size: 'md',
        title: `THÔNG TIN ${title.toLocaleUpperCase('vi-VN')}`,
        subtitle: title,
        footer: `${record ? `<button class="button danger" data-delete style="margin-right:auto">${icon('trash')}Xoá</button>` : ''}<button class="button" data-cancel>Đóng</button><button class="button primary" data-save>Lưu danh mục</button>`
      });
      const form = ui.formBuilder(view.body, [...baseFields.slice(0, 2), ...fields, ...baseFields.slice(2)], record || {});
      $('[data-cancel]', view.el).onclick = view.close;
      $('[data-save]', view.el).onclick = () => {
        const errors = form.validate(), values = form.values();
        values.code = String(values.code || '').trim().toUpperCase();
        values.name = String(values.name || '').trim();
        if (!values.code) errors.code = 'Vui lòng nhập mã.';
        if (!values.name) errors.name = 'Vui lòng nhập tên.';
        if (store.catalog(key).some(r => fold(r.code).trim() === fold(values.code) && r.id !== record?.id)) errors.code = 'Mã danh mục đã tồn tại. Vui lòng chọn mã khác.';
        if (key === 'ca_lam_viec' && (!/^\d{2}:\d{2}$/.test(values.start || '') || !/^\d{2}:\d{2}$/.test(values.end || '') || values.start === values.end)) errors.end = 'Nhập giờ bắt đầu và kết thúc khác nhau (ca qua đêm được phép, ví dụ 22:00 – 06:00).';
        form.errors(errors);
        if (Object.keys(errors).length) return;
        store.transaction(() => {
          if (record) {
            const changes = [];
            [...baseFields, ...fields].forEach(f => {
              if (JSON.stringify(record[f.name]) !== JSON.stringify(values[f.name])) {
                changes.push({ field: f.label, from: record[f.name], to: values[f.name] });
              }
            });
            store.update(`catalogs.${key}`, record.id, values);
            store.logActivity({ module: modId, section: title, action: `Cập nhật danh mục ${values.code}`, detail: values.name, changes });
          } else {
            store.insert(`catalogs.${key}`, values);
            store.logActivity({ module: modId, section: title, action: `Thêm danh mục ${values.code}`, detail: values.name });
          }
        });
        view.close();
        ui.toast('Đã lưu danh mục.');
        table.refresh();
        opts.onChange?.();
      };
      if (record) {
        $('[data-delete]', view.el).onclick = async () => {
          if (store.isUsed(record.id, key)) {
            const ok = await ui.confirmDialog({ title: 'Danh mục đang được sử dụng', message: 'Mục này đã liên kết với dữ liệu khác. Bạn có thể ngừng sử dụng để giữ lịch sử.', confirmLabel: 'Ngừng sử dụng' });
            if (ok) {
              store.transaction(() => {
                store.update(`catalogs.${key}`, record.id, { active: false });
                store.logActivity({ module: modId, section: title, action: `Ngừng sử dụng ${record.code}`, detail: record.name, changes: [{ field: 'Trạng thái', from: true, to: false }] });
              });
              view.close();
              table.refresh();
              opts.onChange?.();
              ui.toast('Đã ngừng sử dụng danh mục.');
            }
            return;
          }
          if (await ui.confirmDialog({ title: 'Xoá danh mục', message: `Xoá “${record.name}”?`, confirmLabel: 'Xoá', danger: true })) {
            store.transaction(() => {
              store.remove(`catalogs.${key}`, record.id);
              store.logActivity({ module: modId, section: title, action: `Xoá danh mục ${record.code}`, detail: record.name });
            });
            view.close();
            table.refresh();
            opts.onChange?.();
            ui.toast('Đã xoá danh mục.');
          }
        };
      }
    }
    const table = ui.dataTable($('[data-catalog-table]', target), {
      rows: () => store.catalog(key),
      rowActions: ui.catalogRowActions(key, modId, title, edit, () => { table.refresh(); opts.onChange?.(); }),
      filename: `aceo-${key}.csv`,
      importSpec: opts.importSpec || catalogImportSpec(key, fields, modId),
      columns: [
        { key: 'code', label: 'Mã' },
        { key: 'name', label: 'Tên danh mục' },
        ...columns,
        { key: 'active', label: 'Trạng thái', value: r => (r.active !== false ? 'Đang sử dụng' : 'Ngừng sử dụng'), render: r => ui.badge(r.active !== false ? 'active' : 'inactive') },
        { key: 'note', label: 'Ghi chú' }
      ],
      filters: [{ key: 'active', label: 'Trạng thái', options: [{ value: 'yes', label: 'Đang sử dụng' }, { value: 'no', label: 'Ngừng sử dụng' }], test: (r, v) => (r.active !== false) === (v === 'yes') }],
      onRow: edit
    });
    $('[data-add]', target).onclick = () => edit();
    return table;
  };

  function smartPlaceholder(item) {
    if (item.placeholder) return item.placeholder;
    if (item.key === 'so_ngay_toi_thieu') return 'Số ngày tối thiểu';
    if (item.key === 'so_ngay_toi_da') return 'Số ngày tối đa';
    if (item.key === 'so_ngay_tu_dong_khong_duyet') return 'Số ngày tự động không duyệt';
    if (item.key === 'so_lan_toi_da_moi_thang') return 'Số lần tối đa';
    if (item.unit) return `Nhập số ${item.unit}`;
    return 'Nhập giá trị';
  }

  /**
   * 5.png card-based settings renderer (1 card or multi-card long page + optional sticky TOC + sticky unsaved bar + activity logging).
   */
  ui.settingsCardsPage = function ({ moduleId = activeModule, sections = [], showToc = false, focusId = '' } = {}) {
    const main = ui.main();
    if (!session.isHR) { main.innerHTML = ui.empty('Cần quyền HR / Quản trị'); return; }
    const sectionControllers = [];
    const dirtySections = new Set();

    main.innerHTML = `
      <div class="settings-layout${showToc ? ' with-toc' : ''}">
        <div class="settings-cards" data-cards></div>
        ${showToc ? `<aside class="settings-toc" aria-label="Mục lục cài đặt"><div class="toc-title">Mục lục nhanh</div><nav data-toc-links>${sections.map((s, i) => `<button type="button" class="toc-link${i === 0 ? ' active' : ''}" data-toc-id="${esc(s.id)}">${esc(s.title)}</button>`).join('')}</nav></aside>` : ''}
      </div>
      <div class="settings-sticky-bar" data-sticky-bar hidden>
        <span data-sticky-msg></span>
        <div class="actions">
          <button type="button" class="button small" data-sticky-discard>Huỷ thay đổi</button>
          <button type="button" class="button primary small btn-cap-nhat" data-sticky-save>CẬP NHẬT TẤT CẢ</button>
        </div>
      </div>
    `;

    const cardsWrap = $('[data-cards]', main);
    const stickyBar = $('[data-sticky-bar]', main);

    function updateStickyBar() {
      const n = dirtySections.size;
      stickyBar.hidden = n === 0;
      if (n > 0) $('[data-sticky-msg]', stickyBar).textContent = `Có ${n} thẻ cài đặt có thay đổi chưa lưu`;
    }

    sections.forEach(sec => {
      const items = arr(sec.items);
      const card = document.createElement('section');
      card.className = 'settings-card';
      card.id = `settings-card-${sec.id}`;
      card.dataset.cardId = sec.id;
      card.innerHTML = `
        <header class="settings-card-head">
          <h2>${esc(sec.title)}</h2>
          <span class="card-status" data-card-status></span>
        </header>
        <div class="settings-card-body" data-rows></div>
        <footer class="settings-card-foot">
          <button type="button" class="button primary btn-cap-nhat" data-card-save>CẬP NHẬT</button>
        </footer>
      `;
      cardsWrap.append(card);

      const rowsWrap = $('[data-rows]', card);
      const controls = new Map();
      const matrices = new Map();

      items.forEach(item => {
        const value = store.setting(`${sec.path}.${item.key}`, item.default);
        const row = document.createElement('div');
        row.className = `setting-row${item.dependsOn ? ' dependent' : ''}${item.control === 'matrix' ? ' matrix-row' : ''}`;
        row.dataset.setting = item.key;
        if (item.dependsOn) row.dataset.dependsOn = item.dependsOn;
        row.innerHTML = `
          <div class="setting-copy">
            <div class="setting-title">${esc(item.label)}</div>
            ${item.description ? `<p class="setting-desc">${esc(item.description)}</p>` : ''}
            ${item.example ? `<p class="setting-desc">VD: ${esc(item.example)}</p>` : ''}
          </div>
          <div class="setting-control"></div>
        `;
        rowsWrap.append(row);
        const controlEl = $('.setting-control', row);

        if (item.control === 'link') {
          controlEl.innerHTML = `<a class="setting-link" href="#/${esc(item.target)}">Thiết lập danh mục ${icon('chevron', 'xs')}</a>`;
          return;
        }
        if (item.control === 'matrix') {
          controlEl.innerHTML = '<button class="button small" type="button" data-add-limit>Thêm phạm vi</button>';
          const wrap = document.createElement('div');
          wrap.className = 'matrix-wrap';
          row.append(wrap);
          let rows = clone(arr(value));
          matrices.set(item.key, { get: () => rows, label: item.label });
          function renderMatrix() {
            wrap.innerHTML = `<table class="matrix-table"><thead><tr><th>Phạm vi áp dụng</th>${['Ngày', 'Tuần', 'Tháng', 'Năm'].map(x => `<th>${x} (giờ)</th>`).join('')}<th></th></tr></thead><tbody>${rows.map((r, i) => `<tr data-limit="${i}"><td><select data-scope aria-label="Phạm vi"><option value="Toàn hệ thống">Toàn công ty</option>${store.catalog('phong_ban').map(d => `<option value="${esc(d.id)}" ${r.pham_vi === d.id || r.pham_vi === d.name ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}${r.pham_vi && !['Toàn hệ thống', ...store.catalog('phong_ban').flatMap(d => [d.id, d.name])].includes(r.pham_vi) ? `<option selected value="${esc(r.pham_vi)}">${esc(r.pham_vi)}</option>` : ''}</select></td>${['ngay', 'tuan', 'thang', 'nam'].map(k => `<td><input type="number" min="0" step="0.25" value="${Number(r[k] || 0)}" data-limit-key="${k}" aria-label="Hạn mức ${k}"></td>`).join('')}<td><button class="icon-button" type="button" data-remove-limit aria-label="Xoá hạn mức">${icon('trash')}</button></td></tr>`).join('')}</tbody></table>`;
            $$('[data-limit]', wrap).forEach(tr => {
              const i = Number(tr.dataset.limit);
              const sel = $('[data-scope]', tr);
              sel.value = store.catalog('phong_ban').find(d => d.name === rows[i].pham_vi)?.id || rows[i].pham_vi;
              sel.onchange = e => { rows[i].pham_vi = e.target.value; markDirty(); };
              $$('[data-limit-key]', tr).forEach(inp => { inp.oninput = () => { rows[i][inp.dataset.limitKey] = inp.value === '' ? 0 : Number(inp.value); markDirty(); }; });
              $('[data-remove-limit]', tr).onclick = () => { rows.splice(i, 1); renderMatrix(); markDirty(); };
            });
          }
          renderMatrix();
          $('[data-add-limit]', controlEl).onclick = () => { rows.push({ pham_vi: 'Toàn hệ thống', ngay: 0, tuan: 0, thang: 0, nam: 0 }); renderMatrix(); markDirty(); };
          return;
        }
        if (item.control === 'toggle') {
          controlEl.innerHTML = `<label class="switch"><input type="checkbox" name="${esc(item.key)}" ${value ? 'checked' : ''} aria-label="${esc(item.label)}"><span class="switch-track"></span></label>`;
          const input = $('input', controlEl);
          controls.set(item.key, {
            item,
            get: () => input.checked,
            set: v => { input.checked = !!v; },
            validate: () => null
          });
          return;
        }
        const field = {
          ...item,
          name: item.key,
          type: item.control,
          label: item.label,
          full: true,
          min: item.min ?? 0,
          step: item.step ?? 1,
          placeholder: smartPlaceholder(item),
          required: item.control === 'number' && item.min > 0
        };
        if (item.key === 'nguoi_duoc_phep_tao_ho') {
          field.options = [{ value: 'all', label: 'Tất cả nhân sự' }, ...store.list('employees').filter(e => e.status !== 'nghi-viec').map(e => ({ value: e.id, label: `${e.code} · ${e.name}` }))];
        }
        const builder = ui.formBuilder(controlEl, [field], { [item.key]: value });
        $('.field-label', builder.el)?.remove();
        builder.el.style.display = 'block';
        controls.set(item.key, {
          item,
          builder,
          get: () => {
            const v = builder.values()[item.key];
            if (item.control === 'number' && v === '') return 0;
            return v;
          },
          set: v => builder.set(item.key, v),
          validate: () => {
            const errs = builder.validate();
            const val = builder.values()[item.key];
            const numVal = item.control === 'number' && val === '' ? 0 : val;
            if (item.control === 'number' && (!Number.isInteger(numVal) || numVal < (item.min ?? 0) || (item.max !== undefined && numVal > item.max))) {
              errs[item.key] = item.max !== undefined ? `Nhập số nguyên từ ${item.min ?? 0} đến ${item.max}.` : 'Nhập số nguyên không âm.';
            }
            builder.errors(errs);
            return Object.keys(errs).length ? errs[item.key] : null;
          }
        });
      });

      function updateDependencies() {
        const vals = Object.fromEntries([...controls].map(([k, c]) => [k, c.get()]));
        items.forEach(item => {
          const row = $$('[data-setting]', card).find(r => r.dataset.setting === item.key);
          if (!row) return;
          let disabled = Boolean(item.dependsOn && vals[item.dependsOn] === false);
          if (item.key === 'tinh_cong_theo_ngay_thuc_te' && (vals.chan_ngay_chua_phan_ca || vals.chan_ngay_nghi_tuan_le)) {
            disabled = true;
            controls.get(item.key)?.set(false);
          }
          row.classList.toggle('is-disabled', disabled);
          $$('input,select,textarea,button', row).forEach(el => { el.disabled = disabled; });
        });
      }

      function markDirty() {
        dirtySections.add(sec.id);
        $('[data-card-status]', card).innerHTML = '<span class="status-unsaved">Chưa lưu</span>';
        updateStickyBar();
      }

      function saveSection(silent = false) {
        let invalid = false;
        for (const [, ctrl] of controls) {
          if (ctrl.validate()) invalid = true;
        }
        for (const [, m] of matrices) {
          if (m.get().some(r => !r.pham_vi || ['ngay', 'tuan', 'thang', 'nam'].some(k => !Number.isFinite(Number(r[k])) || Number(r[k]) < 0))) {
            ui.toast(`Hạn mức ở "${sec.title}" phải là số không âm và có phạm vi.`, 'error');
            invalid = true;
          }
        }
        if (invalid) return false;
        const changes = [];
        store.transaction(() => {
          controls.forEach((ctrl, k) => {
            const prev = store.setting(`${sec.path}.${k}`, ctrl.item.default);
            const next = ctrl.get();
            if (JSON.stringify(prev) !== JSON.stringify(next)) {
              changes.push({ field: ctrl.item.label, from: prev, to: next });
            }
            store.saveSetting(`${sec.path}.${k}`, next);
          });
          matrices.forEach((m, k) => {
            const prev = store.setting(`${sec.path}.${k}`, []);
            const next = m.get();
            if (JSON.stringify(prev) !== JSON.stringify(next)) {
              changes.push({ field: m.label, from: `${arr(prev).length} dòng`, to: `${arr(next).length} dòng` });
            }
            store.saveSetting(`${sec.path}.${k}`, next);
          });
          if (changes.length) {
            store.logActivity({
              module: moduleId,
              section: sec.title,
              action: 'Cập nhật cài đặt',
              changes
            });
          }
        });
        dirtySections.delete(sec.id);
        $('[data-card-status]', card).innerHTML = '<span class="status-saved">Đã cập nhật</span>';
        updateStickyBar();
        if (!silent) ui.toast(changes.length ? `Đã cập nhật cài đặt ${sec.title}.` : `Đã lưu ${sec.title} (không có thay đổi).`);
        return true;
      }

      card.addEventListener('change', () => { markDirty(); updateDependencies(); });
      card.addEventListener('input', () => { markDirty(); });
      $('[data-card-save]', card).onclick = () => saveSection(false);
      updateDependencies();
      sectionControllers.push({ id: sec.id, save: saveSection });
    });

    if (showToc) {
      $$('[data-toc-id]', main).forEach(btn => {
        btn.onclick = () => {
          const target = $(`#settings-card-${btn.dataset.tocId}`, main);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          $$('[data-toc-id]', main).forEach(b => b.classList.toggle('active', b === btn));
        };
      });
    }

    $('[data-sticky-discard]', stickyBar).onclick = () => route();
    $('[data-sticky-save]', stickyBar).onclick = () => {
      let ok = true;
      sectionControllers.filter(c => dirtySections.has(c.id)).forEach(c => { if (!c.save(true)) ok = false; });
      if (ok) ui.toast('Đã cập nhật toàn bộ cài đặt.');
    };

    if (focusId) {
      setTimeout(() => {
        const target = $(`#settings-card-${focusId}`, main);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          target.classList.add('card-highlight');
          setTimeout(() => target.classList.remove('card-highlight'), 2200);
          $$('[data-toc-id]', main).forEach(b => b.classList.toggle('active', b.dataset.tocId === focusId));
        }
      }, 60);
    }
  };

  ui.settingsPage = function (defs) {
    if (Array.isArray(defs)) defs = { items: defs, title: 'Cài đặt chung', path: 'donTu' };
    ui.settingsCardsPage({
      moduleId: activeModule,
      sections: [{ id: defs.id || 'main', title: defs.title || 'Cài đặt chung', path: defs.path, items: defs.items }],
      showToc: false
    });
  };

  function getRailItems(module) {
    return typeof module?.rail === 'function' ? module.rail(HRM) : arr(module?.rail);
  }
  function getSettingsTree(module) {
    return typeof module?.settings?.tree === 'function' ? module.settings.tree(HRM) : arr(module?.settings?.tree);
  }

  function renderTopRightControls() {
    const count = store.list('requests').filter(r => session.canApprove(r)).length;
    const bell = $('#notification-button');
    if (bell) {
      bell.innerHTML = icon('bell') + (count ? `<span class="notification-count">${count}</span>` : '');
      bell.setAttribute('aria-label', `${count} đơn chờ bạn duyệt`);
      bell.title = count ? `${count} đơn chờ bạn duyệt` : 'Thông báo phê duyệt';
    }
    const userBtn = $('#user-button');
    if (userBtn) {
      userBtn.innerHTML = `<span class="avatar user-avatar">${esc(util.initials(session.employee.name))}</span><span class="user-identity"><strong>${esc(session.employee.name)}</strong><small>${esc(roleLabels[session.role])}</small></span>${icon('down', 'xs')}`;
      userBtn.title = `${session.employee.name} (${roleLabels[session.role]}) — Bấm để đổi tài khoản`;
    }
  }

  let navCollapsed = false;
  const openModules = new Set();

  function globalHeader() {
    return `<header class="global-header">
      <button type="button" class="icon-button nav-toggle" id="nav-toggle" aria-label="Thu/mở menu" aria-controls="${isSettingsMode ? 'settings-sidebar' : 'main-sidebar'}" aria-expanded="${window.innerWidth >= 900 && !navCollapsed}">${icon('menu')}</button>
      <img class="org-logo" src="assets/images/brand/logo-aceo.png" alt="ACEO">
      <strong class="org-name" title="${esc(store.data.company.name)}">${esc(store.data.company.name)}</strong>
      <form class="global-search" role="search"><input type="search" id="global-search-input" placeholder="Tìm kiếm chung…" aria-label="Tìm kiếm chung"><button type="submit" class="icon-button" aria-label="Tìm kiếm chung">${icon('search')}</button></form>
      <button type="button" class="icon-button header-help" id="header-help" aria-label="Hướng dẫn">${icon('help')}</button>
      <button type="button" class="icon-button" id="notification-button" aria-label="Đơn chờ duyệt"></button>
      <button type="button" class="avatar-trigger" id="user-button" aria-label="Tài khoản và đổi người đăng nhập" aria-haspopup="menu"></button>
    </header>`;
  }

  function bindGlobalHeader() {
    document.body.classList.toggle('nav-collapsed', navCollapsed);
    $('#nav-toggle').onclick = () => {
      if (window.innerWidth < 900) {
        const opened = document.body.classList.toggle('nav-drawer-open');
        $('#nav-toggle').setAttribute('aria-expanded', String(opened));
        if (opened) $('.rail button,.settings-sidebar a')?.focus();
      } else {
        navCollapsed = !navCollapsed;
        document.body.classList.toggle('nav-collapsed', navCollapsed);
        $('#nav-toggle').setAttribute('aria-expanded', String(!navCollapsed));
      }
      closeFlyout();
    };
    $('[data-nav-mask]').onclick = closeNavigation;
    $('.global-search').onsubmit = event => { event.preventDefault(); searchDialog($('#global-search-input').value); };
    $('#header-help').onclick = openHelpModal;
    $('#notification-button').onclick = e => { e.stopPropagation(); openNotificationsPopover(e.currentTarget); };
    $('#user-button').onclick = e => { e.stopPropagation(); openUserMenu(e.currentTarget); };
    renderTopRightControls();
  }

  function closeNavigation() {
    document.body.classList.remove('nav-drawer-open', 'settings-drawer-open');
    $('#nav-toggle')?.setAttribute('aria-expanded', String(window.innerWidth >= 900 && !navCollapsed));
  }

  function renderMainNavigation() {
    const nav = $('#rail-nav');
    if (!nav) return;
    const currentPath = `${activeModule}/${activeRelative.split('?')[0]}`;
    nav.innerHTML = [...modules.values()].map(module => {
      const selected = module.id === activeModule;
      const opened = openModules.has(module.id);
      const label = module.navLabel || ({ 'don-tu': 'Quản lý đơn từ', 'ho-so': 'Quản lý hồ sơ nhân sự', 'cham-cong': 'Quản lý chấm công', 'bang-luong': 'Quản lý bảng lương' })[module.id] || module.label;
      const items = [...getRailItems(module)];
      if (session.isHR && module.settings) items.push({ label: 'Cài đặt', icon: 'settings', path: module.settings.defaultPath });
      return `<div class="nav-module"><button type="button" class="nav-module-head${selected ? ' active' : ''}" data-module-toggle="${esc(module.id)}" aria-expanded="${opened}" aria-controls="nav-${esc(module.id)}" title="${esc(label)}">${icon(module.icon)}<span>${esc(label)}</span>${icon(opened ? 'up' : 'down', 'xs nav-chevron')}</button>
        <div class="nav-children" id="nav-${esc(module.id)}" ${opened ? '' : 'hidden'}>${items.map(item => {
          const current = currentPath === item.path || arr(item.match).some(prefix => currentPath === prefix || currentPath.startsWith(prefix + '/'));
          const count = typeof item.count === 'function' ? item.count() : item.count;
          const childLabel = item.id === 'danh-sach' ? (module.id === 'don-tu' ? 'Danh sách đơn từ' : 'Danh sách nhân sự') : item.label;
          return `<a class="nav-child${current ? ' active' : ''}" href="#/${esc(item.path)}" title="${esc(childLabel)}" ${current ? 'aria-current="page"' : ''}>${icon(item.icon, 'sm')}<span>${esc(childLabel)}</span>${count ? `<small class="nav-count">${esc(count)}</small>` : ''}</a>`;
        }).join('')}</div></div>`;
    }).join('');
    $$('[data-module-toggle]', nav).forEach(button => {
      button.onclick = () => {
        const id = button.dataset.moduleToggle;
        if (navCollapsed && window.innerWidth >= 900) {
          navCollapsed = false; document.body.classList.remove('nav-collapsed'); $('#nav-toggle').setAttribute('aria-expanded', 'true'); openModules.add(id);
        } else {
          openModules.has(id) ? openModules.delete(id) : openModules.add(id);
        }
        renderMainNavigation();
        $(`[data-module-toggle="${id}"]`, nav)?.focus();
      };
    });
  }

  function renderWorkspaceShell(module) {
    openModules.add(activeModule);
    $('#hrm-app').innerHTML = `
      <div class="app-shell">
        ${globalHeader()}
        <div class="sidebar-mask" data-nav-mask></div>
        <aside class="rail" id="main-sidebar" aria-label="Điều hướng phân hệ">
          <nav class="rail-nav" id="rail-nav"></nav>
          <div class="rail-footer"><button type="button" class="nav-child" id="rail-help" title="Hướng dẫn chạy thử">${icon('help')}<span>Hỗ trợ</span></button></div>
        </aside>
        <div class="workspace-shell">
          <div class="ws-header" aria-label="Tiêu đề và thao tác trang">
            <h1 class="ws-title" id="ws-title">${esc(module?.label || 'ACEO HRM')}</h1>
            <div class="ws-search"><input type="search" id="ws-search-input" placeholder="Tìm kiếm" aria-label="Tìm trong trang"><button type="button" class="ws-search-filter" id="ws-search-filter" title="Bộ lọc nâng cao" aria-label="Bộ lọc nâng cao">${icon('down', 'xs')}</button><button type="button" class="ws-search-submit" id="ws-search-submit" aria-label="Tìm kiếm">${icon('search')}</button></div>
            <span class="ws-total" id="ws-total" hidden></span>
            <div id="ws-add-wrap"></div>
          </div>
          <main id="main" class="ws-main" tabindex="-1"></main>
        </div>
      </div>`;
    renderMainNavigation();
    $('#rail-help').onclick = openHelpModal;
    bindGlobalHeader();
  }

  function renderSettingsShell(module) {
    const backPath = module?.settings?.backPath || `${activeModule}/danh-sach`;
    $('#hrm-app').innerHTML = `
      <div class="settings-mode-shell">
        ${globalHeader()}
        <div class="sidebar-mask" data-nav-mask></div>
        <aside class="settings-sidebar" id="settings-sidebar" aria-label="Menu cài đặt">
          <div class="settings-sidebar-top">
            <a class="settings-back" href="#/${esc(backPath)}">${icon('chevronLeft', 'xs')}<span>Quay lại phân hệ</span></a>
          </div>
          <nav class="settings-nav" id="settings-nav"></nav>
        </aside>
        <div class="settings-shell">
          <header class="settings-header">
            <h1 class="settings-module-title">CÀI ĐẶT · ${esc(module?.label || 'HRM')}</h1>
            ${session.isHR ? `<button type="button" class="activity-btn" data-activity-history>${icon('history', 'sm')}<span>Lịch sử hoạt động</span></button>` : ''}
          </header>
          <div class="settings-content-wrap">
            <main id="main" class="settings-main" tabindex="-1"></main>
          </div>
        </div>
      </div>
    `;
    renderSettingsTreeOnly(module);
    if ($('[data-activity-history]')) $('[data-activity-history]').onclick = () => ui.openActivityDrawer(activeModule);
    bindGlobalHeader();
  }

  function renderSettingsTreeOnly(module) {
    const nav = $('#settings-nav');
    if (!nav) return;
    const tree = getSettingsTree(module);
    const currentHash = `#/${activeModule}/${activeRelative.split('?')[0]}`;
    const registry = [];
    let idx = 0;
    const allowed = item => !item.hrOnly || session.isHR;
    const isSelected = item => (item.path && currentHash === `#/${item.path}`) || arr(item.children).some(isSelected);
    function renderNode(item, isTreeChild = false) {
      if (!allowed(item)) return '';
      const i = idx++;
      registry[i] = item;
      const children = arr(item.children).filter(allowed);
      const key = `set:${activeModule}:${item.id || item.label}`;
      const isFlyout = item.flyout === true;
      const expanded = expandedBranches.has(key) ? expandedBranches.get(key) : item.expanded !== false;
      let html = '';
      if (children.length && isFlyout) {
        html = `<button type="button" class="set-row set-flyout-trigger${isSelected(item) ? ' active' : ''}" title="${esc(item.label)}" data-set-fly="${i}" aria-expanded="false"><span>${esc(item.label)}</span>${icon('chevron', 'xs set-chev')}</button>`;
      } else if (children.length) {
        html = `<button type="button" class="set-group-head" data-set-branch="${i}" aria-expanded="${expanded}">${item.icon ? icon(item.icon) : ''}<span>${esc(item.label)}</span>${icon(expanded ? 'down' : 'chevron', 'xs set-chev')}</button>`;
        if (expanded) html += `<div class="set-tree">${children.map(c => renderNode(c, true)).join('')}</div>`;
      } else {
        const active = item.path && (currentHash === `#/${item.path}` || (item.matchPrefix && currentHash.startsWith(`#/${item.matchPrefix}`)));
        html = `<a class="set-row${active ? ' active' : ''}" title="${esc(item.label)}" href="#/${esc(item.path)}"><span>${esc(item.label)}</span></a>`;
      }
      return `<div class="${isTreeChild ? 'set-tree-item' : 'set-group'}">${html}</div>`;
    }
    nav.innerHTML = tree.map(n => renderNode(n, false)).join('');
    $$('[data-set-branch]', nav).forEach(btn => {
      const item = registry[Number(btn.dataset.setBranch)];
      const key = `set:${activeModule}:${item.id || item.label}`;
      btn.onclick = () => {
        expandedBranches.set(key, btn.getAttribute('aria-expanded') !== 'true');
        closeFlyout();
        renderSettingsTreeOnly(module);
      };
    });
    bindSettingsFlyouts(registry);
  }

  function bindSettingsFlyouts(registry) {
    const nav = $('#settings-nav');
    if (!nav) return;
    $$('[data-set-fly]', nav).forEach(btn => {
      const item = registry[Number(btn.dataset.setFly)];
      btn.onclick = e => {
        e.stopPropagation();
        if (btn.classList.contains('fly-active')) closeFlyout();
        else openFlyout(item, btn);
      };
      btn.onpointerenter = e => { if (e.pointerType !== 'touch' && window.innerWidth >= 900) openFlyout(item, btn); };
      btn.onpointerleave = () => { if (window.innerWidth >= 900) flyTimer = setTimeout(closeFlyout, 200); };
    });
  }

  function openNotificationsPopover(trigger) {
    const pending = store.list('requests').filter(r => session.canApprove(r));
    const pop = openPopover(trigger, `
      <div class="popover-title">Đơn chờ bạn duyệt (${pending.length})</div>
      <div class="notif-list">
        ${pending.slice(0, 8).map(r => {
          const emp = store.get('employees', r.employeeId);
          const { steps, index, step } = currentRequestStep(r);
          return `<button type="button" class="notif-item" data-notif-req="${esc(r.id)}">
            ${avatar(emp)}
            <div>
              <strong>${esc(r.code)} · ${esc(emp?.name || 'Nhân viên')}</strong>
              <small>${esc(HRM.donTu?.types?.[r.type]?.short || r.type)}${steps.length > 1 ? ` · Bước ${index + 1}/${steps.length} (${esc(step.label)})` : ''}</small>
            </div>
          </button>`;
        }).join('') || '<p class="muted small" style="padding:14px 12px;margin:0">Không có đơn nào chờ bạn duyệt.</p>'}
      </div>
      <div class="popover-foot">
        <a href="#/don-tu/danh-sach?tab=can-duyet" data-notif-all>Xem danh sách chờ duyệt ›</a>
      </div>
    `, { width: 320, align: 'right' });
    $$('[data-notif-req]', pop).forEach(btn => {
      btn.onclick = () => {
        closePopovers();
        if (HRM.donTu?.detailDrawer) HRM.donTu.detailDrawer(btn.dataset.notifReq);
        else HRM.navigate(`don-tu/chi-tiet/${btn.dataset.notifReq}`);
      };
    });
    $('[data-notif-all]', pop).onclick = () => closePopovers();
  }

  function openUserMenu(trigger) {
    const pop = openPopover(trigger, `
      <div class="cell-person" style="padding:4px 0 10px">${avatar(session.employee, true)}<div><strong>${esc(session.employee.name)}</strong><small>${esc(session.employee.email || session.employee.code)} · ${esc(roleLabels[session.role])}</small></div></div>
      <div class="menu-label">ĐỔI NGƯỜI ĐANG ĐĂNG NHẬP</div>
      <p class="small muted" style="margin:0 0 10px">Mô phỏng vai trò để thử quy trình duyệt nhiều bước & phân quyền.</p>
      <div class="field">
        <label class="field-label" for="session-employee">Nhân viên</label>
        <select id="session-employee">${store.list('employees').filter(e => e.status !== 'nghi-viec').map(e => `<option value="${esc(e.id)}" ${e.id === session.employeeId ? 'selected' : ''}>${esc(e.code)} · ${esc(e.name)}</option>`).join('')}</select>
      </div>
      <div class="radio-options" style="margin-top:6px">
        ${Object.entries(roleLabels).map(([key, label]) => `<label><input type="radio" name="session-role" value="${key}" ${session.role === key ? 'checked' : ''}>${label}</label>`).join('')}
      </div>
      <button class="button primary" data-switch style="width:100%;margin-top:8px">Đăng nhập vai trò này</button>
      <hr class="section-divider" style="margin:14px 0">
      <button class="button" data-reset style="width:100%">${icon('refresh')}Khôi phục dữ liệu mẫu</button>
    `, { width: 320, align: 'right', className: 'user-menu-pop' });
    $('[data-switch]', pop).onclick = () => {
      session.switch($('#session-employee', pop).value, $('input[name=session-role]:checked', pop).value);
      ui.toast(`Đang đăng nhập: ${session.employee.name} · ${roleLabels[session.role]}`);
    };
    $('[data-reset]', pop).onclick = async () => {
      closePopovers();
      if (await ui.confirmDialog({ title: 'Khôi phục dữ liệu mẫu', message: 'Toàn bộ thay đổi đang lưu trong trình duyệt sẽ được thay bằng dữ liệu mẫu.', confirmLabel: 'Khôi phục', danger: true })) {
        store.reset();
        ui.closeAll();
        route();
        ui.toast('Đã khôi phục dữ liệu mẫu.');
      }
    };
  }

  function openHelpModal() {
    const view = ui.modal({
      size: 'md',
      rememberMax: false,
      title: 'Không gian chạy thử ACEO HRM',
      subtitle: 'Dữ liệu lưu cục bộ trên trình duyệt của bạn',
      content: `
        <div class="help-body">
          <p><strong>Chuyển phân hệ:</strong> Chọn phân hệ trên menu trái để chuyển giữa <em>Đơn từ</em> và <em>Hồ sơ nhân sự</em>.</p>
          <p><strong>Thử quy trình duyệt & phân quyền:</strong> Bấm ảnh đại diện góc trên phải để đổi nhân viên hoặc vai trò (Nhân viên / Quản lý / HR).</p>
          <p><strong>Cài đặt phân hệ:</strong> Khi đăng nhập quyền HR, bấm mục <em>Cài đặt</em> ở menu trái để thiết lập loại đơn, danh mục, quy trình duyệt nhiều bước và đối tượng hồ sơ.</p>
          <p><strong>Phím tắt:</strong> Nhấn <kbd>⌘K</kbd> / <kbd>Ctrl+K</kbd> để tìm nhanh ở mọi màn hình, <kbd>F</kbd> để phóng to / thu nhỏ popup.</p>
        </div>
      `,
      footer: '<button type="button" class="button primary" data-help-close>Đã hiểu</button>'
    });
    $('[data-help-close]', view.el).onclick = view.close;
  }

  function searchDialog(initialQuery = '') {
    const view = ui.modal({
      size: 'md',
      rememberMax: false,
      title: 'Tìm kiếm nhanh',
      content: `<label class="input-search" style="width:100%">${icon('search')}<input type="search" data-global-query style="width:100%" value="${esc(initialQuery)}" placeholder="Nhập tên, mã nhân viên hoặc mã đơn…" aria-label="Từ khoá tìm kiếm"></label><div data-global-results></div>`
    });
    const input = $('[data-global-query]', view.el), result = $('[data-global-results]', view.el);
    function search() {
      const q = fold(input.value.trim());
      const canSeeEmp = e => (HRM.hoSo?.canSeeEmployee ? HRM.hoSo.canSeeEmployee(e) : (session.isHR || e.id === session.employeeId || (session.isManager && (e.departmentId === session.employee.departmentId || e.managerId === session.employeeId))));
      const employees = store.list('employees').filter(e => canSeeEmp(e) && fold(`${e.code} ${e.name}`).includes(q)).slice(0, 6);
      const requests = store.list('requests').filter(r => session.canSee(r) && fold(`${r.code} ${store.get('employees', r.employeeId)?.name} ${r.description}`).includes(q)).slice(0, 8);
      result.innerHTML = `<div class="search-heading">NHÂN VIÊN</div>${employees.map(e => `<a class="search-result" href="#/ho-so/chi-tiet/${esc(e.id)}">${avatar(e)}<span>${esc(e.name)}<small>${esc(e.code)} · ${esc(store.catalog('phong_ban').find(d => d.id === e.departmentId)?.name || '')}</small></span></a>`).join('')}<div class="search-heading">ĐƠN TỪ</div>${requests.map(r => `<a class="search-result" href="#/don-tu/chi-tiet/${esc(r.id)}">${icon('file')}<span>${esc(r.code)} · ${esc(store.get('employees', r.employeeId)?.name)}<small>${esc(r.description || 'Xem chi tiết')}</small></span>${ui.badge(r.status)}</a>`).join('')}${!employees.length && !requests.length ? ui.emptyInline('Không tìm thấy kết quả nào') : ''}`;
      $$('a', result).forEach(a => { a.onclick = view.close; });
    }
    input.oninput = search;
    search();
    input.focus();
  }

  function refreshNavigation() {
    if (!booted) return;
    renderTopRightControls();
    const module = modules.get(activeModule);
    if (!module) return;
    if (isSettingsMode) {
      renderSettingsTreeOnly(module);
    } else {
      renderMainNavigation();
    }
  }

  function route() {
    if (!booted) return;
    let rawHash;
    try { rawHash = decodeURIComponent(location.hash.replace(/^#\/?/, '')); } catch (_) { rawHash = ''; }
    if (!rawHash) { location.replace('#/don-tu/danh-sach'); return; }
    ui.closeAll();
    closeNavigation();

    const [pathOnly, queryStr = ''] = rawHash.split('?');
    const parts = pathOnly.split('/').filter(Boolean);
    activeModule = parts.shift() || 'don-tu';
    const module = modules.get(activeModule);
    const defaultRel = module?.defaultRoute ? module.defaultRoute.replace(`${activeModule}/`, '') : 'danh-sach';
    const relPath = parts.join('/') || defaultRel;
    activeRelative = queryStr ? `${relPath}?${queryStr}` : relPath;
    const query = new URLSearchParams(queryStr);

    isSettingsMode = relPath === 'cai-dat' || relPath.startsWith('cai-dat/');
    document.body.classList.toggle('in-settings', isSettingsMode);

    if (isSettingsMode) renderSettingsShell(module);
    else renderWorkspaceShell(module);

    let matched = false;
    if (module) {
      for (const [pattern, handler] of Object.entries(module.routes || {})) {
        const p = pattern.split('/'), r = relPath.split('/');
        if (p.length !== r.length || p.some((v, i) => !v.startsWith(':') && v !== r[i])) continue;
        const params = {};
        p.forEach((v, i) => { if (v.startsWith(':')) params[v.slice(1)] = r[i]; });
        try {
          handler({ params, query, container: ui.main(), hrm: HRM });
        } catch (error) {
          console.error(error);
          ui.main().innerHTML = ui.empty('Không mở được màn hình', 'Dữ liệu không đầy đủ. Hãy thử mở lại hoặc khôi phục dữ liệu mẫu.');
        }
        matched = true;
        break;
      }
    }
    if (!matched) {
      ui.setHeader({ title: module?.label || 'Không tìm thấy trang' });
      ui.main().innerHTML = `<div class="ws-content-pad"><div class="panel">${ui.empty('Không tìm thấy trang', 'Chọn một chức năng trong thanh điều hướng.')}</div></div>`;
    }
    const dialogs = $$('.record-popup');
    (dialogs[dialogs.length - 1] || ui.main())?.focus({ preventScroll: true });
    window.scrollTo?.({ top: 0, behavior: 'instant' });
  }

  const HRM = window.HRM = {
    registerModule(module) {
      if (!module?.id) return;
      modules.set(module.id, module);
      if (booted) {
        if (activeModule === module.id) route();
        else refreshNavigation();
      }
    },
    store, ui, util, session, modules,
    refresh: () => refreshNavigation(),
    navigate: path => { location.hash = `#/${path}`; },
    replace: path => { location.replace(`#/${path}`); },
    route
  };

  function boot() {
    if (booted || !$('#hrm-app')) return;
    booted = true;
    document.addEventListener('click', e => {
      if (!e.target.closest('#hrm-flyout,[data-set-fly]')) closeFlyout();
      if (!e.target.closest('.hrm-popover,#user-button,#notification-button,#ws-plus-btn,[data-ws-cols-toggle],[data-ws-year],[data-ws-quick],[data-ws-tags],[data-bulk-tag]')) closePopovers();
      if (e.target.closest('#settings-nav a,.nav-child[href]')) closeNavigation();
    });
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchDialog(); }
      if (e.key === 'Escape') { closeFlyout(); closePopovers(); if (document.body.classList.contains('nav-drawer-open')) { closeNavigation(); $('#nav-toggle')?.focus(); } }
    });
    window.addEventListener('hashchange', route);
    window.addEventListener('resize', () => { closeFlyout(); closePopovers(); closeNavigation(); });
    store.onChange(() => refreshNavigation());
    route();
    if (storageError) ui.toast('Trình duyệt không cho lưu dữ liệu. Thay đổi chỉ giữ trong phiên này.', 'error');
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else setTimeout(boot, 0);
  }
})(window);
