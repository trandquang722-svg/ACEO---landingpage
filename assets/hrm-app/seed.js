window.HRM_SEED = {
  version: 1,
  company: {
    name: "Công ty Cổ phần Demo ACEO"
  },
  calendar: {
    weeklyOff: [0],
    holidays: [
      { date: "2026-01-01", name: "Tết Dương lịch 2026" },
      { date: "2026-02-16", name: "Tết Nguyên đán 2026 - 29 Tết" },
      { date: "2026-02-17", name: "Tết Nguyên đán 2026 - Mùng 1" },
      { date: "2026-02-18", name: "Tết Nguyên đán 2026 - Mùng 2" },
      { date: "2026-02-19", name: "Tết Nguyên đán 2026 - Mùng 3" },
      { date: "2026-02-20", name: "Tết Nguyên đán 2026 - Mùng 4" },
      { date: "2026-04-26", name: "Giỗ Tổ Hùng Vương 2026" },
      { date: "2026-04-30", name: "Ngày Giải phóng miền Nam 30/4" },
      { date: "2026-05-01", name: "Ngày Quốc tế Lao động 1/5" },
      { date: "2026-09-02", name: "Ngày Quốc khánh 2/9" },
      { date: "2026-09-03", name: "Nghỉ liền kề Quốc khánh 2/9" },
      { date: "2027-01-01", name: "Tết Dương lịch 2027" },
      { date: "2027-02-05", name: "Tết Nguyên đán 2027 - 29 Tết (ước tính)" },
      { date: "2027-02-06", name: "Tết Nguyên đán 2027 - Mùng 1 (ước tính)" },
      { date: "2027-02-07", name: "Tết Nguyên đán 2027 - Mùng 2 (ước tính)" },
      { date: "2027-02-08", name: "Tết Nguyên đán 2027 - Mùng 3 (ước tính)" },
      { date: "2027-02-09", name: "Tết Nguyên đán 2027 - Mùng 4 (ước tính)" },
      { date: "2027-02-10", name: "Tết Nguyên đán 2027 - Mùng 5 (ước tính)" },
      { date: "2027-04-16", name: "Giỗ Tổ Hùng Vương 2027 (ước tính)" },
      { date: "2027-04-30", name: "Ngày Giải phóng miền Nam 30/4" },
      { date: "2027-05-01", name: "Ngày Quốc tế Lao động 1/5" },
      { date: "2027-09-02", name: "Ngày Quốc khánh 2/9" },
      { date: "2027-09-03", name: "Nghỉ liền kề Quốc khánh 2/9 (ước tính)" }
    ]
  },
  catalogs: {
    loai_nghi: [
      { id: "LN01", code: "PHEP_NAM", name: "Nghỉ phép năm", active: true, symbol: "P", paid: true, useLeaveQuota: true, note: "Trừ trực tiếp vào quỹ phép năm" },
      { id: "LN02", code: "NGHI_BU", name: "Nghỉ bù", active: true, symbol: "NB", paid: true, useLeaveQuota: false, note: "Quy đổi từ thời gian làm thêm giờ" },
      { id: "LN03", code: "KHONG_LUONG", name: "Nghỉ không lương", active: true, symbol: "KL", paid: false, useLeaveQuota: false, note: "Không tính công hưởng lương" },
      { id: "LN04", code: "VR_KET_HON", name: "Nghỉ việc riêng có lương (Kết hôn)", active: true, symbol: "R", paid: true, useLeaveQuota: false, note: "Bản thân kết hôn được nghỉ 3 ngày hưởng nguyên lương" },
      { id: "LN05", code: "VR_TANG_CHE", name: "Nghỉ việc riêng có lương (Tang chế)", active: true, symbol: "R", paid: true, useLeaveQuota: false, note: "Nghỉ theo quy định Bộ luật Lao động" },
      { id: "LN06", code: "NGHI_OM_BHXH", name: "Nghỉ ốm hưởng BHXH", active: true, symbol: "Ô", paid: false, useLeaveQuota: false, note: "Cần giấy chứng nhận nghỉ việc hưởng BHXH" }
    ],
    ly_do_xin_nghi: [
      { id: "LDXN01", code: "VIEC_GD", name: "Giải quyết việc gia đình", active: true },
      { id: "LDXN02", code: "KHAM_BENH", name: "Khám chữa bệnh cá nhân", active: true },
      { id: "LDXN03", code: "DU_LICH", name: "Nghỉ mát / du lịch cá nhân", active: true },
      { id: "LDXN04", code: "CON_OM", name: "Chăm sóc con nhỏ bị ốm", active: true },
      { id: "LDXN05", code: "HIEU_HI", name: "Việc hiếu / hỉ gia đình", active: true },
      { id: "LDXN06", code: "THU_TUC_HC", name: "Làm thủ tục hành chính cá nhân", active: true }
    ],
    ly_do_vang_mat: [
      { id: "LDVM01", code: "GAP_KH", name: "Gặp khách hàng / đối tác bên ngoài", active: true, countAsWork: true },
      { id: "LDVM02", code: "NGAN_HANG", name: "Giao dịch ngân hàng / cơ quan thuế", active: true, countAsWork: true },
      { id: "LDVM03", code: "KHAM_DOT_XUAT", name: "Khám bệnh đột xuất trong giờ", active: true, countAsWork: false },
      { id: "LDVM04", code: "VIEC_GAP_GD", name: "Đưa đón con / việc gia đình gấp", active: true, countAsWork: false },
      { id: "LDVM05", code: "GIAO_HO_SO", name: "Giao nhận hồ sơ, chứng từ", active: true, countAsWork: true }
    ],
    ly_do_checkin_out: [
      { id: "LDCI01", code: "QUEN_VAO", name: "Quên chấm công khi đến", active: true },
      { id: "LDCI02", code: "QUEN_RA", name: "Quên chấm công khi về", active: true },
      { id: "LDCI03", code: "LOI_MAY", name: "Máy chấm công lỗi / không nhận diện", active: true },
      { id: "LDCI04", code: "GAP_KH_NGOAI", name: "Làm việc tại khách hàng đầu hoặc cuối giờ", active: true },
      { id: "LDCI05", code: "CONG_TAC_CN", name: "Làm việc tại chi nhánh / nhà máy khác", active: true }
    ],
    ly_do_cong_tac: [
      { id: "LDCT01", code: "GAP_DOI_TAC", name: "Gặp gỡ khách hàng / ký kết hợp đồng", active: true },
      { id: "LDCT02", code: "KIEM_TRA_NM", name: "Kiểm tra vận hành & nhân sự tại nhà máy", active: true },
      { id: "LDCT03", code: "HOI_THAO", name: "Tham dự hội thảo / đào tạo chuyên môn", active: true },
      { id: "LDCT04", code: "TRIEN_KHAI_DA", name: "Triển khai dự án tại địa điểm khách hàng", active: true },
      { id: "LDCT05", code: "KIEM_KE_CN", name: "Kiểm kê kho & làm việc tại chi nhánh", active: true }
    ],
    ly_do_che_do: [
      { id: "LDCD01", code: "THAI_SAN", name: "Nghỉ chế độ thai sản sinh con", active: true, mode: "nghi-bhxh", symbol: "TS", minutes: 0 },
      { id: "LDCD02", code: "KHAM_THAI", name: "Nghỉ khám thai định kỳ", active: true, mode: "nghi-bhxh", symbol: "TS", minutes: 0 },
      { id: "LDCD03", code: "VO_SINH_CON", name: "Nghỉ chế độ nam khi vợ sinh con", active: true, mode: "nghi-bhxh", symbol: "TS", minutes: 0 },
      { id: "LDCD04", code: "DUONG_SUC", name: "Dưỡng sức phục hồi sức khỏe sau ốm đau", active: true, mode: "nghi-bhxh", symbol: "Ô", minutes: 0 },
      { id: "LDCD05", code: "OM_DAI_NGAY", name: "Nghỉ ốm dài ngày hưởng chế độ BHXH", active: true, mode: "nghi-bhxh", symbol: "Ô", minutes: 0 },
      { id: "LDCD06", code: "NUOI_CON_NHO", name: "Nuôi con nhỏ dưới 12 tháng (nghỉ 60 phút/ngày)", active: true, mode: "giam-gio", symbol: "CĐ", minutes: 60 }
    ],
    ly_do_thoi_viec: [
      { id: "LDTV01", code: "DINH_HUONG", name: "Thay đổi định hướng nghề nghiệp", active: true },
      { id: "LDTV02", code: "CHUYEN_NOI_O", name: "Lý do gia đình / chuyển nơi sinh sống", active: true },
      { id: "LDTV03", code: "SUC_KHOE", name: "Chăm sóc sức khỏe cá nhân", active: true },
      { id: "LDTV04", code: "HOC_TAP", name: "Tiếp tục học tập nâng cao trình độ", active: true },
      { id: "LDTV05", code: "KHONG_PHU_HOP", name: "Không phù hợp yêu cầu công việc", active: true }
    ],
    ly_do_lam_them: [
      { id: "LDLT01", code: "DON_HANG_GAP", name: "Đẩy tiến độ đơn hàng gấp", active: true, requireCheck: "co" },
      { id: "LDLT02", code: "KHOA_SO_KT", name: "Đóng sổ kế toán cuối tháng / cuối năm", active: true, requireCheck: "co" },
      { id: "LDLT03", code: "BAO_TRI_HT", name: "Bảo trì và nâng cấp hệ thống ngoài giờ", active: true, requireCheck: "khong" },
      { id: "LDLT04", code: "HO_TRO_SU_KIEN", name: "Hỗ trợ sự kiện / triển khai tại khách hàng", active: true, requireCheck: "khong" },
      { id: "LDLT05", code: "KIEM_KE_KHO", name: "Kiểm kê kho hàng định kỳ", active: true, requireCheck: "co" }
    ],
    cong_tac_phi: [
      { id: "CTP01", code: "LUU_TRU", name: "Phụ cấp lưu trú khách sạn", active: true, amount: 1200000, unit: "ngày" },
      { id: "CTP02", code: "AN_UONG", name: "Công tác phí ăn uống", active: true, amount: 300000, unit: "ngày" },
      { id: "CTP03", code: "DI_LAI_KM", name: "Phụ cấp đi lại xe cá nhân", active: true, amount: 5000, unit: "km" },
      { id: "CTP04", code: "VE_MAY_BAY", name: "Vé máy bay / tàu xe khứ hồi", active: true, amount: 3500000, unit: "chuyến" },
      { id: "CTP05", code: "HIEN_TRUONG", name: "Phụ cấp công tác hiện trường nhà máy", active: true, amount: 300000, unit: "ngày" }
    ],
    phuong_tien_cong_tac: [
      { id: "PT01", code: "XE_CONG_TY", name: "Xe ô tô công ty", active: true },
      { id: "PT02", code: "MAY_BAY", name: "Máy bay", active: true },
      { id: "PT03", code: "TAU_HOA", name: "Tàu hỏa", active: true },
      { id: "PT04", code: "XE_KHACH", name: "Xe khách / Limousine", active: true },
      { id: "PT05", code: "XE_CA_NHAN", name: "Phương tiện cá nhân tự túc", active: true }
    ],
    ca_lam_viec: [
      { id: "CA01", code: "HC", name: "Ca hành chính (08:00 – 17:30)", active: true, start: "08:00", end: "17:30", breakStart: "12:00", breakEnd: "13:30", workDays: 1 },
      { id: "CA02", code: "HC_T7", name: "Ca sáng Thứ 7 (08:00 – 12:00)", active: true, start: "08:00", end: "12:00", workDays: 0.5 },
      { id: "CA03", code: "CA_SANG", name: "Ca sáng sản xuất (06:00 – 14:00)", active: true, start: "06:00", end: "14:00", breakStart: "10:30", breakEnd: "11:00", workDays: 1 },
      { id: "CA04", code: "CA_CHIEU", name: "Ca chiều sản xuất (14:00 – 22:00)", active: true, start: "14:00", end: "22:00", breakStart: "18:00", breakEnd: "18:30", workDays: 1 },
      { id: "CA05", code: "CA_DEM", name: "Ca đêm sản xuất (22:00 – 06:00)", active: true, start: "22:00", end: "06:00", breakStart: "02:00", breakEnd: "02:30", workDays: 1, note: "Tính phụ cấp ca đêm theo quy định" },
      { id: "CA06", code: "CA_CT", name: "Ca công trường (07:00 – 16:30)", active: true, start: "07:00", end: "16:30", breakStart: "11:00", breakEnd: "12:30", workDays: 1, note: "Áp dụng cho đội thi công tại công trình" }
    ],
    phong_ban: [
      { id: "PB01", code: "BGD", name: "Ban Giám đốc", active: true },
      { id: "PB02", code: "HCNS", name: "Phòng Hành chính – Nhân sự", active: true, parentId: "PB01" },
      { id: "PB03", code: "TCKT", name: "Phòng Tài chính – Kế toán", active: true, parentId: "PB01" },
      { id: "PB04", code: "KD", name: "Phòng Kinh doanh", active: true, parentId: "PB01" },
      { id: "PB05", code: "SX", name: "Khối Sản xuất", active: true, parentId: "PB01" },
      { id: "PB06", code: "KV", name: "Phòng Kho vận", active: true, parentId: "PB01" },
      { id: "PB07", code: "CNTT", name: "Phòng Công nghệ thông tin", active: true, parentId: "PB01" },
      { id: "PB08", code: "DTC", name: "Đội thi công công trình", active: true, parentId: "PB01" }
    ],
    vi_tri_cong_viec: [
      { id: "VT01", code: "GD_DH", name: "Điều hành doanh nghiệp", active: true, departmentId: "PB01" },
      { id: "VT02", code: "CV_NS", name: "Chuyên viên Nhân sự & C&B", active: true, departmentId: "PB02" },
      { id: "VT03", code: "CV_HC", name: "Chuyên viên Hành chính – Tuyển dụng", active: true, departmentId: "PB02" },
      { id: "VT04", code: "KT_TH", name: "Kế toán tổng hợp", active: true, departmentId: "PB03" },
      { id: "VT05", code: "KT_CN", name: "Kế toán công nợ – Thanh toán", active: true, departmentId: "PB03" },
      { id: "VT06", code: "NV_KD", name: "Chuyên viên Kinh doanh B2B", active: true, departmentId: "PB04" },
      { id: "VT07", code: "KS_SX", name: "Kỹ sư vận hành sản xuất", active: true, departmentId: "PB05" },
      { id: "VT08", code: "NV_QC", name: "Nhân viên Kiểm soát chất lượng (QC)", active: true, departmentId: "PB05" },
      { id: "VT09", code: "NV_KHO", name: "Nhân viên Quản lý kho & Điều vận", active: true, departmentId: "PB06" },
      { id: "VT10", code: "KS_PM", name: "Kỹ sư Phát triển phần mềm", active: true, departmentId: "PB07" },
      { id: "VT11", code: "DT_TC", name: "Đội trưởng thi công", active: true, departmentId: "PB08" },
      { id: "VT12", code: "THO_XD", name: "Thợ xây dựng", active: true, departmentId: "PB08" }
    ],
    chuc_vu: [
      { id: "CV01", code: "GD", name: "Giám đốc", active: true, level: 1 },
      { id: "CV02", code: "PGD", name: "Phó Giám đốc", active: true, level: 2 },
      { id: "CV03", code: "TP", name: "Trưởng phòng", active: true, level: 3 },
      { id: "CV04", code: "PP", name: "Phó phòng", active: true, level: 4 },
      { id: "CV05", code: "TN", name: "Trưởng nhóm", active: true, level: 5 },
      { id: "CV06", code: "NV", name: "Nhân viên", active: true, level: 6 }
    ],
    noi_lam_viec: [
      { id: "NLV01", code: "VP_HN", name: "Văn phòng Hà Nội", active: true, region: "I", address: "Khu văn phòng quận Cầu Giấy, TP. Hà Nội" },
      { id: "NLV02", code: "CN_HCM", name: "Chi nhánh TP. Hồ Chí Minh", active: true, region: "I", address: "Khu văn phòng Quận 3, TP. Hồ Chí Minh" },
      { id: "NLV03", code: "NM_BN", name: "Nhà máy Bắc Ninh", active: true, region: "II", address: "Khu công nghiệp tại tỉnh Bắc Ninh" }
    ],
    loai_chung_chi: [
      { id: "LCC01", code: "KTT", name: "Chứng chỉ Kế toán trưởng", active: true },
      { id: "LCC02", code: "ATLD", name: "Chứng chỉ An toàn lao động", active: true },
      { id: "LCC03", code: "NGOAI_NGU", name: "Chứng chỉ Ngoại ngữ (IELTS / TOEIC)", active: true },
      { id: "LCC04", code: "ISO_9001", name: "Chứng chỉ Quản lý chất lượng ISO 9001", active: true },
      { id: "LCC05", code: "HRM_PRO", name: "Chứng chỉ Quản trị Nhân sự chuyên nghiệp", active: true }
    ],
    loai_lao_dong: [
      { id: "LLD01", code: "FULLTIME", name: "Toàn thời gian", active: true },
      { id: "LLD02", code: "PARTTIME", name: "Bán thời gian", active: true },
      { id: "LLD03", code: "THU_VIEC", name: "Thử việc", active: true },
      { id: "LLD04", code: "THOI_VU", name: "Thời vụ / Cộng tác viên", active: true }
    ],
    noi_cap_ho_chieu: [
      { id: "NCHC01", code: "CUC_QLXNC", name: "Cục Quản lý xuất nhập cảnh", active: true },
      { id: "NCHC02", code: "CA_HN", name: "Phòng QLXNC Công an TP. Hà Nội", active: true },
      { id: "NCHC03", code: "CA_HCM", name: "Phòng QLXNC Công an TP. Hồ Chí Minh", active: true },
      { id: "NCHC04", code: "CA_BN", name: "Phòng QLXNC Công an tỉnh Bắc Ninh", active: true }
    ],
    trinh_do_hoc_van: [
      { id: "TDHV01", code: "THAC_SI", name: "Thạc sĩ", active: true },
      { id: "TDHV02", code: "DAI_HOC", name: "Đại học", active: true },
      { id: "TDHV03", code: "CAO_DANG", name: "Cao đẳng", active: true },
      { id: "TDHV04", code: "TRUNG_CAP", name: "Trung cấp nghề", active: true },
      { id: "TDHV05", code: "THPT", name: "Trung học phổ thông", active: true }
    ],
    thu_tuc_tiep_nhan: [
      {
        id: "TTTN01",
        code: "TN_VAN_PHONG",
        name: "Tiếp nhận nhân sự khối Văn phòng",
        active: true,
        steps: [
          "Thu hồ sơ cá nhân, bản sao CCCD và bằng cấp",
          "Ký hợp đồng thử việc và cam kết bảo mật thông tin",
          "Cấp tài khoản email doanh nghiệp và phân quyền hệ thống",
          "Bàn giao máy tính, thẻ nhân viên và công cụ làm việc",
          "Đào tạo hội nhập văn hóa và nội quy lao động"
        ]
      },
      {
        id: "TTTN02",
        code: "TN_NHA_MAY",
        name: "Tiếp nhận nhân sự khối Sản xuất – Kho vận",
        active: true,
        steps: [
          "Kiểm tra hồ sơ và giấy khám sức khỏe đầu vào",
          "Ký hợp đồng lao động",
          "Huấn luyện An toàn lao động và PCCC cơ bản",
          "Cấp phát đồng phục, thẻ chấm công và đồ bảo hộ",
          "Bàn giao nhân sự về tổ sản xuất / kho vận"
        ]
      },
      {
        id: "TTTN03",
        code: "TN_QUAN_LY",
        name: "Tiếp nhận nhân sự cấp Quản lý",
        active: true,
        steps: [
          "Hoàn thiện hồ sơ và ký hợp đồng quản lý",
          "Cấp thiết bị và phân quyền phê duyệt trên hệ thống HRM",
          "Trao đổi mục tiêu 90 ngày với Ban Giám đốc",
          "Giới thiệu và nhận bàn giao đội ngũ phòng ban"
        ]
      },
      {
        id: "TTTN04",
        code: "TN_THOI_VU",
        name: "Tiếp nhận Thực tập sinh / Thời vụ",
        active: true,
        steps: [
          "Ký thỏa thuận thực tập hoặc hợp đồng thời vụ",
          "Cấp thẻ ra vào khu vực làm việc",
          "Phân công người hướng dẫn trực tiếp"
        ]
      }
    ],
    thu_tuc_thoi_viec: [
      {
        id: "TTTV01",
        code: "TV_CHINH_THUC",
        name: "Thủ tục nghỉ việc nhân viên chính thức",
        active: true,
        steps: [
          "Tiếp nhận đơn xin thôi việc đúng thời hạn báo trước",
          "Bàn giao công việc, tài liệu có xác nhận của Trưởng phòng",
          "Bàn giao máy tính, thẻ nhân viên và tài sản cho Hành chính",
          "Thu hồi tài khoản email và phân quyền hệ thống CNTT",
          "Quyết toán lương, ngày phép tồn và chốt sổ BHXH"
        ]
      },
      {
        id: "TTTV02",
        code: "TV_THU_VIEC",
        name: "Thủ tục nghỉ việc trong thời gian thử việc",
        active: true,
        steps: [
          "Xác nhận thông báo chấm dứt thử việc",
          "Bàn giao đầu việc đang phụ trách cho quản lý trực tiếp",
          "Hoàn trả tài sản, thiết bị và thẻ ra vào",
          "Thanh toán lương theo ngày công thực tế"
        ]
      },
      {
        id: "TTTV03",
        code: "TV_QUAN_LY",
        name: "Thủ tục nghỉ việc cấp Quản lý",
        active: true,
        steps: [
          "Bàn giao kế hoạch, ngân sách và nhân sự phòng ban",
          "Chuyển giao quyền phê duyệt đơn từ trên hệ thống HRM",
          "Bàn giao tài sản và hồ sơ mật cho Ban Giám đốc",
          "Thực hiện phỏng vấn thôi việc (Exit Interview)",
          "Tất toán chế độ và chốt sổ BHXH"
        ]
      },
      {
        id: "TTTV04",
        code: "TV_NHA_MAY",
        name: "Thủ tục nghỉ việc khối Nhà máy",
        active: true,
        steps: [
          "Xác nhận hoàn thành ca làm việc cuối cùng",
          "Hoàn trả dụng cụ, đồng phục và đồ bảo hộ lao động",
          "Khóa thẻ chấm công nhà máy",
          "Thanh toán lương và bàn giao hồ sơ BHXH"
        ]
      }
    ],
    luong_toi_thieu_vung: [
      { id: "LTTV01", code: "VUNG_1", name: "Lương tối thiểu Vùng I", active: true, region: "Vùng I", amount: 4960000, effectiveFrom: "2024-07-01", note: "Số liệu minh hoạ, cập nhật theo quy định hiện hành" },
      { id: "LTTV02", code: "VUNG_2", name: "Lương tối thiểu Vùng II", active: true, region: "Vùng II", amount: 4410000, effectiveFrom: "2024-07-01", note: "Số liệu minh hoạ, cập nhật theo quy định hiện hành" },
      { id: "LTTV03", code: "VUNG_3", name: "Lương tối thiểu Vùng III", active: true, region: "Vùng III", amount: 3860000, effectiveFrom: "2024-07-01", note: "Số liệu minh hoạ, cập nhật theo quy định hiện hành" },
      { id: "LTTV04", code: "VUNG_4", name: "Lương tối thiểu Vùng IV", active: true, region: "Vùng IV", amount: 3450000, effectiveFrom: "2024-07-01", note: "Số liệu minh hoạ, cập nhật theo quy định hiện hành" }
    ],
    loai_hop_dong: [
      { id: "LHD01", code: "HD_TV", name: "Hợp đồng thử việc (2 tháng)", active: true, months: 2, insurance: false },
      { id: "LHD02", code: "HD_12T", name: "Hợp đồng xác định thời hạn 12 tháng", active: true, months: 12, insurance: true },
      { id: "LHD03", code: "HD_24T", name: "Hợp đồng xác định thời hạn 24 tháng", active: true, months: 24, insurance: true },
      { id: "LHD04", code: "HD_36T", name: "Hợp đồng xác định thời hạn 36 tháng", active: true, months: 36, insurance: true },
      { id: "LHD05", code: "HD_KTH", name: "Hợp đồng không xác định thời hạn", active: true, months: null, insurance: true }
    ],
    loai_phu_cap: [
      { id: "PC01", code: "AN_TRUA", name: "Phụ cấp ăn trưa", active: true, amount: 730000, taxable: false, insurance: false, calcMethod: "theo-ngay-di-lam", taxExemptCap: 730000 },
      { id: "PC02", code: "XANG_XE", name: "Phụ cấp xăng xe đi lại", active: true, amount: 500000, taxable: true, insurance: false, calcMethod: "co-dinh", taxExemptCap: 0 },
      { id: "PC03", code: "DIEN_THOAI", name: "Phụ cấp điện thoại", active: true, amount: 300000, taxable: false, insurance: false, calcMethod: "co-dinh", taxExemptCap: 0 },
      { id: "PC04", code: "TRACH_NHIEM", name: "Phụ cấp trách nhiệm", active: true, amount: 2000000, taxable: true, insurance: true, calcMethod: "theo-cong", taxExemptCap: 0 },
      { id: "PC05", code: "NHA_O", name: "Phụ cấp nhà ở", active: true, amount: 1000000, taxable: true, insurance: false, calcMethod: "co-dinh", taxExemptCap: 0 },
      { id: "PC06", code: "CA_KIP", name: "Phụ cấp ca kíp / môi trường sản xuất", active: true, amount: 800000, taxable: false, insurance: true, calcMethod: "theo-ngay-di-lam", taxExemptCap: 0 },
      { id: "PC07", code: "CONG_TRUONG", name: "Phụ cấp công trường (theo ngày có mặt)", active: true, amount: 120000, taxable: true, insurance: false, calcMethod: "theo-ngay-cong-trinh", taxExemptCap: 0 }
    ],
    hinh_thuc_luong: [
      { id: "HTL01", code: "LUONG_THANG", name: "Lương theo thời gian (tháng)", active: true },
      { id: "HTL02", code: "LUONG_3P", name: "Lương 3P (Vị trí – Năng lực – Hiệu suất)", active: true },
      { id: "HTL03", code: "LUONG_DOANH_SO", name: "Lương cơ bản + Hoa hồng doanh số", active: true },
      { id: "HTL04", code: "LUONG_SAN_PHAM", name: "Lương theo sản phẩm / ca kíp", active: true },
      { id: "HTL05", code: "LUONG_CONG_NHAT", name: "Lương ngày (công nhật)", active: true }
    ],
    ngach_bac_luong: [
      { id: "NBL01", code: "QL_B1", name: "Ngạch Quản lý – Bậc 1", active: true, grade: "QL", step: 1, coefficient: 3.2 },
      { id: "NBL02", code: "QL_B2", name: "Ngạch Quản lý – Bậc 2", active: true, grade: "QL", step: 2, coefficient: 3.8 },
      { id: "NBL03", code: "QL_B3", name: "Ngạch Quản lý – Bậc 3", active: true, grade: "QL", step: 3, coefficient: 4.5 },
      { id: "NBL04", code: "CV_B1", name: "Ngạch Chuyên viên – Bậc 1", active: true, grade: "CV", step: 1, coefficient: 1.6 },
      { id: "NBL05", code: "CV_B2", name: "Ngạch Chuyên viên – Bậc 2", active: true, grade: "CV", step: 2, coefficient: 2.0 },
      { id: "NBL06", code: "CV_B3", name: "Ngạch Chuyên viên – Bậc 3", active: true, grade: "CV", step: 3, coefficient: 2.4 },
      { id: "NBL07", code: "CV_B4", name: "Ngạch Chuyên viên – Bậc 4", active: true, grade: "CV", step: 4, coefficient: 2.8 },
      { id: "NBL08", code: "SX_B1", name: "Ngạch Sản xuất – Bậc 1", active: true, grade: "SX", step: 1, coefficient: 1.3 },
      { id: "NBL09", code: "SX_B2", name: "Ngạch Sản xuất – Bậc 2", active: true, grade: "SX", step: 2, coefficient: 1.65 },
      { id: "NBL10", code: "SX_B3", name: "Ngạch Sản xuất – Bậc 3", active: true, grade: "SX", step: 3, coefficient: 2.05 }
    ],
    hinh_thuc_khen_thuong: [
      { id: "KT01", code: "XS_QUY", name: "Thưởng nhân viên xuất sắc quý", active: true },
      { id: "KT02", code: "SANG_KIEN", name: "Thưởng sáng kiến cải tiến kỹ thuật", active: true },
      { id: "KT03", code: "VUOT_KPI", name: "Thưởng vượt chỉ tiêu doanh số", active: true },
      { id: "KT04", code: "DU_AN", name: "Thưởng hoàn thành dự án trước tiến độ", active: true },
      { id: "KT05", code: "THAM_NIEN", name: "Tuyên dương thâm niên gắn bó", active: true }
    ],
    hinh_thuc_ky_luat: [
      { id: "KL01", code: "KHIEN_TRACH", name: "Khiển trách bằng văn bản", active: true },
      { id: "KL02", code: "KEO_DAI_LUONG", name: "Kéo dài thời hạn nâng lương không quá 6 tháng", active: true },
      { id: "KL03", code: "CACH_CHUC", name: "Cách chức", active: true },
      { id: "KL04", code: "SA_THAI", name: "Sa thải theo nội quy lao động", active: true }
    ],
    ly_do_dieu_chuyen: [
      { id: "DC01", code: "LUAN_CHUYEN", name: "Luân chuyển đào tạo đa kỹ năng", active: true },
      { id: "DC02", code: "DU_AN_MOI", name: "Bổ sung nhân sự cho dự án mới", active: true },
      { id: "DC03", code: "TAI_CO_CAU", name: "Tái cơ cấu bộ máy phòng ban", active: true },
      { id: "DC04", code: "NGUYEN_VONG", name: "Điều chuyển theo nguyện vọng cá nhân", active: true }
    ],
    ly_do_tiep_nhan: [
      { id: "TN01", code: "SAU_THU_VIEC", name: "Tiếp nhận chính thức sau thử việc", active: true },
      { id: "TN02", code: "TUYEN_MOI", name: "Tuyển dụng mới theo định biên", active: true },
      { id: "TN03", code: "QUAY_LAI", name: "Tiếp nhận nhân sự cũ quay lại làm việc", active: true },
      { id: "TN04", code: "THUC_TAP_SINH", name: "Tiếp nhận từ chương trình thực tập sinh", active: true }
    ],
    ly_do_bo_nhiem: [
      { id: "BN01", code: "QL_MOI", name: "Bổ nhiệm cán bộ quản lý mới", active: true },
      { id: "BN02", code: "THANG_CHUC", name: "Thăng chức theo kết quả đánh giá năng lực", active: true },
      { id: "BN03", code: "KIEM_NHIEM", name: "Bổ nhiệm kiêm nhiệm phụ trách nhóm", active: true },
      { id: "BN04", code: "CHINH_THUC_QL", name: "Bổ nhiệm chính thức sau thời gian giao quyền", active: true }
    ],
    ly_do_mien_nhiem: [
      { id: "MN01", code: "NGUYEN_VONG_MN", name: "Miễn nhiệm theo nguyện vọng cá nhân", active: true },
      { id: "MN02", code: "TAI_CAU_TRUC", name: "Tái cấu trúc sơ đồ tổ chức", active: true },
      { id: "MN03", code: "KHONG_DAT_KPI", name: "Không đáp ứng KPI vị trí quản lý", active: true },
      { id: "MN04", code: "CHUYEN_CHUYEN_GIA", name: "Chuyển sang vai trò chuyên gia độc lập", active: true }
    ],
    ly_do_cham_dut_hdld: [
      { id: "CD01", code: "NV_XIN_NGHI", name: "Người lao động đơn phương xin nghỉ việc", active: true },
      { id: "CD02", code: "THOA_THUAN", name: "Thỏa thuận chấm dứt hợp đồng lao động", active: true },
      { id: "CD03", code: "HET_HAN_HD", name: "Hết hạn hợp đồng lao động không gia hạn", active: true },
      { id: "CD04", code: "KHONG_DAT_TV", name: "Không đạt yêu cầu trong thời gian thử việc", active: true },
      { id: "CD05", code: "THAY_DOI_CO_CAU", name: "Chấm dứt do tái cơ cấu vị trí công việc", active: true }
    ],
    chinh_sach_cham_cong: [
      { id: "CSCC01", code: "VAN_PHONG", name: "Văn phòng", active: true, description: "Giờ hành chính thứ 2 – thứ 6, sáng thứ 7.", week: [null, "CA01", "CA01", "CA01", "CA01", "CA01", "CA02"], graceLate: 5, graceEarly: 5, lateMode: "ghi-nhan", fullPct: 75, halfPct: 40, chuyenCan: { enabled: true, amount: 500000, maxTimes: 3, maxMinutes: 30 }, standard: "lich-ca", standardDays: 26, compLeave: true, requireProject: false, sources: ["may", "app", "qr"] },
      { id: "CSCC02", code: "NHA_MAY_3_CA", name: "Nhà máy 3 ca", active: true, description: "Xoay ca sáng – chiều – đêm theo tuần, thứ 2 – thứ 7.", week: [null, "CA03", "CA03", "CA03", "CA03", "CA03", "CA03"], rotation: { shifts: ["CA03", "CA04", "CA05"], period: "week" }, graceLate: 5, graceEarly: 5, lateMode: "ghi-nhan", fullPct: 75, halfPct: 40, chuyenCan: { enabled: true, amount: 400000, maxTimes: 2, maxMinutes: 20 }, standard: "lich-ca", standardDays: 26, compLeave: true, requireProject: false, sources: ["may", "qr"] },
      { id: "CSCC03", code: "CONG_TRUONG", name: "Công trường", active: true, description: "Đội thi công làm thứ 2 – thứ 7 tại công trình, mỗi ngày công gắn công trình.", week: [null, "CA06", "CA06", "CA06", "CA06", "CA06", "CA06"], graceLate: 10, graceEarly: 10, lateMode: "ghi-nhan", fullPct: 75, halfPct: 40, chuyenCan: { enabled: false, amount: 0, maxTimes: 0, maxMinutes: 0 }, standard: "lich-ca", standardDays: 26, compLeave: false, requireProject: true, sources: ["qr", "app"] }
    ],
    cong_trinh: [
      { id: "CT01", code: "NMBN-GD2", name: "Mở rộng Nhà máy Bắc Ninh – giai đoạn 2", active: true, address: "Khu công nghiệp tại tỉnh Bắc Ninh", managerId: "E033", from: "2026-08-01", to: "2027-03-31", status: "dang-thi-cong" },
      { id: "CT02", code: "VPHCM-CT", name: "Cải tạo văn phòng Chi nhánh TP. Hồ Chí Minh", active: true, address: "Khu văn phòng Quận 3, TP. Hồ Chí Minh", managerId: "E033", from: "2026-11-15", to: "2027-01-20", status: "dang-thi-cong" },
      { id: "CT03", code: "KHO-HY", name: "Kho lạnh Hưng Yên", active: true, address: "Khu công nghiệp tại tỉnh Hưng Yên", managerId: "E033", from: "2027-02-01", to: "2027-09-30", status: "tam-dung" }
    ],
    diem_cham_cong: [
      { id: "DCC01", code: "FACE-VPHN", name: "Máy FaceID – Văn phòng Hà Nội", active: true, type: "may", workplaceId: "NLV01" },
      { id: "DCC02", code: "VT-CNHCM", name: "Máy vân tay – Chi nhánh TP. HCM", active: true, type: "may", workplaceId: "NLV02" },
      { id: "DCC03", code: "FACE-NMBN", name: "Máy FaceID – Cổng Nhà máy Bắc Ninh", active: true, type: "may", workplaceId: "NLV03" },
      { id: "DCC04", code: "QR-CT01", name: "QR cổng công trường Nhà máy Bắc Ninh GĐ2", active: true, type: "qr", workplaceId: "NLV03", projectId: "CT01" },
      { id: "DCC05", code: "GPS-CT02", name: "Vùng GPS công trình Văn phòng TP. HCM", active: true, type: "gps", workplaceId: "NLV02", projectId: "CT02", radius: 150 },
      { id: "DCC06", code: "QR-VPHN", name: "QR lễ tân – Văn phòng Hà Nội", active: true, type: "qr", workplaceId: "NLV01" },
      { id: "DCC07", code: "APP-GPS", name: "App chấm công – GPS khách hàng", active: true, type: "gps", radius: 300 }
    ],
    khoi_luong: [
      { id: "KL01", code: "VP", name: "Văn phòng", active: true, departmentIds: ["PB01", "PB02", "PB03", "PB04", "PB06", "PB07"], approvalFlow: [{ label: "Kế toán trưởng kiểm tra", employeeId: "E007" }, { label: "Giám đốc duyệt", employeeId: "E002" }] },
      { id: "KL02", code: "NM", name: "Nhà máy", active: true, departmentIds: ["PB05"], approvalFlow: [{ label: "Quản đốc xác nhận", employeeId: "E017" }, { label: "Kế toán trưởng kiểm tra", employeeId: "E007" }, { label: "Giám đốc duyệt", employeeId: "E002" }] },
      { id: "KL03", code: "CT", name: "Công trường", active: true, departmentIds: ["PB08"], approvalFlow: [{ label: "Chỉ huy trưởng xác nhận", employeeId: "E033" }, { label: "Kế toán trưởng kiểm tra", employeeId: "E007" }, { label: "Giám đốc duyệt", employeeId: "E002" }] }
    ],
    ky_hieu_cong: [
      { id: "KHC01", code: "X", name: "Đi làm đủ ca", active: true, color: "#13864F", paidPct: 100, group: "di-lam" },
      { id: "KHC02", code: "X/2", name: "Làm nửa ca", active: true, color: "#13864F", paidPct: 50, group: "di-lam" },
      { id: "KHC03", code: "P", name: "Nghỉ phép năm", active: true, color: "#0A74BB", paidPct: 100, group: "nghi-co-luong" },
      { id: "KHC04", code: "NB", name: "Nghỉ bù", active: true, color: "#0A74BB", paidPct: 100, group: "nghi-co-luong" },
      { id: "KHC05", code: "R", name: "Việc riêng có lương", active: true, color: "#0A74BB", paidPct: 100, group: "nghi-co-luong" },
      { id: "KHC06", code: "KL", name: "Nghỉ không lương", active: true, color: "#DB3543", paidPct: 0, group: "nghi-khong-luong" },
      { id: "KHC07", code: "Ô", name: "Ốm hưởng BHXH", active: true, color: "#7952B3", paidPct: 0, group: "bhxh" },
      { id: "KHC08", code: "TS", name: "Thai sản, chế độ BHXH", active: true, color: "#7952B3", paidPct: 0, group: "bhxh" },
      { id: "KHC09", code: "CT", name: "Công tác", active: true, color: "#0685D6", paidPct: 100, group: "di-lam" },
      { id: "KHC10", code: "L", name: "Nghỉ lễ, Tết", active: true, color: "#BD7600", paidPct: 100, group: "nghi-co-luong" },
      { id: "KHC11", code: "NV", name: "Ngừng việc", active: true, color: "#5B6573", paidPct: 100, group: "khac" },
      { id: "KHC12", code: "V", name: "Vắng không lý do", active: true, color: "#DB3543", paidPct: 0, group: "nghi-khong-luong" },
      { id: "KHC13", code: "?", name: "Thiếu giờ vào hoặc ra", active: true, color: "#BD7600", paidPct: 0, group: "khac" },
      { id: "KHC14", code: "CĐ", name: "Làm theo chế độ giảm giờ", active: true, color: "#7952B3", paidPct: 100, group: "di-lam" }
    ]
  },
  employees: [
    { id: "E001", code: "NV001", name: "Phạm Minh Anh", gender: "Nữ", dob: "1990-05-14", phone: "0912340101", email: "anh.pm@demo.aceo.vn", departmentId: "PB02", positionId: "VT02", titleId: "CV03", workplaceId: "NLV01", laborTypeId: "LLD01", educationId: "TDHV01", managerId: "E002", startDate: "2021-03-01", status: "chinh-thuc", leaveQuota: 7.5, taxCode: "8000007919", bhxhNo: "0100065537", bankName: "BIDV", bankAccount: "0000000104729", commit08: false, dependents: [{ id: "NPT-E001-1", name: "Nguyễn Minh Khang", relation: "con", dob: "2018-04-12", idNo: "000000382695", taxCode: "", from: "2026-01", to: "" }], avatarColor: "#2563EB" },
    { id: "E002", code: "NV002", name: "Nguyễn Hoàng Minh", gender: "Nam", dob: "1982-11-20", phone: "0912340102", email: "minh.nh@demo.aceo.vn", departmentId: "PB01", positionId: "VT01", titleId: "CV01", workplaceId: "NLV01", laborTypeId: "LLD01", educationId: "TDHV01", managerId: null, startDate: "2019-01-10", status: "chinh-thuc", leaveQuota: 10, taxCode: "8000015838", bhxhNo: "0100131074", bankName: "Techcombank", bankAccount: "0000000209458", commit08: false, dependents: [{ id: "NPT-E002-1", name: "Nguyễn Hoàng Bảo Ngọc", relation: "con", dob: "2012-09-03", idNo: "000000765390", taxCode: "", from: "2026-01", to: "" }, { id: "NPT-E002-2", name: "Nguyễn Hoàng Nam Khánh", relation: "con", dob: "2016-01-22", idNo: "000000777735", taxCode: "", from: "2026-01", to: "" }], avatarColor: "#1E40AF" },
    { id: "E003", code: "NV003", name: "Trần Thị Thanh Hà", gender: "Nữ", dob: "1985-08-03", phone: "0912340103", email: "ha.ttt@demo.aceo.vn", departmentId: "PB01", positionId: "VT01", titleId: "CV02", workplaceId: "NLV01", laborTypeId: "LLD01", educationId: "TDHV01", managerId: "E002", startDate: "2019-06-15", status: "chinh-thuc", leaveQuota: 9, taxCode: "8000023757", bhxhNo: "0100196611", bankName: "VietinBank", bankAccount: "0000000314187", commit08: false, dependents: [{ id: "NPT-E003-1", name: "Lê Gia Hân", relation: "con", dob: "2015-06-30", idNo: "000001148085", taxCode: "", from: "2026-01", to: "" }], avatarColor: "#7C3AED" },
    { id: "E004", code: "NV004", name: "Lê Quốc Bảo", gender: "Nam", dob: "1995-02-18", phone: "0912340104", email: "bao.lq@demo.aceo.vn", departmentId: "PB02", positionId: "VT02", titleId: "CV06", workplaceId: "NLV01", laborTypeId: "LLD01", educationId: "TDHV02", managerId: "E001", startDate: "2023-04-10", status: "chinh-thuc", leaveQuota: 6, compLeaveHours: 8, taxCode: "8000031676", bhxhNo: "0100262148", bankName: "MB Bank", bankAccount: "0000000418916", commit08: false, dependents: [], avatarColor: "#0891B2" },
    { id: "E005", code: "NV005", name: "Đỗ Thị Thu Trang", gender: "Nữ", dob: "1996-09-25", phone: "0912340105", email: "trang.dtt@demo.aceo.vn", departmentId: "PB02", positionId: "VT03", titleId: "CV06", workplaceId: "NLV01", laborTypeId: "LLD01", educationId: "TDHV02", managerId: "E001", startDate: "2024-02-15", status: "chinh-thuc", leaveQuota: 5.5, taxCode: "8000039595", bhxhNo: "0100327685", bankName: "ACB", bankAccount: "0000000523645", commit08: false, dependents: [], avatarColor: "#DB2777" },
    { id: "E006", code: "NV006", name: "Vũ Thị Ngọc Lan", gender: "Nữ", dob: "1999-07-12", phone: "0912340106", email: "lan.vtn@demo.aceo.vn", departmentId: "PB02", positionId: "VT03", titleId: "CV06", workplaceId: "NLV02", laborTypeId: "LLD03", educationId: "TDHV02", managerId: "E001", startDate: "2026-11-16", status: "thu-viec", leaveQuota: 0, taxCode: "8000047514", bhxhNo: "0100393222", bankName: "Vietcombank", bankAccount: "0000000628374", commit08: false, dependents: [], avatarColor: "#EC4899" },
    { id: "E007", code: "NV007", name: "Hoàng Thị Kim Dung", gender: "Nữ", dob: "1986-04-09", phone: "0912340107", email: "dung.htk@demo.aceo.vn", departmentId: "PB03", positionId: "VT04", titleId: "CV03", workplaceId: "NLV01", laborTypeId: "LLD01", educationId: "TDHV02", managerId: "E002", startDate: "2020-05-04", status: "chinh-thuc", leaveQuota: 8, taxCode: "8000055433", bhxhNo: "0100458759", bankName: "BIDV", bankAccount: "0000000733103", commit08: false, dependents: [{ id: "NPT-E007-1", name: "Phạm Đức Minh", relation: "con", dob: "2019-11-08", idNo: "000002678865", taxCode: "", from: "2026-01", to: "" }], avatarColor: "#059669" },
    { id: "E008", code: "NV008", name: "Bùi Đức Thắng", gender: "Nam", dob: "1991-12-01", phone: "0912340108", email: "thang.bd@demo.aceo.vn", departmentId: "PB03", positionId: "VT04", titleId: "CV04", workplaceId: "NLV01", laborTypeId: "LLD01", educationId: "TDHV02", managerId: "E007", startDate: "2021-09-06", status: "chinh-thuc", leaveQuota: 6.5, compLeaveHours: 12, taxCode: "8000063352", bhxhNo: "0100524296", bankName: "Techcombank", bankAccount: "0000000837832", commit08: false, dependents: [], avatarColor: "#0D9488" },
    { id: "E009", code: "NV009", name: "Nguyễn Thị Phương Thảo", gender: "Nữ", dob: "1994-06-22", phone: "0912340109", email: "thao.ntp@demo.aceo.vn", departmentId: "PB03", positionId: "VT05", titleId: "CV06", workplaceId: "NLV01", laborTypeId: "LLD01", educationId: "TDHV02", managerId: "E007", startDate: "2023-07-03", status: "chinh-thuc", leaveQuota: 4, taxCode: "8000071271", bhxhNo: "0100589833", bankName: "VietinBank", bankAccount: "0000000942561", commit08: false, dependents: [], avatarColor: "#10B981" },
    { id: "E010", code: "NV010", name: "Đặng Văn Hải", gender: "Nam", dob: "1995-10-15", phone: "0912340110", email: "hai.dv@demo.aceo.vn", departmentId: "PB03", positionId: "VT05", titleId: "CV06", workplaceId: "NLV02", laborTypeId: "LLD01", educationId: "TDHV02", managerId: "E007", startDate: "2024-05-06", status: "chinh-thuc", leaveQuota: 3.5, taxCode: "8000079190", bhxhNo: "0100655370", bankName: "MB Bank", bankAccount: "0000001047290", commit08: false, dependents: [], avatarColor: "#14B8A6" },
    { id: "E011", code: "NV011", name: "Phan Quang Huy", gender: "Nam", dob: "1987-03-27", phone: "0912340111", email: "huy.pq@demo.aceo.vn", departmentId: "PB04", positionId: "VT06", titleId: "CV03", workplaceId: "NLV01", laborTypeId: "LLD01", educationId: "TDHV02", managerId: "E002", startDate: "2020-08-10", status: "chinh-thuc", leaveQuota: 7, taxCode: "8000087109", bhxhNo: "0100720907", bankName: "ACB", bankAccount: "0000001152019", commit08: false, dependents: [], avatarColor: "#D97706" },
    { id: "E012", code: "NV012", name: "Trịnh Thị Mai Hương", gender: "Nữ", dob: "1990-11-08", phone: "0912340112", email: "huong.ttm@demo.aceo.vn", departmentId: "PB04", positionId: "VT06", titleId: "CV04", workplaceId: "NLV02", laborTypeId: "LLD01", educationId: "TDHV02", managerId: "E011", startDate: "2021-10-01", status: "chinh-thuc", leaveQuota: 8.5, taxCode: "8000095028", bhxhNo: "0100786444", bankName: "Vietcombank", bankAccount: "0000001256748", commit08: false, dependents: [{ id: "NPT-E012-1", name: "Trịnh Văn Lợi", relation: "cha-me", dob: "1958-02-14", idNo: "000004592340", taxCode: "", from: "2026-01", to: "" }], avatarColor: "#EA580C" },
    { id: "E013", code: "NV013", name: "Ngô Tuấn Kiệt", gender: "Nam", dob: "1993-01-19", phone: "0912340113", email: "kiet.nt@demo.aceo.vn", departmentId: "PB04", positionId: "VT06", titleId: "CV05", workplaceId: "NLV01", laborTypeId: "LLD01", educationId: "TDHV02", managerId: "E011", startDate: "2022-06-01", status: "chinh-thuc", leaveQuota: 5, taxCode: "8000102947", bhxhNo: "0100851981", bankName: "BIDV", bankAccount: "0000001361477", commit08: false, dependents: [], avatarColor: "#F59E0B" },
    { id: "E014", code: "NV014", name: "Lương Thị Khánh Linh", gender: "Nữ", dob: "1997-04-30", phone: "0912340114", email: "linh.ltk@demo.aceo.vn", departmentId: "PB04", positionId: "VT06", titleId: "CV06", workplaceId: "NLV01", laborTypeId: "LLD01", educationId: "TDHV02", managerId: "E011", startDate: "2024-10-26", status: "chinh-thuc", leaveQuota: 4.5, taxCode: "8000110866", bhxhNo: "0100917518", bankName: "Techcombank", bankAccount: "0000001466206", commit08: false, dependents: [], avatarColor: "#E11D48" },
    { id: "E015", code: "NV015", name: "Võ Minh Trí", gender: "Nam", dob: "1998-08-14", phone: "0912340115", email: "tri.vm@demo.aceo.vn", departmentId: "PB04", positionId: "VT06", titleId: "CV06", workplaceId: "NLV02", laborTypeId: "LLD03", educationId: "TDHV02", managerId: "E011", startDate: "2026-11-23", status: "thu-viec", leaveQuota: 0, taxCode: "", bhxhNo: "0100983055", bankName: "VietinBank", bankAccount: "0000001570935", commit08: false, dependents: [], avatarColor: "#F97316" },
    { id: "E016", code: "NV016", name: "Đinh Gia Hân", gender: "Nữ", dob: "1996-05-05", phone: "0912340116", email: "han.dg@demo.aceo.vn", departmentId: "PB04", positionId: "VT06", titleId: "CV06", workplaceId: "NLV02", laborTypeId: "LLD01", educationId: "TDHV02", managerId: "E011", startDate: "2023-03-01", status: "nghi-viec", leaveQuota: 0, taxCode: "8000126704", bhxhNo: "0101048592", bankName: "MB Bank", bankAccount: "0000001675664", commit08: false, dependents: [], avatarColor: "#64748B" },
    { id: "E017", code: "NV017", name: "Dương Văn Hùng", gender: "Nam", dob: "1984-07-17", phone: "0912340117", email: "hung.dv@demo.aceo.vn", departmentId: "PB05", positionId: "VT07", titleId: "CV03", workplaceId: "NLV03", laborTypeId: "LLD01", educationId: "TDHV02", managerId: "E002", startDate: "2020-02-03", status: "chinh-thuc", leaveQuota: 9, taxCode: "8000134623", bhxhNo: "0101114129", bankName: "ACB", bankAccount: "0000001780393", commit08: false, dependents: [{ id: "NPT-E017-1", name: "Dương Thị Mai", relation: "vo-chong", dob: "1987-05-19", idNo: "000006505815", taxCode: "", from: "2026-01", to: "" }, { id: "NPT-E017-2", name: "Dương Bảo An", relation: "con", dob: "2014-08-25", idNo: "000006518160", taxCode: "", from: "2026-01", to: "" }], avatarColor: "#4F46E5" },
    { id: "E018", code: "NV018", name: "Lý Thành Công", gender: "Nam", dob: "1989-09-11", phone: "0912340118", email: "cong.lt@demo.aceo.vn", departmentId: "PB05", positionId: "VT07", titleId: "CV04", workplaceId: "NLV03", laborTypeId: "LLD01", educationId: "TDHV02", managerId: "E017", startDate: "2021-04-12", status: "chinh-thuc", leaveQuota: 6, taxCode: "8000142542", bhxhNo: "0101179666", bankName: "Vietcombank", bankAccount: "0000001885122", commit08: false, dependents: [], avatarColor: "#6366F1" },
    { id: "E019", code: "NV019", name: "Chu Văn Tùng", gender: "Nam", dob: "1992-03-08", phone: "0912340119", email: "tung.cv@demo.aceo.vn", departmentId: "PB05", positionId: "VT07", titleId: "CV05", workplaceId: "NLV03", laborTypeId: "LLD01", educationId: "TDHV03", managerId: "E017", startDate: "2022-01-10", status: "chinh-thuc", leaveQuota: 5, compLeaveHours: 16, taxCode: "8000150461", bhxhNo: "0101245203", bankName: "BIDV", bankAccount: "0000001989851", commit08: false, dependents: [{ id: "NPT-E019-1", name: "Chu Gia Bảo", relation: "con", dob: "2020-12-01", idNo: "000007271205", taxCode: "", from: "2026-01", to: "" }], avatarColor: "#3B82F6" },
    { id: "E020", code: "NV020", name: "Mai Thị Hồng Nhung", gender: "Nữ", dob: "1995-12-24", phone: "0912340120", email: "nhung.mth@demo.aceo.vn", departmentId: "PB05", positionId: "VT08", titleId: "CV06", workplaceId: "NLV03", laborTypeId: "LLD01", educationId: "TDHV03", managerId: "E017", startDate: "2023-08-01", status: "chinh-thuc", leaveQuota: 7, compLeaveHours: 4, taxCode: "8000158380", bhxhNo: "0101310740", bankName: "Techcombank", bankAccount: "0000002094580", commit08: false, dependents: [], avatarColor: "#8B5CF6" },
    { id: "E021", code: "NV021", name: "Hà Quốc Cường", gender: "Nam", dob: "1994-06-06", phone: "0912340121", email: "cuong.hq@demo.aceo.vn", departmentId: "PB05", positionId: "VT07", titleId: "CV06", workplaceId: "NLV03", laborTypeId: "LLD01", educationId: "TDHV04", managerId: "E017", startDate: "2025-11-05", status: "chinh-thuc", leaveQuota: 4, taxCode: "8000166299", bhxhNo: "0101376277", bankName: "VietinBank", bankAccount: "0000002199309", commit08: false, dependents: [], avatarColor: "#0284C7" },
    { id: "E022", code: "NV022", name: "Tạ Thị Bích Ngọc", gender: "Nữ", dob: "1997-10-02", phone: "0912340122", email: "ngoc.ttb@demo.aceo.vn", departmentId: "PB05", positionId: "VT08", titleId: "CV06", workplaceId: "NLV03", laborTypeId: "LLD01", educationId: "TDHV03", managerId: "E017", startDate: "2024-09-09", status: "chinh-thuc", leaveQuota: 6, taxCode: "8000174218", bhxhNo: "0101441814", bankName: "MB Bank", bankAccount: "0000002304038", commit08: false, dependents: [], avatarColor: "#A855F7" },
    { id: "E023", code: "NV023", name: "Phùng Đức Mạnh", gender: "Nam", dob: "1999-01-29", phone: "0912340123", email: "manh.pd@demo.aceo.vn", departmentId: "PB05", positionId: "VT07", titleId: "CV06", workplaceId: "NLV03", laborTypeId: "LLD03", educationId: "TDHV03", managerId: "E017", startDate: "2026-11-16", status: "thu-viec", leaveQuota: 0, taxCode: "8000182137", bhxhNo: "0101507351", bankName: "ACB", bankAccount: "0000002408767", commit08: false, dependents: [], avatarColor: "#0EA5E9" },
    { id: "E024", code: "NV024", name: "Cao Xuân Trường", gender: "Nam", dob: "1988-05-21", phone: "0912340124", email: "truong.cx@demo.aceo.vn", departmentId: "PB06", positionId: "VT09", titleId: "CV03", workplaceId: "NLV03", laborTypeId: "LLD01", educationId: "TDHV02", managerId: "E002", startDate: "2020-11-02", status: "chinh-thuc", leaveQuota: 8, taxCode: "8000190056", bhxhNo: "0101572888", bankName: "Vietcombank", bankAccount: "0000002513496", commit08: false, dependents: [], avatarColor: "#16A34A" },
    { id: "E025", code: "NV025", name: "Tô Văn Nam", gender: "Nam", dob: "1993-08-16", phone: "0912340125", email: "nam.tv@demo.aceo.vn", departmentId: "PB06", positionId: "VT09", titleId: "CV05", workplaceId: "NLV03", laborTypeId: "LLD01", educationId: "TDHV03", managerId: "E024", startDate: "2022-05-09", status: "chinh-thuc", leaveQuota: 5.5, taxCode: "8000197975", bhxhNo: "0101638425", bankName: "BIDV", bankAccount: "0000002618225", commit08: false, dependents: [], avatarColor: "#22C55E" },
    { id: "E026", code: "NV026", name: "Lâm Thị Yến Nhi", gender: "Nữ", dob: "1996-02-11", phone: "0912340126", email: "nhi.lty@demo.aceo.vn", departmentId: "PB06", positionId: "VT09", titleId: "CV06", workplaceId: "NLV02", laborTypeId: "LLD01", educationId: "TDHV02", managerId: "E024", startDate: "2024-03-04", status: "chinh-thuc", leaveQuota: 6.5, taxCode: "8000205894", bhxhNo: "0101703962", bankName: "Techcombank", bankAccount: "0000002722954", commit08: false, dependents: [], avatarColor: "#84CC16" },
    { id: "E027", code: "NV027", name: "Đoàn Minh Khôi", gender: "Nam", dob: "1995-07-04", phone: "0912340127", email: "khoi.dm@demo.aceo.vn", departmentId: "PB06", positionId: "VT09", titleId: "CV06", workplaceId: "NLV03", laborTypeId: "LLD01", educationId: "TDHV04", managerId: "E024", startDate: "2023-06-12", status: "nghi-viec", leaveQuota: 0, taxCode: "8000213813", bhxhNo: "0101769499", bankName: "VietinBank", bankAccount: "0000002827683", commit08: false, dependents: [], avatarColor: "#475569" },
    { id: "E028", code: "NV028", name: "Trương Nhật Quang", gender: "Nam", dob: "1988-10-13", phone: "0912340128", email: "quang.tn@demo.aceo.vn", departmentId: "PB07", positionId: "VT10", titleId: "CV03", workplaceId: "NLV01", laborTypeId: "LLD01", educationId: "TDHV01", managerId: "E002", startDate: "2020-09-14", status: "chinh-thuc", leaveQuota: 9.5, taxCode: "8000221732", bhxhNo: "0101835036", bankName: "MB Bank", bankAccount: "0000002932412", commit08: false, dependents: [], avatarColor: "#2563EB" },
    { id: "E029", code: "NV029", name: "Nguyễn Hải Đăng", gender: "Nam", dob: "1992-04-28", phone: "0912340129", email: "dang.nh@demo.aceo.vn", departmentId: "PB07", positionId: "VT10", titleId: "CV05", workplaceId: "NLV01", laborTypeId: "LLD01", educationId: "TDHV02", managerId: "E028", startDate: "2022-03-07", status: "chinh-thuc", leaveQuota: 7, taxCode: "8000229651", bhxhNo: "0101900573", bankName: "ACB", bankAccount: "0000003037141", commit08: false, dependents: [], avatarColor: "#1D4ED8" },
    { id: "E030", code: "NV030", name: "Lê Thị Cẩm Tú", gender: "Nữ", dob: "1996-11-19", phone: "0912340130", email: "tu.ltc@demo.aceo.vn", departmentId: "PB07", positionId: "VT10", titleId: "CV06", workplaceId: "NLV01", laborTypeId: "LLD01", educationId: "TDHV02", managerId: "E028", startDate: "2024-01-08", status: "chinh-thuc", leaveQuota: 6, taxCode: "8000237570", bhxhNo: "0101966110", bankName: "Vietcombank", bankAccount: "0000003141870", commit08: false, dependents: [], avatarColor: "#7C3AED" },
    { id: "E031", code: "NV031", name: "Phạm Tiến Đạt", gender: "Nam", dob: "1998-03-15", phone: "0912340131", email: "dat.pt@demo.aceo.vn", departmentId: "PB07", positionId: "VT10", titleId: "CV06", workplaceId: "NLV01", laborTypeId: "LLD01", educationId: "TDHV02", managerId: "E028", startDate: "2026-03-02", status: "chinh-thuc", leaveQuota: 5, taxCode: "8000245489", bhxhNo: "0102031647", bankName: "BIDV", bankAccount: "0000003246599", commit08: false, dependents: [], avatarColor: "#0369A1" },
    { id: "E032", code: "NV032", name: "Trần Bảo Châu", gender: "Nữ", dob: "2000-06-27", phone: "0912340132", email: "chau.tb@demo.aceo.vn", departmentId: "PB07", positionId: "VT10", titleId: "CV06", workplaceId: "NLV01", laborTypeId: "LLD03", educationId: "TDHV02", managerId: "E028", startDate: "2026-10-19", status: "thu-viec", leaveQuota: 0, taxCode: "8000253408", bhxhNo: "0102097184", bankName: "Techcombank", bankAccount: "0000003351328", commit08: false, dependents: [], avatarColor: "#9333EA" },
    { id: "E033", code: "NV033", name: "Hoàng Văn Thắng", gender: "Nam", dob: "1984-04-09", phone: "0912340133", email: "thang.hv@demo.aceo.vn", departmentId: "PB08", positionId: "VT11", titleId: "CV05", workplaceId: "NLV03", laborTypeId: "LLD01", educationId: "TDHV03", managerId: "E002", startDate: "2023-05-15", status: "chinh-thuc", leaveQuota: 9, taxCode: "8000261327", bhxhNo: "0102162721", bankName: "VietinBank", bankAccount: "0000003456057", commit08: false, dependents: [{ id: "NPT-E033-1", name: "Hoàng Thị Lan", relation: "vo-chong", dob: "1986-10-02", idNo: "000012628935", taxCode: "", from: "2026-01", to: "" }, { id: "NPT-E033-2", name: "Hoàng Minh Đức", relation: "con", dob: "2011-03-17", idNo: "000012641280", taxCode: "", from: "2026-01", to: "" }], avatarColor: "#B45309" },
    { id: "E034", code: "NV034", name: "Lò Văn Sáng", gender: "Nam", dob: "1993-07-21", phone: "0912340134", email: "sang.lv@demo.aceo.vn", departmentId: "PB08", positionId: "VT12", titleId: "CV06", workplaceId: "NLV03", laborTypeId: "LLD04", educationId: "TDHV05", managerId: "E033", startDate: "2026-08-03", status: "chinh-thuc", leaveQuota: 0, taxCode: "8000269246", bhxhNo: "0102228258", bankName: "MB Bank", bankAccount: "0000003560786", commit08: false, dependents: [], avatarColor: "#0F766E" },
    { id: "E035", code: "NV035", name: "Đinh Thị Hoa", gender: "Nữ", dob: "1990-12-02", phone: "0912340135", email: "hoa.dt@demo.aceo.vn", departmentId: "PB08", positionId: "VT12", titleId: "CV06", workplaceId: "NLV03", laborTypeId: "LLD04", educationId: "TDHV05", managerId: "E033", startDate: "2026-08-03", status: "chinh-thuc", leaveQuota: 0, taxCode: "", bhxhNo: "0102293795", bankName: "ACB", bankAccount: "0000003665515", commit08: false, dependents: [], avatarColor: "#BE185D" },
    { id: "E036", code: "NV036", name: "Bùi Văn Hùng", gender: "Nam", dob: "1988-03-30", phone: "0912340136", email: "hung.bv@demo.aceo.vn", departmentId: "PB08", positionId: "VT12", titleId: "CV06", workplaceId: "NLV03", laborTypeId: "LLD04", educationId: "TDHV04", managerId: "E033", startDate: "2026-09-07", status: "chinh-thuc", leaveQuota: 0, taxCode: "8000285084", bhxhNo: "0102359332", bankName: "", bankAccount: "", commit08: false, dependents: [], avatarColor: "#4338CA" },
    { id: "E037", code: "NV037", name: "Mai Văn Tuấn", gender: "Nam", dob: "1995-10-14", phone: "0912340137", email: "tuan.mv@demo.aceo.vn", departmentId: "PB08", positionId: "VT12", titleId: "CV06", workplaceId: "NLV03", laborTypeId: "LLD04", educationId: "TDHV04", managerId: "E033", startDate: "2026-10-05", status: "chinh-thuc", leaveQuota: 0, taxCode: "8000293003", bhxhNo: "0102424869", bankName: "BIDV", bankAccount: "0000003874973", commit08: false, dependents: [], avatarColor: "#15803D" }
  ],
  contracts: [
    { id: "HD001", code: "HĐ-2023-001", employeeId: "E001", typeId: "LHD05", startDate: "2023-03-01", endDate: null, salaryFormId: "HTL02", gradeId: "NBL02", baseSalary: 28000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC03", amount: 500000 }, { typeId: "PC04", amount: 2500000 }], signedDate: "2023-02-27", status: "hieu-luc", kpiTarget: 5000000 },
    { id: "HD002", code: "HĐ-2021-002", employeeId: "E002", typeId: "LHD05", startDate: "2021-01-10", endDate: null, salaryFormId: "HTL02", gradeId: "NBL03", baseSalary: 55000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC03", amount: 1000000 }, { typeId: "PC04", amount: 5000000 }], signedDate: "2021-01-08", status: "hieu-luc", kpiTarget: 10000000 },
    { id: "HD003", code: "HĐ-2021-003", employeeId: "E003", typeId: "LHD05", startDate: "2021-06-15", endDate: null, salaryFormId: "HTL02", gradeId: "NBL03", baseSalary: 42000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC03", amount: 800000 }, { typeId: "PC04", amount: 4000000 }], signedDate: "2021-06-12", status: "hieu-luc", kpiTarget: 8000000 },
    { id: "HD004", code: "HĐ-2025-004", employeeId: "E004", typeId: "LHD03", startDate: "2025-06-10", endDate: "2027-06-09", salaryFormId: "HTL01", gradeId: "NBL05", baseSalary: 15000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC02", amount: 500000 }], signedDate: "2025-06-06", status: "hieu-luc" },
    { id: "HD005", code: "HĐ-2025-005", employeeId: "E005", typeId: "LHD03", startDate: "2025-04-15", endDate: "2027-04-14", salaryFormId: "HTL01", gradeId: "NBL05", baseSalary: 14000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC03", amount: 300000 }], signedDate: "2025-04-11", status: "hieu-luc", appendices: [{ id: "PL-HD005-01", code: "PL-HĐ-2025-005-01", effectiveDate: "2026-11-16", baseSalary: 15500000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC03", amount: 300000 }], gradeId: "NBL06", signedDate: "2026-11-12", status: "hieu-luc", note: "Điều chỉnh lương sau đánh giá năng lực kỳ 2/2026" }] },
    { id: "HD006", code: "HĐ-2026-006", employeeId: "E006", typeId: "LHD01", startDate: "2026-11-16", endDate: "2027-01-15", salaryFormId: "HTL01", gradeId: "NBL04", baseSalary: 10500000, allowances: [{ typeId: "PC01", amount: 730000 }], signedDate: "2026-11-16", status: "hieu-luc" },
    { id: "HD007", code: "HĐ-2022-007", employeeId: "E007", typeId: "LHD05", startDate: "2022-05-04", endDate: null, salaryFormId: "HTL02", gradeId: "NBL02", baseSalary: 32000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC03", amount: 500000 }, { typeId: "PC04", amount: 3000000 }], signedDate: "2022-05-02", status: "hieu-luc", kpiTarget: 5000000 },
    { id: "HD008", code: "HĐ-2023-008", employeeId: "E008", typeId: "LHD05", startDate: "2023-09-06", endDate: null, salaryFormId: "HTL02", gradeId: "NBL01", baseSalary: 22000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC04", amount: 1500000 }], signedDate: "2023-09-04", status: "hieu-luc" },
    { id: "HD009", code: "HĐ-2025-009", employeeId: "E009", typeId: "LHD03", startDate: "2025-09-03", endDate: "2027-09-02", salaryFormId: "HTL01", gradeId: "NBL05", baseSalary: 14500000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC02", amount: 500000 }], signedDate: "2025-09-01", status: "hieu-luc" },
    { id: "HD010", code: "HĐ-2025-010", employeeId: "E010", typeId: "LHD03", startDate: "2025-07-06", endDate: "2027-07-05", salaryFormId: "HTL01", gradeId: "NBL05", baseSalary: 15000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC02", amount: 500000 }], signedDate: "2025-07-04", status: "hieu-luc" },
    { id: "HD011", code: "HĐ-2022-011", employeeId: "E011", typeId: "LHD05", startDate: "2022-08-10", endDate: null, salaryFormId: "HTL03", gradeId: "NBL02", baseSalary: 30000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC02", amount: 1000000 }, { typeId: "PC03", amount: 600000 }, { typeId: "PC04", amount: 2500000 }], signedDate: "2022-08-08", status: "hieu-luc", commissionRate: 0.025 },
    { id: "HD012", code: "HĐ-2023-012", employeeId: "E012", typeId: "LHD05", startDate: "2023-10-01", endDate: null, salaryFormId: "HTL03", gradeId: "NBL01", baseSalary: 23000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC02", amount: 800000 }, { typeId: "PC03", amount: 500000 }, { typeId: "PC04", amount: 1500000 }], signedDate: "2023-09-29", status: "hieu-luc", commissionRate: 0.03 },
    { id: "HD013", code: "HĐ-2024-013", employeeId: "E013", typeId: "LHD04", startDate: "2024-06-01", endDate: "2027-05-31", salaryFormId: "HTL03", gradeId: "NBL06", baseSalary: 18500000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC02", amount: 700000 }, { typeId: "PC03", amount: 400000 }], signedDate: "2024-05-29", status: "hieu-luc", commissionRate: 0.02 },
    { id: "HD014", code: "HĐ-2025-014", employeeId: "E014", typeId: "LHD02", startDate: "2025-12-26", endDate: "2026-12-25", salaryFormId: "HTL03", gradeId: "NBL05", baseSalary: 13500000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC02", amount: 500000 }, { typeId: "PC03", amount: 300000 }], signedDate: "2025-12-23", status: "hieu-luc", commissionRate: 0.02 },
    { id: "HD015", code: "HĐ-2026-015", employeeId: "E015", typeId: "LHD01", startDate: "2026-11-23", endDate: "2027-01-22", salaryFormId: "HTL03", gradeId: "NBL04", baseSalary: 11000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC02", amount: 500000 }], signedDate: "2026-11-23", status: "hieu-luc", commissionRate: 0.015 },
    { id: "HD016", code: "HĐ-2024-016", employeeId: "E016", typeId: "LHD03", startDate: "2024-05-01", endDate: "2026-10-31", salaryFormId: "HTL03", gradeId: "NBL05", baseSalary: 14000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC02", amount: 500000 }], signedDate: "2024-04-28", status: "cham-dut" },
    { id: "HD017", code: "HĐ-2022-017", employeeId: "E017", typeId: "LHD05", startDate: "2022-02-03", endDate: null, salaryFormId: "HTL02", gradeId: "NBL02", baseSalary: 29000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC04", amount: 2500000 }, { typeId: "PC05", amount: 1500000 }], signedDate: "2022-02-01", status: "hieu-luc" },
    { id: "HD018", code: "HĐ-2023-018", employeeId: "E018", typeId: "LHD05", startDate: "2023-04-12", endDate: null, salaryFormId: "HTL02", gradeId: "NBL01", baseSalary: 21000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC04", amount: 1500000 }, { typeId: "PC06", amount: 800000 }], signedDate: "2023-04-10", status: "hieu-luc" },
    { id: "HD019", code: "HĐ-2024-019", employeeId: "E019", typeId: "LHD04", startDate: "2024-03-10", endDate: "2027-03-09", salaryFormId: "HTL04", gradeId: "NBL10", baseSalary: 16500000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC05", amount: 1000000 }, { typeId: "PC06", amount: 800000 }], signedDate: "2024-03-08", status: "hieu-luc", pieceRate: 2600 },
    { id: "HD020", code: "HĐ-2025-020", employeeId: "E020", typeId: "LHD03", startDate: "2025-10-01", endDate: "2027-09-30", salaryFormId: "HTL04", gradeId: "NBL09", baseSalary: 12500000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC05", amount: 800000 }, { typeId: "PC06", amount: 800000 }], signedDate: "2025-09-29", status: "hieu-luc", pieceRate: 2300 },
    { id: "HD021", code: "HĐ-2026-021", employeeId: "E021", typeId: "LHD02", startDate: "2026-01-05", endDate: "2027-01-04", salaryFormId: "HTL04", gradeId: "NBL09", baseSalary: 12000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC06", amount: 800000 }], signedDate: "2026-01-02", status: "hieu-luc", pieceRate: 2300 },
    { id: "HD022", code: "HĐ-2025-022", employeeId: "E022", typeId: "LHD03", startDate: "2025-11-09", endDate: "2027-11-08", salaryFormId: "HTL04", gradeId: "NBL08", baseSalary: 11500000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC06", amount: 800000 }], signedDate: "2025-11-07", status: "hieu-luc", pieceRate: 2200 },
    { id: "HD023", code: "HĐ-2026-023", employeeId: "E023", typeId: "LHD01", startDate: "2026-11-16", endDate: "2027-01-15", salaryFormId: "HTL04", gradeId: "NBL08", baseSalary: 9500000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC06", amount: 600000 }], signedDate: "2026-11-16", status: "hieu-luc", pieceRate: 2000 },
    { id: "HD024", code: "HĐ-2022-024", employeeId: "E024", typeId: "LHD05", startDate: "2022-11-02", endDate: null, salaryFormId: "HTL02", gradeId: "NBL01", baseSalary: 25000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC03", amount: 500000 }, { typeId: "PC04", amount: 2000000 }], signedDate: "2022-11-01", status: "hieu-luc" },
    { id: "HD025", code: "HĐ-2024-025", employeeId: "E025", typeId: "LHD04", startDate: "2024-07-09", endDate: "2027-07-08", salaryFormId: "HTL01", gradeId: "NBL10", baseSalary: 15500000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC02", amount: 500000 }, { typeId: "PC06", amount: 600000 }], signedDate: "2024-07-05", status: "hieu-luc" },
    { id: "HD026", code: "HĐ-2025-026", employeeId: "E026", typeId: "LHD03", startDate: "2025-05-04", endDate: "2027-05-03", salaryFormId: "HTL01", gradeId: "NBL09", baseSalary: 13000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC02", amount: 500000 }], signedDate: "2025-05-02", status: "hieu-luc" },
    { id: "HD027", code: "HĐ-2024-027", employeeId: "E027", typeId: "LHD03", startDate: "2024-08-12", endDate: "2026-11-15", salaryFormId: "HTL01", gradeId: "NBL08", baseSalary: 11000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC06", amount: 600000 }], signedDate: "2024-08-09", status: "cham-dut" },
    { id: "HD028", code: "HĐ-2022-028", employeeId: "E028", typeId: "LHD05", startDate: "2022-09-14", endDate: null, salaryFormId: "HTL02", gradeId: "NBL02", baseSalary: 35000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC03", amount: 500000 }, { typeId: "PC04", amount: 3000000 }], signedDate: "2022-09-12", status: "hieu-luc" },
    { id: "HD029", code: "HĐ-2024-029", employeeId: "E029", typeId: "LHD04", startDate: "2024-05-07", endDate: "2027-05-06", salaryFormId: "HTL02", gradeId: "NBL07", baseSalary: 24000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC02", amount: 500000 }, { typeId: "PC04", amount: 1500000 }], signedDate: "2024-05-03", status: "hieu-luc" },
    { id: "HD030", code: "HĐ-2025-030", employeeId: "E030", typeId: "LHD03", startDate: "2025-03-08", endDate: "2027-03-07", salaryFormId: "HTL02", gradeId: "NBL06", baseSalary: 19000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC02", amount: 500000 }], signedDate: "2025-03-06", status: "hieu-luc" },
    { id: "HD031", code: "HĐ-2026-031", employeeId: "E031", typeId: "LHD02", startDate: "2026-05-02", endDate: "2027-05-01", salaryFormId: "HTL02", gradeId: "NBL05", baseSalary: 16000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC02", amount: 500000 }], signedDate: "2026-04-29", status: "hieu-luc" },
    { id: "HD032", code: "HĐ-2026-032", employeeId: "E032", typeId: "LHD01", startDate: "2026-10-19", endDate: "2026-12-18", salaryFormId: "HTL01", gradeId: "NBL04", baseSalary: 13000000, allowances: [{ typeId: "PC01", amount: 730000 }], signedDate: "2026-10-19", status: "hieu-luc" },
    { id: "HD033", code: "HĐ-2023-033", employeeId: "E004", typeId: "LHD02", startDate: "2023-06-10", endDate: "2025-06-09", salaryFormId: "HTL01", gradeId: "NBL04", baseSalary: 13000000, allowances: [{ typeId: "PC01", amount: 730000 }], signedDate: "2023-06-08", status: "het-han" },
    { id: "HD034", code: "HĐ-2023-034", employeeId: "E009", typeId: "LHD02", startDate: "2023-09-03", endDate: "2025-09-02", salaryFormId: "HTL01", gradeId: "NBL04", baseSalary: 12500000, allowances: [{ typeId: "PC01", amount: 730000 }], signedDate: "2023-09-01", status: "het-han" },
    { id: "HD035", code: "HĐ-2024-035", employeeId: "E014", typeId: "LHD01", startDate: "2024-10-26", endDate: "2024-12-25", salaryFormId: "HTL03", gradeId: "NBL04", baseSalary: 11500000, allowances: [{ typeId: "PC01", amount: 730000 }], signedDate: "2024-10-26", status: "het-han" },
    { id: "HD036", code: "HĐ-2023-036", employeeId: "E020", typeId: "LHD02", startDate: "2023-10-01", endDate: "2025-09-30", salaryFormId: "HTL04", gradeId: "NBL08", baseSalary: 10800000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC06", amount: 600000 }], signedDate: "2023-09-28", status: "het-han" },
    { id: "HD037", code: "HĐ-2024-037", employeeId: "E030", typeId: "LHD02", startDate: "2024-03-08", endDate: "2025-03-07", salaryFormId: "HTL02", gradeId: "NBL05", baseSalary: 16500000, allowances: [{ typeId: "PC01", amount: 730000 }], signedDate: "2024-03-06", status: "het-han" },
    { id: "HD038", code: "HĐ-2026-038", employeeId: "E032", typeId: "LHD02", startDate: "2026-12-19", endDate: "2027-12-18", salaryFormId: "HTL02", gradeId: "NBL05", baseSalary: 15500000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC02", amount: 500000 }], signedDate: "2026-12-15", status: "nhap" },
    { id: "HD039", code: "HĐ-2025-039", employeeId: "E033", typeId: "LHD05", startDate: "2025-05-15", endDate: null, salaryFormId: "HTL01", gradeId: "NBL09", baseSalary: 18000000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC04", amount: 2000000 }, { typeId: "PC07", amount: 120000 }], signedDate: "2025-05-12", status: "hieu-luc" },
    { id: "HD040", code: "HĐ-2026-040", employeeId: "E034", typeId: "LHD02", startDate: "2026-08-03", endDate: "2027-08-02", salaryFormId: "HTL05", gradeId: "NBL08", baseSalary: 480000, dailyRate: 480000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC07", amount: 120000 }], signedDate: "2026-08-01", status: "hieu-luc", pieceMode: "to" },
    { id: "HD041", code: "HĐ-2026-041", employeeId: "E035", typeId: "LHD02", startDate: "2026-08-03", endDate: "2027-08-02", salaryFormId: "HTL05", gradeId: "NBL08", baseSalary: 400000, dailyRate: 400000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC07", amount: 120000 }], signedDate: "2026-08-01", status: "hieu-luc", pieceMode: "to" },
    { id: "HD042", code: "HĐ-2026-042", employeeId: "E036", typeId: "LHD02", startDate: "2026-09-07", endDate: "2027-09-06", salaryFormId: "HTL05", gradeId: "NBL09", baseSalary: 520000, dailyRate: 520000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC07", amount: 120000 }], signedDate: "2026-09-04", status: "hieu-luc", pieceMode: "to" },
    { id: "HD043", code: "HĐ-2026-043", employeeId: "E037", typeId: "LHD02", startDate: "2026-10-05", endDate: "2027-10-04", salaryFormId: "HTL05", gradeId: "NBL09", baseSalary: 500000, dailyRate: 500000, allowances: [{ typeId: "PC01", amount: 730000 }, { typeId: "PC07", amount: 120000 }], signedDate: "2026-10-02", status: "hieu-luc" }
  ],
  decisions: [
    { id: "QD001", code: "QĐ-2026-001", kind: "tiep-nhan", employeeId: "E031", reasonId: "TN01", effectiveDate: "2026-05-02", signerId: "E002", content: "Tiếp nhận chính thức ông Phạm Tiến Đạt vào vị trí Kỹ sư Phát triển phần mềm sau khi hoàn thành đạt yêu cầu thời gian thử việc.", toDepartmentId: "PB07", toTitleId: "CV06", status: "da-duyet" },
    { id: "QD002", code: "QĐ-2026-002", kind: "bo-nhiem", employeeId: "E013", reasonId: "BN02", effectiveDate: "2026-06-01", signerId: "E002", content: "Bổ nhiệm ông Ngô Tuấn Kiệt giữ chức vụ Trưởng nhóm Kinh doanh khu vực miền Bắc.", toDepartmentId: "PB04", toTitleId: "CV05", status: "da-duyet" },
    { id: "QD003", code: "QĐ-2026-003", kind: "dieu-chuyen", employeeId: "E026", reasonId: "DC01", effectiveDate: "2026-07-01", signerId: "E002", content: "Điều chuyển bà Lâm Thị Yến Nhi từ Khối Sản xuất sang Phòng Kho vận phụ trách điều phối hàng hóa chi nhánh TP. Hồ Chí Minh.", fromDepartmentId: "PB05", toDepartmentId: "PB06", status: "da-duyet" },
    { id: "QD004", code: "QĐ-2026-004", kind: "khen-thuong", employeeId: "E019", reasonId: "KT02", effectiveDate: "2026-08-15", signerId: "E002", content: "Khen thưởng sáng kiến tối ưu quy trình thay khuôn giúp giảm 15% thời gian dừng máy tại Nhà máy Bắc Ninh.", amount: 3000000, status: "da-duyet" },
    { id: "QD005", code: "QĐ-2026-005", kind: "ky-luat", employeeId: "E021", reasonId: "KL01", effectiveDate: "2026-09-10", signerId: "E003", content: "Khiển trách bằng văn bản do không tuân thủ đầy đủ quy trình kiểm tra thiết bị đầu ca sản xuất ngày 04/09/2026.", status: "da-duyet" },
    { id: "QD006", code: "QĐ-2026-006", kind: "cham-dut-hdld", employeeId: "E016", reasonId: "CD01", effectiveDate: "2026-11-01", signerId: "E002", content: "Chấm dứt hợp đồng lao động đối với bà Đinh Gia Hân theo đơn xin thôi việc cá nhân, đã hoàn tất bàn giao công việc.", status: "da-duyet" },
    { id: "QD007", code: "QĐ-2026-007", kind: "cham-dut-hdld", employeeId: "E027", reasonId: "CD02", effectiveDate: "2026-11-16", signerId: "E002", content: "Chấm dứt hợp đồng lao động theo thỏa thuận đối với ông Đoàn Minh Khôi, Phòng Kho vận.", status: "da-duyet" },
    { id: "QD008", code: "QĐ-2026-008", kind: "khen-thuong", employeeId: "E012", reasonId: "KT03", effectiveDate: "2026-12-15", signerId: "E002", content: "Đề xuất thưởng thành tích vượt 125% chỉ tiêu doanh số Quý IV/2026 khu vực phía Nam.", amount: 5000000, status: "cho-duyet" },
    { id: "QD009", code: "QĐ-2026-009", kind: "tiep-nhan", employeeId: "E032", reasonId: "TN01", effectiveDate: "2026-12-19", signerId: "E002", content: "Tiếp nhận chính thức bà Trần Bảo Châu vào Phòng Công nghệ thông tin sau đánh giá kết thúc thử việc đạt loại Tốt.", toDepartmentId: "PB07", toTitleId: "CV06", status: "cho-duyet" },
    { id: "QD010", code: "QĐ-2026-010", kind: "bo-nhiem", employeeId: "E029", reasonId: "BN02", effectiveDate: "2027-01-01", signerId: "E002", content: "Dự thảo bổ nhiệm ông Nguyễn Hải Đăng giữ chức vụ Phó phòng Công nghệ thông tin kể từ năm 2027.", toDepartmentId: "PB07", toTitleId: "CV04", status: "nhap" },
    { id: "QD011", code: "QĐ-2026-011", kind: "mien-nhiem", employeeId: "E025", reasonId: "MN04", effectiveDate: "2027-01-05", signerId: "E002", content: "Dự thảo miễn nhiệm chức vụ Trưởng nhóm Điều vận để chuyển sang vai trò chuyên trách tối ưu tuyến vận tải theo định hướng mới.", fromDepartmentId: "PB06", toTitleId: "CV06", status: "nhap" },
    { id: "QD013", code: "QĐ-2026-013", kind: "khen-thuong", employeeId: "E007", reasonId: "KT04", effectiveDate: "2026-11-20", signerId: "E002", content: "Khen thưởng hoàn thành quyết toán thuế và kiểm toán giữa kỳ trước hạn 10 ngày.", amount: 2000000, status: "da-duyet" },
    { id: "QD014", code: "QĐ-2026-014", kind: "khen-thuong", employeeId: "E034", reasonId: "KT04", effectiveDate: "2026-11-28", signerId: "E002", content: "Khen thưởng tổ nề hoàn thành đổ móng khu B công trình Nhà máy Bắc Ninh GĐ2 vượt tiến độ.", amount: 1000000, status: "da-duyet" },
    { id: "QD012", code: "QĐ-2026-012", kind: "dieu-chuyen", employeeId: "E009", reasonId: "DC02", effectiveDate: "2026-11-01", signerId: "E002", content: "Hủy kế hoạch điều chuyển bà Nguyễn Thị Phương Thảo sang hỗ trợ dự án Hành chính – Nhân sự do Phòng Kế toán cần tập trung quyết toán cuối năm.", fromDepartmentId: "PB03", toDepartmentId: "PB02", status: "huy" }
  ],
  requests: [
    {
      id: "DT001",
      code: "DT-000101",
      type: "xin-nghi",
      employeeId: "E004",
      createdBy: "E004",
      createdAt: "2026-12-08T09:15:00+07:00",
      approverId: "E001",
      followerIds: ["E005"],
      description: "Xin nghỉ phép năm 2 ngày đi du lịch cùng gia đình, đã bàn giao lịch tính công tuần tới cho chị Trang.",
      data: { leaveTypeId: "LN01", reasonId: "LDXN03", from: "2026-12-14", to: "2026-12-15", part: "ca-ngay", days: 2 },
      status: "cho-duyet",
      history: [
        { at: "2026-12-08T09:15:00+07:00", by: "E004", action: "Tạo đơn" }
      ]
    },
    {
      id: "DT002",
      code: "DT-000102",
      type: "xin-nghi",
      employeeId: "E014",
      createdBy: "E014",
      createdAt: "2026-12-02T14:20:00+07:00",
      approverId: "E011",
      followerIds: ["E001"],
      description: "Xin nghỉ phép nửa buổi sáng để làm thủ tục cấp đổi căn cước công dân.",
      data: { leaveTypeId: "LN01", reasonId: "LDXN06", from: "2026-12-04", to: "2026-12-04", part: "nua-dau", fromTime: "08:00", toTime: "12:00", days: 0.5 },
      status: "da-duyet",
      history: [
        { at: "2026-12-02T14:20:00+07:00", by: "E014", action: "Tạo đơn" },
        { at: "2026-12-02T16:05:00+07:00", by: "E011", action: "Phê duyệt", note: "Đồng ý, buổi chiều nhớ cập nhật báo giá khách hàng." }
      ]
    },
    {
      id: "DT003",
      code: "DT-000103",
      type: "xin-nghi",
      employeeId: "E020",
      createdBy: "E020",
      createdAt: "2026-12-07T10:30:00+07:00",
      approverId: "E017",
      followerIds: ["E001", "E022"],
      description: "Xin nghỉ việc riêng có lương 3 ngày để tổ chức lễ kết hôn, đính kèm thiệp mời.",
      data: { leaveTypeId: "LN04", reasonId: "LDXN05", from: "2026-12-21", to: "2026-12-23", part: "ca-ngay", days: 3 },
      status: "cho-duyet",
      history: [
        { at: "2026-12-07T10:30:00+07:00", by: "E020", action: "Tạo đơn" }
      ]
    },
    {
      id: "DT004",
      code: "DT-000104",
      type: "xin-nghi",
      employeeId: "E030",
      createdBy: "E030",
      createdAt: "2026-12-05T11:00:00+07:00",
      approverId: "E028",
      followerIds: ["E029"],
      description: "Xin nghỉ phép năm 3 ngày đi du lịch Đà Lạt cùng nhóm bạn.",
      data: { leaveTypeId: "LN01", reasonId: "LDXN03", from: "2026-12-10", to: "2026-12-12", part: "ca-ngay", days: 3 },
      status: "khong-duyet",
      history: [
        { at: "2026-12-05T11:00:00+07:00", by: "E030", action: "Tạo đơn" },
        { at: "2026-12-05T15:40:00+07:00", by: "E028", action: "Từ chối", note: "Trùng lịch triển khai bản phát hành hệ thống cuối năm, đề nghị dời sang tuần sau." }
      ]
    },
    {
      id: "DT005",
      code: "DT-000105",
      type: "xin-nghi",
      employeeId: "E006",
      createdBy: "E006",
      createdAt: "2026-12-09T08:25:00+07:00",
      approverId: "E001",
      followerIds: ["E005"],
      description: "Đang trong thời gian thử việc nên xin nghỉ không lương 1 ngày giải quyết việc gia đình.",
      data: { leaveTypeId: "LN03", reasonId: "LDXN01", from: "2026-12-16", to: "2026-12-16", part: "ca-ngay", days: 1 },
      status: "cho-duyet",
      history: [
        { at: "2026-12-09T08:25:00+07:00", by: "E006", action: "Tạo đơn" }
      ]
    },
    {
      id: "DT006",
      code: "DT-000106",
      type: "vang-mat",
      employeeId: "E009",
      createdBy: "E009",
      createdAt: "2026-12-06T16:10:00+07:00",
      approverId: "E007",
      followerIds: ["E008"],
      description: "Ra ngân hàng nộp hồ sơ ủy nhiệm chi và đối chiếu sao kê tháng 11.",
      data: { reasonId: "LDVM02", date: "2026-12-07", fromTime: "09:30", toTime: "11:30", requireCheck: false },
      status: "da-duyet",
      history: [
        { at: "2026-12-06T16:10:00+07:00", by: "E009", action: "Tạo đơn" },
        { at: "2026-12-06T16:45:00+07:00", by: "E007", action: "Phê duyệt" }
      ]
    },
    {
      id: "DT007",
      code: "DT-000107",
      type: "vang-mat",
      employeeId: "E013",
      createdBy: "E013",
      createdAt: "2026-12-09T09:10:00+07:00",
      approverId: "E011",
      followerIds: ["E014"],
      description: "Ra ngoài gặp đại diện khách hàng khu vực Long Biên để ký phụ lục hợp đồng cung ứng.",
      data: { reasonId: "LDVM01", date: "2026-12-10", fromTime: "14:00", toTime: "16:30", requireCheck: false },
      status: "cho-duyet",
      history: [
        { at: "2026-12-09T09:10:00+07:00", by: "E013", action: "Tạo đơn" }
      ]
    },
    {
      id: "DT008",
      code: "DT-000108",
      type: "vang-mat",
      employeeId: "E005",
      createdBy: "E005",
      createdAt: "2026-12-07T15:00:00+07:00",
      approverId: "E001",
      followerIds: [],
      description: "Xin ra ngoài khám răng đột xuất buổi chiều.",
      data: { reasonId: "LDVM03", date: "2026-12-08", fromTime: "15:00", toTime: "17:00", requireCheck: true },
      status: "huy",
      history: [
        { at: "2026-12-07T15:00:00+07:00", by: "E005", action: "Tạo đơn" },
        { at: "2026-12-08T08:10:00+07:00", by: "E005", action: "Hủy đơn", note: "Đã đổi lịch khám sang Thứ 7 để không ảnh hưởng lịch phỏng vấn ứng viên." }
      ]
    },
    {
      id: "DT009",
      code: "DT-000109",
      type: "lam-them",
      employeeId: "E008",
      createdBy: "E008",
      createdAt: "2026-11-30T14:00:00+07:00",
      approverId: "E007",
      followerIds: ["E001"],
      description: "Làm thêm ngoài giờ hoàn tất báo cáo tài chính và khóa sổ kế toán tháng 11/2026.",
      data: { date: "2026-11-30", fromTime: "18:00", toTime: "21:00", hours: 3, reasonId: "LDLT02", requireCheck: true },
      status: "da-duyet",
      history: [
        { at: "2026-11-30T14:00:00+07:00", by: "E008", action: "Tạo đơn" },
        { at: "2026-11-30T15:15:00+07:00", by: "E007", action: "Phê duyệt", note: "Đã duyệt, nhớ chốt vân tay khi về." }
      ]
    },
    {
      id: "DT010",
      code: "DT-000110",
      type: "lam-them",
      employeeId: "E031",
      createdBy: "E031",
      createdAt: "2026-12-08T17:10:00+07:00",
      approverId: "E028",
      followerIds: ["E029"],
      description: "Làm thêm Thứ 7 để bảo trì cơ sở dữ liệu và sao lưu máy chủ từ xa ngoài giờ hành chính.",
      data: { date: "2026-12-12", fromTime: "09:00", toTime: "13:00", hours: 4, reasonId: "LDLT03", requireCheck: false },
      status: "cho-duyet",
      history: [
        { at: "2026-12-08T17:10:00+07:00", by: "E031", action: "Tạo đơn" }
      ]
    },
    {
      id: "DT011",
      code: "DT-000111",
      type: "tang-ca",
      employeeId: "E019",
      createdBy: "E019",
      createdAt: "2026-12-04T10:20:00+07:00",
      approverId: "E017",
      followerIds: ["E018"],
      description: "Tăng ca dây chuyền lắp ráp số 2 để kịp tiến độ giao lô hàng xuất xưởng tuần 49.",
      data: { date: "2026-12-05", fromTime: "14:00", toTime: "18:00", hours: 4, reasonId: "LDLT01", requireCheck: true },
      status: "da-duyet",
      history: [
        { at: "2026-12-04T10:20:00+07:00", by: "E019", action: "Tạo đơn" },
        { at: "2026-12-04T13:30:00+07:00", by: "E017", action: "Phê duyệt" }
      ]
    },
    {
      id: "DT012",
      code: "DT-000112",
      type: "tang-ca",
      employeeId: "E021",
      createdBy: "E021",
      createdAt: "2026-12-09T07:50:00+07:00",
      approverId: "E017",
      followerIds: ["E019"],
      description: "Đăng ký tăng ca vận hành máy đóng gói cho đơn hàng giao gấp ngày 12/12.",
      data: { date: "2026-12-11", fromTime: "18:00", toTime: "21:30", hours: 3.5, reasonId: "LDLT01", requireCheck: true },
      status: "cho-duyet",
      history: [
        { at: "2026-12-09T07:50:00+07:00", by: "E021", action: "Tạo đơn" }
      ]
    },
    {
      id: "DT013",
      code: "DT-000113",
      type: "tang-ca",
      employeeId: "E025",
      createdBy: "E025",
      createdAt: "2026-12-07T16:40:00+07:00",
      approverId: "E024",
      followerIds: [],
      description: "Đề xuất tăng ca tối Thứ 7 để kiểm kê bổ sung kho nguyên vật liệu B2.",
      data: { date: "2026-12-12", fromTime: "18:00", toTime: "22:00", hours: 4, reasonId: "LDLT05", requireCheck: true },
      status: "khong-duyet",
      history: [
        { at: "2026-12-07T16:40:00+07:00", by: "E025", action: "Tạo đơn" },
        { at: "2026-12-08T09:00:00+07:00", by: "E024", action: "Từ chối", note: "Chuyển kiểm kê sang giờ hành chính Thứ Hai để tiết kiệm chi phí tăng ca." }
      ]
    },
    {
      id: "DT014",
      code: "DT-000114",
      type: "checkin-out",
      employeeId: "E005",
      createdBy: "E005",
      createdAt: "2026-12-08T10:15:00+07:00",
      approverId: "E001",
      followerIds: ["E004"],
      description: "Sáng nay đến văn phòng lúc 08:05 nhưng vội chuẩn bị phòng phỏng vấn nên quên chấm công vào.",
      data: { reasonId: "LDCI01", date: "2026-12-08", kind: "checkin", checkinTime: "08:05" },
      status: "cho-duyet",
      history: [
        { at: "2026-12-08T10:15:00+07:00", by: "E005", action: "Tạo đơn" }
      ]
    },
    {
      id: "DT015",
      code: "DT-000115",
      type: "checkin-out",
      employeeId: "E029",
      createdBy: "E029",
      createdAt: "2026-12-04T08:40:00+07:00",
      approverId: "E028",
      followerIds: ["E004"],
      description: "Quên chấm công ra lúc 18:10 ngày 03/12 sau cuộc họp rà soát kỹ thuật.",
      data: { reasonId: "LDCI02", date: "2026-12-03", kind: "checkout", checkoutTime: "18:10" },
      status: "da-duyet",
      history: [
        { at: "2026-12-04T08:40:00+07:00", by: "E029", action: "Tạo đơn" },
        { at: "2026-12-04T09:30:00+07:00", by: "E028", action: "Phê duyệt", note: "Xác nhận có họp đến 18:10." }
      ]
    },
    {
      id: "DT016",
      code: "DT-000116",
      type: "checkin-out",
      employeeId: "E012",
      createdBy: "E012",
      createdAt: "2026-12-03T09:05:00+07:00",
      approverId: "E011",
      followerIds: ["E004"],
      description: "Làm việc cả ngày tại văn phòng khách hàng ở khu công nghệ cao nên không chấm công tại chi nhánh.",
      data: { reasonId: "LDCI04", date: "2026-12-02", kind: "ca-hai", checkinTime: "08:15", checkoutTime: "17:45" },
      status: "da-duyet",
      history: [
        { at: "2026-12-03T09:05:00+07:00", by: "E012", action: "Tạo đơn" },
        { at: "2026-12-03T11:20:00+07:00", by: "E011", action: "Phê duyệt" }
      ]
    },
    {
      id: "DT017",
      code: "DT-000117",
      type: "doi-ca",
      employeeId: "E022",
      createdBy: "E022",
      createdAt: "2026-12-08T13:30:00+07:00",
      approverId: "E017",
      followerIds: ["E020"],
      description: "Xin đổi từ Ca chiều sang Ca sáng ngày 14/12 với chị Mai Thị Hồng Nhung do có lịch học buổi tối.",
      data: { date: "2026-12-14", fromShiftId: "CA04", toShiftId: "CA03", swapWithEmployeeId: "E020" },
      status: "cho-duyet",
      history: [
        { at: "2026-12-08T13:30:00+07:00", by: "E022", action: "Tạo đơn" }
      ]
    },
    {
      id: "DT018",
      code: "DT-000118",
      type: "doi-ca",
      employeeId: "E023",
      createdBy: "E023",
      createdAt: "2026-12-04T15:10:00+07:00",
      approverId: "E017",
      followerIds: ["E021"],
      description: "Xin đổi từ Ca đêm sang Ca chiều ngày 06/12 cùng anh Hà Quốc Cường để đảm bảo sức khỏe.",
      data: { date: "2026-12-06", fromShiftId: "CA05", toShiftId: "CA04", swapWithEmployeeId: "E021" },
      status: "da-duyet",
      history: [
        { at: "2026-12-04T15:10:00+07:00", by: "E023", action: "Tạo đơn" },
        { at: "2026-12-04T17:00:00+07:00", by: "E017", action: "Phê duyệt", note: "Hai bạn nhớ bàn giao thông số máy đầy đủ." }
      ]
    },
    {
      id: "DT019",
      code: "DT-000119",
      type: "dang-ky-ca",
      employeeId: "E019",
      createdBy: "E019",
      createdAt: "2026-12-01T08:50:00+07:00",
      approverId: "E017",
      followerIds: ["E018"],
      description: "Đăng ký lịch làm việc Ca sáng cố định 3 tuần tháng 12 để phụ trách khởi động dây chuyền đầu ngày.",
      data: { from: "2026-12-07", to: "2026-12-26", shiftId: "CA03", weekdays: [1, 2, 3, 4, 5, 6] },
      status: "da-duyet",
      history: [
        { at: "2026-12-01T08:50:00+07:00", by: "E019", action: "Tạo đơn" },
        { at: "2026-12-01T14:15:00+07:00", by: "E017", action: "Phê duyệt" }
      ]
    },
    {
      id: "DT020",
      code: "DT-000120",
      type: "dang-ky-ca",
      employeeId: "E026",
      createdBy: "E026",
      createdAt: "2026-12-09T09:45:00+07:00",
      approverId: "E024",
      followerIds: ["E004"],
      description: "Đăng ký lịch làm việc Ca hành chính tháng 01/2027 tại kho phân phối chi nhánh TP. Hồ Chí Minh.",
      data: { from: "2027-01-04", to: "2027-01-30", shiftId: "CA01", weekdays: [1, 2, 3, 4, 5] },
      status: "cho-duyet",
      history: [
        { at: "2026-12-09T09:45:00+07:00", by: "E026", action: "Tạo đơn" }
      ]
    },
    {
      id: "DT021",
      code: "DT-000121",
      type: "cong-tac",
      employeeId: "E001",
      createdBy: "E001",
      createdAt: "2026-12-08T16:20:00+07:00",
      approverId: "E002",
      followerIds: ["E007", "E017"],
      description: "Công tác 2 ngày tại Nhà máy Bắc Ninh để rà soát hồ sơ an toàn lao động và đánh giá nhân sự cuối năm.",
      data: {
        reasonId: "LDCT02",
        from: "2026-12-16",
        to: "2026-12-17",
        place: "Nhà máy Bắc Ninh",
        vehicleId: "PT01",
        costs: [
          { costId: "CTP02", qty: 2, amount: 600000 },
          { costId: "CTP05", qty: 2, amount: 600000 }
        ]
      },
      status: "cho-duyet",
      history: [
        { at: "2026-12-08T16:20:00+07:00", by: "E001", action: "Tạo đơn" }
      ]
    },
    {
      id: "DT022",
      code: "DT-000122",
      type: "cong-tac",
      employeeId: "E011",
      createdBy: "E011",
      createdAt: "2026-11-26T10:00:00+07:00",
      approverId: "E002",
      followerIds: ["E007", "E012"],
      description: "Công tác TP. Hồ Chí Minh làm việc với đối tác phân phối và chốt kế hoạch doanh số Quý I/2027.",
      data: {
        reasonId: "LDCT01",
        from: "2026-12-01",
        to: "2026-12-03",
        place: "Chi nhánh TP. Hồ Chí Minh",
        vehicleId: "PT02",
        costs: [
          { costId: "CTP04", qty: 1, amount: 3500000 },
          { costId: "CTP01", qty: 2, amount: 2400000 },
          { costId: "CTP02", qty: 3, amount: 900000 }
        ]
      },
      status: "da-duyet",
      history: [
        { at: "2026-11-26T10:00:00+07:00", by: "E011", action: "Tạo đơn" },
        { at: "2026-11-26T14:30:00+07:00", by: "E002", action: "Phê duyệt", note: "Chúc chuyến công tác hiệu quả, kế toán tạm ứng theo định mức." }
      ]
    },
    {
      id: "DT023",
      code: "DT-000123",
      type: "che-do",
      employeeId: "E009",
      createdBy: "E009",
      createdAt: "2026-12-09T08:55:00+07:00",
      approverId: "E007",
      followerIds: ["E001"],
      description: "Đăng ký nghỉ chế độ khám thai định kỳ 2 ngày theo lịch hẹn của bệnh viện sản.",
      data: { reasonId: "LDCD02", from: "2026-12-17", to: "2026-12-18", days: 2 },
      status: "cho-duyet",
      history: [
        { at: "2026-12-09T08:55:00+07:00", by: "E009", action: "Tạo đơn" }
      ]
    },
    {
      id: "DT024",
      code: "DT-000124",
      type: "thoi-viec",
      employeeId: "E010",
      createdBy: "E010",
      createdAt: "2026-12-08T15:45:00+07:00",
      approverId: "E007",
      followerIds: ["E001", "E008"],
      description: "Xin thôi việc kể từ ngày 15/01/2027 do gia đình chuyển nơi sinh sống, cam kết hoàn tất quyết toán công nợ năm 2026 trước khi nghỉ.",
      data: { reasonId: "LDTV02", lastDay: "2027-01-15", handoverTo: "E009" },
      status: "cho-duyet",
      history: [
        { at: "2026-12-08T15:45:00+07:00", by: "E010", action: "Tạo đơn" }
      ]
    },
    {
      id: "DT-TU001", code: "DT-000131", type: "tam-ung", employeeId: "E004", createdBy: "E004", createdAt: "2026-12-08T10:20:00+07:00", approverId: "E001", followerIds: [],
      description: "Tạm ứng lương giữa tháng để thanh toán học phí cho con.", data: { amount: 3000000, date: "2026-12-10", deductMonth: "2026-12" }, status: "da-duyet",
      history: [{ at: "2026-12-08T10:20:00+07:00", by: "E004", action: "Tạo đơn" }, { at: "2026-12-08T14:05:00+07:00", by: "E001", action: "Duyệt đơn" }]
    },
    {
      id: "DT-TU002", code: "DT-000132", type: "tam-ung", employeeId: "E021", createdBy: "E021", createdAt: "2026-12-10T16:40:00+07:00", approverId: "E017", followerIds: ["E001"],
      description: "Xin tạm ứng 2 triệu do gia đình có việc gấp.", data: { amount: 2000000, date: "2026-12-12", deductMonth: "2026-12" }, status: "cho-duyet",
      history: [{ at: "2026-12-10T16:40:00+07:00", by: "E021", action: "Tạo đơn" }]
    }
  ],
  payResults: [
    { id: "2026-12_E001", month: "2026-12", employeeId: "E001", kpi: 105, note: "Đánh giá KPI tạm tính giữa tháng", source: "tay", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E002", month: "2026-12", employeeId: "E002", kpi: 100, note: "Đánh giá KPI tạm tính giữa tháng", source: "tay", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E003", month: "2026-12", employeeId: "E003", kpi: 96, note: "Đánh giá KPI tạm tính giữa tháng", source: "tay", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E007", month: "2026-12", employeeId: "E007", kpi: 110, note: "Đánh giá KPI tạm tính giữa tháng", source: "tay", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E008", month: "2026-12", employeeId: "E008", kpi: 92, note: "Đánh giá KPI tạm tính giữa tháng", source: "tay", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E017", month: "2026-12", employeeId: "E017", kpi: 102, note: "Đánh giá KPI tạm tính giữa tháng", source: "tay", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E018", month: "2026-12", employeeId: "E018", kpi: 98, note: "Đánh giá KPI tạm tính giữa tháng", source: "tay", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E024", month: "2026-12", employeeId: "E024", kpi: 100, note: "Đánh giá KPI tạm tính giữa tháng", source: "tay", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E028", month: "2026-12", employeeId: "E028", kpi: 104, note: "Đánh giá KPI tạm tính giữa tháng", source: "tay", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E029", month: "2026-12", employeeId: "E029", kpi: 95, note: "Đánh giá KPI tạm tính giữa tháng", source: "tay", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E030", month: "2026-12", employeeId: "E030", kpi: 90, note: "Đánh giá KPI tạm tính giữa tháng", source: "tay", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E031", month: "2026-12", employeeId: "E031", kpi: 101, note: "Đánh giá KPI tạm tính giữa tháng", source: "tay", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E011", month: "2026-12", employeeId: "E011", sales: 980000000, note: "Doanh số ghi nhận đến 10/12 (CRM)", source: "import", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E012", month: "2026-12", employeeId: "E012", sales: 1250000000, note: "Doanh số ghi nhận đến 10/12 (CRM)", source: "import", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E013", month: "2026-12", employeeId: "E013", sales: 640000000, note: "Doanh số ghi nhận đến 10/12 (CRM)", source: "import", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E014", month: "2026-12", employeeId: "E014", sales: 420000000, note: "Doanh số ghi nhận đến 10/12 (CRM)", source: "import", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E015", month: "2026-12", employeeId: "E015", sales: 180000000, note: "Doanh số ghi nhận đến 10/12 (CRM)", source: "import", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E019", month: "2026-12", employeeId: "E019", output: 2600, note: "Sản lượng đạt chuẩn QC đến 10/12", source: "import", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E020", month: "2026-12", employeeId: "E020", output: 2350, note: "Sản lượng đạt chuẩn QC đến 10/12", source: "import", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E021", month: "2026-12", employeeId: "E021", output: 2500, note: "Sản lượng đạt chuẩn QC đến 10/12", source: "import", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E022", month: "2026-12", employeeId: "E022", output: 2100, note: "Sản lượng đạt chuẩn QC đến 10/12", source: "import", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" },
    { id: "2026-12_E023", month: "2026-12", employeeId: "E023", output: 1450, note: "Sản lượng đạt chuẩn QC đến 10/12", source: "import", updatedAt: "2026-12-10T17:00:00+07:00", by: "E001" }
  ],
  pieceJobs: [
    { id: "KT-2026-12-01", code: "KT-202612-01", month: "2026-12", projectId: "CT01", team: "Tổ nề khu B", memberIds: ["E034", "E035", "E036"], item: "Xây tường gạch bao che khu B", unit: "m²", quantity: 260, unitPrice: 85000, amount: 22100000, coefficients: { E034: 1.2, E035: 1, E036: 1.1 }, status: "nghiem-thu", note: "Nghiệm thu đợt 1 ngày 10/12/2026, chỉ huy trưởng xác nhận.", by: "E033", at: "2026-12-10T16:00:00+07:00" }
  ],
  policyAssignments: [
    { id: "PA01", targetType: "department", targetId: "PB05", policyId: "CSCC02", from: "2026-01-01", note: "Khối Sản xuất làm 3 ca xoay" },
    { id: "PA02", targetType: "department", targetId: "PB08", policyId: "CSCC03", from: "2026-01-01", note: "Đội thi công làm tại công trình" }
  ],
  settings: {
    donTu: {},
    chamCong: { general: { closeDay: 4, payDay: 8, defaultPolicyId: "CSCC01", missingAtClose: "chan" } }
  }
};

// Luồng Chat ACEO minh hoạ; chỉ bổ sung trường chat vào các đơn có sẵn.
['DT001', 'DT002', 'DT003', 'DT005', 'DT007', 'DT014'].forEach((id, index) => {
  const record = window.HRM_SEED.requests.find(row => row.id === id);
  if (!record) return;
  const at = minutes => new Date(Date.parse(record.createdAt) + minutes * 60000).toISOString();
  const creator = record.createdBy || record.employeeId, approver = record.approverId;
  record.chat = {
    status: 'dang-xu-ly', priority: index === 4 ? 'gap' : 'binh-thuong',
    deadlineFrom: record.createdAt, deadlineTo: at(2880),
    to: [...new Set([creator, approver])], cc: ['E001'],
    messages: [
      { id: `${id}-CHAT-1`, by: creator, at: at(5), to: [approver], cc: ['E001'], text: 'Em đã gửi đơn và cập nhật nội dung bàn giao. Nhờ anh/chị xem giúp, em cảm ơn ạ.', files: [] },
      { id: `${id}-CHAT-2`, by: 'E001', at: at(35), to: [creator], cc: [approver], text: 'HCNS đã nhận thông tin. Bạn bổ sung tài liệu bàn giao vào luồng này để phòng mình tiện theo dõi nhé.', files: [] },
      { id: `${id}-CHAT-3`, by: creator, at: at(75), to: ['E001', approver], cc: [], text: 'Em gửi kèm bản bàn giao đã thống nhất với đồng nghiệp. Phần việc còn lại em sẽ hoàn thành đúng lịch.', files: [{ name: `Ban-giao-${record.code}.pdf` }] },
      ...(index % 2 ? [{ id: `${id}-CHAT-4`, by: approver, at: at(110), to: [creator], cc: ['E001'], text: 'Anh/chị đã kiểm tra lịch của nhóm và nội dung bàn giao. HCNS hỗ trợ kiểm tra hồ sơ trước khi xử lý bước tiếp theo nhé.', files: [] }] : [])
    ]
  };
  record.chatRead = { [creator]: at(120), E001: index < 4 ? at(40) : at(120) };
});
