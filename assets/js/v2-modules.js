/* ==========================================================================
   ACEO v2 — Interactive 5-Column Module Directory, Detail Inspector Drawer,
   Interactive Live UI Snippets, Trial Form Prefill & Pricing Estimator
   ========================================================================== */

export const ACEO_V2_CATEGORIES = [
  {
    id: 'office',
    label: 'Văn phòng số',
    subtitle: 'Giao tiếp tên miền & lưu trữ số'
  },
  {
    id: 'work',
    label: 'Công việc & Quy trình',
    subtitle: 'Chỉ đạo văn bản & thực thi dự án'
  },
  {
    id: 'business',
    label: 'Kinh doanh & Bán hàng',
    subtitle: 'Khách hàng, báo giá & hợp đồng'
  },
  {
    id: 'finance',
    label: 'Tài chính - Kho - Mua sắm',
    subtitle: 'Vật tư tồn kho & dòng tiền nội bộ'
  },
  {
    id: 'hr',
    label: 'Nhân sự & Kết nối mở B2B',
    subtitle: 'Chấm công, ra vào & liên thông đối tác'
  }
];

export const ACEO_V2_MODULES = [
  {
    id: 'email-aceo',
    category: 'office',
    categoryLabel: 'Văn phòng số',
    icon: 'assets/icons/ui-mail.svg',
    tone: 'cobalt',
    status: 'live',
    statusLabel: 'Đang vận hành',
    name: 'Email ACEO',
    shortSub: 'Hòm thư tên miền, chuyển thư thành việc',
    title: 'Email ACEO theo tên miền thương hiệu',
    lead: 'Khởi tạo miễn phí hệ thống hòm thư mang tên miền riêng của doanh nghiệp, giao dịch thông suốt với đối tác và chuyển trực tiếp nội dung thư thành đầu việc giao xử lý nội bộ.',
    managementValue: 'Nâng uy tín thương hiệu trong từng giao dịch và bảo toàn trọn vẹn lịch sử thư tín khi điều chuyển hoặc bàn giao nhân sự.',
    bullets: [
      'Cấp miễn phí email theo tên miền riêng (ten@congty.vn), gửi nhận ổn định đa hệ thống.',
      'Chuyển hóa trực tiếp thư yêu cầu từ đối tác thành đầu việc có người chủ trì và hạn chót.',
      'Tự động lưu trữ tệp đính kèm về Tủ tài liệu doanh nghiệp, tránh thất lạc trên máy cá nhân.',
      'Quản trị cấp phát và thu hồi hòm thư tập trung khi có biến động nhân sự.'
    ],
    workflowSteps: [
      { step: '01', title: 'Tiếp nhận thư tên miền', desc: 'Tập trung thư đối tác và thông báo nội bộ về một hòm thư thương hiệu.' },
      { step: '02', title: 'Chuyển thành đầu việc', desc: 'Gắn hạn xử lý và chỉ định người chủ trì ngay trên luồng thư.' },
      { step: '03', title: 'Phối hợp xử lý', desc: 'Trao đổi nội bộ cạnh nội dung thư gốc để thống nhất phương án phản hồi.' },
      { step: '04', title: 'Lưu trữ tập trung', desc: 'Đồng bộ tệp đính kèm về Tủ tài liệu để tra cứu lâu dài.' }
    ],
    preview: {
      header: 'Hòm thư tên miền · hopdong@doanhnghiep.vn',
      badge: 'Liên thông đầu việc',
      items: [
        { title: 'Yêu cầu báo giá gói thi công Q2', meta: 'Từ: Đối tác Hạ tầng Minh Anh · 09:15', actionLabel: 'Tạo đầu việc #CV-312', doneLabel: 'Đã gắn #CV-312 cho Phòng Kinh doanh' },
        { title: 'Xác nhận phụ lục hợp đồng 04/HDKT', meta: 'Đính kèm: PhuLuc_04.pdf · 2.4 MB', actionLabel: 'Lưu về Tủ tài liệu', doneLabel: 'Đã lưu vào /Hợp đồng/2026' }
      ]
    }
  },
  {
    id: 'lich-lam-viec',
    category: 'office',
    categoryLabel: 'Văn phòng số',
    icon: 'assets/icons/ui-calendar.svg',
    tone: 'cyan',
    status: 'live',
    statusLabel: 'Đang vận hành',
    name: 'Lịch làm việc',
    shortSub: 'Lịch công tác tuần & nhắc hẹn di động',
    title: 'Lịch làm việc & Điều phối lịch công tác',
    lead: 'Xây dựng lịch họp, lịch tiếp khách và lịch công tác tuần của Ban Giám đốc cùng các phòng ban trên một bảng lịch trực quan đồng bộ giữa Web và di động.',
    managementValue: 'Giúp lãnh đạo chủ động sắp xếp thời gian điều hành, hạn chế trùng lịch họp, thiếu thành phần hoặc bỏ sót cuộc hẹn với đối tác.',
    bullets: [
      'Hiển thị lịch làm việc theo ngày, tuần, tháng cho từng lãnh đạo, phòng ban và cá nhân.',
      'Hỗ trợ thư ký hoặc hành chính đăng ký lịch hộ, trình duyệt và phát hành lịch tuần chuẩn.',
      'Tự động gửi thông báo nhắc hẹn trước giờ họp trên ứng dụng ACEO iOS và Android.',
      'Lưu vết đầy đủ lịch sử công tác, địa điểm và thành phần tham gia.'
    ],
    workflowSteps: [
      { step: '01', title: 'Đăng ký lịch công tác', desc: 'Đề xuất lịch họp, tiếp khách hoặc đi hiện trường theo tuần.' },
      { step: '02', title: 'Phê duyệt & công bố', desc: 'Lãnh đạo duyệt trực tuyến và đồng bộ tới các bộ phận liên quan.' },
      { step: '03', title: 'Nhắc hẹn tự động', desc: 'Thông báo đẩy trước giờ hẹn trên cả máy tính và điện thoại.' },
      { step: '04', title: 'Liên kết sau họp', desc: 'Gắn kết luận cuộc họp thành các đầu việc giao xử lý tiếp theo.' }
    ],
    preview: {
      header: 'Lịch điều hành tuần · Ban Giám đốc',
      badge: 'Đồng bộ iOS / Android',
      items: [
        { title: '09:00 · Giao ban tiến độ dự án Thủy lợi', meta: 'Phòng họp A · 8 thành viên · Nhắc trước 15p', actionLabel: 'Xác nhận tham dự', doneLabel: 'Đã xác nhận tham dự lịch họp' },
        { title: '14:30 · Tiếp đối tác ký phụ lục B2B', meta: 'Khách: Công ty Tân Hoàng Phát · Đã duyệt', actionLabel: 'Bật nhắc hẹn SMS/App', doneLabel: 'Đã bật nhắc lịch trước 30 phút' }
      ]
    }
  },
  {
    id: 'tu-tai-lieu',
    category: 'office',
    categoryLabel: 'Văn phòng số',
    icon: 'assets/icons/ui-folder.svg',
    tone: 'cobalt',
    status: 'live',
    statusLabel: 'Đang vận hành',
    name: 'Tủ tài liệu',
    shortSub: 'Lưu trữ 10 GB/user, phân quyền chặt',
    title: 'Tủ tài liệu điện tử tập trung',
    lead: 'Số hóa toàn bộ quy chế, biểu mẫu chuẩn, hồ sơ năng lực và tài liệu dự án vào kho lưu trữ đám mây thống nhất với hạn mức 10 GB cho mỗi người dùng.',
    managementValue: 'Chấm dứt tình trạng tài liệu nằm rải rác trên máy cá nhân, bảo vệ bí mật kinh doanh và giữ nguyên tri thức tổ chức khi đổi nhân sự.',
    bullets: [
      'Tổ chức 4 không gian rõ ràng: Tủ cơ quan, Tủ phòng ban, Tủ cá nhân và khu vực chia sẻ.',
      'Phân quyền chi tiết theo vai trò (chỉ xem, tải về, chỉnh sửa) kèm thùng rác khôi phục 30 ngày.',
      'Cấp sẵn 10 GB lưu trữ mỗi tài khoản, hỗ trợ xem trước tài liệu và bảng tính trên trình duyệt.',
      'Đính kèm trực tiếp vào công việc, văn bản, báo giá và hợp đồng không cần tải lại.'
    ],
    workflowSteps: [
      { step: '01', title: 'Chuẩn hóa thư mục', desc: 'Sắp xếp hồ sơ theo cơ cấu phòng ban, dự án và loại tài liệu.' },
      { step: '02', title: 'Thiết lập phân quyền', desc: 'Cấp đúng quyền xem, tải hoặc chỉnh sửa theo từng vị trí.' },
      { step: '03', title: 'Đính kèm liên thông', desc: 'Gắn đường dẫn tài liệu chuẩn vào đầu việc và hợp đồng.' },
      { step: '04', title: 'Sao lưu & khôi phục', desc: 'Lưu trữ tập trung an toàn, hỗ trợ khôi phục tệp xóa nhầm trong 30 ngày.' }
    ],
    preview: {
      header: 'Tủ tài liệu · Cơ quan / Dự án 2026',
      badge: '10 GB / người dùng',
      items: [
        { title: 'Bo_quy_trinh_van_hanh_v3.pdf', meta: 'Quyền: Toàn công ty chỉ xem · 4.8 MB', actionLabel: 'Cấp quyền Phòng Kỹ thuật', doneLabel: 'Đã cấp quyền chỉnh sửa cho Phòng Kỹ thuật' },
        { title: 'Ho_so_nang_luc_ACEO_2026.pptx', meta: 'Chia sẻ liên thông sang CRM · 12.1 MB', actionLabel: 'Gắn vào Báo giá mẫu', doneLabel: 'Đã gắn liên kết vào mẫu Báo giá' }
      ]
    }
  },
  {
    id: 'van-ban-den-di',
    category: 'work',
    categoryLabel: 'Công việc & Quy trình',
    icon: 'assets/icons/ui-file-check-2.svg',
    tone: 'teal',
    status: 'live',
    statusLabel: 'Đang vận hành',
    name: 'Xử lý văn bản',
    shortSub: 'Vào sổ, bút phê từ xa, theo dõi xử lý',
    title: 'Phân hệ Xử lý văn bản đến & đi',
    lead: 'Số hóa trọn vẹn vòng đời tiếp nhận, phân loại, trình lãnh đạo bút phê trực tuyến và theo dõi kết quả xử lý văn bản nội bộ cũng như công văn với đối tác.',
    managementValue: 'Loại bỏ độ trễ chờ ký giấy tại trụ sở, minh bạch trách nhiệm phối hợp giữa các phòng ban và không bỏ sót công văn có thời hạn.',
    bullets: [
      'Vào sổ văn bản điện tử, quản lý tự động số hiệu, ký hiệu, trích yếu và bản sao số hóa.',
      'Ban Giám đốc duyệt và bút phê chỉ đạo từ xa trên Web hoặc di động, gắn rõ đơn vị chủ trì.',
      'Theo dõi tiến độ tiếp nhận và kết quả xử lý văn bản theo thời gian thực.',
      'Gửi nhận văn bản điện tử trực tiếp giữa các doanh nghiệp cùng sử dụng ACEO.'
    ],
    workflowSteps: [
      { step: '01', title: 'Vào sổ điện tử', desc: 'Văn thư cập nhật số hiệu, trích yếu và bản số hóa lên hệ thống.' },
      { step: '02', title: 'Trình lãnh đạo duyệt', desc: 'Giám đốc xem hồ sơ và bút phê chỉ đạo trực tuyến mọi lúc.' },
      { step: '03', title: 'Giao phòng ban xử lý', desc: 'Chuyển văn bản tới đơn vị chủ trì kèm hạn hoàn thành tự động.' },
      { step: '04', title: 'Phát hành & lưu sổ', desc: 'Hoàn tất kết quả, phát hành điện tử và lưu đồng bộ vào Tủ tài liệu.' }
    ],
    preview: {
      header: 'Văn bản đến #CV-089/2026 · Chờ bút phê',
      badge: 'Ký duyệt từ xa',
      items: [
        { title: 'Công văn đề nghị nghiệm thu giai đoạn 2', meta: 'Chuyển tới: Ban Giám đốc · Hạn xử lý: 17:00 hôm nay', actionLabel: 'Bút phê & giao Phòng DA', doneLabel: 'Đã bút phê: Giao Phòng Dự án chủ trì' },
        { title: 'Thông báo lịch kiểm tra hiện trường Q2', meta: 'Liên thông: Đối tác B → ACEO Mở', actionLabel: 'Phát hành xuống đơn vị', doneLabel: 'Đã phát hành tới 3 đơn vị thực hiện' }
      ]
    }
  },
  {
    id: 'trien-khai-cong-viec',
    category: 'work',
    categoryLabel: 'Công việc & Quy trình',
    icon: 'assets/icons/ui-square-check-big.svg',
    tone: 'cobalt',
    status: 'live',
    statusLabel: 'Đang vận hành',
    name: 'Triển khai công việc',
    shortSub: 'Giao việc rõ chủ trì, cảnh báo quá hạn',
    title: 'Triển khai công việc & Quản lý dự án',
    lead: 'Chuyển hóa mục tiêu dự án và cam kết hợp đồng thành đầu việc cụ thể có một người chủ trì duy nhất, mốc hạn chót rõ ràng và cảnh báo sớm khi chậm tiến độ.',
    managementValue: 'Chấm dứt tình trạng trôi việc và đùn đẩy trách nhiệm trên nhóm chat, giúp CEO nắm chính xác nhịp độ thực thi từng bộ phận.',
    bullets: [
      'Thiết lập rõ một người chủ trì, nhóm phối hợp, ngày bắt đầu, hạn chót và tài liệu đính kèm.',
      'Phân nhóm trực quan theo trạng thái: Chưa thực hiện, Đang làm, Sắp đến hạn, Quá hạn.',
      'Cập nhật phần trăm tiến độ và trao đổi vướng mắc trực tiếp ngay trong từng thẻ việc.',
      'Liên thông chặt với Hợp đồng, Văn bản và tự động đổ số liệu sang Báo cáo công việc.'
    ],
    workflowSteps: [
      { step: '01', title: 'Phân rã đầu việc', desc: 'Chia kế hoạch phòng ban hoặc hợp đồng thành nhiệm vụ đo lường được.' },
      { step: '02', title: 'Giao rõ chủ trì', desc: 'Chỉ định một người chịu trách nhiệm chính và mốc nghiệm thu.' },
      { step: '03', title: 'Cảnh báo cận hạn', desc: 'Cập nhật % tiến độ thực tế và làm nổi bật hạng mục có nguy cơ trễ.' },
      { step: '04', title: 'Nghiệm thu & báo cáo', desc: 'Xác nhận hoàn thành và tổng hợp số liệu về bảng điều hành CEO.' }
    ],
    preview: {
      header: 'Bảng việc · Triển khai hạ tầng số',
      badge: 'Theo dõi tiến độ',
      items: [
        { title: '#CV-208 · Bàn giao hồ sơ kỹ thuật đợt 1', meta: 'Chủ trì: Nguyễn Minh · Tiến độ: 85% · Sắp đến hạn', actionLabel: 'Cập nhật hoàn thành 100%', doneLabel: 'Đã chuyển trạng thái: Hoàn thành (100%)' },
        { title: '#CV-214 · Đối soát biên bản nghiệm thu', meta: 'Gắn với Hợp đồng HD-2026-09 · Đang thực hiện', actionLabel: 'Gửi duyệt trưởng bộ phận', doneLabel: 'Đã gửi yêu cầu nghiệm thu lên Trưởng phòng' }
      ]
    }
  },
  {
    id: 'quan-ly-bao-cao-cong-viec',
    category: 'work',
    categoryLabel: 'Công việc & Quy trình',
    icon: 'assets/icons/ui-bar-chart-3.svg',
    tone: 'cyan',
    status: 'live',
    statusLabel: 'Đang vận hành',
    name: 'Quản lý báo cáo công việc',
    shortSub: 'Tổng hợp báo cáo ngày, tuần, tháng',
    title: 'Quản lý Báo cáo công việc định kỳ',
    lead: 'Chuẩn hóa biểu mẫu báo cáo ngày, tuần, tháng gắn trực tiếp dữ liệu tiến độ thực tế từ phân hệ Triển khai công việc phục vụ giao ban Ban Giám đốc.',
    managementValue: 'Tiết kiệm hàng giờ tổng hợp báo cáo thủ công mỗi tuần, giúp lãnh đạo ra quyết định kịp thời dựa trên số liệu trung thực.',
    bullets: [
      'Khung báo cáo ngày, tuần, tháng chuẩn hóa thống nhất cho từng vị trí và phòng ban.',
      'Tự động kế thừa danh sách đầu việc đã xong, đang làm và quá hạn trong kỳ.',
      'Tổng hợp từ nhân viên lên trưởng phòng và trình Ban Giám đốc duyệt trên một luồng.',
      'Lưu trữ lịch sử báo cáo làm cơ sở minh bạch cho đánh giá hiệu suất định kỳ.'
    ],
    workflowSteps: [
      { step: '01', title: 'Kế thừa dữ liệu việc', desc: 'Tự động lấy danh sách đầu việc từ phân hệ Triển khai công việc.' },
      { step: '02', title: 'Nộp báo cáo chuẩn', desc: 'Bổ sung kết quả nổi bật, vướng mắc và kế hoạch kỳ tiếp theo.' },
      { step: '03', title: 'Trưởng phòng rà soát', desc: 'Đối chiếu tiến độ, nhận xét và tổng hợp báo cáo toàn bộ phận.' },
      { step: '04', title: 'Trình Ban Giám đốc', desc: 'CEO nắm toàn cảnh hiệu suất các phòng ban trước buổi giao ban.' }
    ],
    preview: {
      header: 'Báo cáo tuần 14 · Phòng Triển khai',
      badge: 'Tự động kế thừa số liệu',
      items: [
        { title: 'Tổng hợp: 24 việc hoàn thành · 3 việc quá hạn', meta: 'Kế thừa tự động từ dữ liệu thực thi tuần 14', actionLabel: 'Xuất trình Ban Giám đốc', doneLabel: 'Đã trình báo cáo tuần tới Ban Giám đốc' },
        { title: 'Đề xuất tháo gỡ tiến độ cung ứng vật tư', meta: 'Gắn thẻ ưu tiên giao ban sáng thứ Hai', actionLabel: 'Ghi nhận ý kiến duyệt', doneLabel: 'Đã duyệt phương án điều phối bổ sung' }
      ]
    }
  },
  {
    id: 'cham-soc-khach-hang',
    category: 'business',
    categoryLabel: 'Kinh doanh & Bán hàng',
    icon: 'assets/icons/ui-users.svg',
    tone: 'emerald',
    status: 'live',
    statusLabel: 'Đang vận hành',
    name: 'Chăm sóc khách hàng',
    shortSub: 'Tập trung hồ sơ & lịch sử giao dịch',
    title: 'Chăm sóc khách hàng (CRM)',
    lead: 'Hợp nhất dữ liệu khách hàng về một kho hồ sơ tập trung thuộc quyền sở hữu của doanh nghiệp, theo dõi trọn lịch sử tư vấn, báo giá, đơn hàng và hợp đồng.',
    managementValue: 'Bảo toàn trọn vẹn tài sản dữ liệu khách hàng khi thay đổi nhân sự kinh doanh, tăng tỷ lệ chuyển đổi và doanh thu tái ký.',
    bullets: [
      'Quản lý hồ sơ khách hàng theo ngành nghề, khu vực, đầu mối và mức độ tiềm năng.',
      'Lưu nhật ký trao đổi tư vấn, lịch hẹn chăm sóc và tài liệu đã gửi qua từng giai đoạn.',
      'Phân quyền chặt phạm vi xem dữ liệu khách hàng theo từng nhân sự và cấp quản lý.',
      'Chuyển một chạm sang lập Báo giá, Đơn đặt hàng và Hợp đồng không cần nhập lại.'
    ],
    workflowSteps: [
      { step: '01', title: 'Tập trung hồ sơ', desc: 'Chuẩn hóa thông tin liên hệ và phân nhóm khách hàng về một kho chung.' },
      { step: '02', title: 'Lưu nhật ký chăm sóc', desc: 'Ghi nhận lịch sử trao đổi và đặt lịch hẹn bám sát cơ hội.' },
      { step: '03', title: 'Khởi tạo báo giá', desc: 'Kế thừa sẵn dữ liệu khách hàng để tạo báo giá chỉ với một chạm.' },
      { step: '04', title: 'Chăm sóc tái ký', desc: 'Nhắc lịch bảo hành, gia hạn hợp đồng và chăm sóc sau bán định kỳ.' }
    ],
    preview: {
      header: 'Hồ sơ CRM · Công ty Xây dựng Hoàng Phát',
      badge: 'Tài sản doanh nghiệp',
      items: [
        { title: 'Nhật ký: Đã gửi hồ sơ năng lực và khảo sát nhu cầu', meta: 'Phụ trách: Trần Nam · Hạng: Khách hàng trọng điểm', actionLabel: 'Chuyển lập Báo giá', doneLabel: 'Đã mở phiếu Báo giá kế thừa từ CRM' },
        { title: 'Lịch chăm sóc định kỳ sau nghiệm thu Q2', meta: 'Tự động nhắc lịch sau 30 ngày bàn giao', actionLabel: 'Ghi nhận cuộc gọi', doneLabel: 'Đã lưu nhật ký chăm sóc lúc 10:25' }
      ]
    }
  },
  {
    id: 'quan-ly-bao-gia',
    category: 'business',
    categoryLabel: 'Kinh doanh & Bán hàng',
    icon: 'assets/icons/ui-file-text.svg',
    tone: 'cobalt',
    status: 'live',
    statusLabel: 'Đang vận hành',
    name: 'Quản lý báo giá',
    shortSub: 'Lập báo giá chuẩn, kiểm soát chiết khấu',
    title: 'Quản lý Báo giá bán hàng',
    lead: 'Khởi tạo nhanh phiếu báo giá từ danh mục hàng hóa chuẩn, kiểm soát chặt hạn mức chiết khấu qua luồng trình duyệt trực tuyến và theo dõi tỷ lệ chốt đơn.',
    managementValue: 'Rút ngắn thời gian phản hồi báo giá cho khách hàng, loại bỏ sai sót nhầm đơn giá – thuế suất và dự báo chính xác doanh số.',
    bullets: [
      'Tự động lấy thông tin khách hàng, mã hàng, đơn vị tính, đơn giá niêm yết và thuế suất.',
      'Trình quản lý phê duyệt trực tuyến khi mức chiết khấu vượt khung quy định.',
      'Theo dõi trạng thái báo giá (đã gửi, đang thương thảo, đã chốt) theo từng phiên bản.',
      'Chuyển thẳng báo giá đã chốt sang Đơn đặt hàng hoặc Hợp đồng bán.'
    ],
    workflowSteps: [
      { step: '01', title: 'Chọn danh mục chuẩn', desc: 'Kế thừa khách hàng từ CRM và áp đúng bảng giá công ty.' },
      { step: '02', title: 'Duyệt mức chiết khấu', desc: 'Trình cấp quản lý phê duyệt nhanh các điều khoản thương mại riêng.' },
      { step: '03', title: 'Phát hành & theo dõi', desc: 'Xuất báo giá chuẩn thương hiệu và bám sát phản hồi đàm phán.' },
      { step: '04', title: 'Chốt sang đơn hàng', desc: 'Chuyển trực tiếp báo giá thành Đơn đặt hàng hoặc Hợp đồng.' }
    ],
    preview: {
      header: 'Báo giá #BG-2026-118 · Gói thiết bị đồng bộ',
      badge: 'Kiểm soát chiết khấu',
      items: [
        { title: 'Tổng giá trị: 420.000.000 đ · Chiết khấu đề xuất: 5%', meta: 'Trong hạn mức duyệt Trưởng phòng Kinh doanh', actionLabel: 'Duyệt phát hành báo giá', doneLabel: 'Đã duyệt & sẵn sàng gửi đối tác' },
        { title: 'Khách hàng xác nhận chấp thuận đơn giá', meta: 'Liên thông trực tiếp sang quy trình đặt hàng', actionLabel: 'Chuyển thành Đơn đặt hàng', doneLabel: 'Đã sinh Đơn đặt hàng #DH-2026-094' }
      ]
    }
  },
  {
    id: 'quan-ly-don-dat-hang',
    category: 'business',
    categoryLabel: 'Kinh doanh & Bán hàng',
    icon: 'assets/icons/ui-clipboard-list.svg',
    tone: 'cyan',
    status: 'live',
    statusLabel: 'Đang vận hành',
    name: 'Quản lý đơn đặt hàng',
    shortSub: 'Đồng bộ tồn kho khả dụng & giao nhận',
    title: 'Quản lý Đơn đặt hàng',
    lead: 'Kết nối bộ ba Kinh doanh – Kho vận – Kế toán ngay khi xác nhận đơn đặt hàng, đối chiếu tức thời tồn kho khả dụng trước khi cam kết ngày giao.',
    managementValue: 'Ngăn ngừa bán vượt tồn, loại bỏ sai sót giao nhầm chủng loại và kiểm soát doanh thu đơn hàng theo thời gian thực.',
    bullets: [
      'Sinh mã đơn chuẩn hóa, quản lý rõ danh mục hàng, số lượng, giá trị và hạn giao cam kết.',
      'Kiểm tra ngay lượng tồn kho khả dụng để giữ hàng cho đơn đã xác nhận.',
      'Theo dõi tiến độ xuất kho, giao nhận từng đợt và đính kèm biên bản bàn giao.',
      'Tự động đồng bộ giá trị phải thu sang Hợp đồng và Sổ thu chi.'
    ],
    workflowSteps: [
      { step: '01', title: 'Khởi tạo đơn hàng', desc: 'Tạo mới hoặc kế thừa thẳng từ phiếu Báo giá đã chốt.' },
      { step: '02', title: 'Giữ tồn kho khả dụng', desc: 'Đối chiếu Kho hàng và phát lệnh đề nghị xuất kho tự động.' },
      { step: '03', title: 'Bàn giao & nghiệm thu', desc: 'Cập nhật trạng thái đóng gói, vận chuyển và biên bản giao nhận.' },
      { step: '04', title: 'Đối soát doanh thu', desc: 'Chuyển số liệu công nợ phải thu sang Sổ thu chi của kế toán.' }
    ],
    preview: {
      header: 'Đơn đặt hàng #DH-2026-094 · Đang giữ kho',
      badge: 'Kinh doanh ↔ Kho ↔ Kế toán',
      items: [
        { title: 'Kiểm tra mã vật tư VT-88: Tồn khả dụng 140 bộ', meta: 'Đơn cần: 45 bộ · Đủ hàng giao ngay trong ngày', actionLabel: 'Giữ hàng & tạo phiếu xuất', doneLabel: 'Đã giữ 45 bộ và gửi lệnh xuất tới Kho' },
        { title: 'Giá trị đơn hàng: 420.000.000 đ (tạm ứng 40%)', meta: 'Chờ kế toán ghi nhận đợt thanh toán 1', actionLabel: 'Đồng bộ sang Sổ thu chi', doneLabel: 'Đã tạo lịch thu 168.000.000 đ trên Sổ thu chi' }
      ]
    }
  },
  {
    id: 'quan-ly-hop-dong',
    category: 'business',
    categoryLabel: 'Kinh doanh & Bán hàng',
    icon: 'assets/icons/ui-file-pen-line.svg',
    tone: 'cobalt',
    status: 'live',
    statusLabel: 'Đang vận hành',
    name: 'Quản lý hợp đồng',
    shortSub: 'Phụ lục, tiến độ việc & công nợ hợp đồng',
    title: 'Quản lý Hợp đồng mua & bán',
    lead: 'Tập trung toàn bộ hợp đồng kinh tế, phụ lục điều chỉnh và biên bản nghiệm thu trong một hồ sơ số gắn trực tiếp với đầu việc thực thi và lịch công nợ.',
    managementValue: 'Kiểm soát chặt nghĩa vụ pháp lý, tiến độ cam kết và cảnh báo kịp thời các hợp đồng đến hạn thanh toán hoặc gia hạn.',
    bullets: [
      'Phân tách rõ Hợp đồng bán, Hợp đồng mua, phụ lục phát sinh và bản scan pháp lý.',
      'Gắn trực tiếp danh sách đầu việc triển khai vào từng mã hợp đồng để bám sát tiến độ.',
      'Theo dõi chi tiết giá trị ký kết, giá trị đã nghiệm thu, số tiền đã thu chi và công nợ.',
      'Cảnh báo tự động hợp đồng sắp hết hiệu lực, đến kỳ thanh toán hoặc cần thanh lý.'
    ],
    workflowSteps: [
      { step: '01', title: 'Lưu hồ sơ pháp lý', desc: 'Ghi nhận mã hợp đồng, đối tác, giá trị ký kết và bản scan đóng dấu.' },
      { step: '02', title: 'Gắn việc triển khai', desc: 'Phân công nhiệm vụ thực hiện tới các phòng ban theo đúng cam kết.' },
      { step: '03', title: 'Theo dõi nghiệm thu', desc: 'Cập nhật phụ lục điều chỉnh và các đợt bàn giao thực tế.' },
      { step: '04', title: 'Đối soát công nợ', desc: 'Liên thông Sổ thu chi để nắm rõ số tiền đã thanh toán và còn lại.' }
    ],
    preview: {
      header: 'Hợp đồng #HD-2026-09 · Đang thực hiện',
      badge: 'Gắn việc & dòng tiền',
      items: [
        { title: 'Giá trị hợp đồng: 1.250.000.000 đ · Đã thu: 60%', meta: 'Còn lại: 500.000.000 đ · Tiến độ việc: 12/14 hạng mục', actionLabel: 'Cập nhật mốc nghiệm thu đợt 2', doneLabel: 'Đã xác nhận nghiệm thu đợt 2 (85%)' },
        { title: 'Phụ lục gia hạn bảo trì năm thứ 2', meta: 'Hết hiệu lực sau 25 ngày · Hệ thống tự động nhắc', actionLabel: 'Mở đầu việc gia hạn', doneLabel: 'Đã tạo đầu việc chuẩn bị phụ lục gia hạn' }
      ]
    }
  },
  {
    id: 'quan-ly-kho-hang',
    category: 'finance',
    categoryLabel: 'Tài chính - Kho - Mua sắm',
    icon: 'assets/icons/ui-package.svg',
    tone: 'teal',
    status: 'live',
    statusLabel: 'Đang vận hành',
    name: 'Quản lý kho hàng',
    shortSub: 'Tồn thực tế, khả dụng theo lô & hạn dùng',
    title: 'Quản lý Kho hàng toàn hệ thống',
    lead: 'Minh bạch hóa biến động nhập – xuất – tồn vật tư, hàng hóa trên nhiều kho theo thời gian thực, tách bạch rõ tồn thực tế và tồn khả dụng đã giữ đơn.',
    managementValue: 'Giảm thiểu thất thoát vật tư và tồn kho ứ đọng, giúp Ban Giám đốc kiểm soát chính xác giá trị hàng hóa mọi lúc.',
    bullets: [
      'Hiển thị song song tồn kho thực tế và tồn kho khả dụng sẵn sàng cam kết bán mới.',
      'Quản lý chi tiết mã hàng, đơn vị tính quy đổi, số lô nhập và hạn sử dụng.',
      'Liên thông trực tiếp phiếu nhập, phiếu xuất và điều chuyển với Đơn hàng và Hợp đồng.',
      'Hỗ trợ kiểm kê định kỳ, tra cứu thẻ kho và cảnh báo mã hàng dưới định mức tối thiểu.'
    ],
    workflowSteps: [
      { step: '01', title: 'Chuẩn hóa danh mục kho', desc: 'Thiết lập mã hàng, đơn vị quy đổi và định mức tồn tối thiểu.' },
      { step: '02', title: 'Nhập – xuất liên thông', desc: 'Ghi nhận luồng hàng ra vào gắn thẳng mã đơn hàng hoặc dự án.' },
      { step: '03', title: 'Tính tồn khả dụng', desc: 'Tự động trừ lượng hàng đang giữ cho đơn xác nhận để báo số sạch.' },
      { step: '04', title: 'Kiểm kê & cảnh báo', desc: 'Đối chiếu số liệu thực tế và cảnh báo kịp thời mã cần nhập thêm.' }
    ],
    preview: {
      header: 'Kho trung tâm · Mã VT-204 (Thiết bị đo)',
      badge: 'Tồn thực tế vs Khả dụng',
      items: [
        { title: 'Tồn thực tế: 320 bộ · Đang giữ đơn: 45 bộ', meta: 'Tồn khả dụng sẵn sàng bán: 275 bộ · Lô L26-04', actionLabel: 'Duyệt phiếu xuất kho #PX-410', doneLabel: 'Đã xuất 45 bộ — Tồn thực tế còn 275 bộ' },
        { title: 'Cảnh báo định mức: Cảm biến áp suất CB-12', meta: 'Hiện còn 8 chiếc (Ngưỡng tối thiểu: 15 chiếc)', actionLabel: 'Lập đề xuất nhập bổ sung', doneLabel: 'Đã chuyển yêu cầu sang Quản lý mua sắm' }
      ]
    }
  },
  {
    id: 'so-thu-chi',
    category: 'finance',
    categoryLabel: 'Tài chính - Kho - Mua sắm',
    icon: 'assets/icons/ui-wallet.svg',
    tone: 'emerald',
    status: 'live',
    statusLabel: 'Đang vận hành',
    name: 'Sổ thu chi',
    shortSub: 'Phiếu thu chi, tạm ứng gắn mã hợp đồng',
    title: 'Quản lý Sổ thu chi & Dòng tiền nội bộ',
    lead: 'Ghi nhận mọi khoản thu, khoản chi và đề nghị tạm ứng gắn trực tiếp vào từng hợp đồng, đơn hàng hoặc dự án để đối chiếu ngân sách với thực chi.',
    managementValue: 'Minh bạch hóa từng dòng tiền ra vào, phòng ngừa chi vượt ngân sách và cung cấp số liệu tài chính quản trị kịp thời cho CEO.',
    bullets: [
      'Quản lý phiếu thu, phiếu chi, đề nghị thanh toán và hoàn ứng kèm chứng từ.',
      'Gắn trực tiếp từng khoản thu – chi vào mã hợp đồng hoặc dự án để tính hiệu quả.',
      'So sánh trực quan ngân sách kế hoạch với chi phí thực tế theo từng bộ phận.',
      'Tổng hợp tồn quỹ tiền mặt, tài khoản ngân hàng và xuất bảng kê đối soát.'
    ],
    workflowSteps: [
      { step: '01', title: 'Lập phiếu thu – chi', desc: 'Tạo đề nghị thu, chi hoặc tạm ứng kèm chứng từ và mã hợp đồng.' },
      { step: '02', title: 'Phê duyệt trực tuyến', desc: 'Kế toán trưởng và Ban Giám đốc duyệt hạn mức ngay trên Web/App.' },
      { step: '03', title: 'Khấu trừ công nợ', desc: 'Tự động cập nhật tiến độ thanh toán về hồ sơ Hợp đồng và Đơn hàng.' },
      { step: '04', title: 'Báo cáo tồn quỹ', desc: 'Cung cấp cân đối thu – chi và biến động dòng tiền theo thời gian thực.' }
    ],
    preview: {
      header: 'Sổ thu chi · Dòng tiền theo Hợp đồng',
      badge: 'Kiểm soát ngân sách',
      items: [
        { title: 'Đề nghị chi #PC-108 · Vật tư công trình 48.500.000 đ', meta: 'Gắn Hợp đồng HD-2026-09 · Trong dự toán ngân sách', actionLabel: 'Phê duyệt chi trực tuyến', doneLabel: 'Đã duyệt chi — Tồn quỹ cập nhật tức thời' },
        { title: 'Phiếu thu #PT-224 · Thanh toán đợt 1: 168.000.000 đ', meta: 'Tài khoản Vietcombank · Đối tác Minh Anh', actionLabel: 'Xác nhận trừ công nợ', doneLabel: 'Đã gạch nợ đợt 1 trên hồ sơ Hợp đồng' }
      ]
    }
  },
  {
    id: 'quan-ly-mua-sam',
    category: 'finance',
    categoryLabel: 'Tài chính - Kho - Mua sắm',
    icon: 'assets/icons/ui-shopping-cart.svg',
    tone: 'amber',
    status: 'analysis',
    statusLabel: 'Đang phân tích nghiệp vụ',
    name: 'Quản lý mua sắm',
    shortSub: 'Đề xuất mua, so sánh nhà cung cấp',
    title: 'Quản lý Mua sắm (Đang phân tích nghiệp vụ)',
    lead: 'Phân hệ đang được ACEO phân tích nghiệp vụ chuyên sâu nhằm khép kín chuỗi từ đề xuất mua vật tư, so sánh nhà cung cấp, duyệt ngân sách đến nhập kho.',
    managementValue: 'Kiểm soát chặt chi phí đầu vào, minh bạch quy trình chọn nhà cung cấp và ngăn chặn mua trùng lặp vật tư giữa các bộ phận.',
    bullets: [
      'Lập phiếu đề xuất mua hàng gắn nhu cầu dự án và tự động đối chiếu tồn kho hiện có.',
      'So sánh đơn giá, điều khoản thanh toán và tiến độ giao giữa nhiều nhà cung cấp.',
      'Trình duyệt mua sắm phân cấp theo hạn mức ngân sách của từng cấp quản lý.',
      'Định hướng liên thông thẳng sang Hợp đồng mua, Phiếu nhập kho và Sổ thu chi.'
    ],
    workflowSteps: [
      { step: '01', title: 'Đề xuất mua vật tư', desc: 'Tạo yêu cầu mua sắm và kiểm tra lượng tồn khả dụng trước khi đặt.' },
      { step: '02', title: 'So sánh nhà cung cấp', desc: 'Tổng hợp báo giá từ nhiều đơn vị trên cùng một bảng đối chiếu.' },
      { step: '03', title: 'Duyệt theo hạn mức', desc: 'Trình Ban Giám đốc xét duyệt phương án phù hợp ngân sách.' },
      { step: '04', title: 'Liên thông nhập kho', desc: 'Đồng bộ thẳng sang Hợp đồng mua, Kho hàng và Sổ thu chi.' }
    ],
    preview: {
      header: 'Mô hình phân tích · Đề xuất mua #MS-042',
      badge: 'Đang phân tích nghiệp vụ',
      items: [
        { title: 'So sánh 3 báo giá nhà cung cấp cáp điều khiển', meta: 'NCC A: 112tr (5 ngày) · NCC B: 108tr (7 ngày)', actionLabel: 'Chọn phương án tối ưu', doneLabel: 'Đã chọn NCC B theo tiêu chí chi phí và dự toán' },
        { title: 'Đối chiếu tồn kho trước khi phê duyệt ngân sách', meta: 'Kho chính còn 8 đơn vị · Cần mua bổ sung 42 đơn vị', actionLabel: 'Đăng ký nhận bản thử nghiệm', doneLabel: 'Đã ghi nhận đăng ký trải nghiệm sớm phân hệ Mua sắm' }
      ]
    }
  },
  {
    id: 'quan-ly-nguoi-ra-vao',
    category: 'hr',
    categoryLabel: 'Nhân sự & Kết nối mở B2B',
    icon: 'assets/icons/ui-qr-code.svg',
    tone: 'teal',
    status: 'live',
    statusLabel: 'Đang vận hành',
    name: 'Quản lý người ra vào',
    shortSub: 'Check-in mã QR nhân sự & khách đối tác',
    title: 'Quản lý Người ra vào bằng mã QR',
    lead: 'Thay thế sổ ghi chép thủ công tại lễ tân hoặc cổng bảo vệ bằng quy trình quét mã QR trên ứng dụng ACEO, phân tách rõ nhân sự nội bộ và khách đối tác.',
    managementValue: 'Tăng cường an ninh kiểm soát ra vào tại văn phòng, viện nghiên cứu hoặc nhà xưởng và nâng cao tính chuyên nghiệp đón tiếp.',
    bullets: [
      'Quét mã QR check-in và check-out tức thì tại cổng bảo vệ, sảnh lễ tân hoặc ứng dụng di động.',
      'Phân tách rõ lịch sử ra vào của cán bộ nhân viên với khách đối tác và phòng tiếp đón.',
      'Tra cứu tức thời danh sách người đang có mặt tại trụ sở theo thời gian thực.',
      'Xuất nhật ký ra vào theo ngày, tuần, tháng phục vụ quản trị hành chính nội bộ.'
    ],
    workflowSteps: [
      { step: '01', title: 'Quét QR tại cổng', desc: 'Nhân sự hoặc khách quét mã QR nhanh chóng ngay khi tới trụ sở.' },
      { step: '02', title: 'Ghi nhận tiếp đón', desc: 'Lưu chính xác giờ vào, mục đích làm việc và phòng ban tiếp đón.' },
      { step: '03', title: 'Giám sát hiện diện', desc: 'Hành chính nắm danh sách người đang làm việc tại trụ sở tức thời.' },
      { step: '04', title: 'Xuất nhật ký hành chính', desc: 'Truy xuất báo cáo lịch sử ra vào phục vụ đối chiếu an ninh.' }
    ],
    preview: {
      header: 'Cổng kiểm soát QR · Trụ sở chính',
      badge: 'Theo dõi hiện diện thực tế',
      items: [
        { title: 'Khách đối tác: Đoàn nghiệm thu Công ty Autech', meta: 'Check-in: 08:42 · Phòng tiếp đón: Ban Kỹ thuật', actionLabel: 'Xác nhận Check-out', doneLabel: 'Đã ghi nhận Check-out lúc 11:15' },
        { title: 'Nhân sự đang hiện diện tại trụ sở: 48 / 52 người', meta: '4 nhân sự đang đi công tác theo Lịch tuần', actionLabel: 'Xem nhật ký hôm nay', doneLabel: 'Đã mở nhật ký ra vào ca sáng hôm nay' }
      ]
    }
  },
  {
    id: 'quan-ly-cham-cong',
    category: 'hr',
    categoryLabel: 'Nhân sự & Kết nối mở B2B',
    icon: 'assets/icons/ui-clock.svg',
    tone: 'amber',
    status: 'wip',
    statusLabel: 'Đang hoàn thiện',
    name: 'Quản lý chấm công',
    shortSub: 'Ca làm việc, đơn nghỉ & bảng công kỳ',
    title: 'Quản lý Chấm công (Đang hoàn thiện)',
    lead: 'Phân hệ đang được ACEO hoàn thiện để khép kín thiết lập ca làm việc, gửi duyệt đơn nghỉ phép, công tác, giải trình công và tổng hợp bảng công cuối tháng.',
    managementValue: 'Hướng tới cắt giảm thời gian đối soát công thủ công cuối tháng và minh bạch dữ liệu ngày công giữa nhân sự với kế toán.',
    bullets: [
      'Cấu hình linh hoạt ca hành chính, ca kíp, danh mục ngày nghỉ lễ và quy định giờ công.',
      'Gửi duyệt đơn nghỉ phép, đi công tác hoặc giải trình công trực tuyến trên Web và App.',
      'Liên kết trực tiếp với Lịch làm việc và đơn từ đã duyệt để tổng hợp bảng công.',
      'Đang trong giai đoạn hoàn thiện đồng bộ cùng nhóm phân hệ hành chính – nhân sự.'
    ],
    workflowSteps: [
      { step: '01', title: 'Thiết lập ca làm việc', desc: 'Cấu hình khung giờ chuẩn và lịch nghỉ theo từng bộ phận.' },
      { step: '02', title: 'Gửi đơn trực tuyến', desc: 'Nhân sự tạo đơn nghỉ phép, công tác hoặc giải trình công trên App.' },
      { step: '03', title: 'Quản lý phê duyệt', desc: 'Trưởng bộ phận kiểm tra và xác nhận đơn từ minh bạch.' },
      { step: '04', title: 'Tổng hợp bảng công', desc: 'Tự động kết xuất bảng công chuẩn phục vụ đối chiếu tính lương.' }
    ],
    preview: {
      header: 'Bảng công tháng · Đang hoàn thiện',
      badge: 'Lộ trình phát hành gần',
      items: [
        { title: 'Đơn xin đi công tác hiện trường (2 ngày)', meta: 'Liên kết tự động với Lịch làm việc đã duyệt', actionLabel: 'Mô phỏng duyệt đơn công', doneLabel: 'Đã duyệt đơn — Cập nhật 2 công công tác' },
        { title: 'Tổng hợp công chuẩn: 21.5 / 22 ngày công', meta: 'Đồng bộ đơn nghỉ phép và giải trình trực tuyến', actionLabel: 'Đăng ký trải nghiệm bản Beta', doneLabel: 'Đã ghi nhận đăng ký dùng thử phân hệ Chấm công' }
      ]
    }
  }
];

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderStatusBadge(mod) {
  if (mod.status === 'live') return '';
  const cls = mod.status === 'wip' ? 'v2-chip--wip' : 'v2-chip--analysis';
  return `<span class="v2-mod-badge ${cls}">${escapeHtml(mod.statusLabel)}</span>`;
}

function renderDirectory() {
  const grid = document.getElementById('v2-dir-grid');
  if (!grid) return;

  const filterBtns = [...document.querySelectorAll('[data-dir-filter]')];
  const searchInput = document.getElementById('v2-dir-search');
  const emptyBox = document.getElementById('v2-dir-empty');
  const countEl = document.getElementById('v2-dir-count');

  let activeCat = 'all';
  let query = '';
  let lockedDesktopHeight = 0;

  const isDesktopLock = () => window.matchMedia('(min-width: 1024px)').matches;
  const isUnfiltered = () => activeCat === 'all' && !query.trim();

  const measureAndLockFullHeight = (forceReset = false) => {
    if (!isDesktopLock()) {
      grid.style.removeProperty('--dir-locked-h');
      lockedDesktopHeight = 0;
      return;
    }
    if (!isUnfiltered()) return;

    if (forceReset) {
      grid.style.removeProperty('--dir-locked-h');
    }
    const prevMinH = grid.style.minHeight;
    grid.style.minHeight = '0px';
    const naturalH = Math.ceil(grid.getBoundingClientRect().height);
    grid.style.minHeight = prevMinH;

    if (naturalH > 0) {
      lockedDesktopHeight = Math.max(naturalH, 460);
      grid.style.setProperty('--dir-locked-h', `${lockedDesktopHeight}px`);
    }
  };

  const lockCurrentBeforeFilter = () => {
    if (!isDesktopLock()) return;
    if (isUnfiltered()) {
      const currentH = grid.getBoundingClientRect().height;
      if (currentH > 0) {
        lockedDesktopHeight = Math.max(Math.round(currentH * 100) / 100, 460);
        grid.style.setProperty('--dir-locked-h', `${lockedDesktopHeight}px`);
      }
    }
  };

  const syncFilterButtons = () => {
    filterBtns.forEach(b => {
      const on = (b.dataset.dirFilter || 'all') === activeCat;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
  };

  const applyRender = () => {
    const q = query.trim().toLowerCase();
    const visibleCats = activeCat === 'all'
      ? ACEO_V2_CATEGORIES
      : ACEO_V2_CATEGORIES.filter(c => c.id === activeCat);

    grid.dataset.cols = String(visibleCats.length);
    let totalShown = 0;

    const html = visibleCats.map(cat => {
      const items = ACEO_V2_MODULES.filter(m => {
        if (m.category !== cat.id) return false;
        if (!q) return true;
        const hay = `${m.name} ${m.shortSub} ${m.categoryLabel} ${m.title}`.toLowerCase();
        return hay.includes(q);
      });

      if (!items.length && q) return '';
      totalShown += items.length;

      return `
        <div class="v2-dir-col" data-cat-col="${escapeHtml(cat.id)}">
          <div class="v2-dir-col__head">
            <p class="v2-dir-col__title">${escapeHtml(cat.label)}</p>
            <p class="v2-dir-col__sub">${escapeHtml(cat.subtitle)}</p>
          </div>
          <ul class="v2-dir-list">
            ${items.map(mod => `
              <li>
                <button type="button" class="v2-mod-item" data-module-id="${escapeHtml(mod.id)}">
                  <span class="v2-mod-item__icon v2-tone--${escapeHtml(mod.tone)}" aria-hidden="true">
                    <img src="${escapeHtml(mod.icon)}" alt="" width="20" height="20">
                  </span>
                  <span class="v2-mod-item__body">
                    <span class="v2-mod-item__top">
                      <span class="v2-mod-item__name">${escapeHtml(mod.name)}</span>
                      ${renderStatusBadge(mod)}
                    </span>
                    <span class="v2-mod-item__sub">${escapeHtml(mod.shortSub)}</span>
                  </span>
                </button>
              </li>
            `).join('')}
          </ul>
        </div>
      `;
    }).join('');

    if (totalShown === 0) {
      grid.dataset.empty = 'true';
      grid.innerHTML = `
        <div class="v2-dir-empty-in">
          <p>Không tìm thấy phân hệ phù hợp với “${escapeHtml(query.trim())}”.</p>
          <button type="button" class="btn btn--secondary btn--sm" data-dir-reset>Hiển thị lại tất cả 15 phân hệ</button>
        </div>
      `;
    } else {
      delete grid.dataset.empty;
      grid.innerHTML = html;
    }

    if (emptyBox) {
      emptyBox.hidden = true;
    }
    if (countEl) {
      countEl.textContent = `Hiển thị ${totalShown} / 15 phân hệ`;
    }
  };

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      lockCurrentBeforeFilter();
      activeCat = btn.dataset.dirFilter || 'all';
      syncFilterButtons();
      applyRender();
      if (isUnfiltered() && !lockedDesktopHeight) {
        measureAndLockFullHeight(true);
      }
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      lockCurrentBeforeFilter();
      query = searchInput.value;
      applyRender();
      if (isUnfiltered() && !lockedDesktopHeight) {
        measureAndLockFullHeight(true);
      }
    });
  }

  grid.addEventListener('click', e => {
    if (e.target.closest?.('[data-dir-reset]')) {
      activeCat = 'all';
      query = '';
      if (searchInput) searchInput.value = '';
      syncFilterButtons();
      applyRender();
      requestAnimationFrame(() => measureAndLockFullHeight(true));
      return;
    }
    const btn = e.target.closest?.('.v2-mod-item[data-module-id]');
    if (!btn) return;
    openModuleDrawer(btn.dataset.moduleId, btn);
  });

  applyRender();
  requestAnimationFrame(() => measureAndLockFullHeight(true));

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (isUnfiltered()) {
        requestAnimationFrame(() => measureAndLockFullHeight(true));
      }
    });
  }

  window.addEventListener('load', () => {
    if (isUnfiltered()) {
      requestAnimationFrame(() => measureAndLockFullHeight(true));
    }
  }, { once: true });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!isDesktopLock()) {
        grid.style.removeProperty('--dir-locked-h');
        lockedDesktopHeight = 0;
      } else if (isUnfiltered()) {
        measureAndLockFullHeight(true);
      }
    }, 120);
  });
}

let lastTriggerBtn = null;

function buildDrawerContent(mod) {
  const statusTone = mod.status === 'live'
    ? 'v2-status--live'
    : mod.status === 'wip'
      ? 'v2-status--wip'
      : 'v2-status--analysis';

  return `
    <div class="v2-drawer__head">
      <div class="v2-drawer__identity">
        <span class="v2-mod-item__icon v2-mod-item__icon--lg v2-tone--${escapeHtml(mod.tone)}" aria-hidden="true">
          <img src="${escapeHtml(mod.icon)}" alt="" width="24" height="24">
        </span>
        <div>
          <div class="v2-drawer__badges">
            <span class="v2-drawer__cat">${escapeHtml(mod.categoryLabel)}</span>
            <span class="v2-drawer__status ${statusTone}">${escapeHtml(mod.statusLabel)}</span>
          </div>
          <h3 id="v2-drawer-title" class="v2-drawer__title">${escapeHtml(mod.title)}</h3>
        </div>
      </div>
      <button type="button" class="v2-drawer__close" id="v2-drawer-close" aria-label="Đóng chi tiết phân hệ">
        <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path d="M4 4l10 10M14 4L4 14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
      </button>
    </div>

    <div class="v2-drawer__body">
      <p class="v2-drawer__lead">${escapeHtml(mod.lead)}</p>

      <div class="v2-drawer__value">
        <span class="t-label">Giá trị quản trị cho Ban Giám đốc</span>
        <p>${escapeHtml(mod.managementValue)}</p>
      </div>

      <div class="v2-drawer__section">
        <h4 class="t-label">Quy trình vận hành 4 bước</h4>
        <ol class="v2-drawer__steps">
          ${mod.workflowSteps.map(s => `
            <li class="v2-step-card">
              <span class="v2-step-card__num mono">${escapeHtml(s.step)}</span>
              <strong>${escapeHtml(s.title)}</strong>
              <p>${escapeHtml(s.desc)}</p>
            </li>
          `).join('')}
        </ol>
      </div>

      <div class="v2-drawer__section">
        <h4 class="t-label">Mô phỏng thao tác nhanh trên phân hệ</h4>
        <div class="v2-preview-box">
          <div class="v2-preview-box__head">
            <span>${escapeHtml(mod.preview.header)}</span>
            <span class="v2-preview-box__badge">${escapeHtml(mod.preview.badge)}</span>
          </div>
          <div class="v2-preview-box__list">
            ${mod.preview.items.map((item, idx) => `
              <div class="v2-preview-row" data-preview-row="${idx}">
                <div class="v2-preview-row__info">
                  <strong>${escapeHtml(item.title)}</strong>
                  <span data-preview-meta="${escapeHtml(item.meta)}" data-preview-done="${escapeHtml(item.doneLabel)}">${escapeHtml(item.meta)}</span>
                </div>
                <button type="button" class="v2-preview-btn" data-preview-toggle data-label-default="${escapeHtml(item.actionLabel)}" data-label-done="Đã thực hiện">
                  ${escapeHtml(item.actionLabel)}
                </button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="v2-drawer__section">
        <h4 class="t-label">Năng lực cốt lõi</h4>
        <ul class="checks v2-drawer__bullets">
          ${mod.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
      </div>
    </div>

    <div class="v2-drawer__foot">
      <div class="v2-drawer__foot-meta">
        <span>Đồng bộ Web, iOS & Android</span>
        <span>Gói Tiêu chuẩn: 70.000 đ / user / tháng</span>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn--secondary" data-drawer-dismiss>Đóng lại</button>
        <button type="button" class="btn btn--primary" data-drawer-try="${escapeHtml(mod.name)}">
          Dùng thử phân hệ này
          <svg class="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path class="m-arrow__stem" d="M1 6h8"/><path class="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5"/></svg>
        </button>
      </div>
    </div>
  `;
}

export function openModuleDrawer(moduleId, triggerEl = null) {
  const drawer = document.getElementById('v2-mod-drawer');
  const mod = ACEO_V2_MODULES.find(m => m.id === moduleId);
  if (!drawer || !mod) return;

  lastTriggerBtn = triggerEl || document.activeElement;
  drawer.innerHTML = `<div class="v2-drawer__panel">${buildDrawerContent(mod)}</div>`;
  drawer.dataset.activeModule = mod.id;

  if (typeof drawer.showModal === 'function') {
    if (!drawer.open) drawer.showModal();
  } else {
    drawer.setAttribute('open', '');
  }
  document.body.classList.add('v2-drawer-open');

  const closeBtn = document.getElementById('v2-drawer-close');
  closeBtn?.focus();
}

function closeModuleDrawer() {
  const drawer = document.getElementById('v2-mod-drawer');
  if (!drawer) return;
  if (typeof drawer.close === 'function' && drawer.open) {
    drawer.close();
  } else {
    drawer.removeAttribute('open');
  }
  document.body.classList.remove('v2-drawer-open');
  if (lastTriggerBtn && typeof lastTriggerBtn.focus === 'function') {
    lastTriggerBtn.focus();
  }
}

function initDrawer() {
  const drawer = document.getElementById('v2-mod-drawer');
  if (!drawer) return;

  drawer.addEventListener('click', e => {
    if (e.target === drawer) {
      closeModuleDrawer();
      return;
    }
    if (e.target.closest?.('#v2-drawer-close') || e.target.closest?.('[data-drawer-dismiss]')) {
      closeModuleDrawer();
      return;
    }
    const toggleBtn = e.target.closest?.('[data-preview-toggle]');
    if (toggleBtn) {
      const row = toggleBtn.closest('.v2-preview-row');
      const meta = row?.querySelector('[data-preview-meta]');
      const active = toggleBtn.classList.toggle('is-done');
      toggleBtn.textContent = active ? toggleBtn.dataset.labelDone : toggleBtn.dataset.labelDefault;
      if (meta) {
        meta.textContent = active ? meta.dataset.previewDone : meta.dataset.previewMeta;
        row.classList.toggle('is-done', active);
      }
      return;
    }
    const tryBtn = e.target.closest?.('[data-drawer-try]');
    if (tryBtn) {
      const moduleName = tryBtn.dataset.drawerTry || '';
      closeModuleDrawer();
      const moduleSelect = document.getElementById('f-module');
      const formTarget = document.getElementById('trial') || document.getElementById('v2-trial-form') || document.getElementById('pricing');
      if (moduleSelect && moduleName) {
        const match = [...moduleSelect.options].find(opt => opt.value === moduleName || opt.textContent.includes(moduleName));
        if (match) {
          moduleSelect.value = match.value;
        } else {
          const opt = document.createElement('option');
          opt.value = moduleName;
          opt.textContent = `Phân hệ: ${moduleName}`;
          moduleSelect.appendChild(opt);
          moduleSelect.value = moduleName;
        }
      }
      if (formTarget) {
        formTarget.scrollIntoView({ behavior: 'auto', block: 'start' });
        const nameInput = document.getElementById('f-name');
        setTimeout(() => nameInput?.focus(), 60);
      }
    }
  });

  drawer.addEventListener('close', () => {
    document.body.classList.remove('v2-drawer-open');
  });

  // Expose helper for programmatic inspection & testing
  window.ACEO_V2_UI = {
    openModule: id => openModuleDrawer(id),
    closeModule: () => closeModuleDrawer(),
    modules: ACEO_V2_MODULES,
    categories: ACEO_V2_CATEGORIES
  };
}

function initEstimator() {
  const slider = document.getElementById('v2-est-users');
  const usersOut = document.getElementById('v2-est-users-val');
  const storageOut = document.getElementById('v2-est-storage-val');
  const monthlyOut = document.getElementById('v2-est-monthly-val');
  const annualOut = document.getElementById('v2-est-annual-val');
  const cycleBtns = [...document.querySelectorAll('[data-est-cycle]')];
  if (!slider || !usersOut || !storageOut || !monthlyOut) return;

  const UNIT_PRICE = 70000;
  const STORAGE_PER_USER = 10;
  let cycle = 'monthly';

  const formatVnd = num => `${new Intl.NumberFormat('vi-VN').format(num)} đ`;

  const update = () => {
    const users = Number(slider.value) || 25;
    const totalStorage = users * STORAGE_PER_USER;
    const monthly = users * UNIT_PRICE;
    const total = cycle === 'annual' ? monthly * 12 : monthly;

    usersOut.textContent = `${users} user`;
    storageOut.textContent = `${new Intl.NumberFormat('vi-VN').format(totalStorage)} GB`;
    monthlyOut.textContent = formatVnd(total);
    if (annualOut) {
      annualOut.textContent = cycle === 'annual'
        ? `Tổng chi phí 12 tháng (${formatVnd(monthly)} / tháng)`
        : `Tương đương ${formatVnd(monthly * 12)} / năm · Miễn phí tháng đầu`;
    }
  };

  slider.addEventListener('input', update);
  cycleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      cycle = btn.dataset.estCycle === 'annual' ? 'annual' : 'monthly';
      cycleBtns.forEach(b => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      update();
    });
  });

  update();
}

function initHeaderDropdownFallback() {
  // Support mega-menu keyboard Escape close cleanly
  const nav = document.querySelector('.nav');
  if (!nav) return;
  nav.querySelectorAll('.nav__menu a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => {
      if (document.activeElement && nav.contains(document.activeElement)) {
        document.activeElement.blur();
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderDirectory();
  initDrawer();
  initEstimator();
  initHeaderDropdownFallback();
});
