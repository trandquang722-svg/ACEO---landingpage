/**
 * ACEO HRM · Chấm công engine (pha 1). Dữ liệu + tính công, không có giao diện.
 * Hợp đồng API: docs/hrm-app/CONTRACT-CC.md. Giao diện ở mod-cham-cong.js chỉ gọi HRM.chamCong.
 * Collections: attendanceLogs, shiftAssignments, timesheetEdits, stopWorks, policyAssignments, timesheetConfirms.
 * Catalogs: chinh_sach_cham_cong, cong_trinh, diem_cham_cong, ky_hieu_cong (+ ca_lam_viec, loai_nghi, ly_do_che_do, ly_do_vang_mat).
 * Chốt công dùng chung donTu.cai-dat-khac.closedPeriods (source: 'cham-cong').
 */
(function (window) {
  'use strict';
  const H = window.HRM;
  if (!H || !H.store) return;
  const { store, util: u, session } = H;
  const arr = v => (Array.isArray(v) ? v : []);
  const clone = v => JSON.parse(JSON.stringify(v));
  const CLOSE_KEY = 'donTu.cai-dat-khac.closedPeriods';
  const DEMO_FROM = '2026-11-01';
  const SYMBOL_DEFAULTS = {
    X: ['Đi làm đủ ca', '#13864F', 100, 'di-lam'], 'X/2': ['Làm nửa ca', '#13864F', 50, 'di-lam'], P: ['Nghỉ phép năm', '#0A74BB', 100, 'nghi-co-luong'],
    NB: ['Nghỉ bù', '#0A74BB', 100, 'nghi-co-luong'], R: ['Việc riêng có lương', '#0A74BB', 100, 'nghi-co-luong'], KL: ['Nghỉ không lương', '#DB3543', 0, 'nghi-khong-luong'],
    'Ô': ['Ốm hưởng BHXH', '#7952B3', 0, 'bhxh'], TS: ['Thai sản, chế độ BHXH', '#7952B3', 0, 'bhxh'], CT: ['Công tác', '#0685D6', 100, 'di-lam'],
    L: ['Nghỉ lễ, Tết', '#BD7600', 100, 'nghi-co-luong'], NV: ['Ngừng việc', '#5B6573', 100, 'khac'], V: ['Vắng không lý do', '#DB3543', 0, 'nghi-khong-luong'],
    '?': ['Thiếu giờ vào hoặc ra', '#BD7600', 0, 'khac'], 'CĐ': ['Làm theo chế độ giảm giờ', '#7952B3', 100, 'di-lam']
  };
  const LEAVE_KEY = { P: 'P', NB: 'NB', R: 'R', KL: 'KL', 'Ô': 'O', TS: 'TS' };
  const STOP_CAUSES = [
    { value: 'loi-cong-ty', label: 'Do lỗi của công ty', payPct: 100, hint: 'Ví dụ thiếu vật tư, máy hỏng do công ty. Trả đủ lương theo hợp đồng (Điều 99 khoản 1).' },
    { value: 'loi-nld', label: 'Do lỗi của người lao động', payPct: 0, hint: 'Người gây ra ngừng việc không được trả lương; người khác cùng tổ vẫn được trả theo thỏa thuận (Điều 99 khoản 2).' },
    { value: 'khach-quan', label: 'Sự cố khách quan', payPct: null, hint: 'Mưa bão, thiên tai, mất điện, dịch bệnh… Hai bên thỏa thuận; nếu ngừng từ 14 ngày làm việc trở xuống thì không thấp hơn lương tối thiểu vùng (Điều 99 khoản 3).' }
  ];

  /* ---------- tiện ích thời gian ---------- */
  const toMin = t => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? Number(m[1]) * 60 + Number(m[2]) : NaN; };
  const toTime = n => { const v = ((Math.round(n) % 1440) + 1440) % 1440; return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`; };
  const overlap = (a1, a2, b1, b2) => Math.max(0, Math.min(a2, b2) - Math.max(a1, b1));
  const monthOf = d => String(d || '').slice(0, 7);
  const monthDates = month => { const [y, m] = month.split('-').map(Number); const last = new Date(y, m, 0).getDate(); return Array.from({ length: last }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`); };
  const round = (v, p = 2) => Math.round(v * 10 ** p) / 10 ** p;
  const nowTime = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const startOfReq = r => r.data?.date || r.data?.from || r.data?.lastDay || String(r.createdAt || '').slice(0, 10);
  function rng(seedText) {
    let h = 2166136261;
    for (const ch of String(seedText)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    let a = h >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const shiftSpan = shift => {
    if (!shift) return null;
    const start = toMin(shift.start); let end = toMin(shift.end);
    if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
    const overnight = end <= start; if (overnight) end += 1440;
    let bs = toMin(shift.breakStart), be = toMin(shift.breakEnd);
    if (Number.isFinite(bs) && Number.isFinite(be)) { if (bs < start) bs += 1440; if (be <= bs) be += 1440; } else { bs = be = NaN; }
    const breakMin = Number.isFinite(bs) ? overlap(bs, be, start, end) : 0;
    return { start, end, bs, be, breakMin, overnight, minutes: Math.max(1, end - start - breakMin), workDays: Number(shift.workDays ?? 1) };
  };
  const workedIn = (sp, a, b) => Math.max(0, overlap(a, b, sp.start, sp.end) - (Number.isFinite(sp.bs) ? overlap(a, b, Math.max(sp.bs, sp.start), Math.min(sp.be, sp.end)) : 0));
  const nightOf = (a, b) => overlap(a, b, 22 * 60, 30 * 60) + overlap(a, b, -120, 6 * 60) + overlap(a, b, 46 * 60, 54 * 60);
  const log = (section, action, detail = '') => { try { store.logActivity({ module: 'cham-cong', section, action, detail }); } catch (_) { /* ignore */ } };
  const person = id => store.get('employees', id);
  const employeeName = id => person(id)?.name || id;

  /* ---------- migrate dữ liệu cũ ---------- */
  function migrate() {
    if (Number(store.setting('chamCong.seedVersion', 0)) >= 1) return;
    const seed = window.HRM_SEED || {}, cats = seed.catalogs || {};
    store.transaction(() => {
      ['chinh_sach_cham_cong', 'cong_trinh', 'diem_cham_cong', 'ky_hieu_cong'].forEach(k => { const list = store.catalog(k); if (!list.length) arr(cats[k]).forEach(it => list.push(clone(it))); });
      ['ca_lam_viec', 'phong_ban', 'vi_tri_cong_viec', 'hinh_thuc_luong', 'ly_do_che_do'].forEach(k => { const list = store.catalog(k); arr(cats[k]).forEach(it => { if (!list.some(x => x.id === it.id)) list.push(clone(it)); }); });
      [['loai_nghi', ['symbol']], ['ly_do_che_do', ['mode', 'symbol', 'minutes']], ['ly_do_vang_mat', ['countAsWork']]].forEach(([k, fields]) => {
        const list = store.catalog(k);
        arr(cats[k]).forEach(src => { const row = list.find(x => x.id === src.id); if (row) fields.forEach(f => { if (row[f] === undefined && src[f] !== undefined) row[f] = src[f]; }); });
      });
      arr(seed.employees).forEach(src => { const row = store.get('employees', src.id); if (row && row.compLeaveHours === undefined && src.compLeaveHours !== undefined) row.compLeaveHours = src.compLeaveHours; });
      const isNew = id => /^(E03[3-7]|HD0(39|4[0-3]))$/.test(id);
      ['employees', 'contracts'].forEach(col => { const rows = store.list(col); arr(seed[col]).filter(r => isNew(r.id)).forEach(r => { if (!rows.some(x => x.id === r.id)) rows.push({ ...clone(r), leaveQuota: col === 'employees' ? Number(r.leaveQuota ?? 0) : r.leaveQuota }); }); });
      if (!store.list('policyAssignments').length) arr(seed.policyAssignments).forEach(a => store.list('policyAssignments').push(clone(a)));
      if (!store.setting('chamCong.general')) store.saveSetting('chamCong.general', clone(seed.settings?.chamCong?.general || { closeDay: 4, payDay: 8, defaultPolicyId: 'CSCC01', missingAtClose: 'chan' }));
      store.saveSetting('chamCong.seedVersion', 1);
    });
  }

  /* ---------- chỉ mục, làm mới khi store đổi ---------- */
  let version = 0, cache = null;
  store.onChange(() => { version++; });
  const push = (map, key, val) => { const list = map.get(key); if (list) list.push(val); else map.set(key, [val]); };
  function idx() {
    if (cache && cache.version === version) return cache;
    const c = { version, logs: new Map(), reqs: new Map(), swaps: new Map(), edits: new Map(), shiftsSet: new Map(), days: new Map(), terms: new Map() };
    store.list('attendanceLogs').forEach(l => push(c.logs, `${l.employeeId}|${l.date}`, l));
    c.logs.forEach(list => list.sort((a, b) => toMin(a.time) - toMin(b.time)));
    store.list('requests').forEach(r => {
      if (r.status === 'da-duyet' || r.status === 'cho-duyet') push(c.reqs, r.employeeId, r);
      if (r.status === 'da-duyet' && r.type === 'doi-ca' && r.data?.swapWithEmployeeId) push(c.swaps, `${r.data.swapWithEmployeeId}|${r.data.date}`, r);
      if (r.status === 'da-duyet' && r.type === 'thoi-viec' && r.data?.lastDay) c.terms.set(r.employeeId, minDate(c.terms.get(r.employeeId), u.addDays(r.data.lastDay, 1)));
    });
    store.list('decisions').forEach(d => { if (d.status === 'da-duyet' && d.kind === 'cham-dut-hdld' && d.effectiveDate) c.terms.set(d.employeeId, minDate(c.terms.get(d.employeeId), d.effectiveDate)); });
    store.list('timesheetEdits').forEach(e => push(c.edits, `${e.employeeId}|${e.date}`, e));
    c.edits.forEach(list => list.sort((a, b) => String(b.at).localeCompare(String(a.at))));
    store.list('shiftAssignments').forEach(a => c.shiftsSet.set(`${a.employeeId}|${a.date}`, a));
    c.shiftCat = new Map(store.catalog('ca_lam_viec').map(x => [x.id, x]));
    c.pointCat = new Map(store.catalog('diem_cham_cong').map(x => [x.id, x]));
    c.policyCat = new Map(store.catalog('chinh_sach_cham_cong').map(x => [x.id, x]));
    c.leaveCat = new Map(store.catalog('loai_nghi').map(x => [x.id, x]));
    c.cheDoCat = new Map(store.catalog('ly_do_che_do').map(x => [x.id, x]));
    c.vangCat = new Map(store.catalog('ly_do_vang_mat').map(x => [x.id, x]));
    c.symbolCat = new Map(store.catalog('ky_hieu_cong').map(x => [x.code, x]));
    c.holidays = new Map(arr(store.data.calendar?.holidays).map(h => (typeof h === 'string' ? [h, { date: h, name: 'Ngày lễ' }] : [h.date, h])));
    c.assign = store.list('policyAssignments').slice().sort((a, b) => String(b.from).localeCompare(String(a.from)));
    c.closed = new Map(arr(store.setting(CLOSE_KEY, [])).map(x => [x.month, x]));
    c.stops = store.list('stopWorks');
    cache = c;
    return c;
  }
  function minDate(a, b) { return !a ? b : !b ? a : (a < b ? a : b); }

  /* ---------- danh mục, chính sách ---------- */
  const general = () => ({ closeDay: 4, payDay: 8, defaultPolicyId: 'CSCC01', missingAtClose: 'chan', ...(store.setting('chamCong.general') || {}) });
  function symbolInfo(code) {
    const row = idx().symbolCat.get(code), d = SYMBOL_DEFAULTS[code] || [code, '#5B6573', 0, 'khac'];
    return { code, name: row?.name || d[0], color: row?.color || d[1], paidPct: Number(row?.paidPct ?? d[2]), group: row?.group || d[3] };
  }
  const policies = () => store.catalog('chinh_sach_cham_cong').filter(p => p.active !== false);
  const policy = id => idx().policyCat.get(id);
  function policyFor(employeeId, date) {
    const c = idx(), emp = person(employeeId), d = date || u.today();
    const own = c.assign.find(a => a.targetType === 'employee' && a.targetId === employeeId && a.from <= d);
    const dep = !own && emp ? c.assign.find(a => a.targetType === 'department' && a.targetId === emp.departmentId && a.from <= d) : null;
    return c.policyCat.get((own || dep)?.policyId) || c.policyCat.get(general().defaultPolicyId) || policies()[0] || null;
  }
  function termDate(employeeId) { const emp = person(employeeId); return minDate(idx().terms.get(employeeId), emp?.endDate || null); }
  function employed(employeeId, date) {
    const emp = person(employeeId);
    if (!emp) return false;
    if (emp.startDate && date < emp.startDate) return false;
    const end = termDate(employeeId);
    return !(end && date >= end);
  }

  /* ---------- ca ---------- */
  const weekIndex = date => Math.floor(u.diffDays(date, '2026-01-05') / 7);
  function plannedShift(employeeId, date) {
    const c = idx(), set = c.shiftsSet.get(`${employeeId}|${date}`);
    if (set) return set.shiftId ? c.shiftCat.get(set.shiftId) || null : null;
    const pol = policyFor(employeeId, date);
    if (!pol) { const emp = person(employeeId); return emp?.shiftId && u.isWorkingDay(date) ? c.shiftCat.get(emp.shiftId) || null : null; }
    const base = arr(pol.week)[u.day(date).getDay()];
    if (!base) return null;
    const rot = arr(pol.rotation?.shifts).filter(Boolean);
    if (rot.length) {
      const offset = Number(String(person(employeeId)?.code || '').match(/(\d+)$/)?.[1] || 0);
      return c.shiftCat.get(rot[((weekIndex(date) + offset) % rot.length + rot.length) % rot.length]) || null;
    }
    return c.shiftCat.get(base) || null;
  }
  function shiftFor(employeeId, date) {
    const c = idx();
    if (c.holidays.has(date)) return null;
    const approved = arr(c.reqs.get(employeeId)).filter(r => r.status === 'da-duyet');
    const swap = approved.filter(r => r.type === 'doi-ca' && r.data?.date === date).slice(-1)[0];
    if (swap) return c.shiftCat.get(swap.data.toShiftId) || null;
    const partner = arr(c.swaps.get(`${employeeId}|${date}`)).slice(-1)[0];
    if (partner) return c.shiftCat.get(partner.data.fromShiftId) || null;
    const reg = approved.filter(r => r.type === 'dang-ky-ca' && r.data?.from <= date && r.data?.to >= date && arr(r.data.weekdays).map(Number).includes(u.day(date).getDay())).slice(-1)[0];
    if (reg) return c.shiftCat.get(reg.data.shiftId) || null;
    return plannedShift(employeeId, date);
  }
  function ensureOpen(date) { if (isClosed(monthOf(date))) throw new Error(`Kỳ công ${monthOf(date).split('-').reverse().join('/')} đã chốt. Mở chốt trước khi sửa.`); }
  function requireHR() { if (!session.isHR && !session.isManager) throw new Error('Chỉ HCNS hoặc quản lý được thực hiện thao tác này.'); }
  function setShift(employeeId, date, shiftId) {
    requireHR(); ensureOpen(date);
    const list = store.list('shiftAssignments'), existing = list.find(a => a.employeeId === employeeId && a.date === date);
    store.transaction(() => {
      if (existing) store.update('shiftAssignments', existing.id, { shiftId: shiftId || null, by: session.employeeId, at: new Date().toISOString() });
      else store.insert('shiftAssignments', { id: `SA-${employeeId}-${date}`, employeeId, date, shiftId: shiftId || null, by: session.employeeId, at: new Date().toISOString() });
      log('Phân ca', 'Phân ca một ngày', `${employeeName(employeeId)} · ${u.date(date)} · ${shiftId ? idx().shiftCat.get(shiftId)?.name || shiftId : 'Nghỉ'}`);
    });
  }
  function setShiftBulk({ employeeIds = [], from, to, weekdays = [0, 1, 2, 3, 4, 5, 6], shiftId = null } = {}) {
    requireHR();
    if (!from || !to || to < from) throw new Error('Khoảng ngày không hợp lệ.');
    const days = u.dates(from, to).filter(d => arr(weekdays).map(Number).includes(u.day(d).getDay()));
    days.forEach(ensureOpen);
    let count = 0;
    store.transaction(() => {
      const list = store.list('shiftAssignments');
      arr(employeeIds).forEach(eid => days.forEach(d => {
        const ex = list.find(a => a.employeeId === eid && a.date === d);
        if (ex) Object.assign(ex, { shiftId: shiftId || null, by: session.employeeId, at: new Date().toISOString() });
        else list.push({ id: `SA-${eid}-${d}`, employeeId: eid, date: d, shiftId: shiftId || null, by: session.employeeId, at: new Date().toISOString() });
        count++;
      }));
      log('Phân ca', 'Phân ca hàng loạt', `${arr(employeeIds).length} nhân sự · ${u.date(from)}–${u.date(to)} · ${shiftId ? idx().shiftCat.get(shiftId)?.name || shiftId : 'Nghỉ'}`);
      store.saveSetting('chamCong.lastBulk', new Date().toISOString());
    });
    return count;
  }

  /* ---------- giờ vào/ra ---------- */
  function logs({ employeeId, from, to, month } = {}) {
    const lo = month ? `${month}-01` : from || '0000', hi = month ? `${month}-31` : to || '9999';
    return store.list('attendanceLogs').filter(l => (!employeeId || l.employeeId === employeeId) && l.date >= lo && l.date <= hi)
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  }
  const sourceOfPoint = p => (p?.type === 'qr' ? 'qr' : p?.type === 'gps' ? 'app' : 'may');
  function addLog({ employeeId, date, time, type, pointId = null, source = 'tay', note = '' } = {}) {
    if (!person(employeeId)) throw new Error('Chọn nhân sự.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw new Error('Ngày không hợp lệ.');
    if (!Number.isFinite(toMin(time))) throw new Error('Giờ không hợp lệ (HH:mm).');
    if (!['in', 'out'].includes(type)) throw new Error('Chọn loại Vào hoặc Ra.');
    if (source === 'tay' && !String(note).trim()) throw new Error('Nhập lý do khi thêm giờ tay.');
    ensureOpen(date);
    const point = pointId ? idx().pointCat.get(pointId) : null;
    let rec;
    store.transaction(() => {
      rec = store.insert('attendanceLogs', { id: `CL-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, code: '', employeeId, date, time: toTime(toMin(time)), type, source, pointId: point?.id || null, projectId: point?.projectId || null, note: String(note || '').trim(), createdBy: session.employeeId, at: new Date().toISOString() });
      log('Giờ vào/ra', source === 'tay' ? 'Thêm giờ tay' : 'Ghi nhận giờ chấm', `${employeeName(employeeId)} · ${u.date(date)} ${rec.time} · ${type === 'in' ? 'Vào' : 'Ra'}${note ? ` · ${note}` : ''}`);
    });
    return rec;
  }
  function removeLog(id, reason) {
    const rec = store.get('attendanceLogs', id);
    if (!rec) throw new Error('Không tìm thấy giờ chấm.');
    if (!String(reason || '').trim()) throw new Error('Nhập lý do xoá.');
    requireHR(); ensureOpen(rec.date);
    store.transaction(() => { store.remove('attendanceLogs', id); log('Giờ vào/ra', 'Xoá giờ chấm', `${employeeName(rec.employeeId)} · ${u.date(rec.date)} ${rec.time} · ${reason}`); });
    return true;
  }
  function simulateScan(employeeId, pointId) {
    const date = u.today(), point = idx().pointCat.get(pointId);
    if (!point) throw new Error('Chọn điểm chấm công.');
    const last = arr(idx().logs.get(`${employeeId}|${date}`)).slice(-1)[0];
    return addLog({ employeeId, date, time: nowTime(), type: last?.type === 'in' ? 'out' : 'in', pointId, source: sourceOfPoint(point), note: 'Mô phỏng quét' });
  }
  function importLogs(rows = []) {
    const errors = []; let inserted = 0;
    const emps = store.list('employees'), points = store.catalog('diem_cham_cong');
    store.transaction(() => {
      arr(rows).forEach((row, i) => {
        try {
          const emp = emps.find(e => e.code === String(row.code || row.employee || '').trim() || e.id === row.employeeId);
          if (!emp) throw new Error('Không tìm thấy mã nhân sự.');
          const typeRaw = String(row.type || '').trim().toLowerCase();
          const type = ['in', 'vao', 'vào', 'v'].includes(typeRaw) ? 'in' : ['out', 'ra', 'r'].includes(typeRaw) ? 'out' : '';
          const date = String(row.date || '').trim().replace(/^(\d{2})\/(\d{2})\/(\d{4})$/, '$3-$2-$1');
          const point = points.find(p => p.code === String(row.point || '').trim() || p.id === row.point);
          const rec = { employeeId: emp.id, date, time: String(row.time || '').trim(), type, pointId: point?.id || null, source: 'import', note: 'Import Excel' };
          if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Ngày không hợp lệ.');
          if (!Number.isFinite(toMin(rec.time))) throw new Error('Giờ không hợp lệ.');
          if (!type) throw new Error('Loại phải là Vào/Ra (in/out).');
          ensureOpen(date);
          store.list('attendanceLogs').push({ id: `CL-I${Date.now().toString(36)}${i}`, code: '', ...rec, time: toTime(toMin(rec.time)), projectId: point?.projectId || null, createdBy: session.employeeId, at: new Date().toISOString() });
          inserted++;
        } catch (e) { errors.push({ row: i + 1, message: e.message }); }
      });
      if (inserted) { log('Giờ vào/ra', 'Import giờ vào/ra', `${inserted} dòng hợp lệ, ${errors.length} dòng lỗi`); store.saveSetting('chamCong.lastImport', new Date().toISOString()); }
    });
    return { inserted, errors };
  }

  /* ---------- tính công một ngày ---------- */
  const reqTouches = (r, date) => {
    const d = r.data || {};
    if (['xin-nghi', 'cong-tac', 'che-do', 'dang-ky-ca'].includes(r.type)) return d.from <= date && date <= (d.to || d.from);
    if (r.type === 'thoi-viec') return d.lastDay === date;
    return d.date === date;
  };
  function computeDay(employeeId, date) {
    const c = idx(), key = `${employeeId}|${date}`;
    if (c.days.has(key)) return c.days.get(key);
    const res = dayResult(employeeId, date, c);
    c.days.set(key, res);
    return res;
  }
  function dayResult(employeeId, date, c) {
    const today = u.today(), pol = policyFor(employeeId, date), holiday = c.holidays.get(date) || null;
    const planned = plannedShift(employeeId, date), shift = holiday ? null : shiftFor(employeeId, date);
    const all = arr(c.reqs.get(employeeId)).filter(r => reqTouches(r, date));
    const requests = all.filter(r => r.status === 'da-duyet'), pending = all.filter(r => r.status === 'cho-duyet');
    const edit = arr(c.edits.get(`${employeeId}|${date}`))[0] || null;
    const stopRec = c.stops.find(s => arr(s.employeeIds).includes(employeeId) && s.from <= date && date <= s.to) || null;
    const base = {
      employeeId, date, employed: employed(employeeId, date), closed: c.closed.has(monthOf(date)), policy: pol, planned, shift, holiday,
      logs: [], firstIn: null, lastOut: null, symbols: [], label: '', work: 0, paid: 0, leave: { P: 0, NB: 0, R: 0, KL: 0, O: 0, TS: 0 }, ct: 0, hol: 0, stop: null,
      workedMin: 0, lateMin: 0, earlyMin: 0, absentMin: 0, nightMin: 0, ot: { h150: 0, h200: 0, h300: 0, night: 0, comp: 0, items: [] },
      projectId: null, flags: [], inProgress: false, requests, pending, edit
    };
    if (!base.employed) return base;
    const sp = shiftSpan(shift), sw = sp ? sp.workDays : 0;
    // giờ chấm: log của ngày + log sáng hôm sau cho ca qua đêm + đơn bổ sung chấm công + giờ sửa tay
    let raw = arr(c.logs.get(`${employeeId}|${date}`)).map(l => ({ ...l, m: toMin(l.time) }));
    if (sp?.overnight) {
      raw = raw.filter(l => l.m >= sp.start - 240);
      raw = raw.concat(arr(c.logs.get(`${employeeId}|${u.addDays(date, 1)}`)).filter(l => l.type === 'out' && toMin(l.time) <= (sp.end - 1440) + 300).map(l => ({ ...l, m: toMin(l.time) + 1440 })));
    } else if (sp) {
      raw = raw.filter(l => !(l.type === 'out' && l.m < sp.start - 60));
    }
    requests.filter(r => r.type === 'checkin-out').forEach(r => {
      const d = r.data || {};
      if (['checkin', 'ca-hai'].includes(d.kind) && d.checkinTime) raw.push({ id: `${r.id}-in`, employeeId, date, time: d.checkinTime, type: 'in', source: 'don', requestId: r.id, m: toMin(d.checkinTime) });
      if (['checkout', 'ca-hai'].includes(d.kind) && d.checkoutTime) { let m = toMin(d.checkoutTime); if (sp?.overnight && m < sp.start) m += 1440; raw.push({ id: `${r.id}-out`, employeeId, date, time: d.checkoutTime, type: 'out', source: 'don', requestId: r.id, m }); }
    });
    if (edit?.inTime) raw.push({ id: `${edit.id}-in`, employeeId, date, time: edit.inTime, type: 'in', source: 'tay', editId: edit.id, m: toMin(edit.inTime) });
    if (edit?.outTime) { let m = toMin(edit.outTime); if (sp?.overnight && m < sp.start) m += 1440; raw.push({ id: `${edit.id}-out`, employeeId, date, time: edit.outTime, type: 'out', source: 'tay', editId: edit.id, m }); }
    raw.sort((a, b) => a.m - b.m);
    base.logs = raw.map(({ m, ...l }) => l);
    const ins = raw.filter(l => l.type === 'in'), outs = raw.filter(l => l.type === 'out');
    const inM = edit?.inTime ? toMin(edit.inTime) : ins.length ? ins[0].m : null;
    let outM = edit?.outTime ? toMin(edit.outTime) : outs.length ? outs[outs.length - 1].m : null;
    if (edit?.outTime && sp?.overnight && outM < sp.start) outM += 1440;
    if (outM != null && inM != null && outM <= inM) outM = null;
    base.firstIn = inM != null ? toTime(inM) : null;
    base.lastOut = outM != null ? toTime(outM) : null;
    const projLog = raw.find(l => l.projectId) || raw.map(l => ({ p: c.pointCat.get(l.pointId) })).find(x => x.p?.projectId);
    base.projectId = edit?.projectId || projLog?.projectId || projLog?.p?.projectId || null;
    const add = (sym, work, paid) => { base.symbols.push(sym); base.work += work; base.paid += paid; };

    // đơn áp dụng trong ngày
    const leaveReq = requests.find(r => r.type === 'xin-nghi');
    const ctReq = requests.find(r => r.type === 'cong-tac');
    const cdReq = requests.find(r => r.type === 'che-do');
    const cd = cdReq ? c.cheDoCat.get(cdReq.data?.reasonId) : null;
    const cdMode = cd?.mode || (cdReq ? 'nghi-bhxh' : null);

    if (edit?.symbol) {
      const info = symbolInfo(edit.symbol), w = edit.work != null && edit.work !== '' ? Number(edit.work) : (edit.symbol === 'X/2' ? sw / 2 : (sw || 1));
      if (info.group === 'di-lam') add(edit.symbol, w, w);
      else if (edit.symbol === 'L') { base.hol = w; add('L', 0, w); }
      else if (edit.symbol === 'NV') add('NV', 0, w * (stopRec ? Number(stopRec.payPct) / 100 : 1));
      else if (LEAVE_KEY[edit.symbol]) { base.leave[LEAVE_KEY[edit.symbol]] += w; add(edit.symbol, 0, w * info.paidPct / 100); }
      else add(edit.symbol, 0, 0);
    } else if (holiday) {
      if (planned) { base.hol = 1; add('L', 0, 1); }
    } else if (stopRec && sp) {
      base.stop = { id: stopRec.id, cause: stopRec.cause, payPct: Number(stopRec.payPct) };
      add('NV', 0, round(sw * Number(stopRec.payPct) / 100, 3));
    } else if (ctReq && sp) {
      base.ct = sw; add('CT', sw, sw);
    } else if (cdReq && cdMode === 'nghi-bhxh' && sp) {
      const sym = cd?.symbol || 'TS'; base.leave[LEAVE_KEY[sym] || 'TS'] += sw; add(sym, 0, 0);
    } else if (leaveReq && sp && leaveReq.data?.part === 'ca-ngay') {
      const lt = c.leaveCat.get(leaveReq.data.leaveTypeId), sym = lt?.symbol || (lt?.paid === false ? 'KL' : 'P');
      base.leave[LEAVE_KEY[sym] || 'P'] += sw; add(sym, 0, lt?.paid === false || symbolInfo(sym).paidPct === 0 ? 0 : sw);
    } else if (sp) {
      let part = 1;
      if (leaveReq) {
        const lt = c.leaveCat.get(leaveReq.data.leaveTypeId), sym = lt?.symbol || 'P';
        const frac = leaveReq.data.part === 'theo-gio' ? Math.min(1, Math.max(0, (u.hours(leaveReq.data.fromTime, leaveReq.data.toTime) || 0) / (sp.minutes / 60))) : 0.5;
        base.leave[LEAVE_KEY[sym] || 'P'] += round(sw * frac, 3);
        add(frac === 0.5 ? `${sym}/2` : sym, 0, lt?.paid === false ? 0 : round(sw * frac, 3));
        part = 1 - frac;
      }
      const reduce = cdReq && cdMode === 'giam-gio' ? Number(cd?.minutes || 60) : 0;
      if (inM == null && outM == null) {
        if (date > today || (date === today && toMin(nowTime()) < sp.end)) { /* ca chưa kết thúc */ } else { base.symbols.push(part < 1 ? 'V/2' : 'V'); base.flags.push('vang'); }
      } else if (inM == null || outM == null) {
        if (date === today && inM != null && toMin(nowTime()) < sp.end + 60) base.inProgress = true;
        else { base.symbols.push('?'); base.flags.push(inM == null ? 'thieu-vao' : 'thieu-ra'); }
      } else {
        // khoảng được miễn: vắng mặt có lý do tính công, giảm giờ theo chế độ, nghỉ nửa ca
        let excused = 0, endLimit = sp.end - reduce, startLimit = sp.start;
        if (leaveReq && leaveReq.data?.part === 'nua-dau') startLimit = sp.start + Math.round((sp.end - sp.start) / 2);
        if (leaveReq && leaveReq.data?.part === 'nua-sau') endLimit = Math.min(endLimit, sp.start + Math.round((sp.end - sp.start) / 2));
        requests.filter(r => r.type === 'vang-mat').forEach(r => {
          const a = toMin(r.data?.fromTime), b = toMin(r.data?.toTime);
          if (!Number.isFinite(a) || !Number.isFinite(b)) return;
          base.absentMin += Math.max(0, b - a);
          if (c.vangCat.get(r.data?.reasonId)?.countAsWork !== false) excused += workedIn(sp, a, b) - workedIn(sp, Math.max(a, inM), Math.min(b, outM));
          if (a <= startLimit + 1 && b > startLimit) startLimit = b;
          if (b >= endLimit - 1 && a < endLimit) endLimit = a;
        });
        const worked = workedIn(sp, inM, outM);
        base.workedMin = worked;
        const late = inM - startLimit, early = endLimit - outM;
        base.lateMin = late > Number(pol?.graceLate ?? 5) ? Math.round(late) : 0;
        base.earlyMin = early > Number(pol?.graceEarly ?? 5) ? Math.round(early) : 0;
        if (base.lateMin) base.flags.push('muon');
        if (base.earlyMin) base.flags.push('som');
        const wa = Math.max(inM, sp.start), wb = Math.min(outM, sp.end);
        base.nightMin = Math.max(0, nightOf(wa, wb) - (Number.isFinite(sp.bs) ? nightOf(Math.max(wa, sp.bs), Math.min(wb, sp.be)) : 0));
        const need = sp.minutes * part - reduce, ratio = Math.min(1, (worked + excused) / Math.max(1, need));
        const label = reduce ? 'CĐ' : 'X';
        if ((pol?.lateMode || 'ghi-nhan') === 'tru-phut') {
          const w = round(sw * part * ratio, 3);
          add(w >= sw * part - 0.0005 ? (part < 1 ? 'X/2' : label) : 'X/2', w, w);
        } else if (ratio * 100 >= Number(pol?.fullPct ?? 75)) add(part < 1 ? 'X/2' : label, sw * part, sw * part);
        else if (ratio * 100 >= Number(pol?.halfPct ?? 40) && part === 1) add('X/2', sw / 2, sw / 2);
        else { base.symbols.push('V'); base.flags.push('vang'); }
      }
    } else if (raw.length) {
      base.flags.push('ngoai-ca');
    }

    // làm thêm theo đơn đã duyệt
    requests.filter(r => r.type === 'lam-them' || r.type === 'tang-ca').forEach(r => {
      const d = r.data || {}, a = toMin(d.fromTime);
      let b = toMin(d.toTime); if (Number.isFinite(a) && Number.isFinite(b) && b <= a) b += 1440;
      if (!Number.isFinite(a) || !Number.isFinite(b)) return;
      const hours = round((b - a) / 60);
      let paidH = hours;
      if (d.requireCheck) paidH = inM != null && outM != null ? round(overlap(a, b, inM, outM) / 60) : 0;
      const kind = holiday ? 300 : !planned ? 200 : 150, night = round(nightOf(a, b) / 60 * (hours ? paidH / hours : 0));
      const compensation = d.compensation === 'nghi-bu' ? 'nghi-bu' : 'tra-tien';
      base.ot.items.push({ requestId: r.id, code: r.code, hours, paidHours: paidH, kind, compensation, night });
      if (compensation === 'nghi-bu') base.ot.comp += paidH; else base.ot[`h${kind}`] += paidH;
      base.ot.night += night;
    });
    Object.keys(base.ot).forEach(k => { if (typeof base.ot[k] === 'number') base.ot[k] = round(base.ot[k]); });
    if (pol?.requireProject && base.work > 0 && !base.projectId) base.flags.push('thieu-cong-trinh');
    base.work = round(base.work, 3); base.paid = round(base.paid, 3);
    base.label = base.symbols.join('+');
    return base;
  }

  /* ---------- tháng ---------- */
  function standardDays(employeeId, month) {
    const pol = policyFor(employeeId, `${month}-01`);
    if (pol?.standard === 'co-dinh') return Number(pol.standardDays || 26);
    return round(monthDates(month).reduce((s, d) => s + (shiftSpan(plannedShift(employeeId, d))?.workDays || 0), 0), 2);
  }
  function inMonth(employeeId, month) {
    const emp = person(employeeId), first = `${month}-01`, last = monthDates(month).slice(-1)[0], end = termDate(employeeId);
    return !!emp && (!emp.startDate || emp.startDate <= last) && (!end || end > first);
  }
  function employeesInScope(month = monthOf(u.today())) {
    const me = session.employee || person(session.employeeId) || {};
    return store.list('employees').filter(e => inMonth(e.id, month) && (session.isHR || e.id === session.employeeId || (session.isManager && (e.managerId === me.id || e.departmentId === me.departmentId))))
      .sort((a, b) => String(a.code).localeCompare(String(b.code), 'vi', { numeric: true }));
  }
  function computeMonth(month, opts = {}) {
    const q = opts.q ? u.fold(opts.q) : '';
    let emps = employeesInScope(month);
    if (opts.employeeIds) emps = emps.filter(e => opts.employeeIds.includes(e.id));
    if (opts.departmentId) emps = emps.filter(e => e.departmentId === opts.departmentId);
    if (opts.policyId) emps = emps.filter(e => policyFor(e.id, `${month}-01`)?.id === opts.policyId);
    if (q) emps = emps.filter(e => u.fold(`${e.code} ${e.name}`).includes(q));
    const dates = monthDates(month), today = u.today();
    const rows = emps.map(emp => {
      const days = {}, t = { standard: standardDays(emp.id, month), work: 0, paid: 0, P: 0, NB: 0, R: 0, KL: 0, O: 0, TS: 0, CT: 0, L: 0, NV: 0, V: 0, missing: 0, lateTimes: 0, lateMin: 0, earlyTimes: 0, earlyMin: 0, h150: 0, h200: 0, h300: 0, night: 0, comp: 0, otHours: 0 };
      dates.forEach(d => {
        const r = computeDay(emp.id, d); days[d] = r;
        t.work += r.work; t.paid += r.paid; t.CT += r.ct; t.L += r.hol;
        Object.keys(r.leave).forEach(k => { t[k] += r.leave[k]; });
        if (r.stop) t.NV += 1;
        if (r.symbols.some(s => s === 'V' || s === 'V/2')) t.V += r.symbols.includes('V/2') ? 0.5 : 1;
        if (r.symbols.includes('?') && d <= today) t.missing += 1;
        if (r.lateMin) { t.lateTimes++; t.lateMin += r.lateMin; }
        if (r.earlyMin) { t.earlyTimes++; t.earlyMin += r.earlyMin; }
        ['h150', 'h200', 'h300', 'night', 'comp'].forEach(k => { t[k] += r.ot[k]; });
      });
      Object.keys(t).forEach(k => { t[k] = round(t[k], 3); });
      t.otHours = round(t.h150 + t.h200 + t.h300);
      const pol = policyFor(emp.id, `${month}-01`), cc = pol?.chuyenCan || {};
      const okTimes = t.lateTimes + t.earlyTimes <= Number(cc.maxTimes ?? 0), okMin = t.lateMin + t.earlyMin <= Number(cc.maxMinutes ?? 0);
      t.chuyenCan = { enabled: !!cc.enabled, amount: Number(cc.amount || 0), ok: !!cc.enabled && okTimes && okMin && t.V === 0,
        reason: !cc.enabled ? 'Chính sách không áp dụng' : t.V ? `Vắng không lý do ${u.number(t.V)} ngày` : !okTimes ? `Muộn/sớm ${t.lateTimes + t.earlyTimes} lần (tối đa ${cc.maxTimes})` : !okMin ? `Muộn/sớm ${t.lateMin + t.earlyMin} phút (tối đa ${cc.maxMinutes})` : 'Đạt' };
      return { employee: emp, policy: pol, month, dates, days, totals: t, confirm: store.get('timesheetConfirms', `${emp.id}_${month}`) || null };
    });
    return opts.projectId ? rows.filter(r => r.dates.some(d => r.days[d].projectId === opts.projectId)) : rows;
  }
  function projectSummary(month) {
    const rows = computeMonth(month);
    return store.catalog('cong_trinh').filter(p => p.active !== false).map(project => {
      const byDate = {}, people = [];
      rows.forEach(row => {
        let work = 0, days = 0;
        row.dates.forEach(d => { const r = row.days[d]; if (r.projectId === project.id && r.work > 0) { work += r.work; days++; (byDate[d] = byDate[d] || { people: 0, work: 0 }).people++; byDate[d].work = round(byDate[d].work + r.work, 3); } });
        if (days) people.push({ employee: row.employee, work: round(work, 3), days });
      });
      return { project, people, totalWork: round(people.reduce((s, p) => s + p.work, 0), 3), byDate };
    });
  }
  function dayStats(date = u.today()) {
    const emps = employeesInScope(monthOf(date)).filter(e => employed(e.id, date));
    const s = { total: emps.length, present: 0, late: 0, onLeave: 0, absent: 0, missing: 0, off: 0 };
    emps.forEach(e => {
      const r = computeDay(e.id, date);
      if (!r.shift && !r.holiday) { s.off++; return; }
      if (r.work > 0 || r.logs.length) s.present++;
      if (r.lateMin) s.late++;
      if (r.symbols.some(x => ['P', 'NB', 'R', 'KL', 'Ô', 'TS', 'CT', 'P/2', 'NB/2', 'R/2', 'KL/2', 'L'].includes(x))) s.onLeave++;
      if (r.symbols.includes('V')) s.absent++;
      if (r.symbols.includes('?')) s.missing++;
    });
    return s;
  }
  function alerts(month = monthOf(u.today())) {
    const today = u.today(), rows = computeMonth(month), out = { missing: [], projectMissing: [], otNearCap: [], pendingInPeriod: [], noShift: [], total: 0 };
    rows.forEach(row => {
      row.dates.forEach(d => { const r = row.days[d]; if (d > today) return; if (r.symbols.includes('?')) out.missing.push({ employeeId: row.employee.id, date: d, flags: r.flags }); if (r.flags.includes('thieu-cong-trinh')) out.projectMissing.push({ employeeId: row.employee.id, date: d }); });
      if (row.totals.otHours >= 32) out.otNearCap.push({ employeeId: row.employee.id, hours: row.totals.otHours, cap: 40 });
      if (!row.totals.standard) out.noShift.push({ employeeId: row.employee.id, date: `${month}-01` });
    });
    const ids = new Set(rows.map(r => r.employee.id));
    out.pendingInPeriod = store.list('requests').filter(r => r.status === 'cho-duyet' && ids.has(r.employeeId) && monthOf(startOfReq(r)) === month);
    out.total = out.missing.length + out.projectMissing.length + out.otNearCap.length + out.pendingInPeriod.length + out.noShift.length;
    return out;
  }

  /* ---------- điều chỉnh tay ---------- */
  function saveEdit({ employeeId, date, symbol = '', work = null, inTime = '', outTime = '', projectId = '', reason = '' } = {}) {
    if (!session.isHR) throw new Error('Chỉ HCNS được điều chỉnh công.');
    if (!person(employeeId)) throw new Error('Không tìm thấy nhân sự.');
    if (!String(reason).trim()) throw new Error('Nhập lý do điều chỉnh.');
    if (symbol && !SYMBOL_DEFAULTS[symbol]) throw new Error('Ký hiệu công không hợp lệ.');
    if (inTime && !Number.isFinite(toMin(inTime))) throw new Error('Giờ vào không hợp lệ.');
    if (outTime && !Number.isFinite(toMin(outTime))) throw new Error('Giờ ra không hợp lệ.');
    if (work !== null && work !== '' && !(Number(work) >= 0 && Number(work) <= 3)) throw new Error('Số công từ 0 đến 3.');
    ensureOpen(date);
    let rec;
    store.transaction(() => {
      rec = store.insert('timesheetEdits', { id: `TE-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, code: '', employeeId, date, symbol: symbol || '', work: work === '' || work === null ? null : Number(work), inTime: inTime || '', outTime: outTime || '', projectId: projectId || '', reason: String(reason).trim(), by: session.employeeId, at: new Date().toISOString() });
      log('Điều chỉnh công', 'Điều chỉnh ô công', `${employeeName(employeeId)} · ${u.date(date)}${symbol ? ` · ${symbol}` : ''}${inTime || outTime ? ` · ${inTime || '--'}–${outTime || '--'}` : ''} · ${reason}`);
    });
    return rec;
  }
  const edits = (employeeId, date) => arr(idx().edits.get(`${employeeId}|${date}`)).slice();

  /* ---------- ngừng việc ---------- */
  const stopWorks = month => store.list('stopWorks').filter(s => !month || (monthOf(s.from) <= month && monthOf(s.to) >= month)).sort((a, b) => String(b.from).localeCompare(String(a.from)));
  function saveStopWork({ id, projectId = '', departmentId = '', employeeIds = [], from, to, cause, payPct, note = '' } = {}) {
    if (!session.isHR && !session.isManager) throw new Error('Chỉ HCNS hoặc quản lý khai báo ngừng việc.');
    if (!from || !to || to < from) throw new Error('Khoảng ngày không hợp lệ.');
    if (!arr(employeeIds).length) throw new Error('Chọn ít nhất một người.');
    const def = STOP_CAUSES.find(x => x.value === cause);
    if (!def) throw new Error('Chọn nguyên nhân ngừng việc.');
    const pct = payPct === '' || payPct == null ? def.payPct : Number(payPct);
    if (!(pct >= 0 && pct <= 100)) throw new Error(cause === 'khach-quan' ? 'Nhập mức trả đã thỏa thuận (0–100%).' : 'Mức trả không hợp lệ.');
    u.dates(from, to).forEach(ensureOpen);
    const data = { projectId: projectId || '', departmentId: departmentId || '', employeeIds: arr(employeeIds), from, to, cause, payPct: pct, note: String(note || '').trim(), by: session.employeeId, at: new Date().toISOString() };
    let rec;
    store.transaction(() => {
      rec = id && store.get('stopWorks', id) ? store.update('stopWorks', id, data) : store.insert('stopWorks', { id: `NV-${Date.now().toString(36)}`, code: `NV-${String(store.list('stopWorks').length + 1).padStart(3, '0')}`, ...data });
      log('Ngừng việc', id ? 'Sửa ngừng việc' : 'Khai báo ngừng việc', `${def.label} · ${u.date(from)}–${u.date(to)} · ${data.employeeIds.length} người · trả ${pct}%`);
    });
    return rec;
  }
  function removeStopWork(id, reason) {
    const rec = store.get('stopWorks', id);
    if (!rec) throw new Error('Không tìm thấy bản ghi ngừng việc.');
    if (!String(reason || '').trim()) throw new Error('Nhập lý do xoá.');
    u.dates(rec.from, rec.to).forEach(ensureOpen);
    store.transaction(() => { store.remove('stopWorks', id); log('Ngừng việc', 'Xoá ngừng việc', `${rec.code} · ${reason}`); });
    return true;
  }

  /* ---------- chốt công ---------- */
  const closeInfo = month => idx().closed.get(month) || null;
  const isClosed = month => idx().closed.has(month);
  function closeCheck(month) {
    const today = u.today(), pending = store.list('requests').filter(r => r.status === 'cho-duyet' && monthOf(startOfReq(r)) === month);
    const missing = [];
    store.list('employees').filter(e => inMonth(e.id, month)).forEach(e => monthDates(month).forEach(d => { if (d <= today && computeDay(e.id, d).symbols.includes('?')) missing.push({ employeeId: e.id, date: d }); }));
    const ok = !pending.length && (general().missingAtClose === 'tinh-vang' || !missing.length);
    return { ok, pending, missing };
  }
  function closePeriod(month, { force = false } = {}) {
    if (!session.isHR) throw new Error('Chỉ HCNS được chốt công.');
    if (isClosed(month)) throw new Error('Kỳ công này đã chốt.');
    const check = closeCheck(month);
    if (!check.ok && !force) return { ok: false, blockers: check };
    const at = new Date().toISOString();
    store.transaction(() => {
      store.saveSetting(CLOSE_KEY, [...arr(store.setting(CLOSE_KEY, [])), { month, at, dueAt: at, by: session.employeeId, days: 0, source: 'cham-cong' }]);
      log('Chốt công', `Chốt công tháng ${month.split('-').reverse().join('/')}`, check.ok ? 'Không còn vướng mắc' : `Vẫn chốt: ${check.pending.length} đơn chờ duyệt, ${check.missing.length} ô thiếu chấm`);
    });
    return { ok: true };
  }
  const canReopen = month => isClosed(month) && !arr(store.setting('bangLuong.lockedMonths', [])).includes(month);
  function reopenPeriod(month, reason) {
    if (!session.isHR) throw new Error('Chỉ HCNS được mở chốt.');
    if (!String(reason || '').trim()) throw new Error('Nhập lý do mở chốt.');
    if (!canReopen(month)) throw new Error('Bảng lương của kỳ này đã duyệt, không thể mở chốt. Sai sót xử lý bằng truy lĩnh hoặc truy thu ở kỳ sau.');
    store.transaction(() => {
      store.saveSetting(CLOSE_KEY, arr(store.setting(CLOSE_KEY, [])).filter(x => x.month !== month));
      log('Chốt công', `Mở chốt tháng ${month.split('-').reverse().join('/')}`, reason);
    });
    return true;
  }

  /* ---------- quỹ, xác nhận, cấu hình ---------- */
  function balances(employeeId) { const e = person(employeeId) || {}; return { leaveDays: Number(e.leaveQuota || 0), compHours: Number(e.compLeaveHours || 0) }; }
  function timesheetRecord(employeeId, month) {
    const id = `${employeeId}_${month}`;
    let rec = store.get('timesheetConfirms', id);
    if (!rec) {
      const hr = store.list('employees').find(e => e.departmentId === 'PB02' && e.titleId === 'CV03') || store.list('employees').find(e => e.departmentId === 'PB02');
      rec = store.insert('timesheetConfirms', { id, code: '', employeeId, month, createdBy: employeeId, createdAt: new Date().toISOString(), approverId: hr?.id || null, confirmedAt: null, confirmedBy: null, chat: null });
    }
    return rec;
  }
  function confirmTimesheet(employeeId, month) {
    if (!session.isHR && session.employeeId !== employeeId) throw new Error('Chỉ chính nhân viên hoặc HCNS được xác nhận.');
    const rec = timesheetRecord(employeeId, month);
    store.transaction(() => { store.update('timesheetConfirms', rec.id, { confirmedAt: new Date().toISOString(), confirmedBy: session.employeeId }); log('Xác nhận bảng công', 'Xác nhận bảng công', `${employeeName(employeeId)} · ${month}`); });
    return store.get('timesheetConfirms', rec.id);
  }
  function savePolicy(obj = {}) {
    if (!session.isHR) throw new Error('Chỉ HCNS được sửa chính sách.');
    if (!String(obj.name || '').trim()) throw new Error('Nhập tên chính sách.');
    const week = Array.from({ length: 7 }, (_, i) => arr(obj.week)[i] || null);
    if (!week.some(Boolean)) throw new Error('Chọn ca cho ít nhất một ngày trong tuần.');
    const data = { ...obj, name: String(obj.name).trim(), week, active: obj.active !== false };
    let rec;
    store.transaction(() => {
      if (obj.id && store.get('catalogs.chinh_sach_cham_cong', obj.id)) rec = store.update('catalogs.chinh_sach_cham_cong', obj.id, data);
      else rec = store.insert('catalogs.chinh_sach_cham_cong', { ...data, id: `CSCC${Date.now().toString(36).toUpperCase()}`, code: obj.code || `CS_${Date.now().toString(36).toUpperCase()}` });
      log('Chính sách chấm công', obj.id ? 'Sửa chính sách' : 'Thêm chính sách', rec.name);
    });
    return rec;
  }
  function saveAssignment({ id, targetType, targetId, policyId, from, note = '' } = {}) {
    if (!session.isHR) throw new Error('Chỉ HCNS được gán chính sách.');
    if (!['employee', 'department'].includes(targetType) || !targetId) throw new Error('Chọn phòng ban hoặc nhân sự.');
    if (!policy(policyId)) throw new Error('Chọn chính sách.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from || '')) throw new Error('Chọn ngày hiệu lực.');
    const data = { targetType, targetId, policyId, from, note: String(note || '').trim() };
    let rec;
    store.transaction(() => {
      rec = id && store.get('policyAssignments', id) ? store.update('policyAssignments', id, data) : store.insert('policyAssignments', { id: `PA-${Date.now().toString(36)}`, code: '', ...data });
      const target = targetType === 'employee' ? employeeName(targetId) : store.catalog('phong_ban').find(d => d.id === targetId)?.name || targetId;
      log('Chính sách chấm công', 'Gán chính sách', `${policy(policyId)?.name} → ${target} từ ${u.date(from)}`);
    });
    return rec;
  }
  function removeAssignment(id) {
    if (!session.isHR) throw new Error('Chỉ HCNS được gỡ gán chính sách.');
    store.transaction(() => { store.remove('policyAssignments', id); log('Chính sách chấm công', 'Gỡ gán chính sách', id); });
    return true;
  }
  function saveGeneral(patch = {}) {
    if (!session.isHR) throw new Error('Chỉ HCNS được sửa cài đặt.');
    const next = { ...general(), ...patch };
    store.transaction(() => { store.saveSetting('chamCong.general', next); log('Cài đặt chung', 'Cập nhật cài đặt chấm công', `Chốt ngày ${next.closeDay}, trả lương ngày ${next.payDay}`); });
    return next;
  }

  /* ---------- dữ liệu mẫu giờ vào/ra ---------- */
  function pointFor(emp, date, pol, rand) {
    if (pol?.requireProject) {
      const dow = u.day(date).getDay();
      if (emp.id === 'E037') return date >= '2026-12-07' ? 'DCC05' : 'DCC04';
      if (emp.id === 'E033') return date >= '2026-11-16' && [2, 4].includes(dow) ? 'DCC05' : 'DCC04';
      return 'DCC04';
    }
    if (emp.workplaceId === 'NLV02') return 'DCC02';
    if (emp.workplaceId === 'NLV03') return 'DCC03';
    if (emp.departmentId === 'PB04' && rand < 0.3) return 'DCC07';
    return rand < 0.1 ? 'DCC06' : 'DCC01';
  }
  // Kế hoạch giờ chấm mẫu của một người trong một ngày (ổn định theo hạt giống). m là phút trong ngày thực tế `day`.
  function planPunches(emp, date, c) {
    if (!employed(emp.id, date)) return [];
    const out = [];
    const put = (m, type, pointId) => out.push({ day: m >= 1440 ? u.addDays(date, 1) : date, m: m >= 1440 ? m - 1440 : m, type, pointId, k: out.length });
    const reqs = arr(c.reqs.get(emp.id)).filter(r => reqTouches(r, date));
    const approved = reqs.filter(r => r.status === 'da-duyet');
    const holiday = c.holidays.has(date), shift = holiday ? null : shiftFor(emp.id, date), sp = shiftSpan(shift);
    const pol = policyFor(emp.id, date), rand = rng(`${emp.id}|${date}`), r = rand(), pointId = pointFor(emp, date, pol, rand());
    const ot = reqs.filter(x => ['lam-them', 'tang-ca'].includes(x.type) && x.status !== 'khong-duyet');
    if (!sp) {
      ot.forEach(x => { const a = toMin(x.data?.fromTime), b = toMin(x.data?.toTime); if (Number.isFinite(a) && Number.isFinite(b)) { put(a - 4 - Math.floor(rand() * 8), 'in', pointId); put((b <= a ? b + 1440 : b) + 2 + Math.floor(rand() * 10), 'out', pointId); } });
      return out;
    }
    const fullLeave = approved.some(x => (x.type === 'xin-nghi' && x.data?.part === 'ca-ngay') || x.type === 'cong-tac' || (x.type === 'che-do' && (c.cheDoCat.get(x.data?.reasonId)?.mode || 'nghi-bhxh') === 'nghi-bhxh'));
    if (fullLeave) return out;
    const calm = reqs.length > 0; // ngày có đơn: không sinh bất thường ngẫu nhiên
    let inM = sp.start - 2 - Math.floor(rand() * 16), outM = sp.end + Math.floor(rand() * 22), noIn = false, noOut = false;
    if (!calm && r < 0.012) return out; // vắng
    const past = monthOf(date) < monthOf(u.today()); // tháng đã qua: coi như đã bổ sung đủ giờ chấm
    if (calm) { /* giữ giờ chuẩn */ } else if (r < 0.03) { if (!past) noOut = true; }
    else if (r < 0.075) inM = sp.start + Number(pol?.graceLate ?? 5) + 1 + Math.floor(rand() * 15);
    else if (r < 0.095) outM = sp.end - Number(pol?.graceEarly ?? 5) - 5 - Math.floor(rand() * 20);
    const half = approved.find(x => x.type === 'xin-nghi' && ['nua-dau', 'nua-sau'].includes(x.data?.part));
    if (half?.data.part === 'nua-dau') inM = sp.start + Math.round((sp.end - sp.start) / 2) - 5;
    if (half?.data.part === 'nua-sau') outM = sp.start + Math.round((sp.end - sp.start) / 2) + 3;
    const cd = approved.find(x => x.type === 'che-do' && c.cheDoCat.get(x.data?.reasonId)?.mode === 'giam-gio');
    if (cd) outM = sp.end - Number(c.cheDoCat.get(cd.data.reasonId)?.minutes || 60) + 2;
    ot.forEach(x => { let b = toMin(x.data?.toTime); if (Number.isFinite(b)) { if (b <= sp.start) b += 1440; if (b > outM) { outM = b + 1 + Math.floor(rand() * 10); noOut = false; } } });
    const ci = reqs.find(x => x.type === 'checkin-out');
    if (ci) { if (['checkin', 'ca-hai'].includes(ci.data?.kind)) noIn = true; if (['checkout', 'ca-hai'].includes(ci.data?.kind)) noOut = true; }
    if (!noIn) put(inM, 'in', pointId);
    if (!noOut) put(outM, 'out', pointId);
    return out;
  }
  // Sinh dần: lần đầu từ 01/11/2026 tới giờ hiện tại; các lần mở sau bù phần thời gian mới (kể cả hôm nay tới giờ hiện tại).
  function ensureDemo() {
    if (store.setting('chamCong.demoOff')) return;
    const today = u.today(), nowM = toMin(nowTime());
    let g = store.setting('chamCong.demoGen');
    const first = !g;
    if (!g) {
      const range = store.setting('chamCong.demoRange');
      if (Number(store.setting('chamCong.demoVersion', 0)) >= 1 && range?.to) g = { date: range.to, minute: 99999 };
      else { let from = DEMO_FROM; const y = u.addDays(today, -1); if (u.diffDays(y, from) > 75) from = u.addDays(y, -75); g = { date: u.addDays(from, -1), minute: 99999 }; }
    }
    if (g.date > today || (g.date === today && g.minute >= nowM)) return;
    const after = (day, m) => day > g.date || (day === g.date && m > g.minute);
    const notAfterNow = (day, m) => day < today || (day === today && m <= nowM);
    const minPlan = first && !store.setting('chamCong.demoRange') ? u.addDays(g.date, 1) : '0000';
    const c = idx(), list = store.list('attendanceLogs'), ids = new Set(list.map(l => l.id));
    let n = 0;
    store.transaction(() => {
      const dates = u.dates(u.addDays(g.date, -1), today);
      store.list('employees').forEach(emp => dates.filter(d => d >= minPlan).forEach(date => planPunches(emp, date, c).forEach(pt => {
        if (!after(pt.day, pt.m) || !notAfterNow(pt.day, pt.m)) return;
        const id = `CL-${emp.id}-${date}-${pt.type}${pt.k}`;
        if (ids.has(id)) return;
        const p = c.pointCat.get(pt.pointId), time = toTime(pt.m);
        list.push({ id, code: '', employeeId: emp.id, date: pt.day, time, type: pt.type, source: sourceOfPoint(p), pointId: pt.pointId, projectId: p?.projectId || null, note: '', createdBy: 'system', at: `${pt.day}T${time}:00+07:00` });
        ids.add(id); n++;
      })));
      // một đợt ngừng việc mẫu ở công trường vì mưa lớn
      if (first && !store.list('stopWorks').length && g.date < '2026-11-20') store.list('stopWorks').push({ id: 'NV-DEMO1', code: 'NV-001', projectId: 'CT01', departmentId: '', employeeIds: ['E034', 'E035', 'E036', 'E037'], from: '2026-11-20', to: '2026-11-20', cause: 'khach-quan', payPct: 70, note: 'Mưa lớn kéo dài, dừng đổ bê tông móng khu B. Đội thống nhất trả 70% lương ngày.', by: 'E001', at: '2026-11-20T09:30:00+07:00' });
      // chốt sẵn các tháng mẫu đã qua (để có kỳ công đã chốt cho bảng lương)
      if (first) {
        const months = [...new Set(u.dates(u.addDays(g.date, 1), today).map(monthOf))].filter(m => m < monthOf(today));
        const closed = arr(store.setting(CLOSE_KEY, []));
        months.filter(m => !closed.some(x => x.month === m)).forEach(m => {
          const [y, mo] = m.split('-').map(Number), next = `${mo === 12 ? y + 1 : y}-${String(mo === 12 ? 1 : mo + 1).padStart(2, '0')}`;
          closed.push({ month: m, at: `${next}-04T17:00:00+07:00`, dueAt: `${next}-04T17:00:00+07:00`, by: 'E001', days: 0, source: 'cham-cong' });
        });
        store.saveSetting(CLOSE_KEY, closed);
      }
      store.saveSetting('chamCong.demoGen', { date: today, minute: nowM, last: n });
    });
  }

  H.chamCong = {
    version: 1,
    STOP_CAUSES,
    monthDates, monthOf, toMin, toTime,
    symbolInfo, symbols: () => Object.keys(SYMBOL_DEFAULTS).map(symbolInfo),
    policies, policy, policyFor, assignments: () => store.list('policyAssignments').slice().sort((a, b) => String(b.from).localeCompare(String(a.from))),
    saveAssignment, removeAssignment, savePolicy, general, saveGeneral,
    projects: () => store.catalog('cong_trinh').filter(p => p.active !== false), project: id => store.catalog('cong_trinh').find(p => p.id === id) || null,
    points: () => store.catalog('diem_cham_cong').filter(p => p.active !== false), point: id => idx().pointCat.get(id) || null,
    plannedShift, shiftFor, setShift, setShiftBulk,
    logs, addLog, removeLog, simulateScan, importLogs,
    computeDay, computeMonth, standardDays, employeesInScope, employed, projectSummary, dayStats, alerts,
    employeesInMonth: month => store.list('employees').filter(e => inMonth(e.id, month)).sort((a, b) => String(a.code).localeCompare(String(b.code), 'vi', { numeric: true })),
    termDate,
    saveEdit, edits,
    stopWorks, saveStopWork, removeStopWork,
    isClosed, closeInfo, closeCheck, closePeriod, reopenPeriod, canReopen,
    balances, timesheetRecord, confirmTimesheet
  };

  try { migrate(); ensureDemo(); } catch (error) { console.error('Chấm công: không khởi tạo được dữ liệu mẫu', error); }
})(window);
