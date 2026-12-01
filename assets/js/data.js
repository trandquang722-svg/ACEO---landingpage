/* ==========================================================================
   ACEO v7.0 Master Data:
   - Exact 15 Official Modules with Explicit Legacy Tool Replacement Mapping
     (Google Workspace: Gmail, Drive, Calendar, Docs/Sheets/Forms + Trello/Zalo + Excel)
   - Detailed Operational Workflow Steps per Module (No real product screenshots / no simulator)
   - Verified Press/Article Links (Illustrated/Event media only) & 19 Partners
   - Transparent 3 Pricing Plans & FAQs
   ========================================================================== */

window.ACEO_CONFIG = {
  companyName: "Công ty Cổ phần Công nghệ ACEO",
  companyNameEn: "ACEO Technology Joint Stock Company",
  foundedDate: "10/03/2022",
  taxCode: "0109927346",
  address: "Số 269 phố Chùa Bộc, TP. Hà Nội",
  hotlineDisplay: "0981 610 303",
  hotlineHref: "tel:0981610303",
  emailContact: "contact@aceo.com.vn",
  emailAlt: "contact@aceo.vn",
  emailSupport: "app.dev@aceo.com.vn",
  appLoginUrl: "https://aceo.vn",
  appStoreUrl: "https://apps.apple.com/vn/app/aceo/id1574674861",
  googlePlayUrl: "https://play.google.com/store/apps/details?id=com.aceotechnology.sbm",
  unitPriceVnd: 70000,
  storagePerUserGb: 10,
  formEndpoint: ""
};

window.ACEO_ICONS = {
  mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M8 14h.01M12 14h.01M16 14h.01"/></svg>`,
  folder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/><path d="M12 10v6"/><path d="m9 13 3-3 3 3"/></svg>`,
  dispatch: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="m9 15 2 2 4-4"/></svg>`,
  gate: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`,
  crm: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  quote: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="12" y2="14"/></svg>`,
  order: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6"/><path d="M9 16h4"/></svg>`,
  contract: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M8 13h8"/><path d="M8 17h5"/></svg>`,
  tasks: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="m9 12 2 2 4-4"/></svg>`,
  warehouse: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>`,
  ledger: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><path d="M16 15h2"/></svg>`,
  report: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>`,
  procurement: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>`
};

window.ACEO_PARTNERS = [
  { name: "Viện Khoa học Thủy lợi Việt Nam", logo: "assets/images/partners/vien-khoa-hoc-thuy-loi-viet-nam.png" },
  { name: "Hội Đập lớn và Phát triển Nguồn nước VN", logo: "assets/images/partners/hoi-dap-lon-viet-nam.png" },
  { name: "Phòng TN Trọng điểm Quốc gia Sông biển", logo: "assets/images/partners/phong-thi-nghiem-trong-diem-qg.png" },
  { name: "Viện Thủy Công", logo: "assets/images/partners/vien-thuy-cong.png" },
  { name: "Viện Kỹ thuật Biển", logo: "assets/images/partners/vien-ky-thuat-bien.png" },
  { name: "Viện Khoa học Thủy lợi Miền Nam", logo: "assets/images/partners/vien-khtl-mien-nam.png" },
  { name: "Viện Bơm và Thiết bị Thủy lợi", logo: "assets/images/partners/vien-bom-thiet-bi-thuy-loi.png" },
  { name: "Viện Kinh tế và Quản lý Thủy lợi", logo: "assets/images/partners/vien-kinh-te-ql-thuy-loi.png" },
  { name: "Viện Nước, Tưới tiêu và Môi trường", logo: "assets/images/partners/vien-nuoc-tuoi-tieu-moi-truong.png" },
  { name: "Viện Thủy điện và Năng lượng Tái tạo", logo: "assets/images/partners/vien-thuy-dien-nltt.png" },
  { name: "Viện Sinh thái và Bảo vệ Công trình", logo: "assets/images/partners/vien-sinh-thai-bvct.png" },
  { name: "Trung tâm Công nghệ Phần mềm Thủy lợi", logo: "assets/images/partners/tt-cnpm-thuy-loi.png" },
  { name: "Trung tâm Tư vấn Quản lý Thủy nông", logo: "assets/images/partners/tt-tu-van-thuy-nong.png" },
  { name: "Công ty Xây dựng Tân Hoàng Phát", logo: "assets/images/partners/tan-hoang-phat.png" },
  { name: "Công ty Xây dựng và Thiết kế Luxhouse", logo: "assets/images/partners/luxhouse.png" },
  { name: "Autech Việt Nam", logo: "assets/images/partners/autech.png" },
  { name: "Công ty TNHH Lamore", logo: "assets/images/partners/lamore.png" },
  { name: "Công ty TNHH Hiroshu Sport", logo: "assets/images/partners/hiroshu.png" },
  { name: "Đơn vị Quản lý và Khai thác Cửa Đạt", logo: "assets/images/partners/cua-dat.png" }
];

window.ACEO_MODULE_GROUPS = [
  { id: "all", label: "Tất cả (15)" },
  { id: "office", label: "Văn phòng số (4)" },
  { id: "work", label: "Công việc & Báo cáo (2)" },
  { id: "business", label: "Kinh doanh & Tài chính (6)" },
  { id: "admin", label: "Hành chính & Mở rộng (3)" }
];

/* Exact 15 Official ACEO Modules — Explicitly Mapped to What They Replace */
window.ACEO_MODULES = [
  {
    id: "email-aceo",
    group: "office",
    icon: "mail",
    tone: "blue",
    status: "live",
    name: "Email ACEO",
    replaces: "Gmail · Outlook · Webmail rời",
    replacesCategory: "Hệ sinh thái Google Mail",
    replacesFull: "Thay thế Gmail / Google Workspace Mail, Outlook và hòm thư cá nhân dùng chung thiếu kiểm soát.",
    shortDesc: "Email tên miền thương hiệu miễn phí, gắn trực tiếp thư trao đổi vào đầu việc & văn bản nội bộ.",
    title: "Email ACEO — Thay thế Gmail & Webmail doanh nghiệp",
    lead: "Cấp miễn phí hòm thư mang tên miền riêng của doanh nghiệp, giao dịch thông suốt với Gmail, Outlook bên ngoài đồng thời chuyển thẳng thư thành công việc cần xử lý.",
    managementValue: "Chuẩn hóa hình ảnh thương hiệu, giữ trọn dữ liệu thư từ công ty và tránh sót việc trong hộp thư đến.",
    bullets: [
      "Miễn phí email tên miền riêng (ten@doanhnghiep.vn), giao dịch bình thường với Gmail, Outlook.",
      "Gắn hạn xử lý, phân loại trạng thái Đang xử lý, Quá hạn, Hoàn thành ngay trên luồng thư.",
      "Chuyển thẳng email quan trọng thành đầu việc hoặc lưu đính kèm về Tủ tài liệu tập trung."
    ],
    workflowSteps: [
      { step: "01", title: "Nhận thư tên miền", desc: "Tập trung toàn bộ giao dịch đối tác & nội bộ về tên miền công ty." },
      { step: "02", title: "Phân loại & gắn hạn", desc: "Chuyển thư cần hành động thành nhiệm vụ có người phụ trách." },
      { step: "03", title: "Phối hợp xử lý", desc: "Trao đổi ngay trên luồng email mà không phải chụp ảnh gửi qua Zalo." },
      { step: "04", title: "Lưu trữ tập trung", desc: "Bảo toàn lịch sử thư từ và tệp đính kèm khi nhân sự bàn giao." }
    ]
  },
  {
    id: "lich-lam-viec",
    group: "office",
    icon: "calendar",
    tone: "sky",
    status: "live",
    name: "Lịch làm việc",
    replaces: "Google Calendar · Lịch giấy · Nhắc lịch Zalo",
    replacesCategory: "Hệ sinh thái Google Calendar",
    replacesFull: "Thay thế Google Calendar rời rạc, bảng lịch công tác giấy và tin nhắn nhắc họp dễ trôi trên nhóm chat.",
    shortDesc: "Điều phối lịch công tác Ban Giám đốc, lịch họp phòng ban và nhắc lịch tự động trên điện thoại.",
    title: "Lịch làm việc — Thay thế Google Calendar & Lịch công tác giấy",
    lead: "Lập, duyệt và công bố lịch công tác tuần/tháng của Ban Giám đốc, lịch họp đơn vị và lịch cá nhân đồng bộ tức thời giữa trình duyệt Web và ứng dụng di động.",
    managementValue: "Xóa bỏ tình trạng trùng lịch họp, quên lịch tiếp khách và giúp mọi phòng ban chủ động phối hợp theo nhịp điều hành.",
    bullets: [
      "Hiển thị trực quan lịch tuần của lãnh đạo, phòng ban và cá nhân trên một màn hình thống nhất.",
      "Phân quyền thư ký/văn phòng đăng ký lịch công tác và trình lãnh đạo phê duyệt trực tuyến.",
      "Tự động gửi thông báo nhắc lịch họp, lịch công tác qua ứng dụng iOS & Android."
    ],
    workflowSteps: [
      { step: "01", title: "Đăng ký lịch tuần", desc: "Phòng ban hoặc trợ lý nhập lịch họp, lịch tiếp khách và công tác." },
      { step: "02", title: "Phê duyệt & công bố", desc: "Lãnh đạo duyệt lịch trực tuyến, công bố đồng bộ toàn công ty." },
      { step: "03", title: "Tự động nhắc lịch", desc: "Đẩy thông báo trước giờ họp tới đúng thành phần tham dự." },
      { step: "04", title: "Tra cứu đối chiếu", desc: "Lưu lịch sử công tác phục vụ tổng kết và đối chiếu chấm công." }
    ]
  },
  {
    id: "tu-tai-lieu",
    group: "office",
    icon: "folder",
    tone: "indigo",
    status: "live",
    name: "Tủ tài liệu",
    replaces: "Google Drive · Dropbox · OneDrive · Ổ đĩa rời",
    replacesCategory: "Hệ sinh thái Google Drive",
    replacesFull: "Thay thế Google Drive cá nhân, Dropbox, OneDrive, USB và các thư mục lưu rời rạc trên máy tính nhân viên.",
    shortDesc: "Kho lưu trữ điện tử tập trung 10 GB/user, phân quyền theo phòng ban và chống thất lạc hồ sơ.",
    title: "Tủ tài liệu — Thay thế Google Drive & Ổ đĩa lưu trữ rời",
    lead: "Số hóa trọn bộ quy trình nội bộ, biểu mẫu, hồ sơ dự án và tài liệu đào tạo trên kho lưu trữ đám mây riêng của doanh nghiệp (10 GB/user) với phân quyền chặt chẽ.",
    managementValue: "Tài liệu trở thành tài sản số tập trung của doanh nghiệp — tìm đúng bản chuẩn trong 5 giây và bàn giao tức thì khi đổi nhân sự.",
    bullets: [
      "Phân tách khoa học Tủ tài liệu cơ quan, Tủ phòng ban, Tủ cá nhân và Tài liệu chia sẻ.",
      "Phân quyền chi tiết ai được xem, tải xuống hay chỉnh sửa; lưu thùng rác an toàn 30 ngày.",
      "Xem trước tài liệu ngay trên trình duyệt, tìm nhanh theo từ khóa và cấp sẵn 10 GB/user."
    ],
    workflowSteps: [
      { step: "01", title: "Chuẩn hóa cây thư mục", desc: "Phân loại hồ sơ theo phòng ban, dự án, quy trình và loại tài liệu." },
      { step: "02", title: "Phân quyền bảo mật", desc: "Cấp quyền xem/sửa theo đúng vai trò, tránh rò rỉ dữ liệu nhạy cảm." },
      { step: "03", title: "Chia sẻ tức thời", desc: "Đính kèm trực tiếp vào công việc, văn bản, hợp đồng mà không gửi trùng file." },
      { step: "04", title: "Lưu trữ & khôi phục", desc: "Sao lưu tập trung trên đám mây, bảo toàn tri thức lâu dài." }
    ]
  },
  {
    id: "van-ban-den-di",
    group: "office",
    icon: "dispatch",
    tone: "teal",
    status: "live",
    name: "Văn bản đến – đi",
    replaces: "Sổ công văn giấy · Gửi file PDF qua Zalo/Email",
    replacesCategory: "Hành chính văn thư giấy",
    replacesFull: "Thay thế sổ đăng ký công văn giấy, việc đi xin chữ ký tay lòng vòng và chuyển bản scan PDF rời rạc qua nhóm chat.",
    shortDesc: "Vào sổ điện tử, trình lãnh đạo bút phê trực tuyến, giao xử lý có hạn và lưu trữ toàn bộ công văn.",
    title: "Văn bản đến – đi — Thay thế Sổ công văn & Luân chuyển giấy",
    lead: "Số hóa trọn vẹn vòng đời tiếp nhận công văn đến, trình Ban Giám đốc bút phê chỉ đạo, phân công phòng ban xử lý đúng hạn và phát hành văn bản đi.",
    managementValue: "Lãnh đạo phê duyệt và chỉ đạo xử lý văn bản ngay trên điện thoại, theo dõi chặt tiến độ phản hồi không để tồn đọng hồ sơ.",
    bullets: [
      "Đánh số ký hiệu tự động, phân loại độ khẩn và đính kèm bản mềm văn bản đến – đi.",
      "Trình lãnh đạo bút phê trực tuyến và tự động chuyển thành nhiệm vụ cho bộ phận xử lý.",
      "Lưu lịch sử luân chuyển minh bạch, tra cứu tức thì theo số hiệu, trích yếu hoặc ngày ban hành."
    ],
    workflowSteps: [
      { step: "01", title: "Tiếp nhận & vào sổ", desc: "Văn thư nhập số hiệu, trích yếu, cơ quan ban hành và bản scan." },
      { step: "02", title: "Bút phê lãnh đạo", desc: "Lãnh đạo đọc và ghi ý kiến chỉ đạo trực tuyến trên Web hoặc app." },
      { step: "03", title: "Phân xử lý có hạn", desc: "Chuyển đúng đơn vị chủ trì kèm hạn hoàn thành và theo dõi kết quả." },
      { step: "04", title: "Phát hành & lưu hồ sơ", desc: "Ban hành văn bản đi và lưu đồng bộ vào Tủ tài liệu doanh nghiệp." }
    ]
  },
  {
    id: "trien-khai-cong-viec",
    group: "work",
    icon: "tasks",
    tone: "blue",
    status: "live",
    name: "Triển khai công việc",
    replaces: "Trello · Asana · Google Tasks · Giao việc Zalo",
    replacesCategory: "Công cụ quản lý công việc & Chat",
    replacesFull: "Thay thế Trello, Asana, Jira đơn giản, Google Tasks, file Excel theo dõi đầu việc và thói quen giao việc dễ trôi trên Zalo.",
    shortDesc: "Giao việc theo cây dự án, rõ người chủ trì – hạn chót – % tiến độ và cảnh báo quá hạn tự động.",
    title: "Triển khai công việc — Thay thế Trello, Google Tasks & Giao việc Zalo",
    lead: "Tổ chức công việc bài bản từ mục tiêu công ty xuống dự án, hợp đồng và đầu việc chi tiết; minh bạch ai làm gì, hoàn thành bao nhiêu phần trăm và vướng ở khâu nào.",
    managementValue: "Chấm dứt cảnh giao việc xong bị quên hoặc trôi tin nhắn; CEO nhìn thấy ngay điểm nghẽn để tháo gỡ trước khi trễ tiến độ.",
    bullets: [
      "Phân rã công việc theo dự án, hợp đồng; gắn rõ 1 người chủ trì, người phối hợp và hạn chót.",
      "Tự động gom trạng thái Chưa thực hiện, Đang thực hiện, Quá hạn, Hoàn thành theo thời gian thực.",
      "Cập nhật tiến độ %, trao đổi trực tiếp trong thẻ việc và liên thông sang Báo cáo công việc."
    ],
    workflowSteps: [
      { step: "01", title: "Khởi tạo & phân rã", desc: "Chia dự án hoặc mục tiêu tháng thành đầu việc cụ thể có deadline." },
      { step: "02", title: "Giao đúng người", desc: "Xác định rõ người chịu trách nhiệm chính và các phòng ban phối hợp." },
      { step: "03", title: "Cập nhật & cảnh báo", desc: "Ghi nhận % tiến độ thực tế, tự động báo đỏ đầu việc sắp/đã quá hạn." },
      { step: "04", title: "Nghiệm thu kết quả", desc: "Đánh giá chất lượng hoàn thành và đổ thẳng dữ liệu về báo cáo CEO." }
    ]
  },
  {
    id: "quan-ly-bao-cao-cong-viec",
    group: "work",
    icon: "report",
    tone: "sky",
    status: "live",
    name: "Quản lý báo cáo công việc",
    replaces: "Google Forms · Báo cáo Word/PowerPoint · Gửi Zalo",
    replacesCategory: "Tổng hợp báo cáo thủ công",
    replacesFull: "Thay thế Google Forms, các mẫu báo cáo Word/Excel/PowerPoint gửi rời rạc qua email hoặc chat trước mỗi kỳ họp giao ban.",
    shortDesc: "Tự động tổng hợp báo cáo ngày/tuần/tháng theo phòng ban, dự án phục vụ điều hành của Ban Giám đốc.",
    title: "Quản lý báo cáo công việc — Thay thế Google Forms & Báo cáo Word/Excel",
    lead: "Chuẩn hóa nhịp báo cáo định kỳ trên cùng một hệ thống, liên kết trực tiếp dữ liệu từ các đầu việc đang triển khai để lãnh đạo không còn phải chờ tổng hợp thủ công.",
    managementValue: "Tiết kiệm hàng giờ họp giao ban mỗi tuần; quyết định của Ban Giám đốc dựa trên số liệu thực thi cập nhật thay vì cảm tính.",
    bullets: [
      "Nhân sự và trưởng phòng lập báo cáo ngày/tuần/tháng nhanh theo mẫu chuẩn thống nhất.",
      "Tự động tổng hợp tỷ lệ hoàn thành, khối lượng tồn đọng và kiến nghị vướng mắc theo đơn vị.",
      "Hỗ trợ lãnh đạo nắm toàn cảnh vận hành và đánh giá hiệu suất công bằng, minh bạch."
    ],
    workflowSteps: [
      { step: "01", title: "Liên kết đầu việc", desc: "Tự động kéo danh sách công việc đã làm và đang xử lý trong kỳ." },
      { step: "02", title: "Nộp báo cáo định kỳ", desc: "Nhân sự cập nhật kết quả, đề xuất tháo gỡ vướng mắc đúng hạn." },
      { step: "03", title: "Tổng hợp cấp phòng", desc: "Trưởng bộ phận rà soát và trình tổng hợp lên Ban Giám đốc." },
      { step: "04", title: "Điều hành ra quyết định", desc: "CEO nhìn rõ bức tranh hiệu suất để chỉ đạo kịp thời." }
    ]
  },
  {
    id: "cham-soc-khach-hang",
    group: "business",
    icon: "crm",
    tone: "red",
    status: "live",
    name: "Chăm sóc khách hàng",
    replaces: "Excel danh sách khách · Sổ danh bạ · Ghi chú cá nhân",
    replacesCategory: "Quản lý khách hàng rời rạc",
    replacesFull: "Thay thế các file Excel danh sách khách hàng lưu riêng trên máy từng nhân viên kinh doanh, danh bạ điện thoại và ghi chú giấy.",
    shortDesc: "Lưu tập trung hồ sơ khách hàng, phân hạng tiềm năng và toàn bộ lịch sử chăm sóc – giao dịch.",
    title: "Chăm sóc khách hàng (CRM) — Thay thế Excel khách hàng & Sổ ghi chú",
    lead: "Xây dựng tài sản dữ liệu khách hàng dùng chung toàn công ty, theo dõi sát hành trình từ khách hàng mới, đang chăm sóc đến đã ký hợp đồng và tái mua.",
    managementValue: "Không mất dữ liệu khách hàng khi nhân sự kinh doanh nghỉ việc; tăng tỷ lệ chốt đơn và giữ chân khách hàng lâu dài.",
    bullets: [
      "Quản lý hồ sơ doanh nghiệp, người liên hệ, nguồn khách hàng và phân hạng mức độ ưu tiên.",
      "Lưu xuyên suốt lịch sử gọi điện, gặp gỡ, báo giá, đơn hàng và hợp đồng trên 1 trang hồ sơ.",
      "Liên thông một chạm sang phân hệ Báo giá, Đơn đặt hàng và Hợp đồng."
    ],
    workflowSteps: [
      { step: "01", title: "Thu thập & phân loại", desc: "Lưu tập trung thông tin khách mới, phân nhóm theo ngành và tiềm năng." },
      { step: "02", title: "Ghi nhận chăm sóc", desc: "Cập nhật lịch sử trao đổi, nhu cầu thực tế và lịch hẹn chăm sóc tiếp." },
      { step: "03", title: "Chuyển cơ hội bán", desc: "Đẩy thẳng sang lập Báo giá hoặc Đơn hàng mà không nhập lại thông tin." },
      { step: "04", title: "Chăm sóc sau bán", desc: "Theo dõi chu kỳ bảo hành, gia hạn và cơ hội bán chéo bền vững." }
    ]
  },
  {
    id: "quan-ly-bao-gia",
    group: "business",
    icon: "quote",
    tone: "blue",
    status: "live",
    name: "Quản lý báo giá",
    replaces: "Google Docs · Word · Excel lập báo giá thủ công",
    replacesCategory: "Soạn thảo báo giá rời rạc",
    replacesFull: "Thay thế việc sao chép sửa tay các file Word, Google Docs, Excel báo giá dễ sai đơn giá, lệch chiết khấu và khó kiểm soát phiên bản.",
    shortDesc: "Lập phiếu báo giá chuẩn mẫu lấy sẵn danh mục hàng hóa, duyệt chiết khấu và theo dõi chốt đơn.",
    title: "Quản lý báo giá — Thay thế Word, Google Docs & Excel báo giá",
    lead: "Tạo nhanh phiếu báo giá chuyên nghiệp lấy trực tiếp từ danh mục sản phẩm/vật tư và bảng giá chuẩn, kiểm soát chặt tỷ lệ chiết khấu và lịch sử sửa đổi.",
    managementValue: "Rút ngắn thời gian gửi báo giá cho khách, chặn sai sót nhầm giá và đo lường chính xác tỷ lệ chuyển đổi của đội kinh doanh.",
    bullets: [
      "Tự động lấy thông tin khách hàng, mã hàng, đơn vị tính, đơn giá và thuế VAT chuẩn.",
      "Quản lý luồng duyệt báo giá, chiết khấu đặc biệt và theo dõi tình trạng đã gửi / đã duyệt.",
      "Chuyển thẳng báo giá đã chốt sang Đơn đặt hàng hoặc Hợp đồng chỉ bằng một thao tác."
    ],
    workflowSteps: [
      { step: "01", title: "Chọn khách & hàng hóa", desc: "Lấy sẵn dữ liệu từ CRM và danh mục vật tư chuẩn của công ty." },
      { step: "02", title: "Áp chiết khấu & duyệt", desc: "Kiểm soát hạn mức giá và trình quản lý phê duyệt trực tuyến." },
      { step: "03", title: "Gửi khách & theo dõi", desc: "Xuất mẫu báo giá chuẩn thương hiệu và bám sát phản hồi khách." },
      { step: "04", title: "Chuyển sang Đơn hàng", desc: "Kế thừa toàn bộ danh mục sang Đơn đặt hàng hoặc Hợp đồng." }
    ]
  },
  {
    id: "quan-ly-don-dat-hang",
    group: "business",
    icon: "order",
    tone: "sky",
    status: "live",
    name: "Quản lý đơn đặt hàng",
    replaces: "Google Sheets đơn hàng · Chốt đơn qua tin nhắn Zalo",
    replacesCategory: "Theo dõi đơn hàng rời rạc",
    replacesFull: "Thay thế bảng Google Sheets theo dõi đơn hàng dễ ghi đè sai sót và cách báo đơn rời rạc qua tin nhắn cho bộ phận kho – giao vận.",
    shortDesc: "Kiểm soát trọn vòng đời đơn đặt hàng từ chốt đơn, đối chiếu tồn kho đến giao hàng & ghi nhận doanh thu.",
    title: "Quản lý đơn đặt hàng — Thay thế Google Sheets & Nhắn tin báo đơn",
    lead: "Số hóa toàn bộ đơn đặt hàng từ lúc khách xác nhận cho đến khi tạo phiếu xuất kho, bàn giao hàng hóa và chuyển sang theo dõi công nợ – thu tiền.",
    managementValue: "Kinh doanh, kho vận và kế toán cùng nhìn một trạng thái đơn hàng — không bỏ sót đơn, không giao nhầm hàng.",
    bullets: [
      "Cấp mã đơn tự động, ghi rõ thông tin khách hàng, mặt hàng, giá trị và tiến độ giao nhận.",
      "Đối chiếu ngay lượng tồn khả dụng trong Kho hàng để cam kết lịch giao chính xác.",
      "Đồng bộ dữ liệu đơn đặt hàng sang Hợp đồng, Phiếu xuất kho và Sổ thu chi."
    ],
    workflowSteps: [
      { step: "01", title: "Khởi tạo đơn hàng", desc: "Tạo trực tiếp từ báo giá đã chốt hoặc nhập mới theo yêu cầu khách." },
      { step: "02", title: "Kiểm tra & giữ kho", desc: "Đối chiếu tồn khả dụng và gửi yêu cầu xuất kho tự động." },
      { step: "03", title: "Theo dõi giao nhận", desc: "Cập nhật trạng thái đang giao, đã giao một phần hoặc hoàn tất." },
      { step: "04", title: "Chuyển đối soát thu", desc: "Đồng bộ giá trị đơn sang kế toán theo dõi thanh toán." }
    ]
  },
  {
    id: "quan-ly-hop-dong",
    group: "business",
    icon: "contract",
    tone: "marine",
    status: "live",
    name: "Quản lý hợp đồng",
    replaces: "Tủ hồ sơ hợp đồng giấy · Excel theo dõi hạn & công nợ",
    replacesCategory: "Quản lý hợp đồng thủ công",
    replacesFull: "Thay thế việc lưu hợp đồng giấy trong tủ khóa khó tra cứu và các bảng Excel theo dõi đợt nghiệm thu, hạn thanh toán hay bị quên.",
    shortDesc: "Quản trị hợp đồng mua/bán, phụ lục, mốc nghiệm thu thanh toán và gắn thẳng đầu việc triển khai.",
    title: "Quản lý hợp đồng — Thay thế Tủ hợp đồng giấy & Excel công nợ",
    lead: "Kiểm soát toàn bộ vòng đời hợp đồng mua – bán, giá trị ký kết, phụ lục điều chỉnh, tiến độ thực thi công việc và lịch sử từng đợt nghiệm thu thanh toán.",
    managementValue: "Kiểm soát chặt cam kết với đối tác, không bỏ lỡ mốc thu tiền hoặc gia hạn hợp đồng quan trọng.",
    bullets: [
      "Quản lý tách bạch Hợp đồng bán, Hợp đồng mua, phụ lục và đính kèm bản scan đầy đủ.",
      "Theo dõi tổng giá trị hợp đồng, đã thanh toán, còn phải thu và cảnh báo sắp hết hạn.",
      "Gắn trực tiếp đầu việc triển khai và phiếu thu chi vào từng mã hợp đồng."
    ],
    workflowSteps: [
      { step: "01", title: "Lưu hồ sơ hợp đồng", desc: "Ghi nhận giá trị, thời hạn, điều khoản thanh toán và bản scan." },
      { step: "02", title: "Gắn đầu việc thực thi", desc: "Liên kết trực tiếp các hạng mục triển khai với từng hợp đồng." },
      { step: "03", title: "Theo dõi nghiệm thu", desc: "Cập nhật tiến độ từng đợt bàn giao và phụ lục phát sinh." },
      { step: "04", title: "Đối soát thanh toán", desc: "Khớp tự động với Sổ thu chi để nhìn rõ công nợ còn lại." }
    ]
  },
  {
    id: "quan-ly-kho-hang",
    group: "business",
    icon: "warehouse",
    tone: "indigo",
    status: "live",
    name: "Quản lý kho hàng",
    replaces: "Sổ kho giấy · Excel nhập – xuất – tồn lệch số liệu",
    replacesCategory: "Quản lý kho thủ công",
    replacesFull: "Thay thế sổ sách ghi tay của thủ kho và các file Excel nhập – xuất – tồn thường xuyên lệch số liệu giữa kho với kế toán, kinh doanh.",
    shortDesc: "Kiểm soát tồn khả dụng và tồn thực tế theo mã vật tư, số lô, hạn dùng gắn liền đơn đặt hàng.",
    title: "Quản lý kho hàng — Thay thế Sổ kho giấy & Excel nhập xuất tồn",
    lead: "Nắm chính xác tình trạng hàng hóa, vật tư toàn hệ thống theo từng kho, mã hàng, số lô và ngày sản xuất; liên kết trực tiếp phiếu nhập – xuất với đơn hàng và dự án.",
    managementValue: "Giảm thất thoát vật tư, tránh tồn kho ứ đọng và đảm bảo hàng luôn sẵn sàng cho thi công, giao bán.",
    bullets: [
      "Tách bạch rõ số lượng tồn thực tế trong kho và số lượng khả dụng sau khi đã giữ cho đơn hàng.",
      "Quản lý chi tiết theo mã hàng hóa, đơn vị tính, số lô, hạn sử dụng và kho chứa.",
      "Đồng bộ phiếu yêu cầu xuất kho, nhập kho với Đơn đặt hàng và Sổ thu chi."
    ],
    workflowSteps: [
      { step: "01", title: "Chuẩn hóa danh mục", desc: "Thiết lập mã hàng, nhóm vật tư, đơn vị tính và sơ đồ kho." },
      { step: "02", title: "Nhập – xuất theo phiếu", desc: "Ghi nhận tức thời mọi giao dịch nhập kho, xuất kho gắn chứng từ." },
      { step: "03", title: "Cập nhật tồn tức thì", desc: "Tự động cộng trừ tồn khả dụng và tồn thực tế theo số lô." },
      { step: "04", title: "Kiểm kê & cảnh báo", desc: "Đối soát chênh lệch và cảnh báo mặt hàng chạm ngưỡng tồn tối thiểu." }
    ]
  },
  {
    id: "so-thu-chi",
    group: "business",
    icon: "ledger",
    tone: "emerald",
    status: "live",
    name: "Sổ thu chi",
    replaces: "Sổ quỹ giấy · Google Sheets / Excel thu chi rời rạc",
    replacesCategory: "Theo dõi dòng tiền thủ công",
    replacesFull: "Thay thế sổ quỹ tiền mặt ghi tay và các file Excel thu – chi kế toán nội bộ khiến CEO phải chờ cuối tháng mới biết dòng tiền.",
    shortDesc: "Ghi nhận phiếu thu – chi, tạm ứng, công nợ hợp đồng và kiểm soát dòng tiền nội bộ tức thời.",
    title: "Sổ thu chi — Thay thế Sổ quỹ giấy & Excel dòng tiền rời rạc",
    lead: "Số hóa toàn bộ phiếu thu, phiếu chi, đề nghị tạm ứng và đối soát chặt chẽ giữa kế hoạch tài chính với thực thu – thực chi theo từng dự án, hợp đồng.",
    managementValue: "CEO nắm bức tranh dòng tiền vận hành từng ngày, kiểm soát chi phí phát sinh và quyết định phân bổ ngân sách kịp thời.",
    bullets: [
      "Quản lý đầy đủ phiếu thu, phiếu chi, tạm ứng – hoàn ứng gắn trực tiếp mã hợp đồng/dự án.",
      "So sánh trực quan ngân sách kế hoạch và số liệu thực tế phát sinh theo từng khoản mục.",
      "Xuất bảng kê thu chi rõ ràng phục vụ đối chiếu kế toán và báo cáo Ban Giám đốc."
    ],
    workflowSteps: [
      { step: "01", title: "Lập phiếu thu / chi", desc: "Ghi nhận khoản thu, đề nghị chi hoặc tạm ứng gắn chứng từ." },
      { step: "02", title: "Phê duyệt trực tuyến", desc: "Kế toán trưởng và Ban Giám đốc duyệt chi minh bạch theo hạn mức." },
      { step: "03", title: "Gắn hợp đồng & dự án", desc: "Tự động cập nhật công nợ phải thu và chi phí thực hiện từng dự án." },
      { step: "04", title: "Báo cáo dòng tiền", desc: "Tổng hợp tồn quỹ và cân đối thu – chi tức thời cho lãnh đạo." }
    ]
  },
  {
    id: "quan-ly-nguoi-ra-vao",
    group: "admin",
    icon: "gate",
    tone: "teal",
    status: "live",
    name: "Quản lý người ra vào",
    replaces: "Sổ ghi chép bảo vệ · Thẻ giấy · Excel khách đến",
    replacesCategory: "Kiểm soát cổng & hành chính",
    replacesFull: "Thay thế sổ tay ghi chép tên khách ở cổng bảo vệ, thẻ giấy dễ thất lạc và báo cáo an ninh hành chính làm thủ công.",
    shortDesc: "Check-in/out bằng mã QR cho nhân sự và khách đối tác, tra cứu lịch sử ra vào minh bạch.",
    title: "Quản lý người ra vào — Thay thế Sổ bảo vệ & Đăng ký khách giấy",
    lead: "Ghi nhận chính xác thời gian vào – ra trụ sở của nhân sự, khách đối tác và đơn vị đến làm việc thông qua mã QR và ứng dụng di động ACEO.",
    managementValue: "Nâng cao tính chuyên nghiệp khi đón tiếp đối tác, tăng cường an ninh nội bộ và hỗ trợ đối chiếu công tác hành chính.",
    bullets: [
      "Quét mã QR check-in, check-out nhanh chóng tại cổng hoặc ngay trên app di động.",
      "Phân tách lịch sử ra vào của nhân sự nội bộ và khách đối tác theo từng phòng ban liên hệ.",
      "Tra cứu nhanh danh sách người đang có mặt tại trụ sở và xuất báo cáo theo ngày/tháng."
    ],
    workflowSteps: [
      { step: "01", title: "Đăng ký / Quét mã QR", desc: "Nhân sự và khách đối tác check-in nhanh tại cổng trụ sở." },
      { step: "02", title: "Ghi nhận thời gian thực", desc: "Tự động lưu giờ vào, giờ ra và bộ phận tiếp đón." },
      { step: "03", title: "Theo dõi hiện diện", desc: "Hành chính kiểm tra tức thì danh sách nhân sự, khách đang làm việc." },
      { step: "04", title: "Lưu lịch sử an ninh", desc: "Xuất báo cáo tổng hợp phục vụ quản trị hành chính nội bộ." }
    ]
  },
  {
    id: "quan-ly-cham-cong",
    group: "admin",
    icon: "clock",
    tone: "amber",
    status: "wip",
    statusLabel: "Đang hoàn thiện",
    name: "Quản lý chấm công",
    replaces: "Bảng công Excel cuối tháng · Đơn xin nghỉ giấy",
    replacesCategory: "Hành chính nhân sự thủ công",
    replacesFull: "Định hướng thay thế việc tổng hợp bảng công Excel thủ công cuối tháng, đơn xin nghỉ phép giấy và giải trình qua nhóm chat.",
    shortDesc: "Thiết lập ca làm việc, đơn nghỉ phép, giải trình công và tổng hợp bảng công (đang hoàn thiện).",
    title: "Quản lý chấm công (Đang hoàn thiện) — Thay thế Bảng công Excel",
    lead: "Phân hệ quản lý ca làm việc, danh mục ngày nghỉ, đơn xin nghỉ phép – công tác và giải trình chấm công hiện đang được ACEO tiếp tục hoàn thiện đồng bộ.",
    managementValue: "Giảm thời gian tính công cuối tháng cho hành chính – nhân sự và minh bạch ngày công với từng nhân viên.",
    bullets: [
      "Thiết lập linh hoạt danh mục ca làm việc, phân ca theo bộ phận và lịch ngày nghỉ lễ.",
      "Gửi và phê duyệt trực tuyến đơn xin nghỉ phép, đi công tác, giải trình chấm công.",
      "Hiện đang trong quá trình hoàn thiện và chuẩn hóa liên thông cùng nhóm phân hệ nhân sự."
    ],
    workflowSteps: [
      { step: "01", title: "Thiết lập ca làm việc", desc: "Cấu hình giờ chuẩn, ca hành chính và danh mục ngày nghỉ." },
      { step: "02", title: "Ghi nhận công & đơn từ", desc: "Nhân sự nộp đơn phép, công tác, giải trình trực tuyến." },
      { step: "03", title: "Phê duyệt cấp quản lý", desc: "Trưởng phòng duyệt nhanh ngay trên Web hoặc điện thoại." },
      { step: "04", title: "Tổng hợp bảng công", desc: "Xuất bảng công minh bạch phục vụ đối chiếu nhân sự cuối tháng." }
    ]
  },
  {
    id: "quan-ly-mua-sam",
    group: "admin",
    icon: "procurement",
    tone: "slate",
    status: "analysis",
    statusLabel: "Đang phân tích nghiệp vụ",
    name: "Quản lý mua sắm",
    replaces: "Phiếu đề xuất mua giấy · Excel so sánh nhà cung cấp",
    replacesCategory: "Mua sắm vật tư thủ công",
    replacesFull: "Định hướng thay thế tờ trình đề xuất mua hàng giấy, bảng Excel so sánh báo giá nhà cung cấp rời rạc và quy trình duyệt chi thủ công.",
    shortDesc: "Chuẩn hóa đề xuất mua hàng, so sánh báo giá nhà cung cấp và duyệt theo ngân sách (đang phân tích).",
    title: "Quản lý mua sắm (Đang phân tích nghiệp vụ) — Thay thế Đề xuất mua giấy",
    lead: "Phân hệ Quản lý mua sắm hiện đang trong giai đoạn phân tích nghiệp vụ nhằm khép kín chuỗi từ đề xuất mua vật tư, chọn nhà cung cấp đến nhập kho và thanh toán.",
    managementValue: "Kiểm soát chặt chi phí đầu vào, minh bạch lựa chọn nhà cung cấp và đồng bộ tự động với Kho hàng & Sổ thu chi.",
    bullets: [
      "Chuẩn hóa phiếu đề xuất mua sắm từ các phòng ban, tự động kiểm tra tồn kho trước khi mua.",
      "Thu thập, so sánh báo giá nhiều nhà cung cấp và phê duyệt theo hạn mức ngân sách.",
      "Định hướng liên thông trực tiếp với Quản lý kho hàng, Hợp đồng mua và Sổ thu chi."
    ],
    workflowSteps: [
      { step: "01", title: "Đề xuất mua sắm", desc: "Phòng ban lập phiếu yêu cầu vật tư và kiểm tra tồn kho sẵn có." },
      { step: "02", title: "So sánh nhà cung cấp", desc: "Đối chiếu đơn giá, tiến độ giao và điều khoản nhiều NCC." },
      { step: "03", title: "Duyệt theo hạn mức", desc: "Trình phê duyệt trực tuyến đúng ngân sách đã hoạch định." },
      { step: "04", title: "Nhập kho & thanh toán", desc: "Liên thông Hợp đồng mua, Nhập kho và Sổ thu chi." }
    ]
  }
];

/* Consolidated Ecosystem Replacement Summary (Lark-style Comparison) */
window.ACEO_ECOSYSTEM_REPLACES = [
  {
    category: "Thay trọn bộ Google Workspace",
    legacyTools: ["Gmail", "Google Drive", "Google Calendar", "Google Docs / Sheets / Forms"],
    aceoModules: "Email ACEO · Tủ tài liệu (10 GB/user) · Lịch làm việc · Báo giá · Báo cáo công việc",
    benefit: "Đồng bộ hòm thư tên miền, kho lưu trữ, lịch họp và biểu mẫu báo cáo ngay trên cùng 1 tài khoản doanh nghiệp."
  },
  {
    category: "Thay công cụ giao việc & nhóm chat rời",
    legacyTools: ["Giao việc qua Zalo", "Trello / Asana", "Google Tasks", "Sổ công văn giấy"],
    aceoModules: "Triển khai công việc · Văn bản đến – đi · Quản lý báo cáo công việc",
    benefit: "Không còn trôi việc trong nhóm chat; mọi công văn và đầu việc đều gắn rõ người chủ trì, hạn chót và % tiến độ."
  },
  {
    category: "Thay chuỗi file Excel kinh doanh & vận hành",
    legacyTools: ["Excel Khách hàng", "Excel Đơn hàng", "Excel Hợp đồng", "Excel Kho & Sổ quỹ"],
    aceoModules: "CRM · Báo giá · Đơn đặt hàng · Hợp đồng · Kho hàng · Sổ thu chi · Ra vào · Chấm công",
    benefit: "Nhập dữ liệu một lần, chảy xuyên suốt từ khách hàng đến hợp đồng, kho vận và dòng tiền — xóa bỏ sai lệch số liệu."
  }
];

/* Verified Real Press, Customer Story & Media Links about ACEO (Zero product screenshots!) */
window.ACEO_PRESS_ARTICLES = [
  {
    source: "Triển khai thực tế · Viện KHTL Việt Nam",
    title: "Tập huấn sử dụng phần mềm ACEO tại các đơn vị trực thuộc Viện Khoa học Thủy lợi Việt Nam",
    excerpt: "Triển khai đồng bộ nền tảng điều hành số giúp các viện nghiên cứu chuẩn hóa quy trình xử lý công việc, văn bản và lịch công tác.",
    image: "assets/images/media/event-showcase.png",
    url: "https://aceo.com.vn/tin-tuc/tin-hoat-dong/tap-huan-su-dung-phan-mem-aceo-tai-cac-don-vi-truc-thuoc-vien-khoa-hoc-thuy-loi-viet-nam"
  },
  {
    source: "Câu chuyện khách hàng · Ngành Xây dựng",
    title: "Công ty Thiết kế & Đầu tư Xây dựng Tân Hoàng Phát ứng dụng phần mềm quản trị ACEO",
    excerpt: "Kiểm soát tiến độ công trình, hợp đồng thi công và tài liệu thiết kế tập trung giúp Ban Giám đốc giảm áp lực điều hành trực tiếp.",
    image: "assets/images/media/client-tan-hoang-phat.png",
    url: "https://aceo.com.vn/tin-tuc/tin-hoat-dong/cong-ty-tnhh-thiet-ke-va-dau-tu-xay-dung-tan-hoang-phat-ung-dung-phan-mem-quan-tri-doanh-nghiep-thong-minh-aceo"
  },
  {
    source: "Sự kiện kết nối · BNI Dragon",
    title: "ACEO đồng hành Nhà tài trợ Titan tại Ngày hội kết nối kinh doanh BNI Dragon",
    excerpt: "Chia sẻ thực chiến bài toán giải phóng lãnh đạo doanh nghiệp SME thông qua số hóa quy trình vận hành và dữ liệu tập trung.",
    image: "assets/images/media/event-bni-keynote.png",
    url: "https://aceo.com.vn/tin-tuc/tin-hoat-dong/aceo-han-hanh-la-nha-tai-tro-titan---su-kien-bni-dragon---ngay-hoi-ket-noi-kinh-doanh-ngay-28-03-2023"
  },
  {
    source: "Chuyển đổi số · Ngành Luật",
    title: "Luật Phan Anh ứng dụng công nghệ nắm bắt cơ hội chuyển đổi số ngành luật cùng ACEO",
    excerpt: "Chuẩn hóa quản lý hồ sơ pháp lý, lịch làm việc và phân công xử lý vụ việc chặt chẽ trên môi trường số bảo mật.",
    image: "assets/images/illustrations/solution-office-cloud.jpg",
    url: "https://aceo.com.vn/tin-tuc/tin-hoat-dong/luat-phan-anh-ung-dung-cong-nghe-de-nam-bat-co-hoi-chuyen-doi-so-nganh-luat"
  },
  {
    source: "Kiến thức quản trị · ACEO Blog",
    title: "Tại sao Email theo tên miền thương hiệu lại quan trọng đối với doanh nghiệp?",
    excerpt: "Phân tích lợi ích về uy tín thương hiệu, bảo mật thông tin nội bộ và quản lý tập trung khi sử dụng Email tên miền doanh nghiệp.",
    image: "assets/images/illustrations/hero-unified-platform.jpg",
    url: "https://aceo.com.vn/tin-tuc/kien-thuc-quan-tri/tai-sao-email-theo-ten-mien-thuong-hieu-lai-quan-trong-doi-voi-doanh-nghiep"
  },
  {
    source: "Kênh truyền thông chính thức · YouTube @ACEOVN",
    title: "Hệ thống video hướng dẫn nghiệp vụ và phóng sự truyền thông về phần mềm ACEO",
    excerpt: "Tổng hợp các video giới thiệu giải pháp, câu chuyện khách hàng và góc nhìn chuyên gia về quản trị doanh nghiệp số.",
    image: "assets/images/illustrations/solution-sales-finance.jpg",
    url: "https://www.youtube.com/@ACEOVN"
  }
];

window.ACEO_FAQS = [
  {
    question: "ACEO có thể thay thế những công cụ rời rạc nào doanh nghiệp đang sử dụng?",
    answer: "ACEO hợp nhất 15 phân hệ thay thế gần như trọn bộ công cụ văn phòng và bảng tính rời rạc: Email ACEO thay Gmail/Outlook, Lịch làm việc thay Google Calendar, Tủ tài liệu (10 GB/user) thay Google Drive/Dropbox, Triển khai & Báo cáo công việc thay Trello/Zalo/Google Forms, cùng chuỗi CRM – Báo giá – Đơn đặt hàng – Hợp đồng – Kho hàng – Sổ thu chi thay toàn bộ file Word/Excel rời rạc."
  },
  {
    question: "ACEO hiện có những gói dịch vụ nào và chính sách Gói Khởi đầu ra sao?",
    answer: "ACEO có 3 gói rõ ràng: (1) Gói Khởi đầu miễn phí trong 01 tháng, cho phép tạo nhiều user với dung lượng 10 GB/user, sau khi kết thúc 01 tháng sẽ tư vấn chuyển sang gói thu phí; (2) Gói Tiêu chuẩn 70.000 đồng/user/tháng, 10 GB/user và hưởng trọn bộ 15 phân hệ; (3) Gói Tùy chỉnh nâng cấp theo nhu cầu riêng của doanh nghiệp."
  },
  {
    question: "Sau 01 tháng dùng Gói Khởi đầu miễn phí thì dữ liệu có bị mất không?",
    answer: "Không. Khi kết thúc 01 tháng miễn phí của Gói Khởi đầu, nếu doanh nghiệp tiếp tục sử dụng và ký phụ lục hợp đồng chính thức (Gói Tiêu chuẩn 70.000 đồng/user/tháng hoặc Gói Tùy chỉnh), toàn bộ dữ liệu đã nhập được giữ nguyên vẹn để vận hành liên tục."
  },
  {
    question: "Mỗi người dùng trên ACEO được cấp bao nhiêu dung lượng lưu trữ?",
    answer: "Cả Gói Khởi đầu (miễn phí 01 tháng) và Gói Tiêu chuẩn (70.000 đồng/user/tháng) đều cấp 10 GB dung lượng lưu trữ cho mỗi 1 người dùng (user). Doanh nghiệp cần dung lượng lớn hơn có thể nâng cấp linh hoạt qua Gói Tùy chỉnh."
  },
  {
    question: "Phần mềm ACEO có tích hợp gọi điện hay họp video trực tuyến không?",
    answer: "Hiện tại ACEO tập trung tối ưu cho quản trị công việc, văn phòng số và nghiệp vụ doanh nghiệp; phần mềm chưa tích hợp tính năng gọi điện hay họp video trực tuyến."
  },
  {
    question: "Hệ sinh thái ACEO gồm đủ 15 phân hệ nào?",
    answer: "Gồm 15 phân hệ: Email ACEO, Lịch làm việc, Tủ tài liệu, Văn bản đến – đi, Quản lý người ra vào, Quản lý chấm công (đang hoàn thiện), Chăm sóc khách hàng, Quản lý báo giá, Quản lý đơn đặt hàng, Quản lý hợp đồng, Triển khai công việc, Quản lý kho hàng, Sổ thu chi, Quản lý báo cáo công việc và Quản lý mua sắm (đang phân tích nghiệp vụ)."
  },
  {
    question: "Email ACEO có gửi và nhận thư với Gmail, Outlook bên ngoài được không?",
    answer: "Có. Tài khoản Email mang tên miền riêng của doanh nghiệp trên ACEO giao dịch hoàn toàn bình thường với cả nội bộ lẫn Gmail, Outlook và các máy chủ email bên ngoài."
  }
];
