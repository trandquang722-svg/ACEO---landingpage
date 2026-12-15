/**
 * ACEO HRM — Cấu hình trường thông tin & Trình dựng bước thủ tục.
 * Nạp sau core.js và trước mod-ho-so.js. Không phụ thuộc mod-ho-so.js.
 * API: HRM.fieldConfig = { objects, get, resolveForm, detailSections, detailHTML, listColumns, designerPage, procedureSteps }
 */
(function (window) {
  'use strict';
  const H = window.HRM;
  if (!H) return;

  const { store, ui, util: u, session } = H;
  const { esc, arr, clone, fold } = u;
  const PAY_MASK = '•••';
  const PAY_MASK_TITLE = 'Chỉ người có quyền lương được xem';
  const payMaskHTML = () => `<span class="pay-masked" title="${PAY_MASK_TITLE}">${PAY_MASK}</span>`;
  function recordEmployeeId(objectKey, record) {
    if (!record) return '';
    return objectKey === 'employee' ? (record.id || '') : (record.employeeId || '');
  }
  function canSeeRecordPay(objectKey, record) {
    const empId = recordEmployeeId(objectKey, record);
    if (!empId) return session.isHR;
    return H.hoSo?.canSeePay ? H.hoSo.canSeePay(empId) : (empId === session.employeeId || !!H.hoSo?.canSeeSalary?.(empId));
  }
  function canSeePayId(empId) {
    if (!empId) return session.isHR;
    return H.hoSo?.canSeePay ? H.hoSo.canSeePay(empId) : (empId === session.employeeId || !!H.hoSo?.canSeeSalary?.(empId));
  }

  const DECISION_KINDS = {
    'khen-thuong': { label: 'Khen thưởng', catalog: 'hinh_thuc_khen_thuong' },
    'ky-luat': { label: 'Kỷ luật', catalog: 'hinh_thuc_ky_luat' },
    'dieu-chuyen': { label: 'Điều chuyển', catalog: 'ly_do_dieu_chuyen' },
    'tiep-nhan': { label: 'Tiếp nhận', catalog: 'ly_do_tiep_nhan' },
    'bo-nhiem': { label: 'Bổ nhiệm', catalog: 'ly_do_bo_nhiem' },
    'mien-nhiem': { label: 'Miễn nhiệm', catalog: 'ly_do_mien_nhiem' },
    'cham-dut-hdld': { label: 'Chấm dứt HĐLĐ', catalog: 'ly_do_cham_dut_hdld' }
  };

  const TYPE_LABELS = {
    text: 'Văn bản',
    textarea: 'Văn bản nhiều dòng',
    number: 'Số',
    money: 'Tiền',
    date: 'Ngày',
    select: 'Danh sách chọn',
    multiselect: 'Chọn nhiều',
    toggle: 'Bật/Tắt',
    email: 'Email',
    tel: 'Điện thoại',
    catalog: 'Danh mục',
    employee: 'Nhân sự',
    color: 'Màu sắc'
  };

  const CUSTOM_FIELD_TYPES = ['text', 'textarea', 'number', 'money', 'date', 'select', 'multiselect', 'toggle', 'email', 'tel'];

  const PROCEDURE_OWNERS = {
    hr: 'Phòng HCNS',
    manager: 'Quản lý trực tiếp',
    it: 'IT',
    employee: 'Nhân viên',
    accounting: 'Kế toán',
    admin: 'Hành chính'
  };

  const EMPLOYEE_STATUS_LABELS = {
    'thu-viec': 'Thử việc',
    'chinh-thuc': 'Chính thức',
    'nghi-viec': 'Nghỉ việc'
  };

  const CONTRACT_STATUS_LABELS = {
    nhap: 'Bản nháp',
    'hieu-luc': 'Hiệu lực',
    'het-han': 'Hết hạn',
    'cham-dut': 'Chấm dứt'
  };

  const EXTRA_ICONS = {
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    grip: '<circle cx="9" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.2" fill="currentColor" stroke="none"/>',
    paperclip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>'
  };

  function fcIcon(name, extra = '') {
    if (EXTRA_ICONS[name]) {
      return `<svg class="icon ${extra}" viewBox="0 0 24 24" aria-hidden="true">${EXTRA_ICONS[name]}</svg>`;
    }
    return ui.icon(name, extra);
  }

  /* =========================================================================
     1. ĐỊNH NGHĨA MẶC ĐỊNH 4 ĐỐI TƯỢNG NGHIỆP VỤ HCNS VIỆT NAM
     ========================================================================= */
  const OBJECT_ORDER = ['employee', 'contract', 'decision', 'procedure'];

  const objects = {
    employee: {
      key: 'employee',
      label: 'Hồ sơ nhân sự',
      icon: 'user',
      description: 'Tổ chức nhóm thông tin, bật/tắt trường, đặt bắt buộc và thêm trường tuỳ chỉnh cho biểu mẫu hồ sơ nhân sự.',
      groups: [
        { id: 'dinh-danh', label: 'Định danh' },
        { id: 'lien-he', label: 'Liên hệ' },
        { id: 'giay-to', label: 'Giấy tờ tuỳ thân' },
        { id: 'hoc-van', label: 'Học vấn' },
        { id: 'cong-viec', label: 'Công việc' },
        { id: 'che-do', label: 'Chế độ' },
        { id: 'thue-bh', label: 'Thuế, bảo hiểm & thanh toán' },
        { id: 'khac', label: 'Khác' }
      ],
      fields: [
        { name: 'code', label: 'Mã nhân sự', type: 'text', group: 'dinh-danh', system: true, visible: true, required: true, inList: false, lockVisible: true, lockRequired: true },
        { name: 'name', label: 'Họ tên', type: 'text', group: 'dinh-danh', system: true, visible: true, required: true, inList: false, lockVisible: true, lockRequired: true },
        { name: 'gender', label: 'Giới tính', type: 'select', group: 'dinh-danh', system: true, visible: true, required: false, inList: false },
        { name: 'dob', label: 'Ngày sinh', type: 'date', group: 'dinh-danh', system: true, visible: true, required: false, inList: false },

        { name: 'phone', label: 'Điện thoại', type: 'tel', group: 'lien-he', system: true, visible: true, required: false, inList: false },
        { name: 'email', label: 'Email', type: 'email', group: 'lien-he', system: true, visible: true, required: true, inList: false },
        { name: 'address', label: 'Địa chỉ', type: 'text', group: 'lien-he', system: true, visible: true, required: false, inList: false, full: true },
        { name: 'cf_nguoi_lien_he_khan_cap', label: 'Người liên hệ khẩn cấp', type: 'text', group: 'lien-he', system: false, visible: false, required: false, inList: false, full: true, hint: 'Họ tên, mối quan hệ và số điện thoại khi cần liên hệ gấp' },

        { name: 'cccd', label: 'CCCD', type: 'text', group: 'giay-to', system: true, visible: true, required: false, inList: false },
        { name: 'cccdDate', label: 'Ngày cấp CCCD', type: 'date', group: 'giay-to', system: true, visible: true, required: false, inList: false },
        { name: 'cccdPlace', label: 'Nơi cấp CCCD', type: 'text', group: 'giay-to', system: true, visible: true, required: false, inList: false },
        { name: 'passportNumber', label: 'Số hộ chiếu', type: 'text', group: 'giay-to', system: true, visible: true, required: false, inList: false },
        { name: 'passportIssuerId', label: 'Nơi cấp hộ chiếu', type: 'catalog', catalog: 'noi_cap_ho_chieu', group: 'giay-to', system: true, visible: true, required: false, inList: false },

        { name: 'educationId', label: 'Trình độ học vấn', type: 'catalog', catalog: 'trinh_do_hoc_van', group: 'hoc-van', system: true, visible: true, required: false, inList: false },

        { name: 'departmentId', label: 'Phòng ban', type: 'catalog', catalog: 'phong_ban', group: 'cong-viec', system: true, visible: true, required: true, inList: false, lockVisible: true, lockRequired: true },
        { name: 'positionId', label: 'Vị trí công việc', type: 'catalog', catalog: 'vi_tri_cong_viec', group: 'cong-viec', system: true, visible: true, required: true, inList: false, lockVisible: true, lockRequired: true },
        { name: 'titleId', label: 'Chức vụ', type: 'catalog', catalog: 'chuc_vu', group: 'cong-viec', system: true, visible: true, required: true, inList: false },
        { name: 'workplaceId', label: 'Nơi làm việc', type: 'catalog', catalog: 'noi_lam_viec', group: 'cong-viec', system: true, visible: true, required: true, inList: false },
        { name: 'laborTypeId', label: 'Loại lao động', type: 'catalog', catalog: 'loai_lao_dong', group: 'cong-viec', system: true, visible: true, required: true, inList: false },
        { name: 'managerId', label: 'Quản lý trực tiếp', type: 'employee', group: 'cong-viec', system: true, visible: true, required: false, inList: false },
        { name: 'startDate', label: 'Ngày vào làm', type: 'date', group: 'cong-viec', system: true, visible: true, required: true, inList: false, lockVisible: true, lockRequired: true },
        { name: 'status', label: 'Trạng thái', type: 'select', group: 'cong-viec', system: true, visible: true, required: true, inList: false, lockVisible: true, lockRequired: true },

        { name: 'leaveQuota', label: 'Quỹ phép còn lại (ngày)', type: 'number', group: 'che-do', system: true, visible: true, required: false, inList: false },

        { name: 'taxCode', label: 'Mã số thuế cá nhân', type: 'text', group: 'thue-bh', system: true, visible: true, required: false, inList: false, hint: '10 chữ số, dùng khi khai và quyết toán thuế' },
        { name: 'bhxhNo', label: 'Mã số BHXH', type: 'text', group: 'thue-bh', system: true, visible: true, required: false, inList: false, hint: 'Dùng khi báo tăng, giảm lao động' },
        { name: 'bankName', label: 'Ngân hàng', type: 'text', group: 'thue-bh', system: true, visible: true, required: false, inList: false },
        { name: 'bankAccount', label: 'Số tài khoản nhận lương', type: 'text', group: 'thue-bh', system: true, visible: true, required: false, inList: false },
        { name: 'commit08', label: 'Cam kết thu nhập thấp (mẫu 08)', type: 'toggle', group: 'thue-bh', system: true, visible: true, required: false, inList: false, hint: 'Hợp đồng dưới 3 tháng đã nộp cam kết thì không khấu trừ 10% thuế' },
        { name: 'insuranceSalary', label: 'Mức lương đóng BH ghi đè (VNĐ)', type: 'money', group: 'thue-bh', system: true, visible: true, required: false, inList: false, hint: 'Để trống để tự tính từ hợp đồng và phụ cấp đóng BH' },

        { name: 'avatarColor', label: 'Màu avatar', type: 'color', group: 'khac', system: true, visible: true, required: false, inList: false }
      ]
    },

    contract: {
      key: 'contract',
      label: 'Hợp đồng lao động',
      icon: 'contract',
      description: 'Tuỳ chỉnh trường thông tin chung, thời hạn, chế độ lương và các điều khoản bổ sung trên hợp đồng lao động.',
      groups: [
        { id: 'thong-tin-hd', label: 'Thông tin hợp đồng' },
        { id: 'thoi-han', label: 'Thời hạn' },
        { id: 'luong-phu-cap', label: 'Lương & phụ cấp' }
      ],
      fields: [
        { name: 'code', label: 'Số hợp đồng', type: 'text', group: 'thong-tin-hd', system: true, visible: true, required: true, inList: false, lockVisible: true, lockRequired: true },
        { name: 'employeeId', label: 'Nhân sự', type: 'employee', group: 'thong-tin-hd', system: true, visible: true, required: true, inList: false, lockVisible: true, lockRequired: true },
        { name: 'typeId', label: 'Loại hợp đồng', type: 'catalog', catalog: 'loai_hop_dong', group: 'thong-tin-hd', system: true, visible: true, required: true, inList: false, lockVisible: true, lockRequired: true },
        { name: 'signedDate', label: 'Ngày ký', type: 'date', group: 'thong-tin-hd', system: true, visible: true, required: true, inList: false },
        { name: 'status', label: 'Trạng thái', type: 'select', group: 'thong-tin-hd', system: true, visible: true, required: true, inList: false },
        { name: 'cf_dia_diem_lam_viec_hd', label: 'Địa điểm làm việc theo HĐ', type: 'text', group: 'thong-tin-hd', system: false, visible: false, required: false, inList: false, full: true, hint: 'Ghi rõ địa chỉ trụ sở, chi nhánh hoặc nhà máy làm việc' },

        { name: 'startDate', label: 'Từ ngày', type: 'date', group: 'thoi-han', system: true, visible: true, required: true, inList: false, lockVisible: true, lockRequired: true },
        { name: 'endDate', label: 'Đến ngày', type: 'date', group: 'thoi-han', system: true, visible: true, required: false, inList: false, hint: 'Tự tính theo số tháng; không thời hạn để trống.' },
        { name: 'cf_thoi_gio_lam_viec', label: 'Thời giờ làm việc', type: 'text', group: 'thoi-han', system: false, visible: false, required: false, inList: false, hint: 'VD: 8 giờ/ngày, 44 giờ/tuần (Thứ 2 – sáng Thứ 7)' },

        { name: 'salaryFormId', label: 'Hình thức lương', type: 'catalog', catalog: 'hinh_thuc_luong', group: 'luong-phu-cap', system: true, visible: true, required: true, inList: false },
        { name: 'gradeId', label: 'Ngạch bậc lương', type: 'catalog', catalog: 'ngach_bac_luong', group: 'luong-phu-cap', system: true, visible: true, required: false, inList: false },
        { name: 'baseSalary', label: 'Lương cơ bản (VNĐ)', type: 'money', group: 'luong-phu-cap', system: true, visible: true, required: true, inList: false, lockVisible: true, lockRequired: true },
        { name: 'cf_hinh_thuc_tra_luong', label: 'Hình thức trả lương', type: 'select', options: ['Chuyển khoản ngân hàng', 'Tiền mặt'], group: 'luong-phu-cap', system: false, visible: false, required: false, inList: false, hint: 'Chuyển khoản (CK) hoặc Tiền mặt (TM) theo thoả thuận' }
      ]
    },

    decision: {
      key: 'decision',
      label: 'Quyết định',
      icon: 'briefcase',
      description: 'Cấu hình trường chung và trường áp dụng riêng theo từng loại quyết định nhân sự (khen thưởng, kỷ luật, điều chuyển, bổ nhiệm…).',
      groups: [
        { id: 'thong-tin-qd', label: 'Thông tin quyết định' },
        { id: 'bien-dong', label: 'Chi tiết biến động & Mức áp dụng' },
        { id: 'noi-dung', label: 'Nội dung & Văn bản' }
      ],
      fields: [
        { name: 'code', label: 'Số quyết định', type: 'text', group: 'thong-tin-qd', system: true, visible: true, required: true, inList: false, lockVisible: true, lockRequired: true, kinds: [] },
        { name: 'employeeId', label: 'Nhân sự', type: 'employee', group: 'thong-tin-qd', system: true, visible: true, required: true, inList: false, lockVisible: true, lockRequired: true, kinds: [] },
        { name: 'reasonId', label: 'Lý do / Hình thức', type: 'catalog', catalog: 'ly_do_quyet_dinh', group: 'thong-tin-qd', system: true, visible: true, required: true, inList: false, kinds: [] },
        { name: 'effectiveDate', label: 'Ngày hiệu lực', type: 'date', group: 'thong-tin-qd', system: true, visible: true, required: true, inList: false, lockVisible: true, lockRequired: true, kinds: [] },
        { name: 'signerId', label: 'Người ký', type: 'employee', group: 'thong-tin-qd', system: true, visible: true, required: true, inList: false, kinds: [] },

        { name: 'fromDepartmentId', label: 'Phòng ban hiện tại', type: 'catalog', catalog: 'phong_ban', group: 'bien-dong', system: true, visible: true, required: false, inList: false, kinds: ['dieu-chuyen'] },
        { name: 'toDepartmentId', label: 'Phòng ban mới / tiếp nhận', type: 'catalog', catalog: 'phong_ban', group: 'bien-dong', system: true, visible: true, required: true, inList: false, kinds: ['dieu-chuyen', 'tiep-nhan'] },
        { name: 'toTitleId', label: 'Chức vụ sau quyết định', type: 'catalog', catalog: 'chuc_vu', group: 'bien-dong', system: true, visible: true, required: true, inList: false, kinds: ['bo-nhiem', 'mien-nhiem', 'tiep-nhan'] },
        { name: 'amount', label: 'Số tiền (VNĐ)', type: 'money', group: 'bien-dong', system: true, visible: true, required: false, inList: false, kinds: ['khen-thuong', 'ky-luat'] },

        { name: 'content', label: 'Nội dung quyết định', type: 'textarea', group: 'noi-dung', system: true, visible: true, required: true, inList: false, lockVisible: true, lockRequired: true, full: true, kinds: [] },
        { name: 'cf_can_cu_phap_ly', label: 'Căn cứ pháp lý', type: 'textarea', group: 'noi-dung', system: false, visible: false, required: false, inList: false, full: true, kinds: [], hint: 'VD: Căn cứ Bộ luật Lao động 2019; Căn cứ Điều lệ và Nội quy Công ty…' },
        { name: 'cf_noi_nhan', label: 'Nơi nhận', type: 'text', group: 'noi-dung', system: false, visible: false, required: false, inList: false, full: true, kinds: [], hint: 'VD: Ban Giám đốc; Phòng HCNS; Phòng Kế toán; Lưu VT' }
      ]
    },

    procedure: {
      key: 'procedure',
      label: 'Thủ tục',
      icon: 'workflow',
      mode: 'procedure',
      description: 'Thiết lập danh sách bước, bộ phận phụ trách, hạn hoàn thành và yêu cầu đính kèm cho các mẫu thủ tục tiếp nhận & thôi việc.',
      catalogs: [
        { key: 'thu_tuc_tiep_nhan', label: 'Thủ tục tiếp nhận' },
        { key: 'thu_tuc_thoi_viec', label: 'Thủ tục thôi việc' }
      ],
      owners: Object.entries(PROCEDURE_OWNERS).map(([value, label]) => ({ value, label })),
      groups: [],
      fields: []
    }
  };

  /* =========================================================================
     2. CHUẨN HOÁ & TRỘN CẤU HÌNH (get)
     ========================================================================= */
  function slugify(text) {
    return fold(String(text || ''))
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 36) || 'truong';
  }

  function uniqueFieldName(label, existingFields) {
    const used = new Set(arr(existingFields).map(f => f.name));
    const base = 'cf_' + slugify(label);
    if (!used.has(base)) return base;
    let i = 2;
    while (used.has(`${base}_${i}`)) i++;
    return `${base}_${i}`;
  }

  function uniqueGroupId(label, existingGroups) {
    const used = new Set(arr(existingGroups).map(g => g.id));
    const base = slugify(label).replace(/_/g, '-') || 'nhom';
    if (!used.has(base)) return base;
    let i = 2;
    while (used.has(`${base}-${i}`)) i++;
    return `${base}-${i}`;
  }

  function normalizeConfig(objectKey, saved) {
    const def = objects[objectKey];
    if (!def) return { groups: [], fields: [] };
    if (def.mode === 'procedure') {
      return { groups: [], fields: [], catalogs: clone(def.catalogs), owners: clone(def.owners) };
    }
    const defGroups = clone(def.groups);
    const defFields = clone(def.fields);
    if (!saved || typeof saved !== 'object') {
      return { groups: defGroups, fields: defFields };
    }

    // Merge groups
    const seenGroups = new Set();
    let groups = arr(saved.groups)
      .filter(g => g && typeof g === 'object' && String(g.id || '').trim())
      .map(g => ({
        id: String(g.id).trim(),
        label: String(g.label || g.id).trim() || 'Nhóm thông tin'
      }))
      .filter(g => {
        if (seenGroups.has(g.id)) return false;
        seenGroups.add(g.id);
        return true;
      });
    if (!groups.length) {
      groups = defGroups;
      groups.forEach(g => seenGroups.add(g.id));
    }
    const firstGroupId = groups[0].id;
    const ensureGroup = gid => {
      if (gid && seenGroups.has(gid)) return gid;
      const defG = defGroups.find(g => g.id === gid);
      if (defG && !seenGroups.has(defG.id)) {
        groups.push(clone(defG));
        seenGroups.add(defG.id);
        return defG.id;
      }
      return firstGroupId;
    };

    const defSysMap = new Map(defFields.filter(f => f.system).map(f => [f.name, f]));
    const seenFields = new Set();
    const fields = [];

    arr(saved.fields).forEach(sf => {
      if (!sf || typeof sf !== 'object' || !sf.name) return;
      const name = String(sf.name).trim();
      if (!name || seenFields.has(name)) return;
      const df = defSysMap.get(name);
      if (df) {
        const visible = df.lockVisible ? true : Boolean(sf.visible);
        const required = df.lockRequired ? true : (visible ? Boolean(sf.required) : false);
        const item = {
          name: df.name,
          label: String(sf.label || '').trim() || df.label,
          type: df.type,
          group: seenGroups.has(sf.group) ? sf.group : ensureGroup(df.group),
          system: true,
          visible,
          required,
          inList: false
        };
        if (df.catalog) item.catalog = df.catalog;
        if (df.lockVisible) item.lockVisible = true;
        if (df.lockRequired) item.lockRequired = true;
        if (sf.hint !== undefined) {
          if (String(sf.hint).trim()) item.hint = String(sf.hint).trim();
        } else if (df.hint) {
          item.hint = df.hint;
        }
        if (sf.full !== undefined ? Boolean(sf.full) : Boolean(df.full)) item.full = true;
        if (objectKey === 'decision') {
          item.kinds = Array.isArray(sf.kinds)
            ? sf.kinds.filter(k => Boolean(DECISION_KINDS[k]))
            : clone(arr(df.kinds));
        }
        fields.push(item);
        seenFields.add(name);
      } else if (!sf.system) {
        const type = CUSTOM_FIELD_TYPES.includes(sf.type) ? sf.type : 'text';
        const visible = sf.visible !== false;
        const item = {
          name,
          label: String(sf.label || '').trim() || name,
          type,
          group: seenGroups.has(sf.group) ? sf.group : firstGroupId,
          system: false,
          visible,
          required: visible ? Boolean(sf.required) : false,
          inList: visible ? Boolean(sf.inList) : false
        };
        if (type === 'select' || type === 'multiselect') {
          item.options = arr(sf.options).map(x => String(x || '').trim()).filter(Boolean);
        }
        if (String(sf.hint || '').trim()) item.hint = String(sf.hint).trim();
        item.full = sf.full !== undefined ? Boolean(sf.full) : type === 'textarea';
        if (objectKey === 'decision') {
          item.kinds = Array.isArray(sf.kinds) ? sf.kinds.filter(k => Boolean(DECISION_KINDS[k])) : [];
        }
        fields.push(item);
        seenFields.add(name);
      }
    });

    // Khôi phục trường hệ thống nếu bị thiếu trong bản lưu cũ
    defFields.filter(f => f.system && !seenFields.has(f.name)).forEach(df => {
      const copy = clone(df);
      copy.group = ensureGroup(df.group);
      fields.push(copy);
      seenFields.add(copy.name);
    });

    return { groups, fields };
  }

  function get(objectKey) {
    const def = objects[objectKey];
    if (!def) return { groups: [], fields: [] };
    if (def.mode === 'procedure') return normalizeConfig(objectKey, null);
    const saved = store.setting(`fieldConfig.${objectKey}`, null);
    return normalizeConfig(objectKey, saved);
  }

  /* =========================================================================
     3. ÁP CẤU HÌNH VÀO FORM, XEM CHI TIẾT & CỘT DANH SÁCH
     ========================================================================= */
  function matchesDecisionKind(objectKey, field, kind) {
    if (objectKey !== 'decision' || !kind) return true;
    const kinds = arr(field.kinds);
    return !kinds.length || kinds.includes(kind);
  }

  function resolveForm(objectKey, baseFields, ctx = {}) {
    const def = objects[objectKey];
    const cleanBase = arr(baseFields).filter(f => f && f.type !== 'section' && f.name);
    if (!def || def.mode === 'procedure') return cleanBase.map(f => ({ ...f }));

    const cfg = ctx && ctx._config ? normalizeConfig(objectKey, ctx._config) : get(objectKey);
    const baseMap = new Map(cleanBase.map(f => [f.name, f]));
    const configuredNames = new Set(cfg.fields.map(f => f.name));
    const kind = ctx?.kind || '';
    const targetEmpId = ctx?.employeeId || (ctx?.record ? recordEmployeeId(objectKey, ctx.record) : '');
    const hideMoney = Boolean(targetEmpId && !canSeePayId(targetEmpId));

    const buckets = new Map();
    cfg.groups.forEach(g => buckets.set(g.id, { id: g.id, label: g.label, items: [] }));

    cfg.fields.forEach(cf => {
      if (!cf.lockVisible && !cf.visible) return;
      if (!matchesDecisionKind(objectKey, cf, kind)) return;
      if (hideMoney && cf.type === 'money') return;
      const bucket = buckets.get(cf.group) || buckets.values().next().value;
      if (!bucket) return;

      if (cf.system) {
        const bf = baseMap.get(cf.name);
        if (!bf) return;
        const merged = {
          ...bf,
          label: cf.label || bf.label,
          required: cf.lockRequired ? true : Boolean(cf.required)
        };
        if (cf.full !== undefined) merged.full = Boolean(cf.full);
        if (cf.hint) merged.hint = cf.hint;
        bucket.items.push(merged);
      } else {
        if (ctx?.includeCustom === false) return;
        const custom = {
          name: cf.name,
          label: cf.label,
          type: CUSTOM_FIELD_TYPES.includes(cf.type) ? cf.type : 'text',
          required: Boolean(cf.required),
          full: cf.full !== undefined ? Boolean(cf.full) : cf.type === 'textarea'
        };
        if (cf.hint) custom.hint = cf.hint;
        if (custom.type === 'select' || custom.type === 'multiselect') {
          custom.options = arr(cf.options);
        }
        if (custom.type === 'number' || custom.type === 'money') {
          custom.min = 0;
        }
        bucket.items.push(custom);
      }
    });

    // Trường có trong baseFields nhưng chưa có trong cấu hình → giữ nguyên, xếp vào nhóm cuối "Khác"
    const extras = cleanBase.filter(bf => !configuredNames.has(bf.name));
    if (extras.length) {
      let otherBucket = null;
      for (const b of buckets.values()) {
        if (b.id === 'khac' || fold(b.label) === 'khac') otherBucket = b;
      }
      if (!otherBucket) {
        otherBucket = { id: '__other__', label: 'Khác', items: [] };
        buckets.set(otherBucket.id, otherBucket);
      }
      extras.forEach(bf => otherBucket.items.push({ ...bf }));
    }

    const result = [];
    buckets.forEach(bucket => {
      if (!bucket.items.length) return;
      result.push({ type: 'section', label: bucket.label });
      bucket.items.forEach(item => result.push(item));
    });
    return result;
  }

  function formatValue(field, record, objectKey, ctx = {}) {
    const raw = record ? record[field.name] : undefined;
    if (field.type === 'toggle') return raw ? 'Có' : 'Không';
    if (raw === undefined || raw === null || raw === '') return '—';

    if (field.type === 'date') return u.date(raw);
    if (field.type === 'money') {
      if (!canSeeRecordPay(objectKey, record)) return PAY_MASK;
      const n = Number(raw);
      return Number.isFinite(n) ? u.money(n) : String(raw);
    }
    if (field.type === 'number') {
      const n = Number(raw);
      return Number.isFinite(n) ? u.number(n) : String(raw);
    }
    if (field.type === 'multiselect') {
      return Array.isArray(raw) ? (raw.length ? raw.join(', ') : '—') : String(raw);
    }
    if (field.type === 'employee') {
      const emp = store.get('employees', raw);
      return emp ? `${emp.code} · ${emp.name}` : String(raw);
    }
    if (field.type === 'catalog') {
      let catKey = field.catalog;
      if (objectKey === 'decision' && field.name === 'reasonId') {
        const k = ctx?.kind || record?.kind;
        catKey = DECISION_KINDS[k]?.catalog || '';
      }
      if (catKey) {
        const row = store.catalog(catKey).find(r => r.id === raw);
        if (row) return row.name;
      }
      return String(raw);
    }
    if (field.type === 'select' && field.name === 'status') {
      if (objectKey === 'employee' && EMPLOYEE_STATUS_LABELS[raw]) return EMPLOYEE_STATUS_LABELS[raw];
      if (objectKey === 'contract' && CONTRACT_STATUS_LABELS[raw]) return CONTRACT_STATUS_LABELS[raw];
    }
    return String(raw);
  }

  function detailSections(objectKey, record, format, ctx = {}) {
    const def = objects[objectKey];
    if (!def || def.mode === 'procedure') return [];
    const cfg = ctx && ctx._config ? normalizeConfig(objectKey, ctx._config) : get(objectKey);
    const kind = ctx?.kind || record?.kind || '';
    const rec = record || {};

    const buckets = new Map();
    cfg.groups.forEach(g => buckets.set(g.id, { id: g.id, label: g.label, rows: [] }));

    cfg.fields.forEach(cf => {
      if (!cf.lockVisible && !cf.visible) return;
      if (!matchesDecisionKind(objectKey, cf, kind)) return;
      const bucket = buckets.get(cf.group);
      if (!bucket) return;

      const isMoneyMasked = cf.type === 'money' && !canSeeRecordPay(objectKey, rec);
      const customFmt = typeof format === 'function' ? format(cf, rec) : undefined;
      let val;
      if (isMoneyMasked) {
        val = PAY_MASK;
      } else if (customFmt !== undefined) {
        val = customFmt === null || customFmt === '' ? '—' : String(customFmt);
      } else {
        val = formatValue(cf, rec, objectKey, ctx);
      }
      bucket.rows.push({
        name: cf.name,
        label: cf.label,
        value: val,
        masked: isMoneyMasked || val === PAY_MASK,
        full: cf.full !== undefined ? Boolean(cf.full) : cf.type === 'textarea'
      });
    });

    const out = [];
    buckets.forEach(b => {
      if (b.rows.length) out.push(b);
    });
    return out;
  }

  function detailHTML(objectKey, record, format, ctx = {}) {
    const sections = detailSections(objectKey, record, format, ctx);
    if (!sections.length) {
      return ui.emptyInline('Chưa có trường thông tin nào được bật hiển thị.');
    }
    return `<div class="fc-detail">${sections.map(sec => `
      <section class="fc-detail-section" data-fc-section="${esc(sec.id)}">
        <h4 class="fc-detail-heading">${esc(sec.label)}</h4>
        <div class="detail-grid fc-detail-grid">
          ${sec.rows.map(row => {
            const isEmpty = !row.value || row.value === '—';
            let bodyHtml = row.masked || row.value === PAY_MASK ? payMaskHTML() : esc(row.value || '—');
            if (row.name === 'avatarColor' && /^#[0-9a-f]{3,8}$/i.test(row.value)) {
              bodyHtml = `<span class="fc-color-swatch"><span class="fc-color-dot" style="background:${esc(row.value)}"></span><span>${esc(row.value)}</span></span>`;
            }
            return `<div class="detail-field${row.full ? ' full' : ''}" data-fc-field="${esc(row.name)}">
              <label>${esc(row.label)}</label>
              <div class="fc-detail-value${isEmpty ? ' is-empty' : ''}">${bodyHtml}</div>
            </div>`;
          }).join('')}
        </div>
      </section>
    `).join('')}</div>`;
  }

  function listColumns(objectKey) {
    const def = objects[objectKey];
    if (!def || def.mode === 'procedure') return [];
    const cfg = get(objectKey);
    return cfg.fields
      .filter(f => !f.system && f.visible && f.inList)
      .map(f => {
        if (f.type === 'money') {
          return {
            key: f.name,
            label: f.label,
            visible: rows => (rows.length ? rows.some(r => canSeeRecordPay(objectKey, r)) : (session.isHR || !!H.hoSo?.canSeeSalary?.(session.employeeId))),
            value: record => (canSeeRecordPay(objectKey, record) ? formatValue(f, record, objectKey) : PAY_MASK),
            render: record => (canSeeRecordPay(objectKey, record) ? esc(formatValue(f, record, objectKey)) : payMaskHTML())
          };
        }
        return {
          key: f.name,
          label: f.label,
          value: record => formatValue(f, record, objectKey)
        };
      });
  }

  /* =========================================================================
     4. THỦ TỤC: CHUẨN HOÁ BƯỚC & GỢI Ý MẶC ĐỊNH THEO TỪ KHOÁ
     ========================================================================= */
  function inferStepDefaults(label, templateMeta = {}) {
    const t = fold(label);
    const isOffboarding =
      String(templateMeta.code || '').startsWith('TV_') ||
      String(templateMeta.id || '').startsWith('TTTV') ||
      /(thoi viec|nghi viec|cham dut|thu hoi|hoan tra|khoa the|quyet toan|tat toan|chot so|exit interview)/.test(t);

    let owner = 'hr';
    if (/(luong|quyet toan|thanh toan|tat toan|cong no|tam ung|ke toan)/.test(t)) {
      owner = 'accounting';
    } else if (/(tai khoan|email|phan quyen|he thong|cntt|phan mem|quyen phe duyet)/.test(t)) {
      owner = 'it';
    } else if (/(may tinh|laptop|thiet bi)/.test(t) && !/(hanh chinh|tai san|hoan tra)/.test(t)) {
      owner = 'it';
    } else if (/(ban giam doc|truong phong|quan ly truc tiep|huong dan truc tiep|muc tieu|doi ngu|to san xuat|ca lam viec|ban giao cong viec|ban giao dau viec|ban giao ke hoach|ban giao nhan su)/.test(t)) {
      owner = 'manager';
    } else if (/(hanh chinh|dong phuc|bao ho|the ra vao|the cham cong|tai san|dung cu|pccc|an toan lao dong)/.test(t)) {
      owner = 'admin';
    } else if (/(ban giao)/.test(t) && !/(ho so bhxh|bhxh)/.test(t)) {
      owner = 'manager';
    } else if (/(nhan vien tu|tu khai|cam ket ca nhan)/.test(t)) {
      owner = 'employee';
    }

    let dueDays = null;
    if (isOffboarding) {
      if (/(tiep nhan don|xac nhan thong bao|ca lam viec cuoi)/.test(t)) dueDays = 1;
      else if (/(quyet toan|thanh toan|tat toan|chot so|bhxh)/.test(t)) dueDays = 14;
      else if (/(phong van|exit interview)/.test(t)) dueDays = 10;
      else if (/(ban giao|hoan tra|thu hoi|khoa the|chuyen giao)/.test(t)) dueDays = 7;
      else dueDays = 7;
    } else {
      if (/(dao tao|hoi nhap|muc tieu 90|doi ngu)/.test(t)) dueDays = 7;
      else if (/(huan luyen|an toan|pccc|huong dan|phan quyen phe duyet)/.test(t)) dueDays = 3;
      else if (/(ho so|hop dong|thoa thuan|tai khoan|may tinh|the|dong phuc|ban giao)/.test(t)) dueDays = 1;
      else dueDays = 3;
    }

    const needsFile = /(ho so|cccd|bang cap|suc khoe|hop dong|thoa thuan|cam ket|don xin|xac nhan|bien ban|tai lieu|quyet toan|chot so|bhxh|huan luyen)/.test(t);
    return { owner, dueDays, required: true, needsFile };
  }

  function procedureSteps(template) {
    const rawList = Array.isArray(template) ? template : arr(template?.steps);
    const meta = template && !Array.isArray(template) ? template : {};
    const prefix = meta.id ? `st_${slugify(meta.id)}` : 'st';

    return rawList.map((item, idx) => {
      if (typeof item === 'string') {
        const label = item.trim();
        const inferred = inferStepDefaults(label, meta);
        return {
          id: `${prefix}_${idx + 1}`,
          label,
          owner: inferred.owner,
          ownerLabel: PROCEDURE_OWNERS[inferred.owner],
          dueDays: inferred.dueDays,
          required: inferred.required,
          needsFile: inferred.needsFile,
          note: ''
        };
      }
      const obj = item && typeof item === 'object' ? item : {};
      const owner = PROCEDURE_OWNERS[obj.owner] ? obj.owner : 'hr';
      const rawDue = obj.dueDays;
      const dueDays =
        rawDue === '' || rawDue === null || rawDue === undefined
          ? null
          : (Number.isFinite(Number(rawDue)) && Number(rawDue) >= 0 ? Math.round(Number(rawDue)) : null);
      const normalized = {
        id: String(obj.id || `${prefix}_${idx + 1}`),
        label: String(obj.label ?? '').trim(),
        owner,
        ownerLabel: PROCEDURE_OWNERS[owner],
        dueDays,
        required: obj.required !== false,
        needsFile: Boolean(obj.needsFile),
        note: String(obj.note || '')
      };
      if (typeof obj.done === 'boolean') normalized.done = obj.done;
      return normalized;
    }).filter(s => s.label !== '');
  }

  /* =========================================================================
     5. DỮ LIỆU MẪU TỰ CHỨA CHO XEM TRƯỚC (KHÔNG PHỤ THUỘC mod-ho-so.js)
     ========================================================================= */
  function catOptions(key) {
    return store.catalog(key).filter(r => r.active !== false).map(r => ({ value: r.id, label: r.name }));
  }

  function empOptions() {
    return store.list('employees').map(e => ({ value: e.id, label: `${e.code} · ${e.name}` }));
  }

  function sampleBaseFields(objectKey, ctx = {}) {
    if (objectKey === 'employee') {
      return [
        { name: 'code', label: 'Mã nhân sự', required: true },
        { name: 'name', label: 'Họ tên', required: true },
        { name: 'gender', label: 'Giới tính', type: 'select', options: ['Nam', 'Nữ'] },
        { name: 'dob', label: 'Ngày sinh', type: 'date' },
        { name: 'phone', label: 'Điện thoại', type: 'tel' },
        { name: 'email', label: 'Email', type: 'email', required: true },
        { name: 'cccd', label: 'CCCD' },
        { name: 'cccdDate', label: 'Ngày cấp CCCD', type: 'date' },
        { name: 'cccdPlace', label: 'Nơi cấp CCCD' },
        { name: 'passportNumber', label: 'Số hộ chiếu' },
        { name: 'passportIssuerId', label: 'Nơi cấp hộ chiếu', type: 'select', options: catOptions('noi_cap_ho_chieu') },
        { name: 'educationId', label: 'Trình độ học vấn', type: 'select', options: catOptions('trinh_do_hoc_van') },
        { name: 'address', label: 'Địa chỉ', full: true },
        { name: 'departmentId', label: 'Phòng ban', type: 'select', options: catOptions('phong_ban'), required: true },
        { name: 'positionId', label: 'Vị trí công việc', type: 'select', options: catOptions('vi_tri_cong_viec'), required: true },
        { name: 'titleId', label: 'Chức vụ', type: 'select', options: catOptions('chuc_vu'), required: true },
        { name: 'workplaceId', label: 'Nơi làm việc', type: 'select', options: catOptions('noi_lam_viec'), required: true },
        { name: 'laborTypeId', label: 'Loại lao động', type: 'select', options: catOptions('loai_lao_dong'), required: true },
        { name: 'managerId', label: 'Quản lý trực tiếp', type: 'select', options: empOptions() },
        { name: 'startDate', label: 'Ngày vào làm', type: 'date', required: true },
        { name: 'status', label: 'Trạng thái', type: 'select', options: Object.entries(EMPLOYEE_STATUS_LABELS).map(([value, label]) => ({ value, label })), required: true },
        { name: 'leaveQuota', label: 'Quỹ phép còn lại (ngày)', type: 'number', min: 0, default: 12 },
        { name: 'avatarColor', label: 'Màu avatar', type: 'color', default: '#0A74BB' }
      ];
    }
    if (objectKey === 'contract') {
      return [
        { name: 'code', label: 'Số hợp đồng', required: true },
        { name: 'employeeId', label: 'Nhân sự', type: 'select', options: empOptions(), required: true },
        { name: 'typeId', label: 'Loại hợp đồng', type: 'select', options: catOptions('loai_hop_dong'), required: true },
        { name: 'signedDate', label: 'Ngày ký', type: 'date', required: true },
        { name: 'startDate', label: 'Từ ngày', type: 'date', required: true },
        { name: 'endDate', label: 'Đến ngày', type: 'date', hint: 'Tự tính theo số tháng; không thời hạn để trống.', disabled: true },
        { name: 'salaryFormId', label: 'Hình thức lương', type: 'select', options: catOptions('hinh_thuc_luong'), required: true },
        { name: 'gradeId', label: 'Ngạch bậc lương', type: 'select', options: catOptions('ngach_bac_luong') },
        { name: 'baseSalary', label: 'Lương cơ bản (VNĐ)', type: 'money', min: 0, required: true },
        { name: 'status', label: 'Trạng thái', type: 'select', options: [{ value: 'nhap', label: 'Bản nháp' }, { value: 'hieu-luc', label: 'Hiệu lực' }], required: true }
      ];
    }
    if (objectKey === 'decision') {
      const kind = ctx?.kind || 'khen-thuong';
      const reasonCat = DECISION_KINDS[kind]?.catalog || 'hinh_thuc_khen_thuong';
      return [
        { name: 'code', label: 'Số quyết định', required: true },
        { name: 'employeeId', label: 'Nhân sự', type: 'select', options: empOptions(), required: true },
        { name: 'reasonId', label: 'Lý do / Hình thức', type: 'select', options: catOptions(reasonCat), required: true },
        { name: 'effectiveDate', label: 'Ngày hiệu lực', type: 'date', required: true },
        { name: 'signerId', label: 'Người ký', type: 'select', options: empOptions(), required: true },
        { name: 'fromDepartmentId', label: 'Phòng ban hiện tại', type: 'select', options: catOptions('phong_ban') },
        { name: 'toDepartmentId', label: 'Phòng ban mới / tiếp nhận', type: 'select', options: catOptions('phong_ban'), required: true },
        { name: 'toTitleId', label: 'Chức vụ sau quyết định', type: 'select', options: catOptions('chuc_vu'), required: true },
        { name: 'amount', label: 'Số tiền (VNĐ)', type: 'money', min: 0 },
        { name: 'content', label: 'Nội dung quyết định', type: 'textarea', full: true, required: true }
      ];
    }
    return [];
  }

  function sampleRecord(objectKey, kind) {
    if (objectKey === 'employee') {
      return store.list('employees')[0] || {
        code: 'NV001', name: 'Nguyễn Minh Anh', gender: 'Nữ', dob: '1992-05-14',
        phone: '0912340101', email: 'minhanh@demo.aceo.vn', startDate: u.today(), status: 'chinh-thuc', leaveQuota: 12, avatarColor: '#0A74BB'
      };
    }
    if (objectKey === 'contract') {
      return store.list('contracts')[0] || {
        code: 'HĐ-2026-001', employeeId: store.list('employees')[0]?.id || '',
        startDate: u.today(), signedDate: u.today(), baseSalary: 18000000, status: 'hieu-luc'
      };
    }
    if (objectKey === 'decision') {
      const list = store.list('decisions');
      return list.find(d => d.kind === kind) || list[0] || {
        code: 'QĐ-2026-001', kind: kind || 'khen-thuong', employeeId: store.list('employees')[0]?.id || '',
        effectiveDate: u.today(), amount: 3000000, content: 'Nội dung quyết định minh hoạ theo cấu hình trường hiện tại.'
      };
    }
    return {};
  }

  function diffFieldConfigs(prev, next) {
    const changes = [];
    const prevGroups = new Map(arr(prev.groups).map(g => [g.id, g.label]));
    const nextGroups = new Map(arr(next.groups).map(g => [g.id, g.label]));

    nextGroups.forEach((label, id) => {
      if (!prevGroups.has(id)) changes.push({ field: 'Thêm nhóm', from: '—', to: label });
      else if (prevGroups.get(id) !== label) changes.push({ field: 'Đổi tên nhóm', from: prevGroups.get(id), to: label });
    });
    prevGroups.forEach((label, id) => {
      if (!nextGroups.has(id)) changes.push({ field: 'Xoá nhóm', from: label, to: '—' });
    });

    const prevMap = new Map(arr(prev.fields).map(f => [f.name, f]));
    const nextMap = new Map(arr(next.fields).map(f => [f.name, f]));

    nextMap.forEach((nf, name) => {
      const pf = prevMap.get(name);
      if (!pf) {
        changes.push({ field: `Thêm trường "${nf.label}"`, from: '—', to: TYPE_LABELS[nf.type] || nf.type });
        return;
      }
      if (pf.label !== nf.label) changes.push({ field: `Đổi tên trường (${name})`, from: pf.label, to: nf.label });
      if (Boolean(pf.visible) !== Boolean(nf.visible)) changes.push({ field: `Hiển thị · ${nf.label}`, from: Boolean(pf.visible), to: Boolean(nf.visible) });
      if (Boolean(pf.required) !== Boolean(nf.required)) changes.push({ field: `Bắt buộc · ${nf.label}`, from: Boolean(pf.required), to: Boolean(nf.required) });
      if (!nf.system && Boolean(pf.inList) !== Boolean(nf.inList)) changes.push({ field: `Hiện ở danh sách · ${nf.label}`, from: Boolean(pf.inList), to: Boolean(nf.inList) });
      if (pf.group !== nf.group) changes.push({ field: `Nhóm · ${nf.label}`, from: prevGroups.get(pf.group) || pf.group, to: nextGroups.get(nf.group) || nf.group });
      if (JSON.stringify(arr(pf.kinds)) !== JSON.stringify(arr(nf.kinds))) {
        const fmtK = ks => ks.length ? ks.map(k => DECISION_KINDS[k]?.label || k).join(', ') : 'Tất cả';
        changes.push({ field: `Loại QĐ áp dụng · ${nf.label}`, from: fmtK(arr(pf.kinds)), to: fmtK(arr(nf.kinds)) });
      }
    });
    prevMap.forEach((pf, name) => {
      if (!nextMap.has(name)) changes.push({ field: `Xoá trường tuỳ chỉnh`, from: pf.label, to: '—' });
    });

    if (!changes.length && JSON.stringify(prev) !== JSON.stringify(next)) {
      changes.push({ field: 'Thứ tự hiển thị', from: 'Cũ', to: 'Đã sắp xếp lại' });
    }
    return changes.slice(0, 30);
  }

  /* =========================================================================
     6. TRANG CẤU HÌNH designerPage(objectKey)
     ========================================================================= */
  function countSummaryForTab(key) {
    if (key === 'procedure') {
      const total = store.catalog('thu_tuc_tiep_nhan').length + store.catalog('thu_tuc_thoi_viec').length;
      return `${total} mẫu`;
    }
    const cfg = get(key);
    const vis = cfg.fields.filter(f => f.visible || f.lockVisible).length;
    return `${vis}/${cfg.fields.length}`;
  }

  function renderHeaderChrome(activeKey, { dirty, canEdit, resetLabel = 'Khôi phục mặc định' }) {
    const obj = objects[activeKey];
    return `
      <section class="fc-header-card">
        <header class="fc-header-top">
          <div class="fc-header-copy">
            <div class="fc-title-row">
              <h2 class="fc-title">CẤU HÌNH TRƯỜNG THÔNG TIN · ${esc(obj.label.toLocaleUpperCase('vi-VN'))}</h2>
              <span class="fc-dirty-badge" data-fc-dirty ${dirty ? '' : 'hidden'}>Có thay đổi chưa lưu</span>
            </div>
            <p class="fc-subtitle">${esc(obj.description)}</p>
          </div>
          ${canEdit ? `
            <div class="fc-header-actions">
              <button type="button" class="button small" data-fc-reset>${fcIcon('refresh', 'sm')}<span>${esc(resetLabel)}</span></button>
              <button type="button" class="button primary btn-cap-nhat" data-fc-save>CẬP NHẬT</button>
            </div>
          ` : ''}
        </header>
        <nav class="fc-object-tabs" role="tablist" aria-label="Chọn đối tượng cấu hình">
          ${OBJECT_ORDER.map(k => {
            const o = objects[k];
            return `<button type="button" role="tab" class="fc-obj-tab${k === activeKey ? ' active' : ''}" aria-selected="${k === activeKey}" data-fc-obj="${esc(k)}">
              ${fcIcon(o.icon, 'sm')}
              <span>${esc(o.label)}</span>
              <span class="fc-obj-count">${esc(countSummaryForTab(k))}</span>
            </button>`;
          }).join('')}
        </nav>
      </section>
      ${canEdit ? '' : `<div class="info-banner fc-readonly-banner">${fcIcon('info', 'sm')}<span>Bạn đang xem ở chế độ <strong>chỉ đọc</strong>. Chuyển sang vai trò <strong>HR / Quản trị</strong> để chỉnh sửa cấu hình.</span></div>`}
    `;
  }

  function bindTabSwitching(root, activeKey, isDirtyFn) {
    root.querySelectorAll('[data-fc-obj]').forEach(btn => {
      btn.onclick = async () => {
        const nextKey = btn.dataset.fcObj;
        if (!nextKey || nextKey === activeKey) return;
        if (isDirtyFn()) {
          const ok = await ui.confirmDialog({
            title: 'Chưa lưu thay đổi',
            message: 'Bạn có thay đổi chưa lưu ở mục hiện tại. Chuyển sang mục khác và bỏ thay đổi?',
            confirmLabel: 'Chuyển mục',
            danger: true
          });
          if (!ok) return;
        }
        if (window.location.hash.includes('cai-dat/truong/')) {
          H.navigate(`ho-so/cai-dat/truong/${nextKey}`);
        } else {
          designerPage(nextKey);
        }
      };
    });
  }

  /* ----- 6A. Modal Thêm / Sửa trường tuỳ chỉnh ----- */
  function openCustomFieldModal({ objectKey, draft, field = null, defaultGroupId = '', onDone }) {
    const isEdit = Boolean(field);
    const initial = field
      ? clone(field)
      : {
          label: '',
          group: defaultGroupId || draft.groups[0]?.id || '',
          type: 'text',
          options: [],
          kinds: [],
          hint: '',
          full: false,
          required: false,
          inList: false
        };

    let optionsList = arr(initial.options).slice();
    let selectedKinds = arr(initial.kinds).slice();

    const view = ui.modal({
      title: isEdit ? 'SỬA TRƯỜNG TUỲ CHỈNH' : 'THÊM TRƯỜNG TUỲ CHỈNH',
      subtitle: `${objects[objectKey].label}${isEdit ? ` · Mã trường: ${field.name}` : ''}`,
      content: `
        <div class="fc-modal-form">
          <div class="form-grid">
            <div class="field full" data-fcm="label">
              <label class="field-label" for="fcm-label">Tên trường hiển thị <span class="required">*</span></label>
              <input id="fcm-label" type="text" value="${esc(initial.label)}" placeholder="VD: Mã số thuế cá nhân, Ngân hàng nhận lương…">
              <div class="field-error" data-fcm-err="label"></div>
            </div>
            <div class="field" data-fcm="group">
              <label class="field-label" for="fcm-group">Nhóm hiển thị <span class="required">*</span></label>
              <select id="fcm-group">
                ${draft.groups.map(g => `<option value="${esc(g.id)}" ${g.id === initial.group ? 'selected' : ''}>${esc(g.label)}</option>`).join('')}
              </select>
            </div>
            <div class="field" data-fcm="type">
              <label class="field-label" for="fcm-type">Kiểu dữ liệu <span class="required">*</span></label>
              <select id="fcm-type">
                ${CUSTOM_FIELD_TYPES.map(t => `<option value="${esc(t)}" ${t === initial.type ? 'selected' : ''}>${esc(TYPE_LABELS[t])}</option>`).join('')}
              </select>
            </div>
            <div class="field full" data-fcm="options" ${['select', 'multiselect'].includes(initial.type) ? '' : 'hidden'}>
              <label class="field-label">Các lựa chọn <span class="required">*</span></label>
              <div class="fc-opt-editor">
                <div class="fc-opt-chips" data-fcm-chips></div>
                <div class="fc-opt-add-row">
                  <input type="text" data-fcm-opt-input placeholder="Nhập lựa chọn rồi nhấn Enter (hoặc dán nhiều dòng cách nhau bằng dấu phẩy)…">
                  <button type="button" class="button small" data-fcm-opt-add>${fcIcon('plus', 'xs')}Thêm</button>
                </div>
              </div>
              <div class="field-error" data-fcm-err="options"></div>
            </div>
            ${objectKey === 'decision' ? `
              <div class="field full">
                <label class="field-label">Áp dụng cho loại quyết định</label>
                <div class="fc-kinds-grid" data-fcm-kinds></div>
                <div class="field-hint">Để trống nếu muốn áp dụng cho tất cả loại quyết định.</div>
              </div>
            ` : ''}
            <div class="field full">
              <label class="field-label" for="fcm-hint">Gợi ý nhập liệu (Hint)</label>
              <input id="fcm-hint" type="text" value="${esc(initial.hint || '')}" placeholder="Dòng chú thích nhỏ dưới ô nhập liệu (không bắt buộc)">
            </div>
          </div>
          <div class="fc-modal-switches">
            <label class="fc-modal-switch-item">
              <span class="switch"><input type="checkbox" id="fcm-full" ${initial.full ? 'checked' : ''}><span class="switch-track"></span></span>
              <span>Chiếm toàn dòng (2 cột)</span>
            </label>
            <label class="fc-modal-switch-item">
              <span class="switch"><input type="checkbox" id="fcm-req" ${initial.required ? 'checked' : ''}><span class="switch-track"></span></span>
              <span>Bắt buộc nhập</span>
            </label>
            <label class="fc-modal-switch-item">
              <span class="switch"><input type="checkbox" id="fcm-list" ${initial.inList ? 'checked' : ''}><span class="switch-track"></span></span>
              <span>Hiện ở bảng danh sách</span>
            </label>
          </div>
        </div>
      `,
      footer: `<button type="button" class="button" data-fcm-cancel>Đóng</button><button type="button" class="button primary" data-fcm-ok>${isEdit ? 'Lưu trường' : 'Thêm trường'}</button>`
    });

    const modalCard = view.el.querySelector('.modal');
    if (modalCard) modalCard.style.width = 'min(580px, 100%)';

    const typeSel = view.el.querySelector('#fcm-type');
    const optBlock = view.el.querySelector('[data-fcm="options"]');
    const chipsBox = view.el.querySelector('[data-fcm-chips]');
    const optInput = view.el.querySelector('[data-fcm-opt-input]');
    const labelInput = view.el.querySelector('#fcm-label');

    function renderOptChips() {
      chipsBox.innerHTML = optionsList.length
        ? optionsList.map((opt, idx) => `<span class="fc-opt-chip"><span>${esc(opt)}</span><button type="button" data-rm-opt="${idx}" aria-label="Xoá lựa chọn ${esc(opt)}">&times;</button></span>`).join('')
        : '<span class="muted small">Chưa có lựa chọn nào.</span>';
      chipsBox.querySelectorAll('[data-rm-opt]').forEach(btn => {
        btn.onclick = () => {
          optionsList.splice(Number(btn.dataset.rmOpt), 1);
          renderOptChips();
        };
      });
    }

    function addOptionFromInput() {
      const raw = optInput.value.trim();
      if (!raw) return;
      const parts = raw.split(/[\n,]+/).map(s => s.trim()).filter(Boolean);
      parts.forEach(p => {
        if (!optionsList.some(x => fold(x) === fold(p))) optionsList.push(p);
      });
      optInput.value = '';
      view.el.querySelector('[data-fcm-err="options"]').textContent = '';
      renderOptChips();
      optInput.focus();
    }

    view.el.querySelector('[data-fcm-opt-add]').onclick = addOptionFromInput;
    optInput.onkeydown = e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addOptionFromInput();
      }
    };

    typeSel.onchange = () => {
      const needsOpts = ['select', 'multiselect'].includes(typeSel.value);
      optBlock.hidden = !needsOpts;
      if (typeSel.value === 'textarea') view.el.querySelector('#fcm-full').checked = true;
    };

    function renderKindChips() {
      const box = view.el.querySelector('[data-fcm-kinds]');
      if (!box) return;
      box.innerHTML = `<button type="button" class="chip-opt${!selectedKinds.length ? ' on' : ''}" data-mkind="">Tất cả loại</button>` +
        Object.entries(DECISION_KINDS).map(([k, info]) =>
          `<button type="button" class="chip-opt${selectedKinds.includes(k) ? ' on' : ''}" data-mkind="${esc(k)}">${esc(info.label)}</button>`
        ).join('');
      box.querySelectorAll('[data-mkind]').forEach(btn => {
        btn.onclick = () => {
          const k = btn.dataset.mkind;
          if (!k) selectedKinds = [];
          else if (selectedKinds.includes(k)) selectedKinds = selectedKinds.filter(x => x !== k);
          else selectedKinds.push(k);
          renderKindChips();
        };
      });
    }

    renderOptChips();
    renderKindChips();

    view.el.querySelector('[data-fcm-cancel]').onclick = view.close;
    view.el.querySelector('[data-fcm-ok]').onclick = () => {
      if (optInput.value.trim()) addOptionFromInput();
      const label = labelInput.value.trim();
      const type = typeSel.value;
      const group = view.el.querySelector('#fcm-group').value || draft.groups[0]?.id;
      const hint = view.el.querySelector('#fcm-hint').value.trim();
      const full = view.el.querySelector('#fcm-full').checked;
      const required = view.el.querySelector('#fcm-req').checked;
      const inList = view.el.querySelector('#fcm-list').checked;

      let bad = false;
      const errLabel = view.el.querySelector('[data-fcm-err="label"]');
      const errOpt = view.el.querySelector('[data-fcm-err="options"]');
      errLabel.textContent = '';
      errOpt.textContent = '';

      if (!label) {
        errLabel.textContent = 'Vui lòng nhập tên trường hiển thị.';
        bad = true;
      }
      if (['select', 'multiselect'].includes(type) && !optionsList.length) {
        errOpt.textContent = 'Vui lòng thêm ít nhất một lựa chọn.';
        bad = true;
      }
      if (bad) return;

      const result = {
        name: isEdit ? field.name : uniqueFieldName(label, draft.fields),
        label,
        type,
        group,
        system: false,
        visible: isEdit ? (field.visible || required || inList) : true,
        required,
        inList
      };
      if (['select', 'multiselect'].includes(type)) result.options = optionsList.slice();
      if (hint) result.hint = hint;
      result.full = Boolean(full);
      if (objectKey === 'decision') result.kinds = selectedKinds.slice();

      view.close();
      onDone(result);
    };

    labelInput.focus();
  }

  /* ----- 6B. Trình cấu hình trường cho employee / contract / decision ----- */
  function renderFieldDesigner(objectKey) {
    const main = ui.main();
    const canEdit = session.isHR;
    let draft = get(objectKey);
    let dirty = false;
    let searchQuery = '';
    let decisionKindFilter = '';
    let previewMode = 'form';
    let previewKind = 'khen-thuong';
    let dragFieldName = null;

    main.innerHTML = `<div class="fc-page" data-fc-root>
      ${renderHeaderChrome(objectKey, { dirty, canEdit })}
      <div class="fc-workspace">
        <div class="fc-builder-col">
          <div class="fc-toolbar" data-fc-toolbar></div>
          <div class="fc-groups" data-fc-groups></div>
          ${canEdit ? `
            <div class="fc-builder-footer">
              <button type="button" class="button fc-btn-add-field" data-fc-add-field>${fcIcon('plus', 'sm')}<span>Thêm trường tuỳ chỉnh</span></button>
              <button type="button" class="button" data-fc-add-group>${fcIcon('plus', 'sm')}<span>Thêm nhóm</span></button>
            </div>
          ` : ''}
        </div>
        <aside class="fc-preview-col" aria-label="Xem trước biểu mẫu">
          <div class="fc-preview-head" data-fc-preview-head></div>
          <div class="fc-preview-body" data-fc-preview-body></div>
          <div class="fc-preview-foot">Xem trước cập nhật trực tiếp theo thay đổi (bấm <strong>CẬP NHẬT</strong> để lưu áp dụng toàn hệ thống).</div>
        </aside>
      </div>
    </div>`;

    const root = main.querySelector('[data-fc-root]');
    const toolbarEl = root.querySelector('[data-fc-toolbar]');
    const groupsEl = root.querySelector('[data-fc-groups]');
    const previewHeadEl = root.querySelector('[data-fc-preview-head]');
    const previewBodyEl = root.querySelector('[data-fc-preview-body]');

    function setDirty(val = true) {
      dirty = val;
      const badge = root.querySelector('[data-fc-dirty]');
      if (badge) badge.hidden = !dirty;
    }

    function updateTabCount() {
      const tabCount = root.querySelector(`[data-fc-obj="${objectKey}"] .fc-obj-count`);
      if (tabCount) {
        const vis = draft.fields.filter(f => f.visible || f.lockVisible).length;
        tabCount.textContent = `${vis}/${draft.fields.length}`;
      }
    }

    function renderStatsBar() {
      const total = draft.fields.length;
      const visibleCount = draft.fields.filter(f => f.visible || f.lockVisible).length;
      const requiredCount = draft.fields.filter(f => (f.visible || f.lockVisible) && (f.required || f.lockRequired)).length;
      const customCount = draft.fields.filter(f => !f.system).length;

      toolbarEl.innerHTML = `
        <div class="fc-toolbar-row">
          <div class="fc-stats">
            <span class="fc-stat-pill">Đang hiện: <strong>${visibleCount}/${total}</strong></span>
            <span class="fc-stat-pill">Bắt buộc: <strong>${requiredCount}</strong></span>
            <span class="fc-stat-pill">Tuỳ chỉnh: <strong>${customCount}</strong></span>
          </div>
          <label class="fc-search-box">
            ${fcIcon('search', 'xs')}
            <input type="search" data-fc-search value="${esc(searchQuery)}" placeholder="Lọc nhanh tên trường…" aria-label="Lọc nhanh tên trường">
          </label>
        </div>
        ${objectKey === 'decision' ? `
          <div class="fc-kind-filter">
            <span class="fc-kind-filter-label">Xem theo loại quyết định:</span>
            <button type="button" class="fc-kind-pill${!decisionKindFilter ? ' active' : ''}" data-fc-kfilter="">Tất cả loại</button>
            ${Object.entries(DECISION_KINDS).map(([k, info]) =>
              `<button type="button" class="fc-kind-pill${decisionKindFilter === k ? ' active' : ''}" data-fc-kfilter="${esc(k)}">${esc(info.label)}</button>`
            ).join('')}
          </div>
        ` : ''}
      `;

      const searchInput = toolbarEl.querySelector('[data-fc-search]');
      if (searchInput) {
        searchInput.oninput = e => {
          searchQuery = e.target.value;
          renderGroups();
        };
      }
      toolbarEl.querySelectorAll('[data-fc-kfilter]').forEach(btn => {
        btn.onclick = () => {
          decisionKindFilter = btn.dataset.fcKfilter;
          if (decisionKindFilter) previewKind = decisionKindFilter;
          renderStatsBar();
          renderGroups();
          renderPreview();
        };
      });
    }

    function kindsChipText(field) {
      const ks = arr(field.kinds);
      if (!ks.length) return { text: 'Áp dụng: Tất cả', title: 'Áp dụng cho mọi loại quyết định', scoped: false };
      const names = ks.map(k => DECISION_KINDS[k]?.label || k);
      const short = names.length <= 2 ? names.join(', ') : `${names[0]}, ${names[1]} +${names.length - 2}`;
      return { text: short, title: `Chỉ áp dụng cho: ${names.join(', ')}`, scoped: true };
    }

    function openKindsPopover(trigger, field) {
      if (!canEdit) return;
      function buildHTML() {
        const ks = arr(field.kinds);
        return `
          <div class="fc-kinds-pop">
            <div class="fc-kinds-pop-head">
              <span>Loại quyết định áp dụng</span>
              <button type="button" class="link-btn small" data-kp-all>Tất cả</button>
            </div>
            ${Object.entries(DECISION_KINDS).map(([k, info]) => `
              <label class="popover-check">
                <input type="checkbox" data-kp-kind="${esc(k)}" ${!ks.length || ks.includes(k) ? 'checked' : ''}>
                <span>${esc(info.label)}</span>
              </label>
            `).join('')}
            <div class="popover-foot muted small">${ks.length ? `Đang chọn ${ks.length}/7 loại` : 'Áp dụng cho tất cả loại quyết định'}</div>
          </div>
        `;
      }
      const pop = ui.openPopover(trigger, buildHTML(), { width: 245, align: 'left' });
      function bindPop() {
        pop.querySelector('[data-kp-all]').onclick = () => {
          field.kinds = [];
          setDirty(true);
          pop.innerHTML = buildHTML();
          bindPop();
          renderGroups();
          renderPreview();
        };
        pop.querySelectorAll('[data-kp-kind]').forEach(cb => {
          cb.onchange = () => {
            const allKeys = Object.keys(DECISION_KINDS);
            const checked = Array.from(pop.querySelectorAll('[data-kp-kind]:checked')).map(x => x.dataset.kpKind);
            field.kinds = checked.length === allKeys.length || checked.length === 0 ? [] : checked;
            setDirty(true);
            pop.innerHTML = buildHTML();
            bindPop();
            renderGroups();
            renderPreview();
          };
        });
      }
      bindPop();
    }

    function moveGroup(groupIdx, delta) {
      const target = groupIdx + delta;
      if (target < 0 || target >= draft.groups.length) return;
      const [g] = draft.groups.splice(groupIdx, 1);
      draft.groups.splice(target, 0, g);
      setDirty(true);
      renderGroups();
      renderPreview();
    }

    function matchesBuilderFilter(f) {
      const q = fold(searchQuery.trim());
      if (q && !fold(`${f.label} ${f.name} ${TYPE_LABELS[f.type] || ''}`).includes(q)) return false;
      if (objectKey === 'decision' && decisionKindFilter && !matchesDecisionKind(objectKey, f, decisionKindFilter)) return false;
      return true;
    }

    function moveFieldByButton(fieldName, delta) {
      const field = draft.fields.find(f => f.name === fieldName);
      if (!field) return;
      const sameGroup = draft.fields.filter(f => f.group === field.group && matchesBuilderFilter(f));
      const posInGroup = sameGroup.findIndex(f => f.name === fieldName);
      const targetPos = posInGroup + delta;

      if (targetPos >= 0 && targetPos < sameGroup.length) {
        const other = sameGroup[targetPos];
        const idxA = draft.fields.indexOf(field);
        const idxB = draft.fields.indexOf(other);
        draft.fields[idxA] = other;
        draft.fields[idxB] = field;
      } else {
        // Di chuyển sang nhóm liền kề
        const gIdx = draft.groups.findIndex(g => g.id === field.group);
        const nextGIdx = gIdx + delta;
        if (nextGIdx < 0 || nextGIdx >= draft.groups.length) return;
        const nextGroupId = draft.groups[nextGIdx].id;
        const curIdx = draft.fields.indexOf(field);
        draft.fields.splice(curIdx, 1);
        field.group = nextGroupId;
        if (delta < 0) {
          // Chuyển lên cuối nhóm trên
          let insertAt = draft.fields.length;
          for (let i = draft.fields.length - 1; i >= 0; i--) {
            if (draft.fields[i].group === nextGroupId) { insertAt = i + 1; break; }
          }
          draft.fields.splice(insertAt, 0, field);
        } else {
          // Chuyển xuống đầu nhóm dưới
          const firstIdx = draft.fields.findIndex(f => f.group === nextGroupId);
          draft.fields.splice(firstIdx >= 0 ? firstIdx : draft.fields.length, 0, field);
        }
      }
      setDirty(true);
      renderGroups();
      renderPreview();
    }

    function moveFieldByDrop(sourceName, targetGroupId, targetFieldName, position) {
      if (!sourceName || sourceName === targetFieldName) return;
      const srcIdx = draft.fields.findIndex(f => f.name === sourceName);
      if (srcIdx < 0) return;
      const [srcField] = draft.fields.splice(srcIdx, 1);
      srcField.group = targetGroupId;

      if (targetFieldName) {
        const tgtIdx = draft.fields.findIndex(f => f.name === targetFieldName);
        if (tgtIdx >= 0) {
          draft.fields.splice(position === 'after' ? tgtIdx + 1 : tgtIdx, 0, srcField);
        } else {
          draft.fields.push(srcField);
        }
      } else {
        // Thả vào cuối nhóm
        let lastIdx = -1;
        draft.fields.forEach((f, i) => { if (f.group === targetGroupId) lastIdx = i; });
        draft.fields.splice(lastIdx >= 0 ? lastIdx + 1 : draft.fields.length, 0, srcField);
      }
      setDirty(true);
      renderGroups();
      renderPreview();
    }

    function clearDropIndicators() {
      groupsEl.querySelectorAll('.fc-drop-before,.fc-drop-after,.fc-group-drop-over,.fc-dragging').forEach(el => {
        el.classList.remove('fc-drop-before', 'fc-drop-after', 'fc-group-drop-over', 'fc-dragging');
      });
    }

    function renderGroups(focusGroupId = '') {
      if (!draft.groups.length) {
        groupsEl.innerHTML = ui.empty('Chưa có nhóm trường nào', 'Bấm "+ Thêm nhóm" để tạo nhóm thông tin đầu tiên.');
        return;
      }

      groupsEl.innerHTML = draft.groups.map((group, gIdx) => {
        const allInGroup = draft.fields.filter(f => f.group === group.id);
        const visibleInList = allInGroup.filter(matchesBuilderFilter);
        const isEmptyGroup = allInGroup.length === 0;

        return `
          <section class="fc-group" data-fc-group="${esc(group.id)}">
            <header class="fc-group-head">
              <div class="fc-group-title-wrap">
                <span class="fc-group-dot" aria-hidden="true"></span>
                ${canEdit
                  ? `<input type="text" class="fc-group-name-input" data-fc-gname="${esc(group.id)}" value="${esc(group.label)}" aria-label="Tên nhóm">`
                  : `<span class="fc-group-name-static">${esc(group.label)}</span>`
                }
                <span class="fc-group-count">(${allInGroup.length} trường)</span>
              </div>
              ${canEdit ? `
                <div class="fc-group-actions">
                  <button type="button" class="fc-icon-btn tone-blue" data-fc-add-in-group="${esc(group.id)}" title="Thêm trường tuỳ chỉnh vào nhóm này" aria-label="Thêm trường vào nhóm ${esc(group.label)}">${fcIcon('plus', 'sm')}</button>
                  <button type="button" class="fc-icon-btn" data-fc-gmove="${gIdx}" data-dir="-1" ${gIdx === 0 ? 'disabled' : ''} title="Di chuyển nhóm lên" aria-label="Di chuyển nhóm lên">${fcIcon('arrowUp', 'xs')}</button>
                  <button type="button" class="fc-icon-btn" data-fc-gmove="${gIdx}" data-dir="1" ${gIdx === draft.groups.length - 1 ? 'disabled' : ''} title="Di chuyển nhóm xuống" aria-label="Di chuyển nhóm xuống">${fcIcon('arrowDown', 'xs')}</button>
                  <button type="button" class="fc-icon-btn tone-red" data-fc-gdel="${esc(group.id)}" ${isEmptyGroup ? '' : 'disabled'} title="${isEmptyGroup ? 'Xoá nhóm trống' : 'Chỉ xoá được nhóm trống (hãy kéo trường sang nhóm khác trước)'}" aria-label="Xoá nhóm">${fcIcon('trash', 'sm')}</button>
                </div>
              ` : ''}
            </header>
            ${visibleInList.length ? `
              <div class="fc-col-header" aria-hidden="true">
                <span>Trường thông tin</span>
                <span>Hiển thị</span>
                <span>Bắt buộc</span>
                <span>Danh sách</span>
                <span>Thao tác</span>
              </div>
            ` : ''}
            <div class="fc-group-body" data-fc-group-body="${esc(group.id)}">
              ${visibleInList.length ? visibleInList.map((f, fIdx) => {
                const isFirstGlobal = gIdx === 0 && fIdx === 0;
                const isLastGlobal = gIdx === draft.groups.length - 1 && fIdx === visibleInList.length - 1;
                const typeLabel = TYPE_LABELS[f.type] || f.type;
                const kindInfo = objectKey === 'decision' ? kindsChipText(f) : null;
                const visLocked = Boolean(f.lockVisible);
                const reqLocked = Boolean(f.lockRequired);
                const isVisible = visLocked || Boolean(f.visible);

                return `
                  <div class="fc-row${isVisible ? '' : ' fc-row-hidden'}" data-fc-row="${esc(f.name)}" data-fc-row-group="${esc(group.id)}" ${canEdit ? 'draggable="true"' : ''}>
                    <div class="fc-field-main">
                      ${canEdit ? `
                        <span class="fc-drag-handle" title="Kéo để sắp xếp hoặc chuyển nhóm" aria-hidden="true">${fcIcon('grip')}</span>
                        <span class="fc-order-btns">
                          <button type="button" class="fc-order-btn" data-fc-fmove="${esc(f.name)}" data-dir="-1" ${isFirstGlobal ? 'disabled' : ''} title="Đưa lên" aria-label="Đưa ${esc(f.label)} lên">${fcIcon('up', 'xs')}</button>
                          <button type="button" class="fc-order-btn" data-fc-fmove="${esc(f.name)}" data-dir="1" ${isLastGlobal ? 'disabled' : ''} title="Đưa xuống" aria-label="Đưa ${esc(f.label)} xuống">${fcIcon('down', 'xs')}</button>
                        </span>
                      ` : ''}
                      ${canEdit
                        ? `<input type="text" class="fc-field-label-input" data-fc-flabel="${esc(f.name)}" value="${esc(f.label)}" aria-label="Tên trường ${esc(f.label)}">`
                        : `<span class="fc-field-label-static">${esc(f.label)}</span>`
                      }
                      <span class="fc-chips">
                        <span class="fc-type-chip t-${esc(f.type)}">${esc(typeLabel)}</span>
                        <span class="fc-origin-chip ${f.system ? 'fc-origin-sys' : 'fc-origin-custom'}">${f.system ? 'Hệ thống' : 'Tuỳ chỉnh'}</span>
                        ${kindInfo ? `<button type="button" class="fc-kinds-btn${kindInfo.scoped ? ' is-scoped' : ''}" data-fc-kinds="${esc(f.name)}" title="${esc(kindInfo.title)}" ${canEdit ? '' : 'disabled'}>${esc(kindInfo.text)}</button>` : ''}
                      </span>
                    </div>

                    <div class="fc-cell-center" data-fc-col="Hiển thị">
                      ${visLocked
                        ? `<span class="fc-lock-badge" title="Trường bắt buộc của hệ thống" aria-label="Trường bắt buộc của hệ thống">${fcIcon('lock')}</span>`
                        : `<label class="switch" title="Hiển thị trường ${esc(f.label)}"><input type="checkbox" data-fc-toggle="visible" data-fc-name="${esc(f.name)}" ${isVisible ? 'checked' : ''} ${canEdit ? '' : 'disabled'} aria-label="Hiển thị ${esc(f.label)}"><span class="switch-track"></span></label>`
                      }
                    </div>

                    <div class="fc-cell-center" data-fc-col="Bắt buộc">
                      ${reqLocked
                        ? `<span class="fc-lock-badge" title="Trường bắt buộc của hệ thống" aria-label="Trường bắt buộc của hệ thống">${fcIcon('lock')}</span>`
                        : `<label class="switch" title="Bắt buộc nhập ${esc(f.label)}"><input type="checkbox" data-fc-toggle="required" data-fc-name="${esc(f.name)}" ${f.required && isVisible ? 'checked' : ''} ${!canEdit || !isVisible ? 'disabled' : ''} aria-label="Bắt buộc ${esc(f.label)}"><span class="switch-track"></span></label>`
                      }
                    </div>

                    <div class="fc-cell-center" data-fc-col="Danh sách">
                      ${f.system
                        ? `<span class="fc-na-dash" title="Chỉ áp dụng cho trường tuỳ chỉnh">—</span>`
                        : `<label class="switch" title="Hiện cột ${esc(f.label)} ở bảng danh sách"><input type="checkbox" data-fc-toggle="inList" data-fc-name="${esc(f.name)}" ${f.inList && isVisible ? 'checked' : ''} ${!canEdit || !isVisible ? 'disabled' : ''} aria-label="Hiện ở danh sách ${esc(f.label)}"><span class="switch-track"></span></label>`
                      }
                    </div>

                    <div class="fc-row-ops">
                      ${!f.system && canEdit ? `
                        <button type="button" class="fc-icon-btn tone-blue" data-fc-edit="${esc(f.name)}" title="Sửa cấu hình trường tuỳ chỉnh" aria-label="Sửa ${esc(f.label)}">${fcIcon('edit', 'sm')}</button>
                        <button type="button" class="fc-icon-btn tone-red" data-fc-del="${esc(f.name)}" title="Xoá trường tuỳ chỉnh" aria-label="Xoá ${esc(f.label)}">${fcIcon('trash', 'sm')}</button>
                      ` : ''}
                    </div>
                  </div>
                `;
              }).join('') : `
                <div class="fc-group-empty">
                  ${isEmptyGroup
                    ? 'Nhóm chưa có trường nào — kéo thả trường từ nhóm khác vào đây hoặc bấm + để thêm.'
                    : 'Không có trường nào khớp bộ lọc hiện tại.'}
                </div>
              `}
            </div>
          </section>
        `;
      }).join('');

      // Bind inline group label edits
      groupsEl.querySelectorAll('[data-fc-gname]').forEach(inp => {
        const g = draft.groups.find(x => x.id === inp.dataset.fcGname);
        if (!g) return;
        let prevLabel = g.label;
        inp.oninput = () => {
          const v = inp.value.trim();
          if (v) { g.label = v; setDirty(true); renderPreview(); }
        };
        inp.onblur = () => {
          if (!inp.value.trim()) { inp.value = prevLabel; g.label = prevLabel; }
          else prevLabel = g.label;
        };
        inp.onkeydown = e => { if (e.key === 'Enter') inp.blur(); };
      });

      // Bind group actions
      groupsEl.querySelectorAll('[data-fc-gmove]').forEach(btn => {
        btn.onclick = () => moveGroup(Number(btn.dataset.fcGmove), Number(btn.dataset.dir));
      });
      groupsEl.querySelectorAll('[data-fc-gdel]').forEach(btn => {
        btn.onclick = async () => {
          const gid = btn.dataset.fcGdel;
          if (draft.fields.some(f => f.group === gid)) return;
          const g = draft.groups.find(x => x.id === gid);
          if (!g) return;
          const ok = await ui.confirmDialog({
            title: 'Xoá nhóm trống',
            message: `Xoá nhóm “${g.label}”?`,
            confirmLabel: 'Xoá',
            danger: true
          });
          if (!ok) return;
          draft.groups = draft.groups.filter(x => x.id !== gid);
          setDirty(true);
          renderGroups();
          renderPreview();
        };
      });
      groupsEl.querySelectorAll('[data-fc-add-in-group]').forEach(btn => {
        btn.onclick = () => openCustomFieldModal({
          objectKey,
          draft,
          defaultGroupId: btn.dataset.fcAddInGroup,
          onDone: newField => {
            draft.fields.push(newField);
            setDirty(true);
            updateTabCount();
            renderStatsBar();
            renderGroups();
            renderPreview();
            ui.toast(`Đã thêm trường “${newField.label}”.`);
          }
        });
      });

      // Bind inline field label edits
      groupsEl.querySelectorAll('[data-fc-flabel]').forEach(inp => {
        const f = draft.fields.find(x => x.name === inp.dataset.fcFlabel);
        if (!f) return;
        let prevLabel = f.label;
        inp.oninput = () => {
          const v = inp.value.trim();
          if (v) { f.label = v; setDirty(true); renderPreview(); }
        };
        inp.onblur = () => {
          if (!inp.value.trim()) { inp.value = prevLabel; f.label = prevLabel; }
          else prevLabel = f.label;
        };
        inp.onkeydown = e => { if (e.key === 'Enter') inp.blur(); };
      });

      // Bind field up/down
      groupsEl.querySelectorAll('[data-fc-fmove]').forEach(btn => {
        btn.onclick = () => moveFieldByButton(btn.dataset.fcFmove, Number(btn.dataset.dir));
      });

      // Bind decision kinds chip popover
      groupsEl.querySelectorAll('[data-fc-kinds]').forEach(btn => {
        btn.onclick = e => {
          e.stopPropagation();
          const f = draft.fields.find(x => x.name === btn.dataset.fcKinds);
          if (f) openKindsPopover(btn, f);
        };
      });

      // Bind toggles
      groupsEl.querySelectorAll('[data-fc-toggle]').forEach(cb => {
        cb.onchange = () => {
          const f = draft.fields.find(x => x.name === cb.dataset.fcName);
          if (!f) return;
          const prop = cb.dataset.fcToggle;
          if (prop === 'visible' && !f.lockVisible) {
            f.visible = cb.checked;
            if (!f.visible) {
              if (!f.lockRequired) f.required = false;
              f.inList = false;
            }
          } else if (prop === 'required' && !f.lockRequired) {
            f.required = cb.checked;
          } else if (prop === 'inList' && !f.system) {
            f.inList = cb.checked;
          }
          setDirty(true);
          updateTabCount();
          renderStatsBar();
          renderGroups();
          renderPreview();
        };
      });

      // Bind custom field edit / delete
      groupsEl.querySelectorAll('[data-fc-edit]').forEach(btn => {
        btn.onclick = () => {
          const f = draft.fields.find(x => x.name === btn.dataset.fcEdit);
          if (!f || f.system) return;
          openCustomFieldModal({
            objectKey,
            draft,
            field: f,
            onDone: updated => {
              const idx = draft.fields.indexOf(f);
              if (idx >= 0) draft.fields[idx] = updated;
              setDirty(true);
              renderStatsBar();
              renderGroups();
              renderPreview();
              ui.toast(`Đã cập nhật trường “${updated.label}”.`);
            }
          });
        };
      });
      groupsEl.querySelectorAll('[data-fc-del]').forEach(btn => {
        btn.onclick = async () => {
          const f = draft.fields.find(x => x.name === btn.dataset.fcDel);
          if (!f || f.system) return;
          const ok = await ui.confirmDialog({
            title: 'Xoá trường tuỳ chỉnh',
            message: `Xoá trường “${f.label}” khỏi cấu hình ${objects[objectKey].label.toLowerCase()}?`,
            confirmLabel: 'Xoá',
            danger: true
          });
          if (!ok) return;
          draft.fields = draft.fields.filter(x => x.name !== f.name);
          setDirty(true);
          updateTabCount();
          renderStatsBar();
          renderGroups();
          renderPreview();
        };
      });

      // Bind HTML5 Drag & Drop for field rows & groups
      if (canEdit) {
        groupsEl.querySelectorAll('[data-fc-row]').forEach(row => {
          row.addEventListener('dragstart', e => {
            if (e.target.closest('input,button,select,textarea,label')) {
              e.preventDefault();
              return;
            }
            dragFieldName = row.dataset.fcRow;
            row.classList.add('fc-dragging');
            if (e.dataTransfer) {
              e.dataTransfer.effectAllowed = 'move';
              e.dataTransfer.setData('text/plain', dragFieldName);
            }
          });
          row.addEventListener('dragend', () => {
            dragFieldName = null;
            clearDropIndicators();
          });
          row.addEventListener('dragover', e => {
            if (!dragFieldName || dragFieldName === row.dataset.fcRow) return;
            e.preventDefault();
            if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
            const rect = row.getBoundingClientRect();
            const pos = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
            groupsEl.querySelectorAll('.fc-drop-before,.fc-drop-after').forEach(x => x.classList.remove('fc-drop-before', 'fc-drop-after'));
            row.classList.add(pos === 'before' ? 'fc-drop-before' : 'fc-drop-after');
            row.dataset.dropPos = pos;
          });
          row.addEventListener('drop', e => {
            if (!dragFieldName) return;
            e.preventDefault();
            e.stopPropagation();
            const pos = row.dataset.dropPos || 'after';
            const source = dragFieldName;
            const target = row.dataset.fcRow;
            dragFieldName = null;
            clearDropIndicators();
            if (source !== target) {
              moveFieldByDrop(source, row.dataset.fcRowGroup, target, pos);
            }
          });
        });

        groupsEl.querySelectorAll('[data-fc-group]').forEach(section => {
          const gid = section.dataset.fcGroup;
          section.addEventListener('dragover', e => {
            if (!dragFieldName) return;
            e.preventDefault();
            if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
            groupsEl.querySelectorAll('.fc-group-drop-over').forEach(x => { if (x !== section) x.classList.remove('fc-group-drop-over'); });
            section.classList.add('fc-group-drop-over');
          });
          section.addEventListener('dragleave', e => {
            if (!section.contains(e.relatedTarget)) section.classList.remove('fc-group-drop-over');
          });
          section.addEventListener('drop', e => {
            if (!dragFieldName) return;
            e.preventDefault();
            const source = dragFieldName;
            dragFieldName = null;
            clearDropIndicators();
            moveFieldByDrop(source, gid, null, 'after');
          });
        });
      }

      if (focusGroupId) {
        const inp = groupsEl.querySelector(`[data-fc-gname="${focusGroupId}"]`);
        if (inp) { inp.focus(); inp.select(); }
      }
    }

    function renderPreview() {
      const ctx = { kind: objectKey === 'decision' ? previewKind : '', _config: draft };
      const rec = sampleRecord(objectKey, previewKind);
      const sampleCaption = objectKey === 'employee'
        ? `${rec.code || ''} · ${rec.name || ''}`
        : objectKey === 'contract'
          ? `${rec.code || ''} · ${store.get('employees', rec.employeeId)?.name || ''}`
          : `${rec.code || ''} · ${DECISION_KINDS[previewKind]?.label || ''}`;

      previewHeadEl.innerHTML = `
        <div class="fc-preview-head-top">
          <h3 class="fc-preview-title">${fcIcon('eye', 'sm')}<span>XEM TRƯỚC BIỂU MẪU</span></h3>
          <div class="fc-mode-toggle" role="tablist">
            <button type="button" role="tab" class="fc-mode-btn${previewMode === 'form' ? ' active' : ''}" aria-selected="${previewMode === 'form'}" data-fc-pmode="form">Biểu mẫu nhập</button>
            <button type="button" role="tab" class="fc-mode-btn${previewMode === 'detail' ? ' active' : ''}" aria-selected="${previewMode === 'detail'}" data-fc-pmode="detail">Màn xem chi tiết</button>
          </div>
        </div>
        <div class="fc-preview-meta">
          <span>${previewMode === 'detail' ? `Bản ghi mẫu: <strong>${esc(sampleCaption)}</strong>` : `Hiển thị thực tế qua FormBuilder`}</span>
          ${objectKey === 'decision' ? `
            <select class="fc-preview-kind-select" data-fc-pkind aria-label="Loại quyết định xem trước">
              ${Object.entries(DECISION_KINDS).map(([k, info]) =>
                `<option value="${esc(k)}" ${k === previewKind ? 'selected' : ''}>Loại: ${esc(info.label)}</option>`
              ).join('')}
            </select>
          ` : ''}
        </div>
      `;

      previewHeadEl.querySelectorAll('[data-fc-pmode]').forEach(btn => {
        btn.onclick = () => {
          previewMode = btn.dataset.fcPmode;
          renderPreview();
        };
      });
      const kindSel = previewHeadEl.querySelector('[data-fc-pkind]');
      if (kindSel) {
        kindSel.onchange = () => {
          previewKind = kindSel.value;
          if (decisionKindFilter) {
            decisionKindFilter = previewKind;
            renderStatsBar();
            renderGroups();
          }
          renderPreview();
        };
      }

      previewBodyEl.innerHTML = '';
      if (previewMode === 'form') {
        const resolved = resolveForm(objectKey, sampleBaseFields(objectKey, ctx), ctx);
        if (!resolved.length) {
          previewBodyEl.innerHTML = ui.emptyInline('Không có trường nào được bật hiển thị.');
        } else {
          ui.formBuilder(previewBodyEl, resolved, rec);
        }
      } else {
        previewBodyEl.innerHTML = detailHTML(objectKey, rec, null, ctx);
      }
    }

    // Bind footer & top header actions
    if (canEdit) {
      root.querySelector('[data-fc-add-field]').onclick = () => openCustomFieldModal({
        objectKey,
        draft,
        onDone: newField => {
          draft.fields.push(newField);
          setDirty(true);
          updateTabCount();
          renderStatsBar();
          renderGroups();
          renderPreview();
          ui.toast(`Đã thêm trường “${newField.label}”.`);
        }
      });

      root.querySelector('[data-fc-add-group]').onclick = () => {
        const label = 'Nhóm thông tin mới';
        const id = uniqueGroupId(label, draft.groups);
        draft.groups.push({ id, label });
        setDirty(true);
        renderGroups(id);
        renderPreview();
      };

      root.querySelector('[data-fc-save]').onclick = () => {
        const prev = get(objectKey);
        const cleanDraft = normalizeConfig(objectKey, draft);
        const changes = diffFieldConfigs(prev, cleanDraft);
        store.transaction(() => {
          store.saveSetting(`fieldConfig.${objectKey}`, cleanDraft);
          store.logActivity({
            module: 'ho-so',
            section: 'Cấu hình trường thông tin',
            action: `Cập nhật cấu hình · ${objects[objectKey].label}`,
            detail: `${cleanDraft.groups.length} nhóm, ${cleanDraft.fields.filter(f => f.visible || f.lockVisible).length}/${cleanDraft.fields.length} trường hiển thị`,
            changes
          });
        });
        draft = get(objectKey);
        setDirty(false);
        updateTabCount();
        renderStatsBar();
        renderGroups();
        renderPreview();
        ui.toast(`Đã lưu cấu hình trường ${objects[objectKey].label.toLowerCase()}.`);
      };

      root.querySelector('[data-fc-reset]').onclick = async () => {
        const ok = await ui.confirmDialog({
          title: 'Khôi phục cấu hình mặc định',
          message: `Đưa toàn bộ nhóm và trường thông tin của ${objects[objectKey].label} về mặc định ban đầu? Các trường tuỳ chỉnh đã thêm sẽ bị xoá.`,
          confirmLabel: 'Khôi phục',
          danger: true
        });
        if (!ok) return;
        const prev = get(objectKey);
        store.transaction(() => {
          store.saveSetting(`fieldConfig.${objectKey}`, null);
          store.logActivity({
            module: 'ho-so',
            section: 'Cấu hình trường thông tin',
            action: `Khôi phục mặc định · ${objects[objectKey].label}`,
            changes: diffFieldConfigs(prev, normalizeConfig(objectKey, null))
          });
        });
        draft = get(objectKey);
        setDirty(false);
        updateTabCount();
        renderStatsBar();
        renderGroups();
        renderPreview();
        ui.toast('Đã khôi phục cấu hình mặc định.');
      };
    }

    bindTabSwitching(root, objectKey, () => dirty);
    renderStatsBar();
    renderGroups();
    renderPreview();
  }

  /* ----- 6C. Trình dựng bước thủ tục (objectKey === 'procedure') ----- */
  function renderProcedureDesigner() {
    const main = ui.main();
    const canEdit = session.isHR;
    const catalogs = objects.procedure.catalogs;

    function allTemplates() {
      return catalogs.flatMap(c =>
        store.catalog(c.key).map(item => ({ catalogKey: c.key, catalogLabel: c.label, item }))
      );
    }

    let templates = allTemplates();
    let selectedCatalogKey = templates[0]?.catalogKey || 'thu_tuc_tiep_nhan';
    let selectedId = templates[0]?.item?.id || '';
    let stepDraft = [];
    let dirty = false;
    let isLegacySuggested = false;
    let dragStepIdx = null;
    const previewChecked = new Set();

    function loadTemplate(catalogKey, id) {
      selectedCatalogKey = catalogKey;
      selectedId = id;
      const tpl = store.catalog(catalogKey).find(r => r.id === id);
      isLegacySuggested = Boolean(tpl && arr(tpl.steps).some(s => typeof s === 'string'));
      stepDraft = tpl ? procedureSteps(tpl) : [];
      dirty = false;
      previewChecked.clear();
    }

    if (selectedId) loadTemplate(selectedCatalogKey, selectedId);

    main.innerHTML = `<div class="fc-page" data-fc-root>
      ${renderHeaderChrome('procedure', { dirty, canEdit, resetLabel: 'Gợi ý mặc định' })}
      <div class="fc-proc-layout">
        <aside class="fc-proc-sidebar" data-fc-proc-list aria-label="Danh sách mẫu thủ tục"></aside>
        <div class="fc-proc-main" data-fc-proc-main></div>
      </div>
    </div>`;

    const root = main.querySelector('[data-fc-root]');
    const listEl = root.querySelector('[data-fc-proc-list]');
    const mainEl = root.querySelector('[data-fc-proc-main]');

    function setDirty(val = true) {
      dirty = val;
      const badge = root.querySelector('[data-fc-dirty]');
      if (badge) badge.hidden = !dirty;
    }

    function currentTemplate() {
      return store.catalog(selectedCatalogKey).find(r => r.id === selectedId) || null;
    }

    function renderSidebar() {
      templates = allTemplates();
      listEl.innerHTML = catalogs.map(catDef => {
        const items = store.catalog(catDef.key);
        return `
          <div class="fc-proc-group-label">
            <span>${esc(catDef.label)}</span>
            <span>${items.length} mẫu</span>
          </div>
          <div class="fc-proc-list">
            ${items.length ? items.map(tpl => {
              const isActive = catDef.key === selectedCatalogKey && tpl.id === selectedId;
              const stepCount = isActive ? stepDraft.length : arr(tpl.steps).length;
              const activeBadge = tpl.active !== false ? ui.badge('active', 'Đang dùng') : ui.badge('inactive', 'Ngừng dùng');
              return `
                <button type="button" class="fc-proc-card${isActive ? ' active' : ''}" data-proc-cat="${esc(catDef.key)}" data-proc-id="${esc(tpl.id)}">
                  <span class="fc-proc-card-name">${esc(tpl.name)}</span>
                  <span class="fc-proc-card-meta">
                    <span>${esc(tpl.code || '')} · <strong>${stepCount} bước</strong></span>
                    ${activeBadge}
                  </span>
                </button>
              `;
            }).join('') : `<div class="muted small" style="padding:10px 8px">Chưa có mẫu nào.</div>`}
          </div>
        `;
      }).join('') + `
        <div class="fc-proc-sidebar-foot">
          <a href="#/ho-so/cai-dat/danh-muc/thu-tuc-tiep-nhan">Quản lý danh mục Tiếp nhận ›</a>
          <a href="#/ho-so/cai-dat/danh-muc/thu-tuc-thoi-viec">Quản lý danh mục Thôi việc ›</a>
        </div>
      `;

      listEl.querySelectorAll('[data-proc-id]').forEach(btn => {
        btn.onclick = async () => {
          const ck = btn.dataset.procCat;
          const id = btn.dataset.procId;
          if (ck === selectedCatalogKey && id === selectedId) return;
          if (dirty) {
            const ok = await ui.confirmDialog({
              title: 'Chưa lưu thay đổi',
              message: 'Bạn có thay đổi chưa lưu ở mẫu thủ tục hiện tại. Chuyển sang mẫu khác và bỏ thay đổi?',
              confirmLabel: 'Chuyển mẫu',
              danger: true
            });
            if (!ok) return;
          }
          loadTemplate(ck, id);
          setDirty(false);
          renderSidebar();
          renderMain();
        };
      });
    }

    function moveStep(fromIdx, toIdx) {
      if (fromIdx === toIdx || toIdx < 0 || toIdx >= stepDraft.length) return;
      const [item] = stepDraft.splice(fromIdx, 1);
      stepDraft.splice(toIdx, 0, item);
      setDirty(true);
      renderStepsOnly();
      renderChecklistPreview();
    }

    function renderChecklistPreview() {
      const box = mainEl.querySelector('[data-fc-checklist-preview]');
      if (!box) return;
      if (!stepDraft.length) {
        box.innerHTML = ui.emptyInline('Thêm bước để xem trước checklist nhân sự.');
        return;
      }
      const today = u.today();
      const doneCount = stepDraft.filter(s => previewChecked.has(s.id)).length;
      const reqCount = stepDraft.filter(s => s.required).length;
      box.innerHTML = `
        <div class="fc-preview-meta" style="margin-bottom:8px">
          <span>Tiến độ thử nghiệm: <strong>${doneCount}/${stepDraft.length} bước hoàn thành</strong> (${reqCount} bước bắt buộc)</span>
          <span class="muted">Mốc bắt đầu minh hoạ: ${u.date(today)}</span>
        </div>
        <div class="table-scroll">
          <table class="fc-checklist-table">
            <thead>
              <tr>
                <th style="width:44px;text-align:center">Chọn</th>
                <th>Bước thực hiện</th>
                <th style="width:140px">Phụ trách</th>
                <th style="width:130px">Hạn hoàn thành</th>
                <th style="width:100px">Đính kèm</th>
              </tr>
            </thead>
            <tbody>
              ${stepDraft.map((st, idx) => {
                const checked = previewChecked.has(st.id);
                const ownerLabel = PROCEDURE_OWNERS[st.owner] || 'Phòng HCNS';
                const dueText = st.dueDays !== null && st.dueDays !== ''
                  ? `+${st.dueDays} ngày (${u.date(u.addDays(today, Number(st.dueDays)))})`
                  : 'Không hạn';
                return `
                  <tr>
                    <td style="text-align:center">
                      <input type="checkbox" data-fc-prev-chk="${esc(st.id)}" ${checked ? 'checked' : ''} aria-label="Đánh dấu bước ${idx + 1}">
                    </td>
                    <td>
                      <div class="fc-checklist-step-title" style="${checked ? 'text-decoration:line-through;color:var(--aceo-text-muted)' : ''}">
                        ${idx + 1}. ${esc(st.label || '(Chưa nhập tên bước)')}${st.required ? '<span class="required" title="Bước bắt buộc">*</span>' : ''}
                      </div>
                      ${st.note ? `<div class="fc-checklist-step-note">${esc(st.note)}</div>` : ''}
                    </td>
                    <td><span class="fc-owner-pill o-${esc(st.owner)}">${esc(ownerLabel)}</span></td>
                    <td>${esc(dueText)}</td>
                    <td>${st.needsFile ? `<span class="fc-attach-badge">${fcIcon('paperclip')}Cần tệp</span>` : '<span class="muted">Không</span>'}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
      box.querySelectorAll('[data-fc-prev-chk]').forEach(cb => {
        cb.onchange = () => {
          const sid = cb.dataset.fcPrevChk;
          if (cb.checked) previewChecked.add(sid);
          else previewChecked.delete(sid);
          renderChecklistPreview();
        };
      });
    }

    function renderStepsOnly(focusIdx = -1) {
      const container = mainEl.querySelector('[data-fc-steps-box]');
      if (!container) return;
      const summary = mainEl.querySelector('[data-fc-step-summary]');
      if (summary) {
        const req = stepDraft.filter(s => s.required).length;
        const files = stepDraft.filter(s => s.needsFile).length;
        summary.textContent = `${stepDraft.length} bước · ${req} bắt buộc · ${files} cần đính kèm`;
      }

      if (!stepDraft.length) {
        container.innerHTML = ui.empty('Mẫu thủ tục chưa có bước nào', canEdit ? 'Bấm "+ Thêm bước" bên dưới để thiết lập checklist.' : '');
        return;
      }

      container.innerHTML = stepDraft.map((st, idx) => `
        <article class="fc-step-card" data-step-idx="${idx}" ${canEdit ? 'draggable="true"' : ''}>
          <div class="fc-step-top">
            ${canEdit ? `<span class="fc-drag-handle" title="Kéo để sắp xếp thứ tự bước">${fcIcon('grip')}</span>` : ''}
            <span class="fc-step-num">${idx + 1}</span>
            <input type="text" class="fc-step-label-input" data-step-field="label" data-idx="${idx}" value="${esc(st.label)}" placeholder="Nhập tên bước thực hiện…" ${canEdit ? '' : 'disabled'}>
            ${canEdit ? `
              <button type="button" class="fc-icon-btn" data-step-move="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} title="Đưa lên" aria-label="Đưa bước lên">${fcIcon('arrowUp', 'xs')}</button>
              <button type="button" class="fc-icon-btn" data-step-move="${idx}" data-dir="1" ${idx === stepDraft.length - 1 ? 'disabled' : ''} title="Đưa xuống" aria-label="Đưa bước xuống">${fcIcon('arrowDown', 'xs')}</button>
              <button type="button" class="fc-icon-btn tone-red" data-step-del="${idx}" title="Xoá bước" aria-label="Xoá bước ${idx + 1}">${fcIcon('trash', 'sm')}</button>
            ` : ''}
          </div>
          <div class="fc-step-grid">
            <div class="fc-step-field">
              <label for="fc-owner-${idx}">Người / bộ phận phụ trách</label>
              <select id="fc-owner-${idx}" data-step-field="owner" data-idx="${idx}" ${canEdit ? '' : 'disabled'}>
                ${Object.entries(PROCEDURE_OWNERS).map(([val, lbl]) =>
                  `<option value="${esc(val)}" ${st.owner === val ? 'selected' : ''}>${esc(lbl)}</option>`
                ).join('')}
              </select>
            </div>
            <div class="fc-step-field">
              <label for="fc-due-${idx}">Hạn (ngày)</label>
              <input id="fc-due-${idx}" type="number" min="0" step="1" data-step-field="dueDays" data-idx="${idx}" value="${st.dueDays === null ? '' : esc(st.dueDays)}" placeholder="Không hạn" ${canEdit ? '' : 'disabled'}>
            </div>
            <div class="fc-step-toggles">
              <label class="fc-step-toggle">
                <span class="switch"><input type="checkbox" data-step-field="required" data-idx="${idx}" ${st.required ? 'checked' : ''} ${canEdit ? '' : 'disabled'}><span class="switch-track"></span></span>
                <span>Bắt buộc</span>
              </label>
              <label class="fc-step-toggle">
                <span class="switch"><input type="checkbox" data-step-field="needsFile" data-idx="${idx}" ${st.needsFile ? 'checked' : ''} ${canEdit ? '' : 'disabled'}><span class="switch-track"></span></span>
                <span>Cần đính kèm</span>
              </label>
            </div>
          </div>
          <div class="fc-step-note-row">
            <input type="text" class="fc-step-note-input" data-step-field="note" data-idx="${idx}" value="${esc(st.note || '')}" placeholder="Ghi chú hướng dẫn thực hiện (không bắt buộc)…" ${canEdit ? '' : 'disabled'}>
          </div>
        </article>
      `).join('');

      container.querySelectorAll('[data-step-field]').forEach(el => {
        const idx = Number(el.dataset.idx);
        const key = el.dataset.stepField;
        const handler = () => {
          const st = stepDraft[idx];
          if (!st) return;
          if (key === 'required' || key === 'needsFile') {
            st[key] = el.checked;
          } else if (key === 'dueDays') {
            const num = Number(el.value);
            st.dueDays = el.value === '' || !Number.isFinite(num) ? null : Math.max(0, Math.round(num));
          } else if (key === 'owner') {
            st.owner = el.value;
            st.ownerLabel = PROCEDURE_OWNERS[st.owner] || 'Phòng HCNS';
          } else {
            st[key] = el.value;
            if (key === 'label') el.closest('.fc-step-card')?.classList.remove('fc-step-invalid');
          }
          setDirty(true);
          const sum = mainEl.querySelector('[data-fc-step-summary]');
          if (sum) sum.textContent = `${stepDraft.length} bước · ${stepDraft.filter(s => s.required).length} bắt buộc · ${stepDraft.filter(s => s.needsFile).length} cần đính kèm`;
          renderChecklistPreview();
        };
        if (el.tagName === 'SELECT' || el.type === 'checkbox') el.onchange = handler;
        else el.oninput = handler;
      });

      container.querySelectorAll('[data-step-move]').forEach(btn => {
        btn.onclick = () => moveStep(Number(btn.dataset.stepMove), Number(btn.dataset.stepMove) + Number(btn.dataset.dir));
      });

      container.querySelectorAll('[data-step-del]').forEach(btn => {
        btn.onclick = async () => {
          const idx = Number(btn.dataset.stepDel);
          const st = stepDraft[idx];
          if (!st) return;
          if (st.label.trim()) {
            const ok = await ui.confirmDialog({
              title: 'Xoá bước thủ tục',
              message: `Xoá bước ${idx + 1}: “${st.label}”?`,
              confirmLabel: 'Xoá',
              danger: true
            });
            if (!ok) return;
          }
          stepDraft.splice(idx, 1);
          setDirty(true);
          renderSidebar();
          renderStepsOnly();
          renderChecklistPreview();
        };
      });

      if (canEdit) {
        container.querySelectorAll('[data-step-idx]').forEach(card => {
          card.addEventListener('dragstart', e => {
            if (e.target.closest('input,button,select,textarea,label')) {
              e.preventDefault();
              return;
            }
            dragStepIdx = Number(card.dataset.stepIdx);
            card.classList.add('fc-dragging');
            if (e.dataTransfer) {
              e.dataTransfer.effectAllowed = 'move';
              e.dataTransfer.setData('text/plain', String(dragStepIdx));
            }
          });
          card.addEventListener('dragend', () => {
            dragStepIdx = null;
            container.querySelectorAll('.fc-dragging,.fc-drop-before,.fc-drop-after').forEach(x => x.classList.remove('fc-dragging', 'fc-drop-before', 'fc-drop-after'));
          });
          card.addEventListener('dragover', e => {
            const tgt = Number(card.dataset.stepIdx);
            if (dragStepIdx === null || dragStepIdx === tgt) return;
            e.preventDefault();
            const rect = card.getBoundingClientRect();
            const pos = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
            container.querySelectorAll('.fc-drop-before,.fc-drop-after').forEach(x => x.classList.remove('fc-drop-before', 'fc-drop-after'));
            card.classList.add(pos === 'before' ? 'fc-drop-before' : 'fc-drop-after');
            card.dataset.dropPos = pos;
          });
          card.addEventListener('drop', e => {
            if (dragStepIdx === null) return;
            e.preventDefault();
            const from = dragStepIdx;
            const tgt = Number(card.dataset.stepIdx);
            const pos = card.dataset.dropPos || 'after';
            dragStepIdx = null;
            container.querySelectorAll('.fc-dragging,.fc-drop-before,.fc-drop-after').forEach(x => x.classList.remove('fc-dragging', 'fc-drop-before', 'fc-drop-after'));
            if (from === tgt) return;
            let insertIdx = pos === 'after' ? tgt + 1 : tgt;
            if (from < insertIdx) insertIdx--;
            moveStep(from, insertIdx);
          });
        });
      }

      if (focusIdx >= 0) {
        const inp = container.querySelector(`[data-step-field="label"][data-idx="${focusIdx}"]`);
        if (inp) { inp.focus(); inp.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
      }
    }

    function renderMain() {
      const tpl = currentTemplate();
      if (!tpl) {
        mainEl.innerHTML = `<section class="fc-proc-panel"><div class="fc-proc-panel-body">${ui.empty('Chưa có mẫu thủ tục nào', 'Hãy tạo mẫu ở danh mục Thủ tục tiếp nhận hoặc Thủ tục thôi việc.')}</div></section>`;
        return;
      }
      const catLabel = catalogs.find(c => c.key === selectedCatalogKey)?.label || '';

      mainEl.innerHTML = `
        <section class="fc-proc-panel">
          <header class="fc-proc-panel-head">
            <div>
              <h3>${esc(tpl.name)}</h3>
              <span class="muted small">${esc(catLabel)} · Mã: ${esc(tpl.code || '—')} · <span data-fc-step-summary></span></span>
            </div>
            ${canEdit ? `<button type="button" class="button small fc-btn-add-field" data-fc-add-step>${fcIcon('plus', 'xs')}<span>Thêm bước</span></button>` : ''}
          </header>
          <div class="fc-proc-panel-body">
            ${isLegacySuggested && canEdit ? `<div class="info-banner" style="margin:0">${fcIcon('info', 'sm')}<span>Hệ thống đã tự đề xuất bộ phận phụ trách &amp; hạn hoàn thành dựa trên tên bước mẫu. Bấm <strong>CẬP NHẬT</strong> để lưu cấu hình chi tiết vào danh mục.</span></div>` : ''}
            <div class="fc-groups" data-fc-steps-box></div>
          </div>
        </section>
        <section class="fc-proc-panel">
          <header class="fc-proc-panel-head">
            <h3>${fcIcon('eye', 'sm')} XEM TRƯỚC CHECKLIST NHÂN SỰ</h3>
            <span class="muted small">Hiển thị giống checklist khi áp dụng thủ tục vào hồ sơ</span>
          </header>
          <div class="fc-proc-panel-body" data-fc-checklist-preview></div>
        </section>
      `;

      if (canEdit) {
        mainEl.querySelector('[data-fc-add-step]').onclick = () => {
          stepDraft.push({
            id: `st_${Date.now().toString(36)}_${stepDraft.length + 1}`,
            label: '',
            owner: 'hr',
            ownerLabel: PROCEDURE_OWNERS.hr,
            dueDays: null,
            required: true,
            needsFile: false,
            note: ''
          });
          setDirty(true);
          renderSidebar();
          renderStepsOnly(stepDraft.length - 1);
          renderChecklistPreview();
        };
      }

      renderStepsOnly();
      renderChecklistPreview();
    }

    if (canEdit) {
      root.querySelector('[data-fc-save]').onclick = () => {
        const tpl = currentTemplate();
        if (!tpl) return;
        let badIdx = -1;
        stepDraft.forEach((st, i) => {
          if (!String(st.label || '').trim() && badIdx < 0) badIdx = i;
        });
        if (badIdx >= 0) {
          const card = mainEl.querySelector(`[data-step-idx="${badIdx}"]`);
          card?.classList.add('fc-step-invalid');
          card?.querySelector('[data-step-field="label"]')?.focus();
          ui.toast(`Vui lòng nhập tên cho bước ${badIdx + 1}.`, 'error');
          return;
        }
        if (!stepDraft.length) {
          ui.toast('Mẫu thủ tục cần ít nhất 1 bước.', 'error');
          return;
        }

        const prevCount = arr(tpl.steps).length;
        const cleanSteps = stepDraft.map((st, idx) => ({
          id: st.id || `st_${slugify(tpl.id)}_${idx + 1}`,
          label: String(st.label).trim(),
          owner: PROCEDURE_OWNERS[st.owner] ? st.owner : 'hr',
          dueDays: st.dueDays === '' || st.dueDays === null || st.dueDays === undefined ? null : Math.max(0, Math.round(Number(st.dueDays))),
          required: st.required !== false,
          needsFile: Boolean(st.needsFile),
          note: String(st.note || '').trim()
        }));

        store.transaction(() => {
          store.update(`catalogs.${selectedCatalogKey}`, tpl.id, { steps: cleanSteps });
          store.logActivity({
            module: 'ho-so',
            section: 'Cấu hình trường thông tin',
            action: `Cập nhật bước thủ tục · ${tpl.code || tpl.name}`,
            detail: tpl.name,
            changes: [
              { field: 'Số bước thủ tục', from: `${prevCount} bước`, to: `${cleanSteps.length} bước` },
              { field: 'Bước bắt buộc', from: '—', to: `${cleanSteps.filter(s => s.required).length}/${cleanSteps.length} bước` }
            ]
          });
        });

        loadTemplate(selectedCatalogKey, tpl.id);
        setDirty(false);
        renderSidebar();
        renderMain();
        ui.toast(`Đã lưu ${cleanSteps.length} bước cho mẫu “${tpl.name}”.`);
      };

      root.querySelector('[data-fc-reset]').onclick = async () => {
        const tpl = currentTemplate();
        if (!tpl) return;
        const ok = await ui.confirmDialog({
          title: 'Khôi phục bước mặc định',
          message: `Đặt lại các bước của mẫu “${tpl.name}” theo gợi ý mặc định (phụ trách & hạn hoàn thành)?`,
          confirmLabel: 'Khôi phục',
          danger: true
        });
        if (!ok) return;
        const seedTpl = arr(window.HRM_SEED?.catalogs?.[selectedCatalogKey]).find(x => x.id === tpl.id || x.code === tpl.code);
        const sourceLabels = seedTpl ? arr(seedTpl.steps) : stepDraft.map(s => s.label).filter(Boolean);
        stepDraft = procedureSteps({ ...tpl, steps: sourceLabels.map(s => (typeof s === 'string' ? s : s.label)) });
        setDirty(true);
        renderSidebar();
        renderMain();
        ui.toast('Đã nạp gợi ý bước mặc định. Bấm CẬP NHẬT để lưu.');
      };
    }

    bindTabSwitching(root, 'procedure', () => dirty);
    renderSidebar();
    renderMain();
  }

  function designerPage(objectKey = 'employee') {
    const validKey = objects[objectKey] ? objectKey : 'employee';
    if (validKey === 'procedure') {
      renderProcedureDesigner();
    } else {
      renderFieldDesigner(validKey);
    }
  }

  H.fieldConfig = {
    objects,
    get,
    resolveForm,
    detailSections,
    detailHTML,
    listColumns,
    designerPage,
    procedureSteps
  };
})(window);
