/**
 * ACEO HRM · Bảng lương engine (pha 2: lương tháng + công nhật). Dữ liệu + tính lương, không có giao diện.
 * Hợp đồng API: docs/hrm-app/CONTRACT-BL.md. Dựa trên HRM.chamCong (cham-cong-engine.js).
 * Collections: payrollSheets, payslipThreads. Catalog: khoi_luong. Settings: bangLuong.params | templates | lockedMonths.
 * Tham số mặc định năm 2026: NĐ 293/2025 (lương tối thiểu vùng), NĐ 161/2026 (lương cơ sở 2.530.000 từ 01/07/2026),
 * NQ 110/2025/UBTVQH15 (giảm trừ 15,5tr/6,2tr), Luật 109/2025/QH15 (biểu thuế 5 bậc). Lưu theo ngày hiệu lực, sửa được.
 */
(function (window) {
  'use strict';
  const H = window.HRM;
  if (!H || !H.store) return;
  const { store, util: u, session } = H;
  const CC = () => H.chamCong;
  const arr = v => (Array.isArray(v) ? v : []);
  const clone = v => JSON.parse(JSON.stringify(v));
  const R = v => Math.round(Number(v) || 0);
  const r2 = v => Math.round((Number(v) || 0) * 100) / 100;
  const vn = v => Number(v || 0).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  const fm = m => String(m).split('-').reverse().join('/');
  const log = (section, action, detail = '') => { try { store.logActivity({ module: 'bang-luong', section, action, detail }); } catch (_) { /* ignore */ } };
  const person = id => store.get('employees', id);

  const BASE_PARAMS = {
    minWage: { I: 5310000, II: 4730000, III: 4140000, IV: 3700000 }, baseWage: 2340000,
    rates: { bxNV: 0.08, byNV: 0.015, btNV: 0.01, bxDN: 0.175, byDN: 0.03, btDN: 0.01, kpcd: 0.02 }, capMultiplier: 20,
    gtSelf: 15500000, gtDependent: 6200000, brackets: [[10000000, 0.05], [30000000, 0.1], [60000000, 0.2], [100000000, 0.3], [null, 0.35]],
    ot: { d150: 1.5, d200: 2, d300: 3, night: 0.3, nightOtExtra: 0.2 }, mealCap: 730000, flatRate: 0.1, flatThreshold: 2000000
  };
  const DEFAULT_PARAMS = [
    { from: '2026-01-01', ...clone(BASE_PARAMS), note: 'Lương tối thiểu vùng NĐ 293/2025; giảm trừ NQ 110/2025; biểu thuế 5 bậc Luật 109/2025/QH15' },
    { from: '2026-07-01', ...clone(BASE_PARAMS), baseWage: 2530000, note: 'Lương cơ sở 2.530.000 theo NĐ 161/2026 (trần BHXH, BHYT 50.600.000)' }
  ];
  const FORM_KIND = { HTL01: 'thang', HTL02: 'thang', HTL03: 'thang', HTL04: 'thang', HTL05: 'cong-nhat' };
  const TEMPLATE_KINDS = { thang: 'Lương tháng', 'cong-nhat': 'Lương công nhật' };
  const STATUSES = { nhap: 'Nháp', 'da-tinh': 'Đã tính', 'cho-duyet': 'Chờ duyệt', 'tu-choi': 'Từ chối', 'da-duyet': 'Đã duyệt', 'da-chi': 'Đã chi' };
  const COLUMNS = [
    { key: 'standard', label: 'Công chuẩn', group: 'cong' }, { key: 'paidDays', label: 'Công hưởng lương', group: 'cong' },
    { key: 'salary', label: 'Lương theo công', group: 'thu-nhap' }, { key: 'ot', label: 'Làm thêm', group: 'thu-nhap' }, { key: 'night', label: 'Phụ trội làm đêm', group: 'thu-nhap' },
    { key: 'allowance', label: 'Phụ cấp', group: 'thu-nhap' }, { key: 'chuyenCan', label: 'Chuyên cần', group: 'thu-nhap' }, { key: 'bonus', label: 'Thưởng', group: 'thu-nhap' },
    { key: 'variable', label: 'Lương biến đổi', group: 'thu-nhap' }, { key: 'retro', label: 'Truy lĩnh/thu', group: 'thu-nhap' },
    { key: 'gross', label: 'Tổng thu nhập', group: 'thu-nhap' },
    { key: 'insNV', label: 'BH người lao động', group: 'khau-tru' }, { key: 'tax', label: 'Thuế TNCN', group: 'khau-tru' }, { key: 'advance', label: 'Tạm ứng', group: 'khau-tru' }, { key: 'deductOther', label: 'Khấu trừ khác', group: 'khau-tru' },
    { key: 'net', label: 'Thực lĩnh', group: 'thuc-linh' },
    { key: 'insDN', label: 'BH, KPCĐ doanh nghiệp', group: 'doanh-nghiep' }, { key: 'employerCost', label: 'Tổng chi phí', group: 'doanh-nghiep' }
  ];
  const RELATIONS = { con: 'Con', 'vo-chong': 'Vợ/chồng', 'cha-me': 'Cha/mẹ', khac: 'Khác' };

  /* ---------- migrate dữ liệu cũ ---------- */
  function migrateV3() {
    const saved = store.setting('bangLuong.templates');
    if (Array.isArray(saved) && saved.length) return;
    store.transaction(() => { store.saveSetting('bangLuong.templates', buildInitialTemplates(saved)); });
  }
  function migrateV2() {
    if (Number(store.setting('bangLuong.seedVersion', 0)) >= 2) return;
    const seed = window.HRM_SEED || {};
    store.transaction(() => {
      arr(seed.contracts).forEach(src => { const row = store.get('contracts', src.id); if (row) ['kpiTarget', 'commissionRate', 'pieceRate', 'pieceMode'].forEach(f => { if (row[f] === undefined && src[f] !== undefined) row[f] = src[f]; }); });
      if (!store.list('payResults').length) arr(seed.payResults).forEach(r => store.list('payResults').push(clone(r)));
      if (!store.list('pieceJobs').length) arr(seed.pieceJobs).forEach(r => store.list('pieceJobs').push(clone(r)));
      arr(seed.requests).filter(r => r.type === 'tam-ung').forEach(r => { if (!store.get('requests', r.id)) store.list('requests').push(clone(r)); });
      store.saveSetting('bangLuong.seedVersion', 2);
    });
  }
  function migrate() {
    if (Number(store.setting('bangLuong.seedVersion', 0)) >= 1) return;
    const seed = window.HRM_SEED || {}, cats = seed.catalogs || {};
    store.transaction(() => {
      const patch = (k, fields) => { const list = store.catalog(k); arr(cats[k]).forEach(src => { const row = list.find(x => x.id === src.id); if (row) fields.forEach(f => { if (row[f] === undefined && src[f] !== undefined) row[f] = clone(src[f]); }); else list.push(clone(src)); }); };
      patch('noi_lam_viec', ['region']);
      patch('loai_phu_cap', ['calcMethod', 'taxExemptCap']);
      if (!store.catalog('khoi_luong').length) arr(cats.khoi_luong).forEach(b => store.catalog('khoi_luong').push(clone(b)));
      arr(seed.employees).forEach(src => { const row = store.get('employees', src.id); if (row) ['taxCode', 'bhxhNo', 'bankName', 'bankAccount', 'commit08', 'dependents'].forEach(f => { if (row[f] === undefined && src[f] !== undefined) row[f] = clone(src[f]); }); });
      arr(seed.contracts).forEach(src => {
        const row = store.get('contracts', src.id);
        if (!row) return;
        if (row.appendices === undefined && src.appendices) row.appendices = clone(src.appendices);
        if (src.dailyRate && row.dailyRate === undefined) row.dailyRate = src.dailyRate;
        arr(src.allowances).filter(a => a.typeId === 'PC07').forEach(a => { row.allowances = arr(row.allowances); if (!row.allowances.some(x => x.typeId === 'PC07')) row.allowances.push(clone(a)); });
      });
      arr(seed.decisions).filter(d => ['QD013', 'QD014'].includes(d.id)).forEach(d => { if (!store.get('decisions', d.id)) store.list('decisions').push(clone(d)); });
      if (!arr(store.setting('bangLuong.params')).length) store.saveSetting('bangLuong.params', clone(DEFAULT_PARAMS));
      store.saveSetting('bangLuong.seedVersion', 1);
    });
  }

  /* ---------- tham số, cấu hình ---------- */
  const paramVersions = () => (arr(store.setting('bangLuong.params')).length ? arr(store.setting('bangLuong.params')) : DEFAULT_PARAMS).slice().sort((a, b) => String(b.from).localeCompare(String(a.from)));
  function params(date) {
    const d = date || u.today(), list = paramVersions();
    const v = list.find(x => x.from <= d) || list[list.length - 1];
    return { ...clone(BASE_PARAMS), ...clone(v), rates: { ...BASE_PARAMS.rates, ...(v.rates || {}) }, minWage: { ...BASE_PARAMS.minWage, ...(v.minWage || {}) }, ot: { ...BASE_PARAMS.ot, ...(v.ot || {}) } };
  }
  function saveParams(version = {}) {
    if (!session.isHR) throw new Error('Chỉ HCNS được sửa tham số.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(version.from || '')) throw new Error('Nhập ngày hiệu lực.');
    const b = arr(version.brackets);
    if (!b.length || b.some((x, i) => !(Number(x[1]) >= 0 && Number(x[1]) < 1) || (i < b.length - 1 && !(Number(x[0]) > 0)))) throw new Error('Biểu thuế không hợp lệ: mỗi bậc cần ngưỡng (trừ bậc cuối) và thuế suất từ 0 đến 1.');
    const list = paramVersions().filter(x => x.from !== version.from);
    store.transaction(() => { store.saveSetting('bangLuong.params', [...list, clone(version)]); log('Tham số pháp lý', 'Lưu tham số', `Hiệu lực từ ${u.date(version.from)}`); });
    return params(version.from);
  }
  function removeParams(from) {
    if (!session.isHR) throw new Error('Chỉ HCNS được sửa tham số.');
    const list = paramVersions().filter(x => x.from !== from);
    if (!list.length) throw new Error('Phải giữ ít nhất một phiên bản tham số.');
    store.transaction(() => { store.saveSetting('bangLuong.params', list); log('Tham số pháp lý', 'Xoá phiên bản tham số', u.date(from)); });
    return true;
  }
  const regionOf = employeeId => store.catalog('noi_lam_viec').find(w => w.id === person(employeeId)?.workplaceId)?.region || 'I';
  const blocks = () => store.catalog('khoi_luong').filter(b => b.active !== false);
  const blockFor = employeeId => { const e = person(employeeId); return blocks().find(b => arr(b.departmentIds).includes(e?.departmentId)) || blocks()[0] || null; };
  function saveBlock(obj = {}) {
    if (!session.isHR) throw new Error('Chỉ HCNS được sửa khối lương.');
    if (!String(obj.name || '').trim()) throw new Error('Nhập tên khối.');
    const flow = arr(obj.approvalFlow).filter(s => s.employeeId);
    if (!flow.length) throw new Error('Cần ít nhất một bước duyệt.');
    const data = { ...obj, name: String(obj.name).trim(), departmentIds: arr(obj.departmentIds), approvalFlow: flow.map(s => ({ label: String(s.label || '').trim() || 'Duyệt', employeeId: s.employeeId })), active: obj.active !== false };
    let rec;
    store.transaction(() => {
      rec = obj.id && store.get('catalogs.khoi_luong', obj.id) ? store.update('catalogs.khoi_luong', obj.id, data) : store.insert('catalogs.khoi_luong', { ...data, id: `KL${Date.now().toString(36).toUpperCase()}`, code: obj.code || `K${Date.now().toString(36).toUpperCase()}` });
      log('Khối & quy trình duyệt', obj.id ? 'Sửa khối' : 'Thêm khối', rec.name);
    });
    return rec;
  }
  /* ---------- mẫu bảng lương (danh sách + tương thích API cũ) ---------- */
  const kindLabel = kind => TEMPLATE_KINDS[kind] || kind || 'Lương tháng';
  function buildInitialTemplates(saved) {
    const old = saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
    return [
      { id: 'TPL-THANG', name: 'Mẫu lương tháng', kind: 'thang', blockIds: [], isDefault: true, hidden: arr(old.thang?.hidden), custom: clone(arr(old.thang?.custom)) },
      { id: 'TPL-CONG-NHAT', name: 'Mẫu lương công nhật', kind: 'cong-nhat', blockIds: [], isDefault: true, hidden: old['cong-nhat'] && Array.isArray(old['cong-nhat'].hidden) ? arr(old['cong-nhat'].hidden) : ['standard'], custom: clone(arr(old['cong-nhat']?.custom)) }
    ];
  }
  function readTemplatesRaw() {
    const saved = store.setting('bangLuong.templates');
    const list = Array.isArray(saved) && saved.length ? clone(saved) : buildInitialTemplates(saved);
    ['thang', 'cong-nhat'].forEach(kind => {
      const ofKind = list.filter(t => t.kind === kind);
      if (!ofKind.length) list.push(buildInitialTemplates({})[kind === 'cong-nhat' ? 1 : 0]);
      else if (!ofKind.some(t => t.isDefault)) ofKind[0].isDefault = true;
      else {
        let seen = false;
        ofKind.forEach(t => { if (t.isDefault) { if (seen) t.isDefault = false; else seen = true; } });
      }
    });
    return list;
  }
  function hydrateTemplate(raw) {
    if (!raw) return null;
    const hidden = arr(raw.hidden).filter(k => k !== 'net');
    return {
      id: raw.id, name: String(raw.name || '').trim() || kindLabel(raw.kind),
      kind: raw.kind === 'cong-nhat' ? 'cong-nhat' : 'thang',
      blockIds: [...new Set(arr(raw.blockIds).filter(Boolean))],
      isDefault: !!raw.isDefault, hidden,
      columns: COLUMNS.map(c => ({ key: c.key, label: c.label, group: c.group, visible: c.key === 'net' || !hidden.includes(c.key) })),
      custom: clone(arr(raw.custom))
    };
  }
  function templateList() { return readTemplatesRaw().map(hydrateTemplate); }
  function templateById(id) { return id ? templateList().find(t => t.id === id) || null : null; }
  function resolveTemplate(kind = 'thang', blockId = null) {
    const k = kind === 'cong-nhat' ? 'cong-nhat' : 'thang';
    const list = templateList().filter(t => t.kind === k);
    if (blockId) {
      const byBlock = list.find(t => arr(t.blockIds).includes(blockId));
      if (byBlock) return byBlock;
    }
    return list.find(t => t.isDefault) || list[0] || hydrateTemplate(buildInitialTemplates({})[k === 'cong-nhat' ? 1 : 0]);
  }
  function templateForLine(sheetOrLine, maybeLine) {
    const isPair = maybeLine !== undefined;
    const sheetObj = isPair ? sheetOrLine : null;
    const line = isPair ? maybeLine : sheetOrLine;
    if (sheetObj && ['da-duyet', 'da-chi'].includes(sheetObj.status) && line?.templateId) {
      const exact = templateById(line.templateId);
      if (exact) return exact;
    }
    const kind = line?.kind || 'thang';
    const blockId = sheetObj?.blockId || line?.blockId || (line?.employeeId ? blockFor(line.employeeId)?.id : null);
    return resolveTemplate(kind, blockId);
  }
  function templates() {
    const out = {};
    ['thang', 'cong-nhat'].forEach(kind => { out[kind] = resolveTemplate(kind, null); });
    return out;
  }
  function normalizeCustomCols(customList) {
    return arr(customList).map((c, i) => {
      const kind = c.kind === 'khau-tru' ? 'khau-tru' : 'thu-nhap';
      return {
        key: c.key || `c_${Date.now().toString(36)}${i}`,
        label: String(c.label || '').trim(),
        kind,
        taxable: kind === 'thu-nhap' && c.taxable !== false,
        insurance: kind === 'thu-nhap' && !!c.insurance,
        formula: String(c.formula || '').trim()
      };
    }).filter(c => c.label);
  }
  function assertTemplateMeta(list, { id = null, name, kind, blockIds }) {
    const cleanName = String(name || '').trim();
    if (!cleanName) throw new Error('Nhập tên mẫu bảng lương.');
    if (list.some(t => t.id !== id && u.fold(t.name) === u.fold(cleanName))) throw new Error('Tên mẫu bảng lương đã tồn tại.');
    const validBlocks = new Set(blocks().map(b => b.id));
    const cleanBlocks = [...new Set(arr(blockIds).filter(b => validBlocks.has(b)))];
    const conflict = list.find(t => t.id !== id && t.kind === kind && arr(t.blockIds).some(b => cleanBlocks.includes(b)));
    if (conflict) {
      const bId = cleanBlocks.find(b => arr(conflict.blockIds).includes(b));
      const bName = blocks().find(b => b.id === bId)?.name || bId;
      throw new Error(`Khối “${bName}” đã áp dụng mẫu “${conflict.name}” (${kindLabel(kind)}). Hãy gỡ khối khỏi mẫu cũ trước.`);
    }
    return { cleanName, cleanBlocks };
  }
  function createTemplate(cfg = {}) {
    if (!session.isHR) throw new Error('Chỉ HCNS được tạo mẫu bảng lương.');
    const list = readTemplatesRaw();
    const src = cfg.copyFromId ? list.find(t => t.id === cfg.copyFromId) : null;
    if (cfg.copyFromId && !src) throw new Error('Không tìm thấy mẫu nguồn để sao chép.');
    const kind = (cfg.kind || src?.kind) === 'cong-nhat' ? 'cong-nhat' : 'thang';
    const { cleanName, cleanBlocks } = assertTemplateMeta(list, { name: cfg.name, kind, blockIds: cfg.blockIds });
    let hidden, custom;
    if (src) {
      hidden = arr(src.hidden).filter(k => k !== 'net');
      custom = clone(arr(src.custom));
    } else {
      hidden = Array.isArray(cfg.columns) ? arr(cfg.columns).filter(c => c.visible === false && c.key !== 'net').map(c => c.key) : Array.isArray(cfg.hidden) ? arr(cfg.hidden).filter(k => k !== 'net') : (kind === 'cong-nhat' ? ['standard'] : []);
      custom = normalizeCustomCols(cfg.custom);
    }
    const check = validateTemplate(kind, { custom });
    if (!check.ok) throw new Error(`Công thức chưa hợp lệ: ${Object.entries(check.errors).map(([k, m]) => `${custom.find(c => c.key === k)?.label || k}: ${m}`).join('; ')}`);
    const makeDefault = !!cfg.isDefault || !list.some(t => t.kind === kind && t.isDefault);
    if (makeDefault) list.forEach(t => { if (t.kind === kind) t.isDefault = false; });
    const rec = { id: `TPL-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 36).toString(36).toUpperCase()}`, name: cleanName, kind, blockIds: cleanBlocks, isDefault: makeDefault, hidden, custom };
    list.push(rec);
    store.transaction(() => {
      store.saveSetting('bangLuong.templates', list);
      log('Mẫu bảng lương', 'Tạo mẫu bảng lương', `${rec.name} (${kindLabel(kind)})${src ? ` · sao chép từ ${src.name}` : ''}`);
    });
    return hydrateTemplate(rec);
  }
  function saveTemplate(idOrKind, cfg = {}) {
    if (!session.isHR) throw new Error('Chỉ HCNS được sửa mẫu bảng lương.');
    const list = readTemplatesRaw();
    let idx = list.findIndex(t => t.id === idOrKind);
    if (idx < 0 && ['thang', 'cong-nhat'].includes(idOrKind)) idx = list.findIndex(t => t.kind === idOrKind && t.isDefault);
    if (idx < 0) throw new Error('Không tìm thấy mẫu bảng lương.');
    const cur = list[idx];
    const kind = cfg.kind ? (cfg.kind === 'cong-nhat' ? 'cong-nhat' : 'thang') : cur.kind;
    if (kind !== cur.kind && cur.isDefault) throw new Error('Không thể đổi hình thức của mẫu đang đặt làm mặc định.');
    const name = cfg.name !== undefined ? cfg.name : cur.name;
    const blockIds = cfg.blockIds !== undefined ? cfg.blockIds : cur.blockIds;
    const { cleanName, cleanBlocks } = assertTemplateMeta(list, { id: cur.id, name, kind, blockIds });
    const custom = cfg.custom !== undefined ? normalizeCustomCols(cfg.custom) : clone(arr(cur.custom));
    const check = validateTemplate(kind, { custom });
    if (!check.ok) throw new Error(`Công thức chưa hợp lệ: ${Object.entries(check.errors).map(([k, m]) => `${custom.find(c => c.key === k)?.label || k}: ${m}`).join('; ')}`);
    const hidden = Array.isArray(cfg.columns) ? arr(cfg.columns).filter(c => c.visible === false && c.key !== 'net').map(c => c.key) : Array.isArray(cfg.hidden) ? arr(cfg.hidden).filter(k => k !== 'net') : arr(cur.hidden);
    const updated = { ...cur, name: cleanName, kind, blockIds: cleanBlocks, hidden, custom };
    list[idx] = updated;
    store.transaction(() => {
      store.saveSetting('bangLuong.templates', list);
      log('Mẫu bảng lương', 'Lưu mẫu bảng lương', `${updated.name} (${kindLabel(kind)}) · ${custom.length} cột tuỳ chỉnh`);
    });
    return hydrateTemplate(updated);
  }
  function setDefaultTemplate(id) {
    if (!session.isHR) throw new Error('Chỉ HCNS được đặt mẫu mặc định.');
    const list = readTemplatesRaw();
    const target = list.find(t => t.id === id);
    if (!target) throw new Error('Không tìm thấy mẫu bảng lương.');
    list.forEach(t => { if (t.kind === target.kind) t.isDefault = t.id === target.id; });
    store.transaction(() => {
      store.saveSetting('bangLuong.templates', list);
      log('Mẫu bảng lương', 'Đặt mẫu mặc định', `${target.name} (${kindLabel(target.kind)})`);
    });
    return hydrateTemplate(target);
  }
  function sheetsUsingTemplate(id) {
    const tpl = templateById(id);
    if (!tpl) return { unapproved: [], approved: [] };
    const unapproved = [], approved = [];
    rawSheetsAll().filter(s => (s.type || 'luong') === 'luong').forEach(s => {
      const done = visibleToEmployee(s);
      const uses = arr(s.lines).some(l => l.templateId === tpl.id || (!done && resolveTemplate(l.kind || 'thang', s.blockId || l.blockId)?.id === tpl.id) || (done && !l.templateId && resolveTemplate(l.kind || 'thang', s.blockId || l.blockId)?.id === tpl.id));
      if (!uses) return;
      const item = { id: s.id, code: s.code, name: s.name, month: s.month, status: s.status };
      if (done) approved.push(item); else unapproved.push(item);
    });
    return { unapproved, approved };
  }
  function deleteTemplate(id) {
    if (!session.isHR) throw new Error('Chỉ HCNS được xoá mẫu bảng lương.');
    const list = readTemplatesRaw();
    const target = list.find(t => t.id === id);
    if (!target) throw new Error('Không tìm thấy mẫu bảng lương.');
    const sameKind = list.filter(t => t.kind === target.kind);
    if (target.isDefault) {
      throw new Error(sameKind.length <= 1
        ? `Không thể xoá mẫu mặc định duy nhất của hình thức ${kindLabel(target.kind)}.`
        : `Không thể xoá mẫu đang là mặc định. Hãy đặt mẫu khác của hình thức ${kindLabel(target.kind)} làm mặc định trước khi xoá.`);
    }
    const next = list.filter(t => t.id !== id);
    store.transaction(() => {
      store.saveSetting('bangLuong.templates', next);
      log('Mẫu bảng lương', 'Xoá mẫu bảng lương', `${target.name} (${kindLabel(target.kind)})`);
    });
    return true;
  }

  /* ---------- pha 4: công thức kiểu Excel (bộ phân tích riêng, không dùng eval) ---------- */
  const FORMULA_VARS = [
    { key: 'LUONG_HD', label: 'Lương theo hợp đồng (tháng)', unit: 'đ', group: 'hop-dong' },
    { key: 'DON_GIA_NGAY', label: 'Đơn giá ngày (công nhật)', unit: 'đ', group: 'hop-dong' },
    { key: 'THAM_NIEN_THANG', label: 'Thâm niên tính đến cuối tháng', unit: 'tháng', group: 'hop-dong' },
    { key: 'SO_NPT', label: 'Số người phụ thuộc đang giảm trừ', unit: 'người', group: 'hop-dong' },
    { key: 'CONG_CHUAN', label: 'Công chuẩn tháng', unit: 'công', group: 'cong' },
    { key: 'CONG_HL', label: 'Công hưởng lương', unit: 'công', group: 'cong' },
    { key: 'NGAY_DI_LAM', label: 'Ngày đi làm thực tế', unit: 'công', group: 'cong' },
    { key: 'NGAY_CONG_TRINH', label: 'Ngày có mặt ở công trình', unit: 'ngày', group: 'cong' },
    { key: 'GIO_OT_150', label: 'Giờ làm thêm ngày thường', unit: 'giờ', group: 'cong' },
    { key: 'GIO_OT_200', label: 'Giờ làm thêm ngày nghỉ tuần', unit: 'giờ', group: 'cong' },
    { key: 'GIO_OT_300', label: 'Giờ làm thêm ngày lễ', unit: 'giờ', group: 'cong' },
    { key: 'GIO_DEM', label: 'Giờ làm đêm trong ca', unit: 'giờ', group: 'cong' },
    { key: 'LAN_MUON', label: 'Số lần đi muộn, về sớm', unit: 'lần', group: 'cong' },
    { key: 'PHUT_MUON', label: 'Tổng phút đi muộn, về sớm', unit: 'phút', group: 'cong' },
    { key: 'NGAY_VANG', label: 'Ngày vắng không lý do', unit: 'ngày', group: 'cong' },
    { key: 'KPI', label: 'Điểm KPI của kỳ', unit: '%', group: 'ket-qua' },
    { key: 'DOANH_SO', label: 'Doanh số của kỳ', unit: 'đ', group: 'ket-qua' },
    { key: 'SAN_LUONG', label: 'Sản lượng của kỳ', unit: 'sp', group: 'ket-qua' },
    { key: 'LUONG_THEO_CONG', label: 'Lương theo công (trước biến đổi)', unit: 'đ', group: 'thu-nhap' },
    { key: 'TIEN_LAM_THEM', label: 'Tiền làm thêm giờ', unit: 'đ', group: 'thu-nhap' },
    { key: 'TONG_PHU_CAP', label: 'Tổng phụ cấp', unit: 'đ', group: 'thu-nhap' },
    { key: 'LUONG_TOI_THIEU_VUNG', label: 'Lương tối thiểu vùng nơi làm việc', unit: 'đ', group: 'tham-so' },
    { key: 'LUONG_CO_SO', label: 'Lương cơ sở', unit: 'đ', group: 'tham-so' }
  ];
  const FORMULA_FUNCS = [
    { name: 'IF', syntax: 'IF(điều kiện; giá trị nếu đúng; giá trị nếu sai)', hint: 'Ví dụ IF([PHUT_MUON]<=30; 500000; 0)' },
    { name: 'MIN', syntax: 'MIN(a; b; …)', hint: 'Giá trị nhỏ nhất' }, { name: 'MAX', syntax: 'MAX(a; b; …)', hint: 'Giá trị lớn nhất' },
    { name: 'SUM', syntax: 'SUM(a; b; …)', hint: 'Tổng' }, { name: 'ROUND', syntax: 'ROUND(số; số chữ số)', hint: 'Làm tròn; số chữ số âm để tròn hàng nghìn: ROUND(x; -3)' },
    { name: 'ROUNDUP', syntax: 'ROUNDUP(số; số chữ số)', hint: 'Làm tròn lên' }, { name: 'ROUNDDOWN', syntax: 'ROUNDDOWN(số; số chữ số)', hint: 'Làm tròn xuống' },
    { name: 'AND', syntax: 'AND(điều kiện 1; điều kiện 2; …)', hint: 'Đúng khi tất cả đúng' }, { name: 'OR', syntax: 'OR(điều kiện 1; điều kiện 2; …)', hint: 'Đúng khi có một điều kiện đúng' },
    { name: 'NOT', syntax: 'NOT(điều kiện)', hint: 'Phủ định' }, { name: 'ABS', syntax: 'ABS(số)', hint: 'Giá trị tuyệt đối' },
    { name: 'THUE_TNCN', syntax: 'THUE_TNCN(thu nhập tính thuế)', hint: 'Thuế theo biểu lũy tiến 5 bậc của tham số đang áp dụng' }
  ];
  const VAR_KEYS = new Set(FORMULA_VARS.map(v => v.key)), FUNC_NAMES = new Set(FORMULA_FUNCS.map(f => f.name));
  class FormulaError extends Error { constructor(message, at) { super(message); this.at = at; } }
  function tokenize(src) {
    const s = String(src || ''), out = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[0-9.]/.test(c)) { let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++; const txt = s.slice(i, j); if (!/^(\d+(\.\d+)?|\.\d+)$/.test(txt)) throw new FormulaError(`Số không hợp lệ “${txt}” (dùng dấu chấm cho phần thập phân)`, i); let v = Number(txt); if (s[j] === '%') { v /= 100; j++; } out.push({ type: 'num', value: v, at: i }); i = j; continue; }
      if (c === '[') { const j = s.indexOf(']', i); if (j < 0) throw new FormulaError('Thiếu dấu ] để đóng tên biến', i); const name = s.slice(i + 1, j).trim(); if (!name) throw new FormulaError('Tên biến trống trong []', i); out.push({ type: 'ref', value: name, at: i }); i = j + 1; continue; }
      if (/[A-Za-z_]/.test(c)) { let j = i; while (j < s.length && /[A-Za-z0-9_]/.test(s[j])) j++; out.push({ type: 'id', value: s.slice(i, j).toUpperCase(), at: i }); i = j; continue; }
      const two = s.slice(i, i + 2);
      if (['<=', '>=', '<>'].includes(two)) { out.push({ type: 'op', value: two, at: i }); i += 2; continue; }
      if ('+-*/^=<>'.includes(c)) { out.push({ type: 'op', value: c, at: i }); i++; continue; }
      if (c === '(' || c === ')') { out.push({ type: c, value: c, at: i }); i++; continue; }
      if (c === ',' || c === ';') { out.push({ type: 'sep', value: c, at: i }); i++; continue; }
      throw new FormulaError(`Ký tự không hợp lệ “${c}”`, i);
    }
    return out;
  }
  function parseAst(src) {
    const tk = tokenize(src); let k = 0;
    if (!tk.length) throw new FormulaError('Công thức trống', 0);
    const peek = () => tk[k], next = () => tk[k++];
    const expect = (type, msg) => { const t = next(); if (!t || t.type !== type) throw new FormulaError(msg, t ? t.at : String(src).length); return t; };
    const cmp = () => { let a = add(); while (peek()?.type === 'op' && ['=', '<>', '<', '>', '<=', '>='].includes(peek().value)) { const op = next().value; a = { t: 'bin', op, a, b: add() }; } return a; };
    const add = () => { let a = mul(); while (peek()?.type === 'op' && ['+', '-'].includes(peek().value)) { const op = next().value; a = { t: 'bin', op, a, b: mul() }; } return a; };
    const mul = () => { let a = pow(); while (peek()?.type === 'op' && ['*', '/'].includes(peek().value)) { const op = next().value; a = { t: 'bin', op, a, b: pow() }; } return a; };
    const pow = () => { const a = unary(); if (peek()?.type === 'op' && peek().value === '^') { next(); return { t: 'bin', op: '^', a, b: pow() }; } return a; };
    const unary = () => { if (peek()?.type === 'op' && (peek().value === '-' || peek().value === '+')) { const op = next().value; const a = unary(); return op === '-' ? { t: 'neg', a } : a; } return primary(); };
    const primary = () => {
      const t = next();
      if (!t) throw new FormulaError('Công thức kết thúc giữa chừng', String(src).length);
      if (t.type === 'num') return { t: 'num', v: t.value };
      if (t.type === 'ref') return { t: 'ref', name: t.value, at: t.at };
      if (t.type === '(') { const e = cmp(); expect(')', 'Thiếu dấu ) đóng ngoặc'); return e; }
      if (t.type === 'id') {
        if (t.value === 'TRUE') return { t: 'num', v: 1 };
        if (t.value === 'FALSE') return { t: 'num', v: 0 };
        if (!FUNC_NAMES.has(t.value)) throw new FormulaError(VAR_KEYS.has(t.value) ? `Biến phải đặt trong ngoặc vuông: [${t.value}]` : `Không có hàm ${t.value}`, t.at);
        expect('(', `Thiếu dấu ( sau ${t.value}`);
        const args = [];
        if (peek()?.type !== ')') { args.push(cmp()); while (peek()?.type === 'sep') { next(); args.push(cmp()); } }
        expect(')', `Thiếu dấu ) đóng hàm ${t.value}`);
        const arity = { IF: [2, 3], ROUND: [1, 2], ROUNDUP: [1, 2], ROUNDDOWN: [1, 2], NOT: [1, 1], ABS: [1, 1], THUE_TNCN: [1, 1] }[t.value];
        if (arity && (args.length < arity[0] || args.length > arity[1])) throw new FormulaError(`Hàm ${t.value} cần ${arity[0] === arity[1] ? arity[0] : `${arity[0]}–${arity[1]}`} đối số`, t.at);
        if (!arity && !args.length) throw new FormulaError(`Hàm ${t.value} cần ít nhất một đối số`, t.at);
        return { t: 'call', name: t.value, args, at: t.at };
      }
      throw new FormulaError(`Không mong đợi “${t.value}”`, t.at);
    };
    const ast = cmp();
    if (k < tk.length) throw new FormulaError(`Thừa “${tk[k].value}” ở cuối công thức`, tk[k].at);
    return ast;
  }
  function astRefs(ast, out = new Set()) { if (!ast) return out; if (ast.t === 'ref') out.add(ast.name); ['a', 'b'].forEach(k => ast[k] && astRefs(ast[k], out)); arr(ast.args).forEach(a => astRefs(a, out)); return out; }
  function parseFormula(text) {
    try { const ast = parseAst(text), refs = [...astRefs(ast)]; return { ok: true, ast, vars: refs.filter(r => VAR_KEYS.has(r)), cols: refs.filter(r => !VAR_KEYS.has(r)) }; }
    catch (e) { return { ok: false, error: e.message, at: e.at ?? 0, vars: [], cols: [] }; }
  }
  function evalAst(ast, get, P) {
    const ev = n => evalAst(n, get, P), round = (x, d, mode) => { const f = 10 ** d, y = x * f; return (mode === 'up' ? Math.sign(y) * Math.ceil(Math.abs(y)) : mode === 'down' ? Math.trunc(y) : Math.round(y)) / f; };
    switch (ast.t) {
      case 'num': return ast.v;
      case 'ref': return get(ast.name);
      case 'neg': return -ev(ast.a);
      case 'bin': {
        const a = ev(ast.a), b = ev(ast.b);
        switch (ast.op) {
          case '+': return a + b; case '-': return a - b; case '*': return a * b;
          case '/': if (b === 0) throw new FormulaError('Chia cho 0', 0); return a / b;
          case '^': return a ** b; case '=': return a === b ? 1 : 0; case '<>': return a !== b ? 1 : 0;
          case '<': return a < b ? 1 : 0; case '>': return a > b ? 1 : 0; case '<=': return a <= b ? 1 : 0; case '>=': return a >= b ? 1 : 0;
        }
        break;
      }
      case 'call': {
        const A = ast.args;
        switch (ast.name) {
          case 'IF': return ev(A[0]) ? ev(A[1]) : (A[2] ? ev(A[2]) : 0);
          case 'AND': return A.every(x => ev(x)) ? 1 : 0;
          case 'OR': return A.some(x => ev(x)) ? 1 : 0;
          case 'NOT': return ev(A[0]) ? 0 : 1;
          case 'MIN': return Math.min(...A.map(ev)); case 'MAX': return Math.max(...A.map(ev)); case 'SUM': return A.map(ev).reduce((t, x) => t + x, 0);
          case 'ABS': return Math.abs(ev(A[0]));
          case 'ROUND': return round(ev(A[0]), A[1] ? ev(A[1]) : 0); case 'ROUNDUP': return round(ev(A[0]), A[1] ? ev(A[1]) : 0, 'up'); case 'ROUNDDOWN': return round(ev(A[0]), A[1] ? ev(A[1]) : 0, 'down');
          case 'THUE_TNCN': return taxBrackets(Math.max(0, ev(A[0])), P.brackets).amount;
        }
      }
    }
    throw new FormulaError('Công thức không hợp lệ', 0);
  }
  function validateTemplate(kind, cfg = {}) {
    const custom = arr(cfg.custom), keys = new Set(custom.map(c => c.key)), errors = {}, deps = {};
    custom.forEach(c => {
      if (!String(c.formula || '').trim()) return;
      const r = parseFormula(c.formula);
      if (!r.ok) { errors[c.key] = `${r.error} (vị trí ${Number(r.at) + 1})`; return; }
      const unknown = r.cols.filter(x => !keys.has(x));
      if (unknown.length) { errors[c.key] = `Không có biến hoặc cột: ${unknown.map(x => `[${x}]`).join(', ')}`; return; }
      if (r.cols.includes(c.key)) { errors[c.key] = 'Công thức không được tham chiếu chính cột này'; return; }
      deps[c.key] = r.cols.filter(x => custom.find(y => y.key === x)?.formula);
    });
    const state = {}, visit = (k, path) => { if (state[k] === 2) return; if (state[k] === 1) { const cycle = [...path.slice(path.indexOf(k)), k]; cycle.forEach(x => { if (!errors[x]) errors[x] = `Vòng lặp tham chiếu: ${cycle.map(y => custom.find(z => z.key === y)?.label || y).join(' → ')}`; }); return; } state[k] = 1; arr(deps[k]).forEach(d => visit(d, [...path, k])); state[k] = 2; };
    Object.keys(deps).forEach(k => visit(k, []));
    return { ok: !Object.keys(errors).length, errors };
  }

  /* ---------- đoạn hợp đồng ---------- */
  const usable = c => !['huy'].includes(c.status);
  function contractOn(employeeId, date) {
    const list = store.list('contracts').filter(c => c.employeeId === employeeId && usable(c) && c.startDate <= date && (!c.endDate || date <= c.endDate));
    const rank = c => (c.status === 'nhap' ? 0 : 1);
    return list.sort((a, b) => rank(b) - rank(a) || String(b.startDate).localeCompare(String(a.startDate)))[0] || null;
  }
  function segments(employeeId, month) {
    const out = [];
    CC().monthDates(month).forEach(d => {
      const c = contractOn(employeeId, d);
      if (!c) return;
      const ap = arr(c.appendices).filter(a => a.status === 'hieu-luc' && a.effectiveDate <= d).sort((a, b) => String(b.effectiveDate).localeCompare(String(a.effectiveDate)))[0] || null;
      const key = `${c.id}|${ap?.id || ''}`, last = out[out.length - 1];
      if (last && last.key === key && u.addDays(last.to, 1) === d) { last.to = d; return; }
      const kind = FORM_KIND[c.salaryFormId] || 'thang';
      const daily = Number(ap?.dailyRate ?? c.dailyRate ?? (kind === 'cong-nhat' ? (ap?.baseSalary ?? c.baseSalary) : 0)) || 0;
      out.push({ key, from: d, to: d, contract: c, appendix: ap, kind, salary: Number(ap?.baseSalary ?? c.baseSalary) || 0, dailyRate: daily, allowances: clone(arr(ap?.allowances || c.allowances)) });
    });
    return out;
  }

  /* ---------- tính một dòng lương ---------- */
  function taxBrackets(amount, brackets) {
    let prev = 0, sum = 0; const rows = [];
    for (const [cap, rate] of brackets) {
      if (amount <= prev) break;
      const top = cap == null ? amount : Math.min(amount, Number(cap)), part = top - prev;
      if (part > 0) { const t = part * Number(rate); sum += t; rows.push({ from: prev, to: top, rate: Number(rate), amount: R(t) }); }
      if (cap == null) break;
      prev = Number(cap);
    }
    return { amount: R(sum), rows };
  }
  function calcLine(employeeId, month, adjust = {}, opts = {}) {
    const C = CC(), emp = person(employeeId);
    if (!C || !emp) throw new Error('Thiếu dữ liệu chấm công hoặc nhân sự.');
    const dates = C.monthDates(month), lastDay = dates[dates.length - 1], P = params(lastDay), region = regionOf(employeeId);
    const days = Object.fromEntries(dates.map(d => [d, C.computeDay(employeeId, d)]));
    const standard = C.standardDays(employeeId, month), segs = segments(employeeId, month);
    const allowCat = new Map(store.catalog('loai_phu_cap').map(x => [x.id, x]));
    const explain = [], flags = [];
    const ex = (group, label, formula, amount) => explain.push({ group, label, formula, amount: R(amount) });
    const income = { salary: 0, ot: 0, otItems: [], night: 0, allowances: [], chuyenCan: 0, bonusDecision: 0, bonusOther: 0, custom: [] };
    const exempt = { ot: 0, night: 0, allowances: 0, total: 0 };
    let paidDays = 0, workDays = 0, projectDays = 0;
    const segOut = [];
    segs.forEach(seg => {
      const ds = dates.filter(d => d >= seg.from && d <= seg.to).map(d => days[d]);
      const paid = ds.reduce((s, r) => s + r.paid, 0), work = ds.reduce((s, r) => s + r.work, 0), proj = ds.filter(r => r.projectId && r.work > 0).length;
      paidDays += paid; workDays += work; projectDays += proj;
      const label = segs.length > 1 ? `${u.date(seg.from).slice(0, 5)}–${u.date(seg.to).slice(0, 5)}` : `tháng ${fm(month)}`;
      let amount, hourly, formula;
      if (seg.kind === 'cong-nhat') { amount = seg.dailyRate * paid; hourly = seg.dailyRate / 8; formula = `${vn(seg.dailyRate)} đ/công × ${vn(paid)} công hưởng lương`; }
      else { amount = standard ? seg.salary * paid / standard : 0; hourly = standard ? seg.salary / standard / 8 : 0; formula = `${vn(seg.salary)} × ${vn(paid)} / ${vn(standard)} công chuẩn`; }
      income.salary += amount;
      segOut.push({ from: seg.from, to: seg.to, label, contractCode: seg.contract.code, appendixCode: seg.appendix?.code || '', salary: seg.salary, dailyRate: seg.dailyRate, kind: seg.kind, paidDays: r2(paid), amount: R(amount) });
      ex('thu-nhap', `${seg.kind === 'cong-nhat' ? 'Lương công nhật' : 'Lương theo công'} (${label})`, `${formula}${seg.appendix ? ` · theo ${seg.appendix.code}` : ` · ${seg.contract.code}`}`, amount);
      if (seg.contract.status === 'nhap' && !flags.includes('hd-nhap')) flags.push('hd-nhap');
      // làm thêm (trả tiền) và phụ trội làm đêm trong ca
      ds.forEach(r => r.ot.items.filter(it => it.compensation !== 'nghi-bu' && it.paidHours > 0).forEach(it => {
        const mult = it.kind === 300 ? P.ot.d300 : it.kind === 200 ? P.ot.d200 : P.ot.d150;
        const base = it.paidHours * hourly * mult, nightExtra = (it.night || 0) * hourly * (P.ot.night + P.ot.nightOtExtra * mult);
        income.ot += base + nightExtra;
        exempt.ot += it.paidHours * hourly * (mult - 1) + nightExtra;
        income.otItems.push({ date: r.date, code: it.code, kind: it.kind, hours: it.paidHours, night: it.night || 0, amount: R(base + nightExtra) });
      }));
      const nightH = ds.reduce((s, r) => s + (r.work > 0 ? r.nightMin / 60 : 0), 0);
      if (nightH > 0) { const v = nightH * hourly * P.ot.night; income.night += v; exempt.night += v; }
      // phụ cấp theo cách tính
      const segCal = dates.filter(d => d >= seg.from && d <= seg.to).length;
      seg.allowances.forEach(a => {
        const cat = allowCat.get(a.typeId) || {}, method = cat.calcMethod || 'co-dinh', amt0 = Number(a.amount) || 0;
        let v, f;
        if (method === 'theo-cong') { v = standard ? amt0 * paid / standard : 0; f = `${vn(amt0)} × ${vn(paid)} / ${vn(standard)} công`; }
        else if (method === 'theo-ngay-di-lam') { v = seg.kind === 'cong-nhat' ? amt0 * work / 26 : (standard ? amt0 * work / standard : 0); f = `${vn(amt0)} × ${vn(work)} ngày đi làm / ${seg.kind === 'cong-nhat' ? 26 : vn(standard)}`; }
        else if (method === 'theo-ngay-cong-trinh') { v = amt0 * proj; f = `${vn(amt0)} đ/ngày × ${proj} ngày ở công trình`; }
        else { v = amt0 * segCal / dates.length; f = segCal === dates.length ? 'Cố định cả tháng' : `${vn(amt0)} × ${segCal}/${dates.length} ngày theo hợp đồng`; }
        const taxable = cat.taxable !== false, cap = Number(cat.taxExemptCap || 0);
        const prev = income.allowances.find(x => x.typeId === a.typeId);
        if (prev) { prev.amount += v; prev.formula += ` + ${f}`; }
        else income.allowances.push({ typeId: a.typeId, name: cat.name || a.typeId, amount: v, taxable, cap, insurance: !!cat.insurance, method, formula: f });
      });
    });
    income.allowances.forEach(a => {
      a.exempt = a.cap ? Math.min(a.amount, a.cap) : (a.taxable ? 0 : a.amount);
      exempt.allowances += a.exempt;
      ex('thu-nhap', a.name, `${a.formula}${a.exempt ? ` · miễn thuế ${vn(R(a.exempt))}` : ''}`, a.amount);
      a.amount = R(a.amount); a.exempt = R(a.exempt);
    });
    if (income.otItems.length) {
      const by = { 150: 0, 200: 0, 300: 0 }; income.otItems.forEach(it => { by[it.kind] = (by[it.kind] || 0) + it.hours; });
      ex('thu-nhap', 'Tiền làm thêm giờ', Object.entries(by).filter(([, h]) => h).map(([k, h]) => `${vn(h)} giờ × ${k}%`).join(' + ') + ' · phần trả cao hơn giờ thường miễn thuế', income.ot);
    }
    if (income.night) ex('thu-nhap', 'Phụ trội làm việc ban đêm', `Giờ làm 22:00–06:00 × lương giờ × ${P.ot.night * 100}% · miễn thuế`, income.night);
    // chuyên cần
    const pol = C.policyFor(employeeId, `${month}-01`), cc = pol?.chuyenCan || {};
    if (cc.enabled && segs.length) {
      const all = Object.values(days), lateT = all.filter(r => r.lateMin).length + all.filter(r => r.earlyMin).length, lateM = all.reduce((s, r) => s + r.lateMin + r.earlyMin, 0), absent = all.filter(r => r.symbols.includes('V')).length;
      const ok = lateT <= Number(cc.maxTimes || 0) && lateM <= Number(cc.maxMinutes || 0) && !absent;
      if (ok) { income.chuyenCan = Number(cc.amount || 0); ex('thu-nhap', 'Thưởng chuyên cần', `Đạt: muộn/sớm ${lateT} lần, ${lateM} phút (tối đa ${cc.maxTimes} lần, ${cc.maxMinutes} phút)`, income.chuyenCan); }
      else ex('thu-nhap', 'Thưởng chuyên cần', `Không đạt: ${absent ? `vắng ${absent} ngày` : `muộn/sớm ${lateT} lần, ${lateM} phút`}`, 0);
    }
    // thưởng theo quyết định
    store.list('decisions').filter(d => d.employeeId === employeeId && d.kind === 'khen-thuong' && d.status === 'da-duyet' && String(d.effectiveDate).slice(0, 7) === month && Number(d.amount) > 0)
      .forEach(d => { income.bonusDecision += Number(d.amount); ex('thu-nhap', `Khen thưởng ${d.code}`, String(d.content || '').slice(0, 80), Number(d.amount)); });
    // điều chỉnh tay và cột nhập tay
    const adj = adjust || {}, lineKind = segs[0]?.kind || 'thang', lineBlockId = opts.blockId || blockFor(employeeId)?.id || null;
    const tpl = opts.template || resolveTemplate(lineKind, lineBlockId);
    income.bonusOther = Number(adj.bonusOther || 0);
    if (income.bonusOther) ex('thu-nhap', 'Thưởng khác', adj.note || 'Nhập tay trên bảng lương', income.bonusOther);
    let customIncome = 0, customExempt = 0, customDeduct = 0;
    // biến cho công thức (pha 4)
    const allDays = Object.values(days), lastSegF = segs[segs.length - 1];
    const fvars = {
      LUONG_HD: lastSegF ? (lastSegF.kind === 'cong-nhat' ? lastSegF.dailyRate * 26 : lastSegF.salary) : 0, DON_GIA_NGAY: lastSegF?.dailyRate || 0,
      THAM_NIEN_THANG: emp.startDate ? Math.max(0, (Number(month.slice(0, 4)) - Number(emp.startDate.slice(0, 4))) * 12 + Number(month.slice(5, 7)) - Number(emp.startDate.slice(5, 7)) + (Number(emp.startDate.slice(8, 10)) <= 15 ? 1 : 0)) : 0,
      SO_NPT: arr(emp.dependents).filter(d => (d.from || '0000-00') <= month && (!d.to || d.to >= month)).length,
      CONG_CHUAN: standard, CONG_HL: r2(paidDays), NGAY_DI_LAM: r2(workDays), NGAY_CONG_TRINH: projectDays,
      GIO_OT_150: r2(income.otItems.filter(x => x.kind === 150).reduce((t, x) => t + x.hours, 0)), GIO_OT_200: r2(income.otItems.filter(x => x.kind === 200).reduce((t, x) => t + x.hours, 0)), GIO_OT_300: r2(income.otItems.filter(x => x.kind === 300).reduce((t, x) => t + x.hours, 0)),
      GIO_DEM: r2(allDays.reduce((t, r) => t + (r.work > 0 ? r.nightMin / 60 : 0), 0)), LAN_MUON: allDays.filter(r => r.lateMin).length + allDays.filter(r => r.earlyMin).length, PHUT_MUON: allDays.reduce((t, r) => t + r.lateMin + r.earlyMin, 0), NGAY_VANG: allDays.filter(r => r.symbols.includes('V')).length,
      KPI: Number(result(employeeId, month)?.kpi || 0), DOANH_SO: Number(result(employeeId, month)?.sales || 0), SAN_LUONG: Number(result(employeeId, month)?.output || 0),
      LUONG_THEO_CONG: R(income.salary), TIEN_LAM_THEM: R(income.ot), TONG_PHU_CAP: R(income.allowances.reduce((t, a) => t + a.amount, 0)),
      LUONG_TOI_THIEU_VUNG: P.minWage[region] || 0, LUONG_CO_SO: P.baseWage
    };
    const colVals = {}, colErr = {}, visiting = new Set();
    const colValue = key => {
      if (key in colVals) return colVals[key];
      const col = tpl.custom.find(c => c.key === key);
      if (!col) throw new FormulaError(`Không có biến hoặc cột [${key}]`, 0);
      if (!String(col.formula || '').trim()) return (colVals[key] = Number(adj.custom?.[key] || 0));
      if (visiting.has(key)) throw new FormulaError('Vòng lặp tham chiếu', 0);
      visiting.add(key);
      try { const r = parseFormula(col.formula); if (!r.ok) throw new FormulaError(r.error, r.at); colVals[key] = R(evalAst(r.ast, name => (VAR_KEYS.has(name) ? fvars[name] : colValue(name)), P)); }
      catch (e) { colErr[key] = e.message; colVals[key] = 0; }
      finally { visiting.delete(key); }
      return colVals[key];
    };
    tpl.custom.forEach(col => colValue(col.key));
    if (Object.keys(colErr).length) flags.push('loi-cong-thuc');
    tpl.custom.forEach(col => {
      const v = Number(colVals[col.key] || 0);
      if (colErr[col.key]) { ex(col.kind === 'khau-tru' ? 'khau-tru' : 'thu-nhap', col.label, `Lỗi công thức: ${colErr[col.key]}`, 0); return; }
      if (!v) return;
      const fx = String(col.formula || '').trim();
      income.custom.push({ key: col.key, label: col.label, kind: col.kind, amount: v, formula: fx });
      if (col.kind === 'khau-tru') { customDeduct += v; ex('khau-tru', col.label, fx ? `= ${fx}` : 'Cột nhập tay', v); }
      else { customIncome += v; if (!col.taxable) customExempt += v; ex('thu-nhap', col.label, `${fx ? `= ${fx}` : 'Cột nhập tay'}${col.taxable ? '' : ' · không chịu thuế'}`, v); }
    });
    // lương biến đổi theo hình thức lương (pha 3) và truy lĩnh / truy thu
    income.variable = []; income.retro = [];
    const V = variable(), lastC = segs[segs.length - 1]?.contract || null, formCode = lastC?.salaryFormId || '', res = result(employeeId, month), timePay = income.salary;
    const varAdd = (kind, label, amount, formula) => { if (!R(amount)) return; income.variable.push({ kind, label, amount: R(amount), formula }); ex('thu-nhap', label, formula, amount); };
    const varOn = month >= (V.from || '2026-12');
    if (varOn && lastC?.pieceMode === 'to') {
      let share = 0; const used = [];
      rawPieceJobs(month).filter(j => arr(j.memberIds).includes(employeeId)).forEach(j => { const split = rawJobSplit(j), me = split.find(x => x.employeeId === employeeId), total = split.reduce((t, x) => t + x.points, 0); if (me?.share) { share += me.share; used.push(`${j.code}: ${vn(me.points)}/${vn(total)} điểm × ${vn(j.amount)}`); if (j.status !== 'nghiem-thu' && !flags.includes('khoan-chua-nghiem-thu')) flags.push('khoan-chua-nghiem-thu'); } });
      if (used.length) {
        if (share > timePay) varAdd('khoan-to', 'Lương khoán tổ (phần vượt công nhật)', share - timePay, `Khoán ${vn(R(share))} (${used.join('; ')}) − lương công nhật ${vn(R(timePay))}`);
        else ex('thu-nhap', 'Lương khoán tổ', `Khoán ${vn(R(share))} thấp hơn lương công nhật nên giữ mức công nhật bảo đảm`, 0);
      }
    }
    if (varOn && formCode === 'HTL04') {
      const rate = Number(lastC.pieceRate || V.pieceRate || 0), out = Number(res?.output || 0);
      if (out > 0 && rate > 0) {
        const piece = out * rate, floor = (P.minWage[region] || 0) * (standard ? Math.min(1, paidDays / standard) : 0), pay = Math.max(piece, floor);
        varAdd('san-pham', 'Điều chỉnh theo lương sản phẩm', pay - timePay, `${vn(out)} sản phẩm × ${vn(rate)} = ${vn(R(piece))}${pay > piece ? ` (nâng lên tối thiểu vùng ${vn(R(floor))})` : ''} − lương thời gian ${vn(R(timePay))}`);
      } else flags.push('thieu-san-luong');
    }
    if (varOn && formCode === 'HTL02') {
      const target = Number(lastC.kpiTarget || R((segs[segs.length - 1]?.salary || 0) * V.kpiTargetPct)), kpi = res?.kpi;
      if (kpi !== undefined && kpi !== null && kpi !== '') varAdd('p3', 'Lương hiệu suất P3 theo KPI', target * Number(kpi) / 100 * (standard ? Math.min(1, paidDays / standard) : 0), `${vn(target)} × KPI ${vn(kpi)}% × ${vn(paidDays)}/${vn(standard)} công`);
      else flags.push('thieu-kpi');
    }
    if (varOn && formCode === 'HTL03') {
      const rate = Number(lastC.commissionRate ?? V.commissionRate), sales = Number(res?.sales || 0);
      if (sales > 0) varAdd('hoa-hong', 'Hoa hồng doanh số', sales * rate, `Doanh số ${vn(sales)} × ${vn(rate * 100)}%`);
      else flags.push('thieu-doanh-so');
    }
    arr(adj.retro).forEach(r => {
      const amt = Number(r.amount || 0); if (!amt) return;
      const sign = r.kind === 'truy-thu' ? -1 : 1;
      income.retro.push({ refMonth: r.refMonth || '', kind: sign > 0 ? 'truy-linh' : 'truy-thu', amount: R(sign * amt), note: r.note || '' });
      ex('thu-nhap', `${sign > 0 ? 'Truy lĩnh' : 'Truy thu'} lương tháng ${fm(r.refMonth || month)}`, r.note || (sign > 0 ? 'Bổ sung khoản trả thiếu kỳ trước; tính thuế ở kỳ chi trả' : 'Thu hồi khoản trả thừa kỳ trước'), sign * amt);
    });
    const variableTotal = income.variable.reduce((t, x) => t + x.amount, 0), retroTotal = income.retro.reduce((t, x) => t + x.amount, 0);
    income.salary = R(income.salary); income.ot = R(income.ot); income.night = R(income.night);
    const allowanceTotal = income.allowances.reduce((s, a) => s + a.amount, 0);
    const gross = R(income.salary + income.ot + income.night + allowanceTotal + income.chuyenCan + income.bonusDecision + income.bonusOther + customIncome + variableTotal + retroTotal);
    exempt.ot = R(exempt.ot); exempt.night = R(exempt.night); exempt.allowances = R(exempt.allowances);
    exempt.total = R(exempt.ot + exempt.night + exempt.allowances + customExempt);
    const taxableIncome = Math.max(0, gross - exempt.total);

    // bảo hiểm
    const lastSeg = segs[segs.length - 1], ctype = lastSeg ? store.catalog('loai_hop_dong').find(t => t.id === lastSeg.contract.typeId) : null;
    const insAllow = lastSeg ? lastSeg.allowances.filter(a => allowCat.get(a.typeId)?.insurance).reduce((s, a) => s + Number(a.amount || 0), 0) : 0;
    const base = Number(emp.insuranceSalary) > 0 ? Number(emp.insuranceSalary) : lastSeg ? (lastSeg.kind === 'cong-nhat' ? lastSeg.dailyRate * 26 : lastSeg.salary + insAllow) : 0;
    const today = u.today(); // kỳ đang chạy: ngày chưa tới chưa tính là không làm việc
    const unpaidWorkDays = dates.filter(d => d <= today && C.plannedShift(employeeId, d) && (!days[d].employed || days[d].paid === 0) && !days[d].holiday).length;
    let applies = !!lastSeg, reason = '';
    if (!lastSeg) reason = 'Không có hợp đồng hiệu lực trong tháng';
    else if (ctype && ctype.insurance === false) { applies = false; reason = `${ctype.name}: không thuộc diện đóng bảo hiểm bắt buộc`; }
    else if (unpaidWorkDays >= 14) { applies = false; reason = `Không làm việc, không hưởng lương ${unpaidWorkDays} ngày làm việc (từ 14 ngày trở lên không đóng)`; }
    const capBHXH = P.capMultiplier * P.baseWage, capBHTN = P.capMultiplier * (P.minWage[region] || P.minWage.I);
    const b1 = Math.min(base, capBHXH), b2 = Math.min(base, capBHTN);
    const nv = applies ? { bhxh: R(b1 * P.rates.bxNV), bhyt: R(b1 * P.rates.byNV), bhtn: R(b2 * P.rates.btNV) } : { bhxh: 0, bhyt: 0, bhtn: 0 };
    const dn = applies ? { bhxh: R(b1 * P.rates.bxDN), bhyt: R(b1 * P.rates.byDN), bhtn: R(b2 * P.rates.btDN), kpcd: R(b1 * P.rates.kpcd) } : { bhxh: 0, bhyt: 0, bhtn: 0, kpcd: 0 };
    nv.total = nv.bhxh + nv.bhyt + nv.bhtn; dn.total = dn.bhxh + dn.bhyt + dn.bhtn + dn.kpcd;
    if (applies && base < (P.minWage[region] || 0)) flags.push('duoi-toi-thieu');
    if (!applies && lastSeg) flags.push('khong-dong-bh');
    if (applies) {
      const capNote = base > capBHXH ? ` (BHXH, BHYT tính trên trần ${vn(capBHXH)})` : '';
      ex('khau-tru', 'BHXH 8%', `${vn(base)} × ${P.rates.bxNV * 100}%${capNote}`, nv.bhxh);
      ex('khau-tru', 'BHYT 1,5%', `${vn(Math.min(base, capBHXH))} × ${String(P.rates.byNV * 100).replace('.', ',')}%`, nv.bhyt);
      ex('khau-tru', 'BHTN 1%', `${vn(b2)} × ${P.rates.btNV * 100}%${base > capBHTN ? ` (trần 20 × lương tối thiểu vùng ${region})` : ''}`, nv.bhtn);
      ex('doanh-nghiep', 'BHXH 17,5%', `${vn(b1)} × ${String(P.rates.bxDN * 100).replace('.', ',')}% (gồm 0,5% TNLĐ-BNN)`, dn.bhxh);
      ex('doanh-nghiep', 'BHYT 3%', `${vn(b1)} × ${P.rates.byDN * 100}%`, dn.bhyt);
      ex('doanh-nghiep', 'BHTN 1%', `${vn(b2)} × ${P.rates.btDN * 100}%`, dn.bhtn);
      ex('doanh-nghiep', 'Kinh phí công đoàn 2%', `${vn(b1)} × ${P.rates.kpcd * 100}%`, dn.kpcd);
    } else ex('khau-tru', 'Bảo hiểm bắt buộc', reason || 'Không đóng', 0);

    // thuế TNCN
    const deps = arr(emp.dependents).filter(d => (d.from || '0000-00') <= month && (!d.to || d.to >= month)).length;
    const short = !lastSeg || (ctype && ctype.months != null && Number(ctype.months) < 3);
    let tax = { method: 'luy-tien', amount: 0, brackets: [] }, deduction = { self: 0, dependents: 0, insurance: 0, total: 0 }, assessable = 0;
    ex('thue', 'Thu nhập chịu thuế', `Tổng thu nhập ${vn(gross)} − miễn thuế ${vn(exempt.total)} (làm thêm, làm đêm, phụ cấp miễn thuế)`, taxableIncome);
    if (short) {
      if (emp.commit08) { tax = { method: 'khong', amount: 0, brackets: [] }; ex('thue', 'Thuế TNCN', 'Hợp đồng dưới 3 tháng, có cam kết mẫu 08: không khấu trừ', 0); }
      else if (taxableIncome >= P.flatThreshold) { tax = { method: '10%', amount: R(taxableIncome * P.flatRate), brackets: [] }; ex('thue', 'Thuế TNCN 10%', `Hợp đồng dưới 3 tháng: ${vn(taxableIncome)} × ${P.flatRate * 100}% (từ ${vn(P.flatThreshold)} trở lên)`, tax.amount); }
      else { tax = { method: 'khong', amount: 0, brackets: [] }; ex('thue', 'Thuế TNCN', `Hợp đồng dưới 3 tháng, thu nhập dưới ${vn(P.flatThreshold)}: không khấu trừ`, 0); }
    } else {
      deduction = { self: P.gtSelf, dependents: P.gtDependent * deps, insurance: nv.total };
      deduction.total = deduction.self + deduction.dependents + deduction.insurance;
      assessable = Math.max(0, taxableIncome - deduction.total);
      const t = taxBrackets(assessable, P.brackets);
      tax = { method: 'luy-tien', amount: t.amount, brackets: t.rows };
      ex('thue', 'Giảm trừ', `Bản thân ${vn(P.gtSelf)} + ${deps} người phụ thuộc × ${vn(P.gtDependent)} + bảo hiểm ${vn(nv.total)}`, deduction.total);
      ex('thue', 'Thu nhập tính thuế', `${vn(taxableIncome)} − ${vn(deduction.total)}`, assessable);
      ex('thue', 'Thuế TNCN (biểu lũy tiến 5 bậc)', t.rows.length ? t.rows.map(b => `${vn(b.to - b.from)} × ${b.rate * 100}%`).join(' + ') : 'Thu nhập tính thuế bằng 0: không phải nộp', t.amount);
    }
    const advanceItems = [...rawAdvances(employeeId, month).filter(a => a.status === 'da-duyet').map(a => ({ code: a.code, amount: a.amount, date: a.date, source: 'don' })), ...(Number(adj.advance || 0) ? [{ code: '', amount: Number(adj.advance), date: '', source: 'tay' }] : [])];
    const advance = advanceItems.reduce((t, a) => t + a.amount, 0), deductOther = Number(adj.deductOther || 0);
    advanceItems.forEach(a => ex('khau-tru', a.source === 'don' ? `Tạm ứng theo đơn ${a.code}` : 'Tạm ứng (nhập tay)', a.source === 'don' ? `Nhận ngày ${u.date(a.date)} · khấu trừ sau thuế` : 'Khấu trừ sau thuế', a.amount));
    if (deductOther) ex('khau-tru', 'Khấu trừ khác', adj.note || 'Nhập tay', deductOther);
    const net = R(gross - nv.total - tax.amount - advance - deductOther - customDeduct);
    if (!emp.taxCode) flags.push('thieu-mst');
    if (!emp.bankAccount) flags.push('thieu-tk');
    if (!C.isClosed(month)) flags.push('tam-tinh');
    if (!segs.length) flags.push('khong-hop-dong');
    explain.push({ group: 'cong', label: 'Công chuẩn', formula: pol?.standard === 'co-dinh' ? `Cố định ${pol.standardDays} công` : `Theo lịch ca của chính sách “${pol?.name || ''}”`, amount: standard, unit: 'công' });
    { const all = Object.values(days), sum = f => r2(all.reduce((s, r) => s + f(r), 0));
      const work = sum(r => (r.ct ? 0 : r.work)), leaves = sum(r => (r.leave.P + r.leave.NB + r.leave.R) * (r.paid > 0 ? 1 : 0)), hol = sum(r => r.hol), ct = sum(r => r.ct), stop = sum(r => (r.stop ? r.paid : 0));
      const parts = [`đi làm ${vn(work)}`, leaves ? `nghỉ có lương ${vn(leaves)}` : '', hol ? `lễ ${vn(hol)}` : '', ct ? `công tác ${vn(ct)}` : '', stop ? `ngừng việc ${vn(stop)}` : ''].filter(Boolean);
      explain.push({ group: 'cong', label: 'Công hưởng lương', formula: parts.join(' + '), amount: r2(paidDays), unit: 'công' }); }
    return {
      employeeId, month, blockId: lineBlockId, kind: lineKind, templateId: tpl?.id || null, contractCodes: [...new Set(segs.map(s => s.contract.code))],
      standard, paidDays: r2(paidDays), workDays: r2(workDays), projectDays, segments: segOut,
      income, allowanceTotal, gross, exempt, taxableIncome,
      insurance: { applies, reason, base: R(base), capBHXH, capBHTN, region, unpaidWorkDays, nv, dn },
      dependents: deps, deduction, assessable, tax, advance, advanceItems, deductOther, customDeduct, net, employerCost: R(gross + dn.total),
      variableTotal: R(variableTotal), retroTotal: R(retroTotal), formCode, pieceMode: lastC?.pieceMode || '', formulaVars: fvars, formulaErrors: colErr,
      flags, explain, adjust: clone(adj), computedAt: new Date().toISOString()
    };
  }
  function computeLine(employeeId, month, adjust = {}, opts = {}) {
    const line = calcLine(employeeId, month, adjust, opts);
    return canSeePay(employeeId) ? line : sanitizeLine(line);
  }
  function columnValue(line, key) {
    if (!line) return 0;
    if (key === 'standard') return line.standard;
    if (key === 'paidDays') return line.paidDays;
    if (line.payMasked || !canSeePay(line.employeeId)) return null;
    switch (key) {
      case 'salary': return line.income?.salary; case 'ot': return line.income?.ot; case 'night': return line.income?.night;
      case 'allowance': return line.allowanceTotal; case 'chuyenCan': return line.income?.chuyenCan; case 'bonus': return (line.income?.bonusDecision || 0) + (line.income?.bonusOther || 0);
      case 'gross': return line.gross; case 'insNV': return line.insurance?.nv?.total; case 'tax': return line.tax?.amount; case 'advance': return line.advance;
      case 'variable': return Number(line.variableTotal || 0); case 'retro': return Number(line.retroTotal || 0);
      case 'deductOther': return (line.deductOther || 0) + (line.customDeduct || 0); case 'net': return line.net; case 'insDN': return line.insurance?.dn?.total; case 'employerCost': return line.employerCost;
      default: return Number(arr(line.income?.custom).find(c => c.key === key)?.amount || 0);
    }
  }

  /* ---------- quy tắc quyền xem lương (R) ---------- */
  const canSeePay = employeeId => {
    if (!employeeId) return false;
    if (typeof H.hoSo?.canSeePay === 'function') return !!H.hoSo.canSeePay(employeeId);
    if (employeeId === session.employeeId) return true;
    if (typeof H.hoSo?.canSeeSalary === 'function') return !!H.hoSo.canSeeSalary(employeeId);
    return !!session.isHR;
  };
  const canSeeSheetPay = s => !!s && (arr(s.lines).length ? arr(s.lines).every(l => !l.payMasked && canSeePay(l.employeeId)) : !!session.isHR);
  const canSeeJobPay = j => !!j && arr(j.memberIds).length > 0 && arr(j.memberIds).every(id => canSeePay(id));
  const MONEY_FVARS = new Set(['LUONG_HD', 'DON_GIA_NGAY', 'LUONG_THEO_CONG', 'TIEN_LAM_THEM', 'TONG_PHU_CAP']);
  function sanitizeLine(line) {
    if (!line) return null;
    if (canSeePay(line.employeeId) && !line.payMasked) return clone(line);
    const fvars = line.formulaVars ? Object.fromEntries(Object.entries(line.formulaVars).map(([k, v]) => [k, MONEY_FVARS.has(k) ? null : v])) : {};
    return {
      employeeId: line.employeeId, month: line.month, blockId: line.blockId, kind: line.kind, templateId: line.templateId || null,
      contractCodes: clone(arr(line.contractCodes)), standard: line.standard, paidDays: line.paidDays, workDays: line.workDays, projectDays: line.projectDays,
      segments: arr(line.segments).map(s => ({ from: s.from, to: s.to, label: s.label, contractCode: s.contractCode, appendixCode: s.appendixCode || '', kind: s.kind, paidDays: s.paidDays, salary: null, dailyRate: null, amount: null })),
      income: { salary: null, ot: null, otItems: arr(line.income?.otItems).map(it => ({ date: it.date, code: it.code, kind: it.kind, hours: it.hours, night: it.night || 0, amount: null })), night: null, allowances: [], chuyenCan: null, bonusDecision: null, bonusOther: null, custom: [], variable: [], retro: [] },
      allowanceTotal: null, variableTotal: null, retroTotal: null, gross: null,
      exempt: { ot: null, night: null, allowances: null, total: null }, taxableIncome: null,
      insurance: { applies: line.insurance?.applies, reason: line.insurance?.reason || '', base: null, capBHXH: null, capBHTN: null, region: line.insurance?.region, unpaidWorkDays: line.insurance?.unpaidWorkDays, nv: { bhxh: null, bhyt: null, bhtn: null, total: null }, dn: { bhxh: null, bhyt: null, bhtn: null, kpcd: null, total: null } },
      dependents: line.dependents, deduction: { self: null, dependents: null, insurance: null, total: null }, assessable: null,
      tax: { method: line.tax?.method || '', amount: null, brackets: [] },
      advance: null, advanceItems: [], deductOther: null, customDeduct: null, net: null, employerCost: null,
      formCode: line.formCode || '', pieceMode: line.pieceMode || '', formulaVars: fvars, formulaErrors: clone(line.formulaErrors || {}),
      flags: clone(arr(line.flags)), explain: arr(line.explain).filter(x => x.group === 'cong').map(clone), adjust: {},
      computedAt: line.computedAt, sentAt: line.sentAt, payMasked: true
    };
  }
  function sanitizeSheet(s) {
    if (!s) return null;
    const sheetVisible = canSee(s);
    const ownOnly = !sheetVisible && visibleToEmployee(s) && arr(s.lines).some(l => l.employeeId === session.employeeId);
    if (!sheetVisible && !ownOnly) return null;
    const srcLines = ownOnly ? arr(s.lines).filter(l => l.employeeId === session.employeeId) : arr(s.lines);
    const lines = srcLines.map(sanitizeLine);
    const fullPay = sheetVisible && canSeeSheetPay(s);
    const totals = fullPay
      ? { ...clone(s.totals || totalsOf(s.lines)), payMasked: false }
      : { headcount: srcLines.length, gross: null, insNV: null, tax: null, net: null, employerCost: null, insDN: null, payMasked: true };
    const adjustments = {};
    Object.entries(s.adjustments || {}).forEach(([empId, adj]) => { if (canSeePay(empId) && (!ownOnly || empId === session.employeeId)) adjustments[empId] = clone(adj); });
    const bonus = s.bonus ? (fullPay ? clone(s.bonus) : { ...clone(s.bonus), amount: null, payMasked: true }) : undefined;
    return { ...clone({ ...s, lines: undefined, adjustments: undefined, totals: undefined, bonus: undefined }), ...(bonus !== undefined ? { bonus } : {}), lines, adjustments, totals, payMasked: !fullPay };
  }
  function sanitizeJob(j) {
    if (!j) return null;
    if (canSeeJobPay(j)) return { ...clone(j), payMasked: false };
    return { ...clone(j), unitPrice: null, amount: null, payMasked: true };
  }

  /* ---------- bảng lương ---------- */
  const rawSheetsAll = () => store.list('payrollSheets');
  const rawSheet = id => store.get('payrollSheets', id);
  const sheets = month => rawSheetsAll().filter(s => (!month || s.month === month) && canSee(s)).sort((a, b) => String(b.month).localeCompare(String(a.month)) || String(a.code).localeCompare(String(b.code))).map(sanitizeSheet);
  const sheet = id => sanitizeSheet(rawSheet(id));
  const months = () => [...new Set(rawSheetsAll().map(s => s.month))].sort().reverse();
  const totalsOf = lines => ({ headcount: lines.length, gross: lines.reduce((s, l) => s + l.gross, 0), insNV: lines.reduce((s, l) => s + l.insurance.nv.total, 0), tax: lines.reduce((s, l) => s + l.tax.amount, 0), net: lines.reduce((s, l) => s + l.net, 0), employerCost: lines.reduce((s, l) => s + l.employerCost, 0), insDN: lines.reduce((s, l) => s + l.insurance.dn.total, 0) });
  const employeesInMonth = month => (CC()?.employeesInMonth ? CC().employeesInMonth(month) : store.list('employees'));
  function buildLines(block, month, adjustments = {}) {
    return employeesInMonth(month).filter(e => blockFor(e.id)?.id === block.id).map(e => calcLine(e.id, month, adjustments[e.id] || {}, { blockId: block.id })).filter(l => l.segments.length || l.gross);
  }
  function requireHR() { if (!session.isHR) throw new Error('Chỉ HCNS (C&B) được thực hiện thao tác này.'); }
  const now = () => new Date().toISOString();
  function createSheet(block, month, at = now()) {
    const lines = buildLines(block, month);
    if (!lines.length) return null;
    return store.insert('payrollSheets', {
      id: `BL-${month}-${block.code}`, code: `BL-${month.replace('-', '')}-${block.code}`, type: 'luong', month, blockId: block.id, name: `Bảng lương tháng ${fm(month)} · ${block.name}`,
      status: 'da-tinh', steps: arr(block.approvalFlow).map(s => ({ label: s.label, employeeId: s.employeeId, status: 'cho', at: null, by: null, note: '' })), currentStep: 0,
      lines, adjustments: {}, totals: totalsOf(lines), computedAt: at, submittedAt: null, approvedAt: null, paidAt: null, sentAt: null,
      history: [{ at, by: session.employeeId, action: 'Tạo và tính bảng lương', note: CC().isClosed(month) ? '' : 'Tạm tính: chấm công tháng chưa chốt' }]
    });
  }
  function ensurePeriod(month) {
    requireHR();
    if (!/^\d{4}-\d{2}$/.test(month || '')) throw new Error('Tháng không hợp lệ.');
    const out = [];
    store.transaction(() => {
      blocks().forEach(b => { const ex = rawSheetsAll().find(s => s.month === month && s.blockId === b.id && (s.type || 'luong') === 'luong'); if (ex) out.push(ex); else { const s = createSheet(b, month); if (s) out.push(s); } });
      log('Kỳ lương', `Tạo kỳ lương tháng ${fm(month)}`, `${out.length} bảng lương`);
    });
    return out.map(sanitizeSheet);
  }
  const editable = s => ['nhap', 'da-tinh', 'tu-choi'].includes(s?.status);
  function recompute(sheetId) {
    requireHR();
    const s = rawSheet(sheetId);
    if (!s) throw new Error('Không tìm thấy bảng lương.');
    if (!editable(s)) throw new Error('Bảng lương đã gửi duyệt, không tính lại được. Mở lại trước.');
    const block = store.catalog('khoi_luong').find(b => b.id === s.blockId);
    const lines = (s.type || 'luong') === 'thuong' ? bonusLines(s.month, s.bonus || {}) : buildLines(block, s.month, s.adjustments || {});
    store.transaction(() => {
      store.update('payrollSheets', s.id, { lines, totals: totalsOf(lines), computedAt: now(), status: 'da-tinh', history: [...arr(s.history), { at: now(), by: session.employeeId, action: 'Tính lại bảng lương', note: CC().isClosed(s.month) ? '' : 'Tạm tính' }] });
      log('Kỳ lương', 'Tính lại bảng lương', s.name);
    });
    return sheet(sheetId);
  }
  function setAdjustment(sheetId, employeeId, patch = {}) {
    requireHR();
    const s = rawSheet(sheetId);
    if (!s) throw new Error('Không tìm thấy bảng lương.');
    if (!editable(s)) throw new Error('Bảng lương đã gửi duyệt, không điều chỉnh được.');
    const nums = ['bonusOther', 'deductOther', 'advance'];
    const adj = { ...(s.adjustments?.[employeeId] || {}) };
    nums.forEach(k => { if (patch[k] !== undefined) { const v = Number(patch[k] || 0); if (!(v >= 0)) throw new Error('Số tiền không hợp lệ.'); adj[k] = v; } });
    if (patch.custom) adj.custom = { ...(adj.custom || {}), ...Object.fromEntries(Object.entries(patch.custom).map(([k, v]) => [k, Number(v || 0)])) };
    if (patch.note !== undefined) adj.note = String(patch.note || '').trim();
    if (patch.retro !== undefined) adj.retro = arr(patch.retro).filter(r => Number(r.amount) > 0).map(r => ({ refMonth: /^\d{4}-\d{2}$/.test(r.refMonth || '') ? r.refMonth : '', kind: r.kind === 'truy-thu' ? 'truy-thu' : 'truy-linh', amount: Number(r.amount), note: String(r.note || '').trim() }));
    if ((s.type || 'luong') === 'thuong') throw new Error('Bảng thưởng không điều chỉnh từng dòng; tạo lại kỳ thưởng nếu cần.');
    const line = calcLine(employeeId, s.month, adj, { blockId: s.blockId });
    const lines = arr(s.lines).map(l => (l.employeeId === employeeId ? line : l));
    if (!lines.some(l => l.employeeId === employeeId)) lines.push(line);
    store.transaction(() => {
      store.update('payrollSheets', s.id, { adjustments: { ...(s.adjustments || {}), [employeeId]: adj }, lines, totals: totalsOf(lines), history: [...arr(s.history), { at: now(), by: session.employeeId, action: 'Điều chỉnh khoản', note: `${person(employeeId)?.name}${adj.note ? ` · ${adj.note}` : ''}` }] });
      log('Kỳ lương', 'Điều chỉnh khoản', `${s.name} · ${person(employeeId)?.name}`);
    });
    return canSeePay(employeeId) ? clone(line) : sanitizeLine(line);
  }
  const currentStep = s => (s?.status === 'cho-duyet' && s.steps?.[s.currentStep] ? { index: s.currentStep, step: s.steps[s.currentStep] } : null);
  const canApprove = s => { const c = currentStep(s); return !!c && (c.step.employeeId === session.employeeId || session.isHR); };
  const canSee = s => !!s && (
    session.isHR ||
    arr(s.steps).some(x => x.employeeId === session.employeeId) ||
    blocks().some(b => arr(b.approvalFlow).some(x => x.employeeId === session.employeeId) && b.id === s.blockId) ||
    arr(s.lines).some(l => l.employeeId !== session.employeeId && canSeePay(l.employeeId))
  );
  function submit(sheetId, note = '') {
    requireHR();
    const s = rawSheet(sheetId);
    if (!s) throw new Error('Không tìm thấy bảng lương.');
    if (!['nhap', 'da-tinh', 'tu-choi'].includes(s.status)) throw new Error('Chỉ gửi duyệt bảng lương ở trạng thái Nháp, Đã tính hoặc Từ chối.');
    if ((s.type || 'luong') === 'luong' && !CC().isClosed(s.month)) throw new Error(`Chấm công tháng ${fm(s.month)} chưa chốt. Chốt công trước khi gửi duyệt bảng lương.`);
    recompute(sheetId);
    const fresh = rawSheet(sheetId);
    store.transaction(() => {
      store.update('payrollSheets', s.id, { status: 'cho-duyet', currentStep: 0, submittedAt: now(), steps: arr(fresh.steps).map(x => ({ ...x, status: 'cho', at: null, by: null, note: '' })), history: [...arr(fresh.history), { at: now(), by: session.employeeId, action: 'Gửi duyệt', note }] });
      log('Kỳ lương', 'Gửi duyệt bảng lương', s.name);
    });
    return sheet(sheetId);
  }
  function lockMonth(month) { const list = arr(store.setting('bangLuong.lockedMonths', [])); if (!list.includes(month)) store.saveSetting('bangLuong.lockedMonths', [...list, month].sort()); }
  function approve(sheetId, note = '') {
    const s = rawSheet(sheetId), cur = currentStep(s);
    if (!cur) throw new Error('Bảng lương không ở bước chờ duyệt.');
    if (!canApprove(s)) throw new Error('Bạn không phải người duyệt ở bước này.');
    const override = cur.step.employeeId !== session.employeeId;
    const steps = clone(s.steps); steps[cur.index] = { ...steps[cur.index], status: 'da-duyet', at: now(), by: session.employeeId, note };
    const last = cur.index >= steps.length - 1;
    store.transaction(() => {
      store.update('payrollSheets', s.id, { steps, currentStep: last ? cur.index : cur.index + 1, status: last ? 'da-duyet' : 'cho-duyet', approvedAt: last ? now() : null, history: [...arr(s.history), { at: now(), by: session.employeeId, action: `Duyệt bước ${cur.index + 1}/${steps.length} – ${cur.step.label}${override ? ' (HR duyệt thay)' : ''}`, note }] });
      if (last && (s.type || 'luong') === 'luong') lockMonth(s.month);
      log('Kỳ lương', last ? 'Duyệt bảng lương' : 'Duyệt một bước', `${s.name} · ${cur.step.label}`);
    });
    return sheet(sheetId);
  }
  function reject(sheetId, note = '') {
    const s = rawSheet(sheetId), cur = currentStep(s);
    if (!cur) throw new Error('Bảng lương không ở bước chờ duyệt.');
    if (!canApprove(s)) throw new Error('Bạn không phải người duyệt ở bước này.');
    if (!String(note).trim()) throw new Error('Nhập lý do từ chối.');
    const steps = clone(s.steps); steps[cur.index] = { ...steps[cur.index], status: 'tu-choi', at: now(), by: session.employeeId, note };
    store.transaction(() => {
      store.update('payrollSheets', s.id, { steps, status: 'tu-choi', history: [...arr(s.history), { at: now(), by: session.employeeId, action: `Từ chối ở bước ${cur.index + 1} – ${cur.step.label}`, note }] });
      log('Kỳ lương', 'Từ chối bảng lương', `${s.name} · ${note}`);
    });
    return sheet(sheetId);
  }
  const canMarkPaid = s => !!s && s.status === 'da-duyet' && (session.isHR || (person(session.employeeId)?.departmentId === 'PB03' && canSeeSheetPay(s)));
  function markPaid(sheetId) {
    const s = rawSheet(sheetId);
    if (!s || s.status !== 'da-duyet') throw new Error('Chỉ đánh dấu đã chi khi bảng lương đã duyệt.');
    if (!canMarkPaid(s)) throw new Error('Chỉ HCNS hoặc kế toán có quyền lương được đánh dấu đã chi.');
    store.transaction(() => { store.update('payrollSheets', s.id, { status: 'da-chi', paidAt: now(), history: [...arr(s.history), { at: now(), by: session.employeeId, action: 'Đánh dấu đã chi lương', note: '' }] }); log('Kỳ lương', 'Đã chi lương', s.name); });
    return sheet(sheetId);
  }
  function reopen(sheetId, reason = '') {
    requireHR();
    const s = rawSheet(sheetId);
    if (!s) throw new Error('Không tìm thấy bảng lương.');
    if (['da-duyet', 'da-chi'].includes(s.status)) throw new Error('Bảng lương đã duyệt, không mở lại được. Sai sót xử lý bằng truy lĩnh hoặc truy thu ở kỳ sau.');
    if (!String(reason).trim()) throw new Error('Nhập lý do mở lại.');
    store.transaction(() => { store.update('payrollSheets', s.id, { status: 'da-tinh', currentStep: 0, steps: arr(s.steps).map(x => ({ ...x, status: 'cho', at: null, by: null, note: '' })), history: [...arr(s.history), { at: now(), by: session.employeeId, action: 'Mở lại bảng lương', note: reason }] }); log('Kỳ lương', 'Mở lại bảng lương', `${s.name} · ${reason}`); });
    return sheet(sheetId);
  }
  function periodSummary(month) {
    const rawList = rawSheetsAll().filter(s => (!month || s.month === month) && canSee(s)).sort((a, b) => String(b.month).localeCompare(String(a.month)) || String(a.code).localeCompare(String(b.code)));
    const lines = rawList.flatMap(s => arr(s.lines));
    const allPay = rawList.length > 0 && rawList.every(canSeeSheetPay);
    const t = allPay ? totalsOf(lines) : { headcount: lines.length, gross: null, insNV: null, tax: null, net: null, employerCost: null, insDN: null };
    const order = ['nhap', 'da-tinh', 'tu-choi', 'cho-duyet', 'da-duyet', 'da-chi'];
    const status = rawList.length ? rawList.map(s => s.status).sort((a, b) => order.indexOf(a) - order.indexOf(b))[0] : null;
    return { month, sheets: rawList.map(sanitizeSheet), status, ...t, payMasked: !allPay };
  }

  /* ---------- phiếu lương ---------- */
  const visibleToEmployee = s => ['da-duyet', 'da-chi'].includes(s.status);
  function payslip(sheetId, employeeId) {
    const s = rawSheet(sheetId);
    if (!s || !canSeePay(employeeId)) return null;
    if (!canSee(s) && !(employeeId === session.employeeId && visibleToEmployee(s))) return null;
    const line = arr(s.lines).find(l => l.employeeId === employeeId);
    return line ? clone(line) : null;
  }
  const myPayslips = () => rawSheetsAll().filter(visibleToEmployee).map(s => {
    const line = arr(s.lines).find(l => l.employeeId === session.employeeId);
    return line ? { month: s.month, sheet: sanitizeSheet(s), line: clone(line) } : null;
  }).filter(Boolean).sort((a, b) => b.month.localeCompare(a.month));
  function sendPayslips(sheetId) {
    const s = rawSheet(sheetId);
    if (!s || !visibleToEmployee(s)) throw new Error('Chỉ gửi phiếu lương khi bảng lương đã duyệt.');
    if (!session.isHR) throw new Error('Chỉ HCNS được gửi phiếu lương.');
    const at = now(), lines = arr(s.lines).map(l => ({ ...l, sentAt: at }));
    store.transaction(() => { store.update('payrollSheets', s.id, { lines, sentAt: at, history: [...arr(s.history), { at, by: session.employeeId, action: 'Gửi phiếu lương qua email (mô phỏng)', note: `${lines.length} phiếu, mật khẩu mặc định là ngày sinh (ddmmyyyy)` }] }); log('Phiếu lương', 'Gửi phiếu lương', `${s.name} · ${lines.length} phiếu`); });
    return lines.length;
  }
  function payslipThread(employeeId, month) {
    if (!canSeePay(employeeId)) throw new Error('Bạn không có quyền trao đổi về phiếu lương của nhân sự này.');
    const id = `${employeeId}_${month}`;
    let rec = store.get('payslipThreads', id);
    if (!rec) {
      const hr = store.list('employees').find(e => e.departmentId === 'PB02' && e.titleId === 'CV03') || store.list('employees').find(e => e.departmentId === 'PB02');
      rec = store.insert('payslipThreads', { id, code: '', employeeId, month, createdBy: employeeId, createdAt: now(), approverId: hr?.id || null, chat: null });
    }
    return rec;
  }
  const canExportBank = sheetId => { const s = rawSheet(sheetId); return !!s && canSee(s) && visibleToEmployee(s) && canSeeSheetPay(s); };
  function bankRows(sheetId) {
    const s = rawSheet(sheetId);
    if (!s || !canSee(s)) return [];
    return arr(s.lines).map(l => {
      const e = person(l.employeeId) || {}, allowed = canSeePay(l.employeeId);
      return {
        employeeId: l.employeeId, code: e.code, name: e.name,
        bankName: allowed ? (e.bankName || '') : '', bankAccount: allowed ? (e.bankAccount || '') : '',
        amount: allowed ? l.net : null, note: `Luong thang ${fm(l.month)}`, payMasked: !allowed
      };
    });
  }
  const lockedMonths = () => arr(store.setting('bangLuong.lockedMonths', []));

  /* ---------- pha 3: lương biến đổi, kết quả kỳ, khoán tổ, tạm ứng, thưởng, báo cáo ---------- */
  function variable() { return { kpiTargetPct: 0.15, commissionRate: 0.02, pieceRate: 2500, from: '2026-12', ...(store.setting('bangLuong.variable') || {}) }; }
  function saveVariable(patch = {}) {
    requireHR();
    const next = { ...variable(), ...patch };
    if (!(next.kpiTargetPct >= 0 && next.kpiTargetPct <= 1) || !(next.commissionRate >= 0 && next.commissionRate <= 1) || !(next.pieceRate >= 0)) throw new Error('Tỷ lệ phải từ 0 đến 100% và đơn giá không âm.');
    store.transaction(() => { store.saveSetting('bangLuong.variable', next); log('Lương biến đổi', 'Lưu mặc định lương biến đổi', `P3 ${next.kpiTargetPct * 100}% · hoa hồng ${next.commissionRate * 100}% · đơn giá ${vn(next.pieceRate)}`); });
    return next;
  }
  const results = month => store.list('payResults').filter(r => !month || r.month === month);
  const result = (employeeId, month) => store.get('payResults', `${month}_${employeeId}`) || null;
  function saveResult({ employeeId, month, kpi, sales, output, note } = {}, source = 'tay') {
    requireHR();
    if (!person(employeeId)) throw new Error('Không tìm thấy nhân sự.');
    if (!/^\d{4}-\d{2}$/.test(month || '')) throw new Error('Tháng không hợp lệ.');
    if (lockedMonths().includes(month)) throw new Error(`Bảng lương tháng ${fm(month)} đã duyệt, không sửa kết quả kỳ được.`);
    const parse = v => { if (typeof v === 'number') return v; const t = String(v).trim().replace(/\s|₫|đ/g, ''); if (t.includes(',')) return Number(t.replace(/\./g, '').replace(',', '.')); if (/^\d{1,3}(\.\d{3})+$/.test(t)) return Number(t.replace(/\./g, '')); return Number(t); };
    const num = (v, max) => { if (v === undefined) return undefined; if (v === '' || v === null) return null; const n = parse(v); if (!(n >= 0) || (max && n > max)) throw new Error(max ? `Giá trị phải từ 0 đến ${max}.` : 'Giá trị không hợp lệ.'); return n; };
    const id = `${month}_${employeeId}`, prev = store.get('payResults', id) || {};
    const data = { month, employeeId, ...(kpi !== undefined ? { kpi: num(kpi, 200) } : {}), ...(sales !== undefined ? { sales: num(sales) } : {}), ...(output !== undefined ? { output: num(output) } : {}), ...(note !== undefined ? { note: String(note || '').trim() } : {}), source, updatedAt: now(), by: session.employeeId };
    let rec;
    store.transaction(() => { rec = prev.id ? store.update('payResults', id, data) : store.insert('payResults', { id, code: '', ...data }); log('Kết quả kỳ', 'Cập nhật kết quả kỳ', `${person(employeeId).name} · ${fm(month)}`); });
    return rec;
  }
  function importResults(month, rows = []) {
    requireHR();
    let inserted = 0, updated = 0; const errors = [];
    arr(rows).forEach((row, i) => {
      try {
        const emp = store.list('employees').find(e => e.code === String(row.code || '').trim());
        if (!emp) throw new Error('Không tìm thấy mã nhân sự.');
        const existed = !!result(emp.id, month);
        const pick = k => (row[k] === undefined || row[k] === '' ? undefined : row[k]);
        saveResult({ employeeId: emp.id, month, kpi: pick('kpi'), sales: pick('sales'), output: pick('output'), note: row.note }, 'import');
        existed ? updated++ : inserted++;
      } catch (e) { errors.push({ row: i + 1, message: e.message }); }
    });
    return { inserted, updated, errors };
  }
  function resultNeeds(month) {
    const map = { HTL02: ['3p', 'kpi'], HTL03: ['doanh-so', 'sales'], HTL04: ['san-pham', 'output'] };
    return employeesInMonth(month).map(e => {
      const segs = segments(e.id, month), c = segs[segs.length - 1]?.contract, m = map[c?.salaryFormId];
      if (!m) return null;
      const r = result(e.id, month);
      return { employee: e, form: m[0], field: m[1], contractCode: c.code, has: r && r[m[1]] !== undefined && r[m[1]] !== null, value: r?.[m[1]] ?? null, result: r };
    }).filter(Boolean);
  }
  const rawPieceJobs = month => store.list('pieceJobs').filter(j => !month || j.month === month).sort((a, b) => String(a.code).localeCompare(String(b.code)));
  const pieceJobs = month => rawPieceJobs(month).map(sanitizeJob);
  function rawJobSplit(job) {
    const j = typeof job === 'string' ? store.get('pieceJobs', job) : (job?.id && job.payMasked ? store.get('pieceJobs', job.id) || job : job), C = CC();
    if (!j || !C || !/^\d{4}-\d{2}$/.test(j.month || '')) return [];
    const dates = C.monthDates(j.month);
    const rows = arr(j.memberIds).map(id => {
      const workDays = dates.reduce((t, d) => { const r = C.computeDay(id, d); return t + (r.projectId === j.projectId && r.work > 0 ? r.work : 0); }, 0);
      const coefficient = Number(j.coefficients?.[id] ?? 1) || 0;
      return { employeeId: id, workDays: r2(workDays), coefficient, points: r2(workDays * coefficient) };
    });
    const total = rows.reduce((t, r) => t + r.points, 0), amount = Number(j.amount ?? (Number(j.quantity || 0) * Number(j.unitPrice || 0)));
    rows.forEach(r => { r.share = total ? R(amount * r.points / total) : 0; });
    return rows;
  }
  function jobSplit(job) {
    return rawJobSplit(job).map(r => (canSeePay(r.employeeId) ? { ...r, payMasked: false } : { ...r, share: null, payMasked: true }));
  }
  function saveJob(obj = {}) {
    requireHR();
    if (!/^\d{4}-\d{2}$/.test(obj.month || '')) throw new Error('Chọn tháng.');
    if (lockedMonths().includes(obj.month)) throw new Error(`Bảng lương tháng ${fm(obj.month)} đã duyệt.`);
    if (!store.catalog('cong_trinh').some(p => p.id === obj.projectId)) throw new Error('Chọn công trình.');
    if (!arr(obj.memberIds).length) throw new Error('Chọn ít nhất một thành viên.');
    const quantity = Number(obj.quantity), unitPrice = Number(obj.unitPrice);
    if (!(quantity > 0) || !(unitPrice > 0)) throw new Error('Khối lượng và đơn giá phải lớn hơn 0.');
    const data = { month: obj.month, projectId: obj.projectId, team: String(obj.team || '').trim() || 'Tổ khoán', memberIds: arr(obj.memberIds), item: String(obj.item || '').trim() || 'Hạng mục khoán', unit: String(obj.unit || '').trim() || 'm²', quantity, unitPrice, amount: R(quantity * unitPrice), coefficients: Object.fromEntries(arr(obj.memberIds).map(id => [id, Number(obj.coefficients?.[id] ?? 1) || 1])), status: obj.status === 'nghiem-thu' ? 'nghiem-thu' : 'nhap', note: String(obj.note || '').trim(), by: session.employeeId, at: now() };
    let rec;
    store.transaction(() => {
      if (obj.id && store.get('pieceJobs', obj.id)) rec = store.update('pieceJobs', obj.id, data);
      else { const n = rawPieceJobs(obj.month).length + 1; rec = store.insert('pieceJobs', { id: `KT-${obj.month}-${Date.now().toString(36)}`, code: `KT-${obj.month.replace('-', '')}-${String(n).padStart(2, '0')}`, ...data }); }
      log('Khoán tổ', obj.id ? 'Sửa khoán tổ' : 'Tạo khoán tổ', `${rec.code} · ${rec.item} · ${vn(rec.amount)}`);
    });
    return rec;
  }
  function removeJob(id, reason = '') {
    requireHR();
    const j = store.get('pieceJobs', id);
    if (!j) throw new Error('Không tìm thấy khoán tổ.');
    if (!String(reason).trim()) throw new Error('Nhập lý do xoá.');
    if (lockedMonths().includes(j.month)) throw new Error('Bảng lương tháng này đã duyệt.');
    store.transaction(() => { store.remove('pieceJobs', id); log('Khoán tổ', 'Xoá khoán tổ', `${j.code} · ${reason}`); });
    return true;
  }
  const rawAdvances = (employeeId, month) => store.list('requests').filter(r => r.type === 'tam-ung' && r.employeeId === employeeId && r.data?.deductMonth === month && ['da-duyet', 'cho-duyet'].includes(r.status))
    .map(r => ({ requestId: r.id, code: r.code, amount: Number(r.data?.amount || 0), date: r.data?.date || '', status: r.status }));
  const advances = (employeeId, month) => rawAdvances(employeeId, month).map(a => (canSeePay(employeeId) ? { ...a, payMasked: false } : { ...a, amount: null, payMasked: true }));

  function bonusLine(employeeId, month, cfg = {}) {
    const emp = person(employeeId), P = params(`${month}-28`), year = Number(cfg.year || (Number(month.slice(0, 4)) - (month.slice(5) === '12' ? 0 : 1)));
    const explain = [], flags = [];
    let amount = 0, formula = '';
    if (cfg.kind === 'co-dinh') { amount = Number(cfg.amount || 0); formula = 'Số tiền cố định theo quyết định thưởng'; }
    else {
      const c = contractOn(employeeId, `${year}-12-31`) || store.list('contracts').filter(x => x.employeeId === employeeId && usable(x)).sort((a, b) => String(b.startDate).localeCompare(String(a.startDate)))[0];
      const monthly = c ? (FORM_KIND[c.salaryFormId] === 'cong-nhat' ? Number(c.dailyRate || c.baseSalary) * 26 : Number(c.baseSalary || 0)) : 0;
      const start = emp.startDate || `${year}-01-01`;
      let months = start < `${year}-01-01` ? 12 : start > `${year}-12-31` ? 0 : 12 - Number(start.slice(5, 7)) + (Number(start.slice(8, 10)) <= 15 ? 1 : 0);
      const end = CC()?.termDate?.(employeeId);
      if (end && end <= `${year}-12-31`) months = Math.max(0, months - (12 - Number(end.slice(5, 7)) + 1));
      amount = R(monthly * months / 12); formula = `${vn(monthly)} × ${months}/12 tháng làm việc năm ${year}`;
    }
    explain.push({ group: 'thu-nhap', label: cfg.kind === 'co-dinh' ? 'Thưởng' : `Lương tháng 13 năm ${year}`, formula, amount: R(amount) });
    const ctype = (() => { const c = contractOn(employeeId, `${month}-28`); return c ? store.catalog('loai_hop_dong').find(t => t.id === c.typeId) : null; })();
    const short = ctype && ctype.months != null && Number(ctype.months) < 3;
    const sal = rawSheetsAll().filter(x => x.month === month && (x.type || 'luong') === 'luong').flatMap(x => arr(x.lines)).find(l => l.employeeId === employeeId);
    let tax = { method: 'luy-tien', amount: 0, brackets: [] };
    if (short) { tax = emp.commit08 || amount < P.flatThreshold ? { method: 'khong', amount: 0, brackets: [] } : { method: '10%', amount: R(amount * P.flatRate), brackets: [] }; explain.push({ group: 'thue', label: 'Thuế TNCN', formula: tax.method === '10%' ? `Hợp đồng dưới 3 tháng: ${vn(amount)} × 10%` : 'Không khấu trừ', amount: tax.amount }); }
    else if (sal && sal.tax?.method === 'luy-tien') { const combined = Math.max(0, sal.taxableIncome + amount - sal.deduction.total), t = taxBrackets(combined, P.brackets); tax = { method: 'luy-tien', amount: Math.max(0, t.amount - sal.tax.amount), brackets: t.rows }; explain.push({ group: 'thue', label: 'Thuế TNCN (gộp với lương cùng tháng)', formula: `(Thu nhập chịu thuế lương ${vn(sal.taxableIncome)} + thưởng ${vn(amount)} − giảm trừ ${vn(sal.deduction.total)}) → thuế ${vn(t.amount)} − thuế lương đã khấu trừ ${vn(sal.tax.amount)}`, amount: tax.amount }); }
    else { const t = taxBrackets(amount, P.brackets); tax = { method: 'luy-tien', amount: t.amount, brackets: t.rows }; flags.push('thue-uoc-tinh'); explain.push({ group: 'thue', label: 'Thuế TNCN (ước tính)', formula: 'Chưa có bảng lương cùng tháng: tính lũy tiến trên tiền thưởng; quyết toán năm sẽ điều chỉnh', amount: tax.amount }); }
    explain.push({ group: 'khau-tru', label: 'Bảo hiểm bắt buộc', formula: 'Thưởng không tính đóng bảo hiểm', amount: 0 });
    if (!emp.bankAccount) flags.push('thieu-tk');
    const zero = { bhxh: 0, bhyt: 0, bhtn: 0, total: 0 };
    return { employeeId, month, kind: 'thuong', blockId: blockFor(employeeId)?.id || null, contractCodes: [], standard: 0, paidDays: 0, workDays: 0, projectDays: 0, segments: [],
      income: { salary: 0, ot: 0, otItems: [], night: 0, allowances: [], chuyenCan: 0, bonusDecision: 0, bonusOther: R(amount), custom: [], variable: [], retro: [] }, allowanceTotal: 0, variableTotal: 0, retroTotal: 0,
      gross: R(amount), exempt: { ot: 0, night: 0, allowances: 0, total: 0 }, taxableIncome: R(amount),
      insurance: { applies: false, reason: 'Thưởng không tính đóng bảo hiểm', base: 0, nv: { ...zero }, dn: { ...zero, kpcd: 0 } }, dependents: 0, deduction: { self: 0, dependents: 0, insurance: 0, total: 0 }, assessable: R(amount),
      tax, advance: 0, advanceItems: [], deductOther: 0, customDeduct: 0, net: R(amount - tax.amount), employerCost: R(amount), flags, explain, adjust: {}, computedAt: now() };
  }
  function bonusLines(month, cfg) { return employeesInMonth(month).map(e => bonusLine(e.id, month, cfg)).filter(l => l.gross > 0); }
  function createBonusSheet(month, cfg = {}) {
    requireHR();
    if (!/^\d{4}-\d{2}$/.test(month || '')) throw new Error('Tháng không hợp lệ.');
    const kind = cfg.kind === 'co-dinh' ? 'co-dinh' : 'thang-13';
    if (kind === 'co-dinh' && !(Number(cfg.amount) > 0)) throw new Error('Nhập số tiền thưởng mỗi người.');
    const bonus = { kind, amount: Number(cfg.amount || 0), year: Number(cfg.year || (Number(month.slice(0, 4)) - (month.slice(5) === '12' ? 0 : 1))) };
    const lines = bonusLines(month, bonus);
    if (!lines.length) throw new Error('Không có nhân sự đủ điều kiện nhận thưởng.');
    const flowBlock = blocks().find(b => b.code === 'VP') || blocks()[0], n = rawSheetsAll().filter(x => x.month === month && x.type === 'thuong').length + 1, at = now();
    let rec;
    store.transaction(() => {
      rec = store.insert('payrollSheets', { id: `BT-${month}-${Date.now().toString(36)}`, code: `BT-${month.replace('-', '')}-${String(n).padStart(2, '0')}`, type: 'thuong', bonus, month, blockId: flowBlock?.id || null,
        name: String(cfg.name || '').trim() || (kind === 'thang-13' ? `Thưởng tháng 13 năm ${bonus.year}` : `Thưởng tháng ${fm(month)}`), status: 'da-tinh',
        steps: arr(flowBlock?.approvalFlow).map(x => ({ label: x.label, employeeId: x.employeeId, status: 'cho', at: null, by: null, note: '' })), currentStep: 0,
        lines, adjustments: {}, totals: totalsOf(lines), computedAt: at, submittedAt: null, approvedAt: null, paidAt: null, sentAt: null,
        history: [{ at, by: session.employeeId, action: 'Tạo kỳ thưởng', note: kind === 'thang-13' ? `Lương tháng 13 theo số tháng làm việc năm ${bonus.year}` : `${vn(bonus.amount)} mỗi người` }] });
      log('Kỳ thưởng', 'Tạo kỳ thưởng', `${rec.name} · ${lines.length} người`);
    });
    return sanitizeSheet(rec);
  }
  const salaryLinesOf = month => rawSheetsAll().filter(x => x.month === month && (x.type || 'luong') === 'luong' && canSee(x)).flatMap(x => arr(x.lines));
  function allocation(month) {
    const C = CC(), src = salaryLinesOf(month), map = new Map();
    const add = (key, name, line, frac, days) => {
      const row = map.get(key) || { projectId: key, name, people: new Set(), days: 0, gross: 0, employerCost: 0, allPay: true };
      row.people.add(line.employeeId); row.days += days;
      if (canSeePay(line.employeeId)) { row.gross += line.gross * frac; row.employerCost += line.employerCost * frac; }
      else row.allPay = false;
      map.set(key, row);
    };
    src.forEach(l => {
      const per = {}; let worked = 0;
      C.monthDates(month).forEach(d => { const r = C.computeDay(l.employeeId, d); if (r.work > 0) { worked += r.work; if (r.projectId) per[r.projectId] = (per[r.projectId] || 0) + r.work; } });
      const projTotal = Object.values(per).reduce((a, b) => a + b, 0);
      Object.entries(per).forEach(([pid, w]) => add(pid, store.catalog('cong_trinh').find(p => p.id === pid)?.name || pid, l, worked ? w / worked : 0, w));
      const rest = worked ? (worked - projTotal) / worked : 1;
      if (rest > 0.0001) add(null, 'Chi phí chung (không gắn công trình)', l, rest, worked - projTotal);
    });
    const rows = [...map.values()].map(r => ({
      projectId: r.projectId, name: r.name, people: r.people.size, days: r2(r.days),
      gross: r.allPay ? R(r.gross) : null, employerCost: r.allPay ? R(r.employerCost) : null, payMasked: !r.allPay
    })).sort((a, b) => (b.employerCost ?? -1) - (a.employerCost ?? -1) || b.days - a.days);
    const totalPayOk = src.length > 0 && src.every(l => canSeePay(l.employeeId));
    return {
      rows,
      total: {
        people: new Set(src.map(l => l.employeeId)).size,
        gross: totalPayOk ? rows.reduce((t, r) => t + (r.gross || 0), 0) : null,
        employerCost: totalPayOk ? rows.reduce((t, r) => t + (r.employerCost || 0), 0) : null,
        payMasked: src.length > 0 && !totalPayOk
      },
      source: src.length ? 'bang-luong' : 'trong'
    };
  }
  const prevMonthOf = m => { const [y, mo] = m.split('-').map(Number); return mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, '0')}`; };
  function insuranceRows(month) {
    const cur = new Map(salaryLinesOf(month).map(l => [l.employeeId, l])), prevLines = salaryLinesOf(prevMonthOf(month)), baseline = prevLines.length > 0, prev = new Map(prevLines.map(l => [l.employeeId, l]));
    const ids = [...new Set([...cur.keys(), ...[...prev.keys()].filter(id => prev.get(id).insurance.applies)])];
    return ids.map(id => {
      const l = cur.get(id), p = prev.get(id), e = person(id) || {}, allowed = canSeePay(id);
      const on = !!l?.insurance.applies, was = !!p?.insurance.applies;
      const change = !baseline ? '' : on && !was ? 'tang' : !on && was ? 'giam' : on && was && l.insurance.base !== p.insurance.base ? 'dieu-chinh' : '';
      if (!on && !was) return null;
      return {
        employeeId: id, code: e.code, name: e.name, bhxhNo: e.bhxhNo || '',
        base: allowed ? (on ? l.insurance.base : 0) : null,
        nv: allowed ? (on ? l.insurance.nv.total : 0) : null,
        dn: allowed ? (on ? l.insurance.dn.total : 0) : null,
        total: allowed ? (on ? l.insurance.nv.total + l.insurance.dn.total : 0) : null,
        change, payMasked: !allowed,
        note: !baseline ? 'Chưa có kỳ trước để so sánh tăng/giảm' : change === 'tang' ? 'Báo tăng' : change === 'giam' ? (l ? l.insurance.reason || 'Báo giảm' : 'Báo giảm: không còn trong bảng lương') : change === 'dieu-chinh' ? (allowed ? `Điều chỉnh mức đóng ${vn(p.insurance.base)} → ${vn(l.insurance.base)}` : 'Điều chỉnh mức đóng bảo hiểm') : ''
      };
    }).filter(Boolean).sort((a, b) => String(a.code).localeCompare(String(b.code), 'vi', { numeric: true }));
  }
  function taxRows(month) {
    const map = new Map();
    rawSheetsAll().filter(x => x.month === month && canSee(x)).flatMap(x => arr(x.lines)).forEach(l => {
      const r = map.get(l.employeeId) || { employeeId: l.employeeId, method: l.tax.method, gross: 0, taxable: 0, deduction: 0, assessable: 0, tax: 0 };
      r.gross += l.gross; r.taxable += l.taxableIncome; r.tax += l.tax.amount;
      if (l.kind !== 'thuong') { r.deduction += l.deduction.total; r.assessable += l.assessable; r.method = l.tax.method; } else r.assessable += l.assessable;
      map.set(l.employeeId, r);
    });
    return [...map.values()].map(r => {
      const e = person(r.employeeId) || {}, allowed = canSeePay(r.employeeId);
      return {
        employeeId: r.employeeId, code: e.code, name: e.name, taxCode: e.taxCode || '', method: r.method,
        gross: allowed ? R(r.gross) : null, taxable: allowed ? R(r.taxable) : null, deduction: allowed ? R(r.deduction) : null,
        assessable: allowed ? R(r.assessable) : null, tax: allowed ? R(r.tax) : null, payMasked: !allowed
      };
    }).sort((a, b) => String(a.code).localeCompare(String(b.code), 'vi', { numeric: true }));
  }

  function testFormula(kindOrId, cfg = {}, employeeId, month) {
    if (!canSeePay(employeeId)) throw new Error('Bạn không có quyền xem lương của nhân sự này để tính thử.');
    const base = templateById(kindOrId) || templates()[kindOrId] || templates().thang;
    const kind = base?.kind || (kindOrId === 'cong-nhat' ? 'cong-nhat' : 'thang');
    const custom = arr(cfg.custom).map(c => ({ ...c, kind: c.kind === 'khau-tru' ? 'khau-tru' : 'thu-nhap', taxable: c.taxable !== false, formula: String(c.formula || '').trim() }));
    const check = validateTemplate(kind, { custom });
    const line = calcLine(employeeId, month, {}, { template: { ...base, custom } });
    const used = new Set(); custom.forEach(c => { if (c.formula) { const r = parseFormula(c.formula); r.vars.forEach(v => used.add(v)); } });
    return { ok: check.ok, errors: check.errors, columns: custom.map(c => ({ key: c.key, label: c.label, formula: c.formula, value: Number(arr(line.income.custom).find(x => x.key === c.key)?.amount || 0), error: line.formulaErrors?.[c.key] || check.errors[c.key] || '' })),
      vars: Object.fromEntries([...used].map(k => [k, line.formulaVars?.[k] ?? 0])), line };
  }
  function syncResults(month, source, { overwrite = false } = {}) {
    requireHR();
    const field = { crm: 'sales', kpi: 'kpi', 'san-xuat': 'output' }[source];
    if (!field) throw new Error('Nguồn đồng bộ không hợp lệ.');
    const label = { crm: 'CRM', kpi: 'Đánh giá KPI', 'san-xuat': 'Sản xuất' }[source];
    const seeded = text => { let h = 2166136261; for (const ch of text) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
    let updated = 0, skipped = 0;
    const stamp = new Date(), note = `Đồng bộ từ ${label} (mô phỏng) lúc ${String(stamp.getHours()).padStart(2, '0')}:${String(stamp.getMinutes()).padStart(2, '0')} ${u.date(u.today())}`;
    resultNeeds(month).filter(n => n.field === field).forEach(n => {
      if (n.has && n.result?.source === 'tay' && !overwrite) { skipped++; return; }
      const r = seeded(`${n.employee.code}|${month}|${source}`);
      const value = field === 'sales' ? Math.round((300 + r * 1200)) * 1000000 : field === 'kpi' ? Math.round(85 + r * 30) : Math.round(1800 + r * 900);
      saveResult({ employeeId: n.employee.id, month, [field]: value, note }, 'he-thong');
      updated++;
    });
    log('Kết quả kỳ', `Đồng bộ ${label}`, `${fm(month)} · cập nhật ${updated}, giữ nguyên ${skipped} số nhập tay`);
    return { updated, skipped, source };
  }

  /* ---------- dữ liệu mẫu: kỳ 11/2026 ---------- */
  function ensureDemo() {
    if (Number(store.setting('bangLuong.demoVersion', 0)) >= 1) return;
    const C = CC();
    if (!C || u.today() < '2026-12-01' || !C.isClosed('2026-11')) return;
    if (rawSheetsAll().some(s => s.month === '2026-11')) { store.saveSetting('bangLuong.demoVersion', 1); return; }
    const t = (d, h) => `2026-12-${d}T${h}:00+07:00`;
    store.transaction(() => {
      const made = {};
      blocks().forEach(b => { made[b.code] = createSheet(b, '2026-11', t('05', '09:10')); });
      const step = (s, idx, by, at, note = '') => { s.steps[idx] = { ...s.steps[idx], status: 'da-duyet', at, by, note }; s.history.push({ at, by, action: `Duyệt bước ${idx + 1}/${s.steps.length} – ${s.steps[idx].label}`, note }); };
      const submitAt = (s, at) => { s.status = 'cho-duyet'; s.submittedAt = at; s.currentStep = 0; s.history.push({ at, by: 'E001', action: 'Gửi duyệt', note: '' }); };
      const vp = made.VP, nm = made.NM, ct = made.CT;
      if (vp) { submitAt(vp, t('05', '10:00')); step(vp, 0, 'E007', t('05', '15:20'), 'Đã đối chiếu bảng công và thuế.'); step(vp, 1, 'E002', t('06', '08:45')); vp.status = 'da-duyet'; vp.approvedAt = t('06', '08:45'); vp.status = 'da-chi'; vp.paidAt = t('08', '09:00'); vp.sentAt = t('08', '09:05'); vp.lines = vp.lines.map(l => ({ ...l, sentAt: vp.sentAt })); vp.history.push({ at: vp.paidAt, by: 'E007', action: 'Đánh dấu đã chi lương', note: 'Chuyển khoản qua Vietcombank' }, { at: vp.sentAt, by: 'E001', action: 'Gửi phiếu lương qua email (mô phỏng)', note: `${vp.lines.length} phiếu` }); }
      if (nm) { submitAt(nm, t('05', '10:05')); step(nm, 0, 'E017', t('05', '13:30')); step(nm, 1, 'E007', t('05', '16:10')); step(nm, 2, 'E002', t('06', '09:00')); nm.status = 'da-duyet'; nm.approvedAt = t('06', '09:00'); nm.currentStep = 2; }
      if (ct) { submitAt(ct, t('05', '10:10')); step(ct, 0, 'E033', t('05', '17:40'), 'Đã đối chiếu ngày công tại công trình, ngày 20/11 ngừng việc do mưa trả 70%.'); ct.currentStep = 1; }
      ['VP', 'NM', 'CT'].forEach(k => { const s = made[k]; if (s) store.update('payrollSheets', s.id, s); });
      if (vp || nm) store.saveSetting('bangLuong.lockedMonths', ['2026-11']);
      // một luồng hỏi đáp phiếu lương mẫu
      if (ct && arr(ct.lines).some(l => l.employeeId === 'E034')) {
        store.insert('payslipThreads', { id: 'E034_2026-11', code: '', employeeId: 'E034', month: '2026-11', createdBy: 'E034', createdAt: t('06', '08:10'), approverId: 'E001', chat: { status: 'dang-xu-ly', priority: 'binh-thuong', deadlineFrom: t('06', '08:10'), deadlineTo: t('08', '17:00'), to: ['E001'], cc: ['E033'], messages: [
          { id: 'PT-E034-1', by: 'E034', at: t('06', '08:10'), to: ['E001'], cc: ['E033'], text: 'Chị ơi ngày 20/11 em lên công trường nhưng mưa nên nghỉ, sao phiếu chỉ tính 70% ạ?', files: [] },
          { id: 'PT-E034-2', by: 'E001', at: t('06', '09:25'), to: ['E034'], cc: ['E033'], text: 'Ngày 20/11 công trường ngừng việc do mưa lớn (sự cố khách quan, Điều 99). Đội đã thống nhất trả 70% lương ngày, vẫn cao hơn mức tối thiểu vùng. Em xem dòng “Lương công nhật” trên phiếu nhé.', files: [] }
        ] }, chatRead: { E001: t('06', '09:25') } });
      }
      store.saveSetting('bangLuong.demoVersion', 1);
    });
  }

  H.bangLuong = {
    version: 1, FORM_KIND, TEMPLATE_KINDS, STATUSES, COLUMNS, RELATIONS,
    params, paramVersions, saveParams, removeParams, regionOf,
    blocks, blockFor, saveBlock,
    templates, templateList, templateById, templateForLine, createTemplate, saveTemplate, deleteTemplate, setDefaultTemplate, sheetsUsingTemplate,
    segments, computeLine, columnValue, employeesInMonth,
    months, sheets, sheet, periodSummary, ensurePeriod, recompute, setAdjustment, submit, approve, reject, markPaid, reopen,
    canSee, canSeePay, canSeeSheetPay, canSeeJobPay, canApprove, canMarkPaid, canExportBank, currentStep,
    payslip, myPayslips, sendPayslips, payslipThread, bankRows, lockedMonths,
    variable, saveVariable, results, result, saveResult, importResults, resultNeeds, pieceJobs, saveJob, removeJob, jobSplit, advances,
    createBonusSheet, allocation, insuranceRows, taxRows,
    FORMULA_VARS, FORMULA_FUNCS, parseFormula, validateTemplate, testFormula, syncResults
  };

  try { migrate(); migrateV2(); migrateV3(); ensureDemo(); } catch (error) { console.error('Bảng lương: không khởi tạo được dữ liệu', error); }
})(window);
