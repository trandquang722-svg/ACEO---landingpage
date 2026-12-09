/* Cây menu tài liệu đặc tả Phân hệ HRM (IA). id trang = đường dẫn hash: #/<id> */
window.HRM_NAV = [
  {
    id: "don-tu", label: "Đơn từ", icon: "file-pen", color: "#1463E6",
    items: [
      { id: "don-tu/tong-quan", label: "Tổng quan phân hệ", icon: "layout" },
      { id: "don-tu/cai-dat", label: "Cài đặt chung", icon: "settings", children: [
        { id: "don-tu/cai-dat/don-xin-nghi", label: "Đơn xin nghỉ" },
        { id: "don-tu/cai-dat/don-vang-mat", label: "Đơn vắng mặt" },
        { id: "don-tu/cai-dat/don-lam-them", label: "Đơn làm thêm (OT)" },
        { id: "don-tu/cai-dat/don-checkin-out", label: "Đơn checkin/out" },
        { id: "don-tu/cai-dat/don-doi-ca", label: "Đơn đổi ca" },
        { id: "don-tu/cai-dat/don-tang-ca", label: "Đơn tăng ca" },
        { id: "don-tu/cai-dat/don-dang-ky-ca", label: "Đơn đăng ký ca" },
        { id: "don-tu/cai-dat/don-cong-tac", label: "Đơn công tác" },
        { id: "don-tu/cai-dat/don-che-do", label: "Đơn theo chế độ" },
        { id: "don-tu/cai-dat/don-thoi-viec", label: "Đơn thôi việc" },
        { id: "don-tu/cai-dat/cai-dat-khac", label: "Cài đặt khác" }
      ]},
      { id: "don-tu/danh-muc", label: "Danh mục", icon: "list", children: [
        { id: "don-tu/danh-muc/ly-do-xin-nghi", label: "Lý do xin nghỉ" },
        { id: "don-tu/danh-muc/ly-do-vang-mat", label: "Lý do vắng mặt" },
        { id: "don-tu/danh-muc/ly-do-lam-them", label: "Lý do làm thêm" },
        { id: "don-tu/danh-muc/ly-do-checkin-out", label: "Lý do checkin/out" },
        { id: "don-tu/danh-muc/ly-do-cong-tac", label: "Lý do công tác" },
        { id: "don-tu/danh-muc/cong-tac-phi", label: "Công tác phí" },
        { id: "don-tu/danh-muc/phuong-tien-cong-tac", label: "Phương tiện công tác" },
        { id: "don-tu/danh-muc/ly-do-che-do", label: "Lý do đơn theo chế độ" },
        { id: "don-tu/danh-muc/ly-do-thoi-viec", label: "Lý do thôi việc" }
      ]},
      { id: "don-tu/tao-don", label: "Tạo đơn", icon: "plus", children: [
        { id: "don-tu/tao-don/don-xin-nghi", label: "Đơn xin nghỉ" },
        { id: "don-tu/tao-don/don-vang-mat", label: "Đơn vắng mặt" },
        { id: "don-tu/tao-don/don-lam-them", label: "Đơn làm thêm (OT)" },
        { id: "don-tu/tao-don/don-checkin-out", label: "Đơn checkin/out" },
        { id: "don-tu/tao-don/don-doi-ca", label: "Đơn đổi ca" },
        { id: "don-tu/tao-don/don-tang-ca", label: "Đơn tăng ca" },
        { id: "don-tu/tao-don/don-dang-ky-ca", label: "Đơn đăng ký ca" },
        { id: "don-tu/tao-don/don-cong-tac", label: "Đơn công tác" },
        { id: "don-tu/tao-don/don-che-do", label: "Đơn làm theo chế độ" },
        { id: "don-tu/tao-don/don-thoi-viec", label: "Đơn thôi việc" }
      ]}
    ]
  },
  {
    id: "ho-so", label: "Hồ sơ nhân sự", icon: "users", color: "#6A4BEA",
    items: [
      { id: "ho-so/tong-quan", label: "Tổng quan phân hệ", icon: "layout" },
      { id: "ho-so/nhan-su", label: "Quản lý nhân sự", icon: "user" },
      { id: "ho-so/hop-dong", label: "Hợp đồng", icon: "file-text" },
      { id: "ho-so/quyet-dinh", label: "Quyết định", icon: "stamp" },
      { id: "ho-so/cai-dat", label: "Cài đặt chung", icon: "settings", children: [
        { id: "ho-so/cai-dat/vi-tri-cong-viec", label: "Vị trí công việc" },
        { id: "ho-so/cai-dat/chuc-vu", label: "Chức vụ" },
        { id: "ho-so/cai-dat/noi-lam-viec", label: "Nơi làm việc" }
      ]},
      { id: "ho-so/doi-tuong", label: "Cài đặt đối tượng", icon: "box", children: [
        { id: "ho-so/doi-tuong/ho-so", label: "Hồ sơ nhân sự", children: [
          { id: "ho-so/doi-tuong/ho-so/cai-dat-chung", label: "Cài đặt chung" },
          { id: "ho-so/doi-tuong/ho-so/phan-quyen-luong", label: "Phân quyền lương theo phạm vi" },
          { id: "ho-so/doi-tuong/ho-so/loai-chung-chi", label: "Loại chứng chỉ" },
          { id: "ho-so/doi-tuong/ho-so/loai-lao-dong", label: "Loại lao động" },
          { id: "ho-so/doi-tuong/ho-so/lich-su-cong-viec", label: "Lịch sử công việc" },
          { id: "ho-so/doi-tuong/ho-so/thu-tuc-tiep-nhan", label: "Thủ tục tiếp nhận" },
          { id: "ho-so/doi-tuong/ho-so/thu-tuc-thoi-viec", label: "Thủ tục thôi việc" },
          { id: "ho-so/doi-tuong/ho-so/luong-toi-thieu-vung", label: "Lương tối thiểu vùng" },
          { id: "ho-so/doi-tuong/ho-so/noi-cap-ho-chieu", label: "Nơi cấp hộ chiếu" },
          { id: "ho-so/doi-tuong/ho-so/trinh-do-hoc-van", label: "Trình độ học vấn" }
        ]},
        { id: "ho-so/doi-tuong/hop-dong", label: "Hợp đồng lao động", children: [
          { id: "ho-so/doi-tuong/hop-dong/cai-dat-chung", label: "Cài đặt chung" },
          { id: "ho-so/doi-tuong/hop-dong/loai-hop-dong", label: "Loại hợp đồng lao động" },
          { id: "ho-so/doi-tuong/hop-dong/loai-phu-cap", label: "Loại phụ cấp" },
          { id: "ho-so/doi-tuong/hop-dong/hinh-thuc-luong", label: "Hình thức lương" },
          { id: "ho-so/doi-tuong/hop-dong/ngach-bac-luong", label: "Ngạch bậc lương" }
        ]},
        { id: "ho-so/doi-tuong/quyet-dinh", label: "Quyết định", children: [
          { id: "ho-so/doi-tuong/quyet-dinh/cai-dat-chung", label: "Cài đặt chung" },
          { id: "ho-so/doi-tuong/quyet-dinh/hinh-thuc-khen-thuong", label: "Hình thức khen thưởng" },
          { id: "ho-so/doi-tuong/quyet-dinh/hinh-thuc-ky-luat", label: "Hình thức kỷ luật" },
          { id: "ho-so/doi-tuong/quyet-dinh/ly-do-dieu-chuyen", label: "Lý do điều chuyển" },
          { id: "ho-so/doi-tuong/quyet-dinh/ly-do-tiep-nhan", label: "Lý do tiếp nhận" },
          { id: "ho-so/doi-tuong/quyet-dinh/ly-do-bo-nhiem", label: "Lý do bổ nhiệm" },
          { id: "ho-so/doi-tuong/quyet-dinh/ly-do-mien-nhiem", label: "Lý do miễn nhiệm" },
          { id: "ho-so/doi-tuong/quyet-dinh/ly-do-cham-dut-hdld", label: "Lý do chấm dứt HĐLĐ" }
        ]}
      ]}
    ]
  }
];
