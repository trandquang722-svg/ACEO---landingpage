(window.HRM_DATA = window.HRM_DATA || []).push(
  {
    "id": "don-tu/cai-dat/don-xin-nghi",
    "title": "Đơn xin nghỉ",
    "kind": "settings",
    "status": "draft",
    "purpose": "Thiết lập điều kiện tạo và xử lý đơn xin nghỉ cho nhân viên và người được tạo hộ. Cấu hình là căn cứ kiểm tra khi lưu, gửi và sửa đơn.",
    "actors": [
      "Quản trị hệ thống",
      "HR/C&B"
    ],
    "related": [
      "don-tu/tao-don/don-xin-nghi",
      "don-tu/danh-muc/ly-do-xin-nghi",
      "don-tu/cai-dat/cai-dat-khac"
    ],
    "sections": [
      {
        "type": "callout",
        "tone": "info",
        "title": "Giả định cần duyệt",
        "html": "<p>Nhãn và ví dụ lấy từ nguồn. Công tắc Sử dụng đơn mặc định bật; công tắc chưa có giá trị nguồn mặc định tắt. Số ngày chưa có giá trị mặc định 0. Cách phối hợp hạn báo trước và hạn tạo muộn, kiểm tra lại khi sửa, cộng dồn và xử lý dữ liệu cũ là đề xuất trong bản nháp.</p>"
      },
      {
        "type": "settings",
        "title": "Thiết lập đơn xin nghỉ",
        "items": [
          {
            "key": "su_dung_don_xin_nghi",
            "label": "Sử dụng đơn xin nghỉ",
            "control": "toggle",
            "default": true,
            "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng.",
            "rules": [
              "Đề xuất khi tắt: chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung.",
              "Không xoá đơn cũ. Tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
            ]
          },
          {
            "key": "cho_phep_nghi_theo_gio",
            "label": "Cho phép xin nghỉ theo giờ",
            "control": "toggle",
            "default": false,
            "description": "Khi bật, chọn giờ bắt đầu và kết thúc nghỉ thay cho nửa ca đầu, nửa ca sau.",
            "rules": [
              "Khi tắt, dùng nửa ca đầu hoặc nửa ca sau; nghỉ cả ngày tương ứng đủ hai nửa ca.",
              "Giờ kết thúc phải sau giờ bắt đầu. Quy đổi thời lượng theo cấu hình tính công."
            ],
            "dependsOn": "su_dung_don_xin_nghi"
          },
          {
            "key": "chan_ngay_chua_phan_ca",
            "label": "Không cho phép tạo đơn xin nghỉ vào ngày chưa phân ca",
            "control": "toggle",
            "default": false,
            "description": "Khi bật, từ chối đơn có thời gian nghỉ rơi vào ngày chưa được phân ca.",
            "rules": [
              "Kiểm tra từng ngày trong khoảng nghỉ.",
              "Vô hiệu hoá Công đơn xin nghỉ tính theo ngày thực tế, không theo phân ca; giá trị hiệu lực của cài đặt đó là tắt."
            ],
            "dependsOn": "su_dung_don_xin_nghi"
          },
          {
            "key": "chan_ngay_nghi_tuan_le",
            "label": "Không cho phép tạo đơn xin nghỉ vào ngày nghỉ tuần hoặc nghỉ lễ",
            "control": "toggle",
            "default": false,
            "description": "Khi bật, từ chối đơn có thời gian nghỉ rơi vào ngày nghỉ tuần hoặc ngày nghỉ lễ.",
            "rules": [
              "Dùng lịch nghỉ áp dụng cho nhân viên trên từng ngày.",
              "Vô hiệu hoá Công đơn xin nghỉ tính theo ngày thực tế, không theo phân ca; giá trị hiệu lực của cài đặt đó là tắt."
            ],
            "dependsOn": "su_dung_don_xin_nghi"
          },
          {
            "key": "tinh_cong_theo_ngay_thuc_te",
            "label": "Công đơn xin nghỉ tính theo ngày thực tế, không theo phân ca",
            "control": "toggle",
            "default": false,
            "description": "Khi bật và có hiệu lực, tính công nghỉ theo các ngày thực tế trong khoảng nghỉ thay cho căn cứ phân ca.",
            "rules": [
              "Chỉ cho bật khi cả hai cài đặt chặn ngày chưa phân ca và chặn ngày nghỉ tuần hoặc nghỉ lễ đều tắt.",
              "Nếu một trong hai cài đặt chặn bật, trường này không cho chỉnh và không được áp dụng dù giá trị lưu trước đó là bật.",
              "Quy đổi phần ngày hoặc theo giờ theo cấu hình công; không mặc định mọi khoảng nghỉ đều tròn một ngày."
            ],
            "dependsOn": "su_dung_don_xin_nghi"
          },
          {
            "key": "tach_nghi_phep_nghi_bu",
            "label": "Tách đơn nghỉ phép, nghỉ bù khi tạo nhiều ngày",
            "control": "toggle",
            "default": false,
            "description": "Tách dữ liệu nghỉ phép, nghỉ bù nhiều ngày liên tiếp thành mỗi ngày một dòng để phân bổ đúng tháng.",
            "rules": [
              "Chỉ áp dụng cho nghỉ phép và nghỉ bù.",
              "Giữ liên kết với đơn gốc; tổng thời lượng và tổng trừ quỹ không được tăng do tách dòng.",
              "Tách dòng dữ liệu theo ngày; không tự phát sinh nhiều yêu cầu duyệt độc lập."
            ],
            "dependsOn": "su_dung_don_xin_nghi"
          },
          {
            "key": "so_ngay_toi_thieu",
            "label": "Số ngày tối thiểu tính đến thời điểm nghỉ, nhân viên có thể làm đơn",
            "control": "number",
            "default": 0,
            "description": "Số ngày phải báo trước so với ngày bắt đầu. Theo ví dụ nguồn, giá trị lớn hơn 0 là hạn tạo trước ngày bắt đầu; 0 không yêu cầu báo trước.",
            "unit": "ngày",
            "example": "Nếu cài đặt 2 ngày, nhân sự nghỉ từ ngày 04/07/2020 phải tạo đơn trước 2 ngày là ngày 02/07/2020.",
            "rules": [
              "Nhập số nguyên không âm.",
              "Đề xuất: m > 0 yêu cầu T ≤ D − m; m = 0 bỏ điều kiện báo trước. T là ngày tạo, D là ngày bắt đầu.",
              "Nguồn chưa nêu cận sớm của ngày tạo; cần xác nhận ý nghĩa hạn báo trước."
            ],
            "dependsOn": "su_dung_don_xin_nghi"
          },
          {
            "key": "so_ngay_toi_da",
            "label": "Số ngày tối đa tính từ thời điểm nghỉ, nhân viên được phép làm đơn",
            "control": "number",
            "default": 0,
            "description": "Số ngày được tạo muộn tính từ ngày bắt đầu. Giá trị 0 không cho tạo đơn có ngày bắt đầu trong quá khứ.",
            "unit": "ngày",
            "example": "Nếu cài đặt 2 ngày, nhân sự nghỉ từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020.",
            "rules": [
              "Nhập số nguyên không âm.",
              "Ngày tạo T phải thỏa T ≤ D + M; chấp nhận ngày cuối cùng.",
              "Áp dụng đồng thời với điều kiện báo trước, không tự bỏ điều kiện số ngày tối thiểu."
            ],
            "dependsOn": "su_dung_don_xin_nghi"
          },
          {
            "key": "bat_buoc_mo_ta",
            "label": "Mô tả đơn xin nghỉ khi tạo đơn",
            "control": "toggle",
            "default": false,
            "description": "Khi bật, người tạo phải nhập mô tả đơn xin nghỉ để lưu hoặc gửi đơn thành công.",
            "rules": [
              "Nội dung sau khi bỏ khoảng trắng đầu và cuối phải còn ít nhất một ký tự.",
              "Khi tắt, mô tả là trường không bắt buộc."
            ],
            "dependsOn": "su_dung_don_xin_nghi"
          },
          {
            "key": "ly_do_xin_nghi",
            "label": "Lý do xin nghỉ",
            "control": "link",
            "default": "",
            "description": "Mở danh mục để quản lý giá trị được chọn trên đơn. Chỉ giá trị đang sử dụng được chọn khi tạo mới.",
            "target": "don-tu/danh-muc/ly-do-xin-nghi",
            "rules": [
              "Giữ tham chiếu trên đơn cũ khi ngừng sử dụng một giá trị danh mục."
            ],
            "dependsOn": "su_dung_don_xin_nghi"
          }
        ]
      },
      {
        "type": "rules",
        "title": "Quy tắc nghiệp vụ",
        "items": [
          {
            "code": "BR-NGHI-01",
            "text": "Khi tắt Sử dụng đơn, đề xuất chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung. Không tự xoá đơn, đổi trạng thái hoặc xoá công đã ghi nhận. Đơn cũ vẫn được tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-NGHI-02",
            "text": "Các số ngày là số nguyên không âm, tính theo ngày lịch và múi giờ tổ chức. D là ngày bắt đầu nghiệp vụ, T là ngày bấm Lưu hoặc gửi đơn. Nguồn chưa quy định dùng ngày làm việc nên không loại cuối tuần, ngày lễ khỏi phép tính hạn."
          },
          {
            "code": "BR-NGHI-03",
            "text": "Khung ngày tạo đề xuất theo ví dụ nguồn: m > 0 yêu cầu T ≤ D − m đồng thời T ≤ D + M, tương đương T ≤ min(D − m, D + M). Khi m = 0, bỏ điều kiện báo trước và chỉ yêu cầu T ≤ D + M. Nguồn chưa nêu cận sớm. M = 0 chặn D trước hôm nay; m = M = 0 nhận cùng ngày hoặc trước ngày bắt đầu."
          },
          {
            "code": "BR-NGHI-04",
            "text": "Với D = 04/07/2020, m = 2 cho hạn báo trước 02/07/2020; M = 2 cho hạn tạo muộn 06/07/2020. Khi cùng áp dụng, hạn 02/07/2020 chi phối. Cách phối hợp này cần xác nhận vì nguồn chưa giải thích đồng thời hai cài đặt."
          },
          {
            "code": "BR-NGHI-05",
            "text": "Khi sửa, kiểm tra lại dữ liệu theo cấu hình đang có hiệu lực và quyền sửa. Nếu bật cài đặt chung Không cho phép người dùng sửa đơn khi đã quá thời gian tạo đơn, dùng ngày sửa thay T và ngày bắt đầu sau sửa làm D để kiểm tra khung ngày. Khi tắt, bỏ bước chặn riêng vì quá hạn; vẫn kiểm tra nội dung, quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-NGHI-06",
            "text": "Đề xuất đơn đã duyệt chỉ được sửa hoặc mở lại theo quy trình cho phép. Thay đổi ảnh hưởng công phải được duyệt lại và điều chỉnh công sau phê duyệt, nếu kỳ công cho phép. Thay đổi cài đặt không tự tính lại công của đơn cũ."
          },
          {
            "code": "BR-NGHI-07",
            "text": "Nếu bật một cài đặt chặn ngày, chỉ cần một ngày vi phạm là từ chối toàn bộ lần lưu. Thông báo ngày chưa phân ca, nghỉ tuần hoặc nghỉ lễ để người tạo sửa khoảng nghỉ."
          },
          {
            "code": "BR-NGHI-08",
            "text": "Tính theo ngày thực tế chỉ có hiệu lực khi cả hai cài đặt chặn ngày đều tắt. Nếu không có hiệu lực, tính công nghỉ theo phân ca."
          },
          {
            "code": "BR-NGHI-09",
            "text": "Nghỉ theo giờ thay thế lựa chọn nửa ca. Tách nghỉ phép, nghỉ bù theo ngày giữ nguyên tổng thời lượng, đúng tháng. Đề xuất kiểm tra đủ quỹ trước khi gửi và trước khi duyệt; chỉ giảm quỹ chính thức và cập nhật công sau phê duyệt."
          }
        ]
      },
      {
        "type": "diagram",
        "title": "Kiểm tra khi lưu đơn",
        "mermaid": `flowchart TD
  A["Bấm Lưu đơn"] --> B{"Được phép thao tác?"}
  B -->|"Không"| X["Báo lỗi, giữ dữ liệu"]
  B -->|"Có"| C{"Sử dụng đơn đang bật?"}
  C -->|"Không"| X
  C -->|"Có"| V1{"Trong hạn ngày áp dụng?"}
  V1 -->|"Không"| X
  V1 -->|"Có"| V2{"Ngày nghỉ được phép?"}
  V2 -->|"Không"| X
  V2 -->|"Có"| V3{"Cách tính công hợp lệ?"}
  V3 -->|"Không"| X
  V3 -->|"Có"| V4{"Khoảng nghỉ và quỹ hợp lệ?"}
  V4 -->|"Không"| X
  V4 -->|"Có"| V5{"Đủ mô tả, lý do hợp lệ?"}
  V5 -->|"Không"| X
  V5 -->|"Có"| OK["Lưu và gửi duyệt theo thao tác"]`,
        "caption": "Kiểm tra tại máy chủ. Điều kiện có công tắc chỉ áp dụng khi bật; khi sửa, kiểm tra hạn ngày theo cài đặt chung. Không đạt thì giữ dữ liệu nhập và chỉ rõ lỗi."
      }
    ]
  },
  {
    "id": "don-tu/cai-dat/don-vang-mat",
    "title": "Đơn vắng mặt",
    "kind": "settings",
    "status": "draft",
    "purpose": "Thiết lập điều kiện tạo và xử lý đơn vắng mặt cho nhân viên và người được tạo hộ. Cấu hình là căn cứ kiểm tra khi lưu, gửi và sửa đơn.",
    "actors": [
      "Quản trị hệ thống",
      "HR/C&B"
    ],
    "related": [
      "don-tu/tao-don/don-vang-mat",
      "don-tu/danh-muc/ly-do-vang-mat",
      "don-tu/cai-dat/cai-dat-khac"
    ],
    "sections": [
      {
        "type": "callout",
        "tone": "info",
        "title": "Giả định cần duyệt",
        "html": "<p>Nhãn và ví dụ lấy từ nguồn. Công tắc Sử dụng đơn mặc định bật; công tắc chưa có giá trị nguồn mặc định tắt. Số ngày chưa có giá trị mặc định 0. Cách phối hợp hạn báo trước và hạn tạo muộn, kiểm tra lại khi sửa, cộng dồn và xử lý dữ liệu cũ là đề xuất trong bản nháp.</p>"
      },
      {
        "type": "settings",
        "title": "Thiết lập đơn vắng mặt",
        "items": [
          {
            "key": "su_dung_don_vang_mat",
            "label": "Sử dụng đơn vắng mặt",
            "control": "toggle",
            "default": true,
            "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng.",
            "rules": [
              "Đề xuất khi tắt: chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung.",
              "Không xoá đơn cũ. Tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
            ]
          },
          {
            "key": "so_ngay_toi_thieu",
            "label": "Số ngày tối thiểu tính đến thời điểm vắng mặt, nhân viên có thể làm đơn",
            "control": "number",
            "default": 0,
            "description": "Số ngày phải báo trước so với ngày bắt đầu. Theo ví dụ nguồn, giá trị lớn hơn 0 là hạn tạo trước ngày bắt đầu; 0 không yêu cầu báo trước.",
            "unit": "ngày",
            "example": "Nếu cài đặt 2 ngày, nhân sự vắng mặt từ ngày 04/07/2020 phải tạo đơn trước 2 ngày là ngày 02/07/2020.",
            "rules": [
              "Nhập số nguyên không âm.",
              "Đề xuất: m > 0 yêu cầu T ≤ D − m; m = 0 bỏ điều kiện báo trước. T là ngày tạo, D là ngày bắt đầu.",
              "Nguồn chưa nêu cận sớm của ngày tạo; cần xác nhận ý nghĩa hạn báo trước."
            ],
            "dependsOn": "su_dung_don_vang_mat"
          },
          {
            "key": "so_ngay_toi_da",
            "label": "Số ngày tối đa tính từ thời điểm vắng mặt, nhân viên được phép làm đơn",
            "control": "number",
            "default": 0,
            "description": "Số ngày được tạo muộn tính từ ngày bắt đầu. Giá trị 0 không cho tạo đơn có ngày bắt đầu trong quá khứ.",
            "unit": "ngày",
            "example": "Nếu cài đặt 2 ngày, nhân sự vắng mặt từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020.",
            "rules": [
              "Nhập số nguyên không âm.",
              "Ngày tạo T phải thỏa T ≤ D + M; chấp nhận ngày cuối cùng.",
              "Áp dụng đồng thời với điều kiện báo trước, không tự bỏ điều kiện số ngày tối thiểu."
            ],
            "dependsOn": "su_dung_don_vang_mat"
          },
          {
            "key": "bat_buoc_mo_ta",
            "label": "Mô tả đơn vắng mặt khi tạo đơn",
            "control": "toggle",
            "default": false,
            "description": "Khi bật, người tạo phải nhập mô tả đơn vắng mặt để lưu hoặc gửi đơn thành công.",
            "rules": [
              "Nội dung sau khi bỏ khoảng trắng đầu và cuối phải còn ít nhất một ký tự.",
              "Khi tắt, mô tả là trường không bắt buộc."
            ],
            "dependsOn": "su_dung_don_vang_mat"
          },
          {
            "key": "tinh_muon_som_theo_cham_cong_that",
            "label": "Tính đi muộn, về sớm theo giờ chấm công thật với đơn vắng mặt yêu cầu chốt",
            "control": "toggle",
            "default": false,
            "description": "Khi bật, với đơn yêu cầu chốt, chốt ra trước đơn chỉ lấy chốt trước giờ kết thúc đơn; chốt vào sau đơn chỉ lấy chốt sau giờ bắt đầu đơn. Tính phần muộn, sớm theo chấm công thật.",
            "example": "Đơn 09:00-09:30, chấm ra 08:58 tính về sớm 2 phút, chấm vào 09:32 tính đi muộn 2 phút.",
            "rules": [
              "Chỉ áp dụng cho đơn có yêu cầu chốt.",
              "Giữ điều kiện chọn chốt đúng nguồn: chốt ra trước giờ kết thúc đơn; chốt vào sau giờ bắt đầu đơn.",
              "Chốt chưa phát sinh không chặn lưu trước ngày vắng mặt. Khi tính công mà thiếu chốt, đánh dấu cần xử lý; không tự tạo chốt giả."
            ],
            "dependsOn": "su_dung_don_vang_mat"
          },
          {
            "key": "ly_do_vang_mat",
            "label": "Lý do vắng mặt",
            "control": "link",
            "default": "",
            "description": "Mở danh mục để quản lý giá trị được chọn trên đơn. Chỉ giá trị đang sử dụng được chọn khi tạo mới.",
            "target": "don-tu/danh-muc/ly-do-vang-mat",
            "rules": [
              "Giữ tham chiếu trên đơn cũ khi ngừng sử dụng một giá trị danh mục."
            ],
            "dependsOn": "su_dung_don_vang_mat"
          }
        ]
      },
      {
        "type": "rules",
        "title": "Quy tắc nghiệp vụ",
        "items": [
          {
            "code": "BR-VANG-01",
            "text": "Khi tắt Sử dụng đơn, đề xuất chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung. Không tự xoá đơn, đổi trạng thái hoặc xoá công đã ghi nhận. Đơn cũ vẫn được tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-VANG-02",
            "text": "Các số ngày là số nguyên không âm, tính theo ngày lịch và múi giờ tổ chức. D là ngày bắt đầu nghiệp vụ, T là ngày bấm Lưu hoặc gửi đơn. Nguồn chưa quy định dùng ngày làm việc nên không loại cuối tuần, ngày lễ khỏi phép tính hạn."
          },
          {
            "code": "BR-VANG-03",
            "text": "Khung ngày tạo đề xuất theo ví dụ nguồn: m > 0 yêu cầu T ≤ D − m đồng thời T ≤ D + M, tương đương T ≤ min(D − m, D + M). Khi m = 0, bỏ điều kiện báo trước và chỉ yêu cầu T ≤ D + M. Nguồn chưa nêu cận sớm. M = 0 chặn D trước hôm nay; m = M = 0 nhận cùng ngày hoặc trước ngày bắt đầu."
          },
          {
            "code": "BR-VANG-04",
            "text": "Với D = 04/07/2020, m = 2 cho hạn báo trước 02/07/2020; M = 2 cho hạn tạo muộn 06/07/2020. Khi cùng áp dụng, hạn 02/07/2020 chi phối. Cách phối hợp này cần xác nhận vì nguồn chưa giải thích đồng thời hai cài đặt."
          },
          {
            "code": "BR-VANG-05",
            "text": "Khi sửa, kiểm tra lại dữ liệu theo cấu hình đang có hiệu lực và quyền sửa. Nếu bật cài đặt chung Không cho phép người dùng sửa đơn khi đã quá thời gian tạo đơn, dùng ngày sửa thay T và ngày bắt đầu sau sửa làm D để kiểm tra khung ngày. Khi tắt, bỏ bước chặn riêng vì quá hạn; vẫn kiểm tra nội dung, quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-VANG-06",
            "text": "Đề xuất đơn đã duyệt chỉ được sửa hoặc mở lại theo quy trình cho phép. Thay đổi ảnh hưởng công phải được duyệt lại và điều chỉnh công sau phê duyệt, nếu kỳ công cho phép. Thay đổi cài đặt không tự tính lại công của đơn cũ."
          },
          {
            "code": "BR-VANG-07",
            "text": "Khi bật tính theo chấm công thật và đơn yêu cầu chốt, kết quả ví dụ 09:00-09:30 với chốt ra 08:58 và chốt vào 09:32 là về sớm 2 phút, đi muộn 2 phút."
          },
          {
            "code": "BR-VANG-08",
            "text": "Kiểm tra cấu hình chốt khi lưu, đối soát chốt thực tế khi tính công. Khi tắt cài đặt hoặc đơn không yêu cầu chốt, dùng cách tính công hiện hành; nguồn chưa cung cấp công thức thay thế."
          }
        ]
      },
      {
        "type": "diagram",
        "title": "Kiểm tra khi lưu đơn",
        "mermaid": `flowchart TD
  A["Bấm Lưu đơn"] --> B{"Được phép thao tác?"}
  B -->|"Không"| X["Báo lỗi, giữ dữ liệu"]
  B -->|"Có"| C{"Sử dụng đơn đang bật?"}
  C -->|"Không"| X
  C -->|"Có"| V1{"Trong hạn ngày áp dụng?"}
  V1 -->|"Không"| X
  V1 -->|"Có"| V2{"Khoảng vắng mặt hợp lệ?"}
  V2 -->|"Không"| X
  V2 -->|"Có"| V3{"Đủ mô tả, lý do hợp lệ?"}
  V3 -->|"Không"| X
  V3 -->|"Có"| V4{"Chế độ tính chốt hợp lệ?"}
  V4 -->|"Không"| X
  V4 -->|"Có"| OK["Lưu và gửi duyệt theo thao tác"]`,
        "caption": "Kiểm tra tại máy chủ. Điều kiện có công tắc chỉ áp dụng khi bật; khi sửa, kiểm tra hạn ngày theo cài đặt chung. Không đạt thì giữ dữ liệu nhập và chỉ rõ lỗi."
      }
    ]
  },
  {
    "id": "don-tu/cai-dat/don-lam-them",
    "title": "Đơn làm thêm (OT)",
    "kind": "settings",
    "status": "draft",
    "purpose": "Thiết lập điều kiện tạo và xử lý đơn làm thêm (OT) cho nhân viên và người được tạo hộ. Cấu hình là căn cứ kiểm tra khi lưu, gửi và sửa đơn.",
    "actors": [
      "Quản trị hệ thống",
      "HR/C&B"
    ],
    "related": [
      "don-tu/tao-don/don-lam-them",
      "don-tu/danh-muc/ly-do-lam-them",
      "don-tu/cai-dat/cai-dat-khac"
    ],
    "sections": [
      {
        "type": "callout",
        "tone": "info",
        "title": "Giả định cần duyệt",
        "html": "<p>Nhãn và ví dụ lấy từ nguồn. Công tắc Sử dụng đơn mặc định bật; công tắc chưa có giá trị nguồn mặc định tắt. Số ngày chưa có giá trị mặc định 0. Cách phối hợp hạn báo trước và hạn tạo muộn, kiểm tra lại khi sửa, cộng dồn và xử lý dữ liệu cũ là đề xuất trong bản nháp.</p>"
      },
      {
        "type": "settings",
        "title": "Thiết lập đơn làm thêm (OT)",
        "items": [
          {
            "key": "su_dung_don_lam_them",
            "label": "Sử dụng đơn làm thêm",
            "control": "toggle",
            "default": true,
            "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng.",
            "rules": [
              "Đề xuất khi tắt: chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung.",
              "Không xoá đơn cũ. Tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
            ]
          },
          {
            "key": "so_ngay_toi_thieu",
            "label": "Số ngày tối thiểu tính đến thời điểm làm thêm, nhân viên có thể làm đơn",
            "control": "number",
            "default": 0,
            "description": "Số ngày phải báo trước so với ngày bắt đầu. Theo ví dụ nguồn, giá trị lớn hơn 0 là hạn tạo trước ngày bắt đầu; 0 không yêu cầu báo trước.",
            "unit": "ngày",
            "example": "Nếu cài đặt 2 ngày, nhân sự làm thêm từ ngày 04/07/2020 phải tạo đơn trước 2 ngày là ngày 02/07/2020.",
            "rules": [
              "Nhập số nguyên không âm.",
              "Đề xuất: m > 0 yêu cầu T ≤ D − m; m = 0 bỏ điều kiện báo trước. T là ngày tạo, D là ngày bắt đầu.",
              "Nguồn chưa nêu cận sớm của ngày tạo; cần xác nhận ý nghĩa hạn báo trước."
            ],
            "dependsOn": "su_dung_don_lam_them"
          },
          {
            "key": "so_ngay_toi_da",
            "label": "Số ngày tối đa tính từ thời điểm làm thêm, nhân viên được phép làm đơn",
            "control": "number",
            "default": 0,
            "description": "Số ngày được tạo muộn tính từ ngày bắt đầu. Giá trị 0 không cho tạo đơn có ngày bắt đầu trong quá khứ.",
            "unit": "ngày",
            "example": "Nếu cài đặt 2 ngày, nhân sự làm thêm từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020.",
            "rules": [
              "Nhập số nguyên không âm.",
              "Ngày tạo T phải thỏa T ≤ D + M; chấp nhận ngày cuối cùng.",
              "Áp dụng đồng thời với điều kiện báo trước, không tự bỏ điều kiện số ngày tối thiểu."
            ],
            "dependsOn": "su_dung_don_lam_them"
          },
          {
            "key": "bat_buoc_mo_ta",
            "label": "Mô tả đơn làm thêm khi tạo đơn",
            "control": "toggle",
            "default": false,
            "description": "Khi bật, người tạo phải nhập mô tả đơn làm thêm để lưu hoặc gửi đơn thành công.",
            "rules": [
              "Nội dung sau khi bỏ khoảng trắng đầu và cuối phải còn ít nhất một ký tự.",
              "Khi tắt, mô tả là trường không bắt buộc."
            ],
            "dependsOn": "su_dung_don_lam_them"
          },
          {
            "key": "bat_buoc_ly_do_tung_khoang",
            "label": "Bắt buộc chọn lý do khi tạo đơn làm thêm",
            "control": "toggle",
            "default": false,
            "description": "Khi bật, từng khoảng thời gian làm thêm phải có lý do từ danh mục đang sử dụng.",
            "rules": [
              "Không dùng lý do đầu đơn thay cho các dòng chưa chọn lý do.",
              "Dù tắt công tắc này, vẫn bắt buộc lý do từng khoảng khi dùng Chốt vân tay theo lý do làm thêm."
            ],
            "dependsOn": "su_dung_don_lam_them"
          },
          {
            "key": "che_do_chot",
            "label": "Đơn làm thêm yêu cầu chốt",
            "control": "select",
            "default": "Không cần chốt vân tay",
            "description": "Xác định giá trị mặc định và quyền thay đổi trường Chốt khi tạo mới.",
            "options": [
              "Có chốt vân tay",
              "Không cần chốt vân tay",
              "Chốt bắt buộc phải có",
              "Chốt không bắt buộc có",
              "Chốt vân tay theo lý do làm thêm"
            ],
            "example": "Có chốt vân tay: mặc định Có, đổi được sang Không. Không cần chốt vân tay: mặc định Không, đổi được sang Có. Chốt bắt buộc phải có: cố định Có. Chốt không bắt buộc có: cố định Không. Chốt vân tay theo lý do làm thêm: tự áp dụng theo từng lý do.",
            "rules": [
              "Áp dụng đủ năm chế độ như ví dụ.",
              "Chế độ theo lý do bắt buộc lý do từng khoảng và tự xác định yêu cầu chốt từ danh mục; không cho ghi đè trái cấu hình lý do.",
              "Đối soát chốt thực tế khi tính công; không yêu cầu đã có chốt lúc lưu đơn trước ngày làm thêm."
            ],
            "dependsOn": "su_dung_don_lam_them"
          },
          {
            "key": "gio_lam_them_toi_da",
            "label": "Số giờ tối đa nhân viên được phép làm thêm",
            "control": "matrix",
            "default": [
              {
                "pham_vi": "Toàn hệ thống",
                "ngay": 0,
                "tuan": 0,
                "thang": 0,
                "nam": 300
              },
              {
                "pham_vi": "Phòng ban mẫu",
                "ngay": 4,
                "tuan": 0,
                "thang": 30,
                "nam": 300
              }
            ],
            "description": "Đặt hạn mức giờ theo ngày, tuần, tháng, năm cho toàn hệ thống hoặc từng phòng ban. Dữ liệu mặc định là mẫu minh hoạ từ nguồn để duyệt giao diện.",
            "columns": [
              "Ngày",
              "Tuần",
              "Tháng",
              "Năm"
            ],
            "unit": "giờ",
            "example": "Giới hạn 300 giờ theo năm. Một phòng ban có ngày 4 giờ, tháng 30 giờ, năm 300 giờ; toàn hệ thống có năm 300 giờ.",
            "rules": [
              "Giá trị không âm, cho phép phần lẻ của giờ. Đề xuất 0 nghĩa là chưa đặt hạn mức ở cột đó.",
              "Mỗi dòng xác định một phạm vi; các số mẫu không phải giới hạn pháp luật.",
              "Đề xuất áp dụng đồng thời hạn mức khác 0 của toàn hệ thống và phòng ban; hạn mức chặt hơn chi phối.",
              "Đề xuất tổng gồm giờ đơn Chờ duyệt, Đã duyệt và phần đang lưu. Loại phần cũ của cùng đơn khi sửa. Không cộng Nháp, Không duyệt, Huỷ; cần duyệt cách cộng."
            ],
            "dependsOn": "su_dung_don_lam_them"
          },
          {
            "key": "cong_don_gio_tang_ca",
            "label": "Cho phép cộng dồn giờ tăng ca vào giới hạn làm thêm",
            "control": "toggle",
            "default": false,
            "description": "Khi bật, giờ tăng ca được cộng vào tổng giờ đối chiếu với hạn mức làm thêm. Tạo đơn tăng ca vẫn không bị chặn vì vượt hạn mức này.",
            "rules": [
              "Khi tắt, không cộng giờ tăng ca vào hạn mức làm thêm.",
              "Khi bật, kiểm tra đơn làm thêm trên tổng có cả tăng ca; không dùng hạn mức này để chặn tạo đơn tăng ca."
            ],
            "dependsOn": "su_dung_don_lam_them"
          },
          {
            "key": "ly_do_lam_them",
            "label": "Lý do làm thêm",
            "control": "link",
            "default": "",
            "description": "Mở danh mục để quản lý giá trị được chọn trên đơn. Chỉ giá trị đang sử dụng được chọn khi tạo mới.",
            "target": "don-tu/danh-muc/ly-do-lam-them",
            "rules": [
              "Giữ tham chiếu trên đơn cũ khi ngừng sử dụng một giá trị danh mục."
            ],
            "dependsOn": "su_dung_don_lam_them"
          }
        ]
      },
      {
        "type": "rules",
        "title": "Quy tắc nghiệp vụ",
        "items": [
          {
            "code": "BR-OT-01",
            "text": "Khi tắt Sử dụng đơn, đề xuất chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung. Không tự xoá đơn, đổi trạng thái hoặc xoá công đã ghi nhận. Đơn cũ vẫn được tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-OT-02",
            "text": "Các số ngày là số nguyên không âm, tính theo ngày lịch và múi giờ tổ chức. D là ngày bắt đầu nghiệp vụ, T là ngày bấm Lưu hoặc gửi đơn. Nguồn chưa quy định dùng ngày làm việc nên không loại cuối tuần, ngày lễ khỏi phép tính hạn."
          },
          {
            "code": "BR-OT-03",
            "text": "Khung ngày tạo đề xuất theo ví dụ nguồn: m > 0 yêu cầu T ≤ D − m đồng thời T ≤ D + M, tương đương T ≤ min(D − m, D + M). Khi m = 0, bỏ điều kiện báo trước và chỉ yêu cầu T ≤ D + M. Nguồn chưa nêu cận sớm. M = 0 chặn D trước hôm nay; m = M = 0 nhận cùng ngày hoặc trước ngày bắt đầu."
          },
          {
            "code": "BR-OT-04",
            "text": "Với D = 04/07/2020, m = 2 cho hạn báo trước 02/07/2020; M = 2 cho hạn tạo muộn 06/07/2020. Khi cùng áp dụng, hạn 02/07/2020 chi phối. Cách phối hợp này cần xác nhận vì nguồn chưa giải thích đồng thời hai cài đặt."
          },
          {
            "code": "BR-OT-05",
            "text": "Khi sửa, kiểm tra lại dữ liệu theo cấu hình đang có hiệu lực và quyền sửa. Nếu bật cài đặt chung Không cho phép người dùng sửa đơn khi đã quá thời gian tạo đơn, dùng ngày sửa thay T và ngày bắt đầu sau sửa làm D để kiểm tra khung ngày. Khi tắt, bỏ bước chặn riêng vì quá hạn; vẫn kiểm tra nội dung, quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-OT-06",
            "text": "Đề xuất đơn đã duyệt chỉ được sửa hoặc mở lại theo quy trình cho phép. Thay đổi ảnh hưởng công phải được duyệt lại và điều chỉnh công sau phê duyệt, nếu kỳ công cho phép. Thay đổi cài đặt không tự tính lại công của đơn cũ."
          },
          {
            "code": "BR-OT-07",
            "text": "Chốt theo lý do buộc chọn lý do từng khoảng dù công tắc bắt buộc lý do đang tắt. Khi đổi lý do, tính lại yêu cầu chốt của khoảng đó."
          },
          {
            "code": "BR-OT-08",
            "text": "Phân bổ khoảng làm thêm qua nhiều kỳ vào từng ngày, tuần, tháng, năm trước khi so hạn mức. Đề xuất tuần từ thứ Hai đến Chủ nhật, tháng và năm theo lịch; cần xác nhận nếu tổ chức dùng kỳ khác."
          },
          {
            "code": "BR-OT-09",
            "text": "Hạn mức áp dụng trên từng nhân viên thuộc phạm vi, không cộng toàn bộ giờ của mọi người trong phòng ban. Kiểm tra tất cả kỳ có hạn mức và kiểm tra lại tại lúc lưu để tránh hai đơn đồng thời làm vượt ngưỡng."
          },
          {
            "code": "BR-OT-10",
            "text": "Khi bật cộng dồn, giờ tăng ca đủ điều kiện trạng thái như giờ làm thêm được đưa vào tổng. Tạo đơn tăng ca vượt tổng chỉ cảnh báo, vẫn cho lưu nếu đạt điều kiện khác; tạo đơn làm thêm vượt tổng thì chặn theo đề xuất."
          }
        ]
      },
      {
        "type": "diagram",
        "title": "Kiểm tra khi lưu đơn",
        "mermaid": `flowchart TD
  A["Bấm Lưu đơn"] --> B{"Được phép thao tác?"}
  B -->|"Không"| X["Báo lỗi, giữ dữ liệu"]
  B -->|"Có"| C{"Sử dụng đơn đang bật?"}
  C -->|"Không"| X
  C -->|"Có"| V1{"Trong hạn ngày áp dụng?"}
  V1 -->|"Không"| X
  V1 -->|"Có"| V2{"Khoảng làm thêm hợp lệ?"}
  V2 -->|"Không"| X
  V2 -->|"Có"| V3{"Đủ mô tả, lý do từng khoảng?"}
  V3 -->|"Không"| X
  V3 -->|"Có"| V4{"Giá trị Chốt đúng chế độ?"}
  V4 -->|"Không"| X
  V4 -->|"Có"| V5{"Không vượt hạn mức áp dụng?"}
  V5 -->|"Không"| X
  V5 -->|"Có"| OK["Lưu và gửi duyệt theo thao tác"]`,
        "caption": "Kiểm tra tại máy chủ. Điều kiện có công tắc chỉ áp dụng khi bật; khi sửa, kiểm tra hạn ngày theo cài đặt chung. Không đạt thì giữ dữ liệu nhập và chỉ rõ lỗi."
      }
    ]
  },
  {
    "id": "don-tu/cai-dat/don-checkin-out",
    "title": "Đơn checkin/out",
    "kind": "settings",
    "status": "draft",
    "purpose": "Thiết lập điều kiện tạo và xử lý đơn checkin/out cho nhân viên và người được tạo hộ. Cấu hình là căn cứ kiểm tra khi lưu, gửi và sửa đơn.",
    "actors": [
      "Quản trị hệ thống",
      "HR/C&B"
    ],
    "related": [
      "don-tu/tao-don/don-checkin-out",
      "don-tu/danh-muc/ly-do-checkin-out",
      "don-tu/cai-dat/cai-dat-khac"
    ],
    "sections": [
      {
        "type": "callout",
        "tone": "info",
        "title": "Giả định cần duyệt",
        "html": "<p>Nhãn và ví dụ lấy từ nguồn. Công tắc Sử dụng đơn mặc định bật; công tắc chưa có giá trị nguồn mặc định tắt. Số ngày chưa có giá trị mặc định 0. Cách phối hợp hạn báo trước và hạn tạo muộn, kiểm tra lại khi sửa, cộng dồn và xử lý dữ liệu cũ là đề xuất trong bản nháp.</p>"
      },
      {
        "type": "settings",
        "title": "Thiết lập đơn checkin/out",
        "items": [
          {
            "key": "su_dung_don_checkin_out",
            "label": "Sử dụng đơn check inout",
            "control": "toggle",
            "default": true,
            "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng.",
            "rules": [
              "Đề xuất khi tắt: chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung.",
              "Không xoá đơn cũ. Tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
            ]
          },
          {
            "key": "so_ngay_toi_da",
            "label": "Số ngày tối đa tính từ thời điểm quên checkin/out, nhân viên được phép làm đơn",
            "control": "number",
            "default": 30,
            "description": "Giới hạn thời gian nộp bổ sung từ ngày quên checkin/out. Giá trị đang nhập trong nguồn là 30 ngày.",
            "unit": "ngày",
            "example": "Nếu cài đặt số ngày là 3, nhân sự muốn tạo đơn checkin/out vào ngày 01/07/2020 phải tạo đơn trước ngày 04/07/2020.",
            "rules": [
              "Nhập số nguyên không âm.",
              "Theo chữ trước ngày trong ví dụ, với N > 0 đề xuất D ≤ T < D + N. N = 3, D = 01/07/2020 nhận ngày 01 đến 03/07/2020.",
              "N = 0 đề xuất chỉ nhận T = D, trong ngày quên chấm công. Không cho lập bổ sung chấm công tương lai. Cận loại trừ và ý nghĩa 0 cần xác nhận vì nguồn chưa nói rõ."
            ],
            "dependsOn": "su_dung_don_checkin_out"
          },
          {
            "key": "bat_buoc_mo_ta",
            "label": "Mô tả đơn check inout",
            "control": "toggle",
            "default": false,
            "description": "Khi bật, người tạo phải nhập mô tả đơn checkin/out để lưu hoặc gửi đơn thành công.",
            "rules": [
              "Nội dung sau khi bỏ khoảng trắng đầu và cuối phải còn ít nhất một ký tự.",
              "Khi tắt, mô tả là trường không bắt buộc."
            ],
            "dependsOn": "su_dung_don_checkin_out"
          },
          {
            "key": "gioi_han_theo_thang_tu_nhien",
            "label": "Cho phép giới hạn số lần tạo đơn check in/out theo chu kỳ tháng tự nhiên",
            "control": "toggle",
            "default": false,
            "description": "Khi bật, dùng chu kỳ từ ngày 01 đến ngày cuối tháng để tính số lần giới hạn. Khi tắt, dùng chu kỳ trong cấu hình cài đặt phép.",
            "rules": [
              "Cài đặt này chỉ chọn chu kỳ, không đặt số lần tối đa.",
              "Đọc hạn mức số lần từ cấu hình hiện hành; nguồn không cung cấp số lần tối đa.",
              "Đề xuất xếp kỳ theo ngày quên checkin/out, đếm đơn Chờ duyệt và Đã duyệt; loại cùng đơn khi sửa để tránh đếm hai lần. Cần duyệt cách xếp kỳ và trạng thái được đếm."
            ],
            "dependsOn": "su_dung_don_checkin_out"
          },
          {
            "key": "ly_do_checkin_out",
            "label": "Lý do checkin/out",
            "control": "link",
            "default": "",
            "description": "Mở danh mục để quản lý giá trị được chọn trên đơn. Chỉ giá trị đang sử dụng được chọn khi tạo mới.",
            "target": "don-tu/danh-muc/ly-do-checkin-out",
            "rules": [
              "Giữ tham chiếu trên đơn cũ khi ngừng sử dụng một giá trị danh mục."
            ],
            "dependsOn": "su_dung_don_checkin_out"
          }
        ]
      },
      {
        "type": "rules",
        "title": "Quy tắc nghiệp vụ",
        "items": [
          {
            "code": "BR-CHECK-01",
            "text": "Khi tắt Sử dụng đơn, đề xuất chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung. Không tự xoá đơn, đổi trạng thái hoặc xoá công đã ghi nhận. Đơn cũ vẫn được tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-CHECK-02",
            "text": "Các số ngày là số nguyên không âm, tính theo ngày lịch và múi giờ tổ chức. D là ngày bắt đầu nghiệp vụ, T là ngày bấm Lưu hoặc gửi đơn. Nguồn chưa quy định dùng ngày làm việc nên không loại cuối tuần, ngày lễ khỏi phép tính hạn."
          },
          {
            "code": "BR-CHECK-03",
            "text": "Khi sửa, kiểm tra lại dữ liệu theo cấu hình đang có hiệu lực và quyền sửa. Nếu bật cài đặt chung Không cho phép người dùng sửa đơn khi đã quá thời gian tạo đơn, dùng ngày sửa thay T và ngày bắt đầu sau sửa làm D để kiểm tra khung ngày. Khi tắt, bỏ bước chặn riêng vì quá hạn; vẫn kiểm tra nội dung, quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-CHECK-04",
            "text": "Đề xuất đơn đã duyệt chỉ được sửa hoặc mở lại theo quy trình cho phép. Thay đổi ảnh hưởng công phải được duyệt lại và điều chỉnh công sau phê duyệt, nếu kỳ công cho phép. Thay đổi cài đặt không tự tính lại công của đơn cũ."
          },
          {
            "code": "BR-CHECK-05",
            "text": "Không có số ngày tối thiểu cho đơn checkin/out. Với N > 0, đề xuất D ≤ T < D + N theo ví dụ trước ngày 04/07/2020; N = 0 đề xuất chỉ cho T = D. Cần duyệt cận cuối và ý nghĩa 0 trước khi triển khai."
          },
          {
            "code": "BR-CHECK-06",
            "text": "Giữ nguyên ví dụ 3 ngày với ngày quên 01/07/2020 và hạn trước 04/07/2020. Mặc định 30 lấy từ giá trị đang nhập trong nguồn."
          },
          {
            "code": "BR-CHECK-07",
            "text": "Tháng tự nhiên gồm ngày 01 đến ngày cuối tháng, kể cả tháng 28, 29, 30 hoặc 31 ngày. Khi tắt, phải lấy đúng chu kỳ phép đang áp dụng."
          },
          {
            "code": "BR-CHECK-08",
            "text": "Nếu có hạn mức số lần hiện hành, kiểm tra theo chu kỳ đã chọn. Nếu thiếu cấu hình thì báo quản trị và không tự đặt ngưỡng chặn. Đếm lại khi lưu hoặc gửi; mở biểu mẫu không tiêu hao hạn mức."
          }
        ]
      },
      {
        "type": "diagram",
        "title": "Kiểm tra khi lưu đơn",
        "mermaid": `flowchart TD
  A["Bấm Lưu đơn"] --> B{"Được phép thao tác?"}
  B -->|"Không"| X["Báo lỗi, giữ dữ liệu"]
  B -->|"Có"| C{"Sử dụng đơn đang bật?"}
  C -->|"Không"| X
  C -->|"Có"| V1{"Ngày quên và hạn nộp hợp lệ?"}
  V1 -->|"Không"| X
  V1 -->|"Có"| V2{"Giờ bổ sung hợp lệ?"}
  V2 -->|"Không"| X
  V2 -->|"Có"| V3{"Đủ mô tả, lý do hợp lệ?"}
  V3 -->|"Không"| X
  V3 -->|"Có"| V4{"Chưa vượt số lần trong kỳ?"}
  V4 -->|"Không"| X
  V4 -->|"Có"| OK["Lưu và gửi duyệt theo thao tác"]`,
        "caption": "Kiểm tra tại máy chủ. Điều kiện có công tắc chỉ áp dụng khi bật; khi sửa, kiểm tra hạn ngày theo cài đặt chung. Không đạt thì giữ dữ liệu nhập và chỉ rõ lỗi."
      }
    ]
  },
  {
    "id": "don-tu/cai-dat/don-doi-ca",
    "title": "Đơn đổi ca",
    "kind": "settings",
    "status": "draft",
    "purpose": "Thiết lập điều kiện tạo và xử lý đơn đổi ca cho nhân viên và người được tạo hộ. Cấu hình là căn cứ kiểm tra khi lưu, gửi và sửa đơn.",
    "actors": [
      "Quản trị hệ thống",
      "HR/C&B"
    ],
    "related": [
      "don-tu/tao-don/don-doi-ca",
      "don-tu/cai-dat/cai-dat-khac"
    ],
    "sections": [
      {
        "type": "callout",
        "tone": "info",
        "title": "Giả định cần duyệt",
        "html": "<p>Nhãn và ví dụ lấy từ nguồn. Công tắc Sử dụng đơn mặc định bật; công tắc chưa có giá trị nguồn mặc định tắt. Số ngày chưa có giá trị mặc định 0. Cách phối hợp hạn báo trước và hạn tạo muộn, kiểm tra lại khi sửa, cộng dồn và xử lý dữ liệu cũ là đề xuất trong bản nháp.</p>"
      },
      {
        "type": "settings",
        "title": "Thiết lập đơn đổi ca",
        "items": [
          {
            "key": "su_dung_don_doi_ca",
            "label": "Sử dụng đơn đổi ca",
            "control": "toggle",
            "default": true,
            "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng.",
            "rules": [
              "Đề xuất khi tắt: chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung.",
              "Không xoá đơn cũ. Tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
            ]
          },
          {
            "key": "so_ngay_toi_thieu",
            "label": "Số ngày tối thiểu tính đến thời điểm đổi ca, nhân viên có thể làm đơn",
            "control": "number",
            "default": 0,
            "description": "Số ngày phải báo trước so với ngày bắt đầu. Theo ví dụ nguồn, giá trị lớn hơn 0 là hạn tạo trước ngày bắt đầu; 0 không yêu cầu báo trước.",
            "unit": "ngày",
            "example": "Nếu cài đặt 2 ngày, nhân sự đổi ca từ ngày 04/07/2020 phải tạo đơn trước 2 ngày là ngày 02/07/2020.",
            "rules": [
              "Nhập số nguyên không âm.",
              "Đề xuất: m > 0 yêu cầu T ≤ D − m; m = 0 bỏ điều kiện báo trước. T là ngày tạo, D là ngày bắt đầu.",
              "Nguồn chưa nêu cận sớm của ngày tạo; cần xác nhận ý nghĩa hạn báo trước."
            ],
            "dependsOn": "su_dung_don_doi_ca"
          },
          {
            "key": "so_ngay_toi_da",
            "label": "Số ngày tối đa tính từ thời điểm đổi ca, nhân viên được phép làm đơn",
            "control": "number",
            "default": 2,
            "description": "Số ngày được tạo muộn tính từ ngày bắt đầu. Giá trị 0 không cho tạo đơn có ngày bắt đầu trong quá khứ.",
            "unit": "ngày",
            "example": "Nếu cài đặt 2 ngày, nhân sự đổi ca từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020.",
            "rules": [
              "Nhập số nguyên không âm.",
              "Ngày tạo T phải thỏa T ≤ D + M; chấp nhận ngày cuối cùng.",
              "Áp dụng đồng thời với điều kiện báo trước, không tự bỏ điều kiện số ngày tối thiểu."
            ],
            "dependsOn": "su_dung_don_doi_ca"
          },
          {
            "key": "bat_buoc_mo_ta",
            "label": "Mô tả đơn đổi ca khi tạo đơn",
            "control": "toggle",
            "default": false,
            "description": "Khi bật, người tạo phải nhập mô tả đơn đổi ca để lưu hoặc gửi đơn thành công.",
            "rules": [
              "Nội dung sau khi bỏ khoảng trắng đầu và cuối phải còn ít nhất một ký tự.",
              "Khi tắt, mô tả là trường không bắt buộc."
            ],
            "dependsOn": "su_dung_don_doi_ca"
          }
        ]
      },
      {
        "type": "rules",
        "title": "Quy tắc nghiệp vụ",
        "items": [
          {
            "code": "BR-DOICA-01",
            "text": "Khi tắt Sử dụng đơn, đề xuất chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung. Không tự xoá đơn, đổi trạng thái hoặc xoá công đã ghi nhận. Đơn cũ vẫn được tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-DOICA-02",
            "text": "Các số ngày là số nguyên không âm, tính theo ngày lịch và múi giờ tổ chức. D là ngày bắt đầu nghiệp vụ, T là ngày bấm Lưu hoặc gửi đơn. Nguồn chưa quy định dùng ngày làm việc nên không loại cuối tuần, ngày lễ khỏi phép tính hạn."
          },
          {
            "code": "BR-DOICA-03",
            "text": "Khung ngày tạo đề xuất theo ví dụ nguồn: m > 0 yêu cầu T ≤ D − m đồng thời T ≤ D + M, tương đương T ≤ min(D − m, D + M). Khi m = 0, bỏ điều kiện báo trước và chỉ yêu cầu T ≤ D + M. Nguồn chưa nêu cận sớm. M = 0 chặn D trước hôm nay; m = M = 0 nhận cùng ngày hoặc trước ngày bắt đầu."
          },
          {
            "code": "BR-DOICA-04",
            "text": "Với D = 04/07/2020, m = 2 cho hạn báo trước 02/07/2020; M = 2 cho hạn tạo muộn 06/07/2020. Khi cùng áp dụng, hạn 02/07/2020 chi phối. Cách phối hợp này cần xác nhận vì nguồn chưa giải thích đồng thời hai cài đặt."
          },
          {
            "code": "BR-DOICA-05",
            "text": "Khi sửa, kiểm tra lại dữ liệu theo cấu hình đang có hiệu lực và quyền sửa. Nếu bật cài đặt chung Không cho phép người dùng sửa đơn khi đã quá thời gian tạo đơn, dùng ngày sửa thay T và ngày bắt đầu sau sửa làm D để kiểm tra khung ngày. Khi tắt, bỏ bước chặn riêng vì quá hạn; vẫn kiểm tra nội dung, quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-DOICA-06",
            "text": "Đề xuất đơn đã duyệt chỉ được sửa hoặc mở lại theo quy trình cho phép. Thay đổi ảnh hưởng công phải được duyệt lại và điều chỉnh công sau phê duyệt, nếu kỳ công cho phép. Thay đổi cài đặt không tự tính lại công của đơn cũ."
          },
          {
            "code": "BR-DOICA-07",
            "text": "Số ngày tối đa mặc định 2 lấy từ nguồn. Đề xuất ca gốc phải tồn tại, ca nhận đổi còn hiệu lực, nhân viên và ngày đổi thuộc phạm vi được phép."
          },
          {
            "code": "BR-DOICA-08",
            "text": "Đề xuất không cho đổi sang chính ca cũ hoặc ca mới trùng lịch đã có. Đơn Chờ duyệt chưa thay phân ca; chỉ cập nhật sau duyệt khi kỳ chốt cho phép."
          }
        ]
      },
      {
        "type": "diagram",
        "title": "Kiểm tra khi lưu đơn",
        "mermaid": `flowchart TD
  A["Bấm Lưu đơn"] --> B{"Được phép thao tác?"}
  B -->|"Không"| X["Báo lỗi, giữ dữ liệu"]
  B -->|"Có"| C{"Sử dụng đơn đang bật?"}
  C -->|"Không"| X
  C -->|"Có"| V1{"Trong hạn ngày áp dụng?"}
  V1 -->|"Không"| X
  V1 -->|"Có"| V2{"Ca cũ và ca mới hợp lệ?"}
  V2 -->|"Không"| X
  V2 -->|"Có"| V3{"Đủ mô tả theo cài đặt?"}
  V3 -->|"Không"| X
  V3 -->|"Có"| OK["Lưu và gửi duyệt theo thao tác"]`,
        "caption": "Kiểm tra tại máy chủ. Điều kiện có công tắc chỉ áp dụng khi bật; khi sửa, kiểm tra hạn ngày theo cài đặt chung. Không đạt thì giữ dữ liệu nhập và chỉ rõ lỗi."
      }
    ]
  },
  {
    "id": "don-tu/cai-dat/don-tang-ca",
    "title": "Đơn tăng ca",
    "kind": "settings",
    "status": "draft",
    "purpose": "Thiết lập điều kiện tạo và xử lý đơn tăng ca cho nhân viên và người được tạo hộ. Cấu hình là căn cứ kiểm tra khi lưu, gửi và sửa đơn.",
    "actors": [
      "Quản trị hệ thống",
      "HR/C&B"
    ],
    "related": [
      "don-tu/tao-don/don-tang-ca",
      "don-tu/cai-dat/don-lam-them",
      "don-tu/cai-dat/cai-dat-khac"
    ],
    "sections": [
      {
        "type": "callout",
        "tone": "info",
        "title": "Giả định cần duyệt",
        "html": "<p>Nhãn và ví dụ lấy từ nguồn. Công tắc Sử dụng đơn mặc định bật; công tắc chưa có giá trị nguồn mặc định tắt. Số ngày chưa có giá trị mặc định 0. Cách phối hợp hạn báo trước và hạn tạo muộn, kiểm tra lại khi sửa, cộng dồn và xử lý dữ liệu cũ là đề xuất trong bản nháp.</p>"
      },
      {
        "type": "settings",
        "title": "Thiết lập đơn tăng ca",
        "items": [
          {
            "key": "su_dung_don_tang_ca",
            "label": "Sử dụng đơn tăng ca",
            "control": "toggle",
            "default": true,
            "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng.",
            "rules": [
              "Đề xuất khi tắt: chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung.",
              "Không xoá đơn cũ. Tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
            ]
          },
          {
            "key": "so_ngay_toi_thieu",
            "label": "Số ngày tối thiểu tính đến thời điểm tăng ca, nhân viên có thể làm đơn",
            "control": "number",
            "default": 0,
            "description": "Số ngày phải báo trước so với ngày bắt đầu. Theo ví dụ nguồn, giá trị lớn hơn 0 là hạn tạo trước ngày bắt đầu; 0 không yêu cầu báo trước.",
            "unit": "ngày",
            "example": "Nếu cài đặt 2 ngày, nhân sự tăng ca từ ngày 04/07/2020 phải tạo đơn trước 2 ngày là ngày 02/07/2020.",
            "rules": [
              "Nhập số nguyên không âm.",
              "Đề xuất: m > 0 yêu cầu T ≤ D − m; m = 0 bỏ điều kiện báo trước. T là ngày tạo, D là ngày bắt đầu.",
              "Nguồn chưa nêu cận sớm của ngày tạo; cần xác nhận ý nghĩa hạn báo trước."
            ],
            "dependsOn": "su_dung_don_tang_ca"
          },
          {
            "key": "so_ngay_toi_da",
            "label": "Số ngày tối đa tính từ thời điểm tăng ca, nhân viên được phép làm đơn",
            "control": "number",
            "default": 0,
            "description": "Số ngày được tạo muộn tính từ ngày bắt đầu. Giá trị 0 không cho tạo đơn có ngày bắt đầu trong quá khứ.",
            "unit": "ngày",
            "example": "Nếu cài đặt 2 ngày, nhân sự tăng ca từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020.",
            "rules": [
              "Nhập số nguyên không âm.",
              "Ngày tạo T phải thỏa T ≤ D + M; chấp nhận ngày cuối cùng.",
              "Áp dụng đồng thời với điều kiện báo trước, không tự bỏ điều kiện số ngày tối thiểu."
            ],
            "dependsOn": "su_dung_don_tang_ca"
          },
          {
            "key": "bat_buoc_mo_ta",
            "label": "Mô tả đơn tăng ca khi tạo đơn",
            "control": "toggle",
            "default": false,
            "description": "Khi bật, người tạo phải nhập mô tả đơn tăng ca để lưu hoặc gửi đơn thành công.",
            "rules": [
              "Nội dung sau khi bỏ khoảng trắng đầu và cuối phải còn ít nhất một ký tự.",
              "Khi tắt, mô tả là trường không bắt buộc."
            ],
            "dependsOn": "su_dung_don_tang_ca"
          },
          {
            "key": "che_do_chot",
            "label": "Đơn tăng ca yêu cầu chốt",
            "control": "select",
            "default": "Không cần chốt vân tay",
            "description": "Thiết lập mặc định yêu cầu chốt và trường hợp không cho người tạo thay đổi.",
            "options": [
              "Không cần chốt vân tay",
              "Yêu cầu chốt vân tay",
              "Yêu cầu chốt bắt buộc"
            ],
            "example": "Yêu cầu chốt vân tay: mặc định yêu cầu chốt, người tạo có thể chọn lại. Không cần chốt vân tay: mặc định không yêu cầu chốt, người tạo có thể chọn lại. Yêu cầu chốt bắt buộc: tự đặt yêu cầu chốt và không cho thay đổi.",
            "rules": [
              "Hai lựa chọn yêu cầu chốt vân tay và không cần chốt vân tay chỉ cấp mặc định khi tạo mới.",
              "Yêu cầu chốt bắt buộc cố định Có; từ chối dữ liệu Không từ máy khách.",
              "Đối soát chốt thực tế khi tính công; không cần đã có chốt thực tế khi lưu trước ngày tăng ca."
            ],
            "dependsOn": "su_dung_don_tang_ca"
          }
        ]
      },
      {
        "type": "rules",
        "title": "Quy tắc nghiệp vụ",
        "items": [
          {
            "code": "BR-TANGCA-01",
            "text": "Khi tắt Sử dụng đơn, đề xuất chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung. Không tự xoá đơn, đổi trạng thái hoặc xoá công đã ghi nhận. Đơn cũ vẫn được tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-TANGCA-02",
            "text": "Các số ngày là số nguyên không âm, tính theo ngày lịch và múi giờ tổ chức. D là ngày bắt đầu nghiệp vụ, T là ngày bấm Lưu hoặc gửi đơn. Nguồn chưa quy định dùng ngày làm việc nên không loại cuối tuần, ngày lễ khỏi phép tính hạn."
          },
          {
            "code": "BR-TANGCA-03",
            "text": "Khung ngày tạo đề xuất theo ví dụ nguồn: m > 0 yêu cầu T ≤ D − m đồng thời T ≤ D + M, tương đương T ≤ min(D − m, D + M). Khi m = 0, bỏ điều kiện báo trước và chỉ yêu cầu T ≤ D + M. Nguồn chưa nêu cận sớm. M = 0 chặn D trước hôm nay; m = M = 0 nhận cùng ngày hoặc trước ngày bắt đầu."
          },
          {
            "code": "BR-TANGCA-04",
            "text": "Với D = 04/07/2020, m = 2 cho hạn báo trước 02/07/2020; M = 2 cho hạn tạo muộn 06/07/2020. Khi cùng áp dụng, hạn 02/07/2020 chi phối. Cách phối hợp này cần xác nhận vì nguồn chưa giải thích đồng thời hai cài đặt."
          },
          {
            "code": "BR-TANGCA-05",
            "text": "Khi sửa, kiểm tra lại dữ liệu theo cấu hình đang có hiệu lực và quyền sửa. Nếu bật cài đặt chung Không cho phép người dùng sửa đơn khi đã quá thời gian tạo đơn, dùng ngày sửa thay T và ngày bắt đầu sau sửa làm D để kiểm tra khung ngày. Khi tắt, bỏ bước chặn riêng vì quá hạn; vẫn kiểm tra nội dung, quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-TANGCA-06",
            "text": "Đề xuất đơn đã duyệt chỉ được sửa hoặc mở lại theo quy trình cho phép. Thay đổi ảnh hưởng công phải được duyệt lại và điều chỉnh công sau phê duyệt, nếu kỳ công cho phép. Thay đổi cài đặt không tự tính lại công của đơn cũ."
          },
          {
            "code": "BR-TANGCA-07",
            "text": "Chế độ Yêu cầu chốt bắt buộc cố định Có; hai chế độ còn lại cho người tạo đổi giá trị mặc định."
          },
          {
            "code": "BR-TANGCA-08",
            "text": "Nếu bật cộng dồn trong cài đặt đơn làm thêm, ghi nhận giờ tăng ca vào tổng đối chiếu làm thêm. Không chặn tạo đơn tăng ca vì vượt hạn mức làm thêm; có thể cảnh báo và vẫn cho lưu nếu các điều kiện khác đạt."
          }
        ]
      },
      {
        "type": "diagram",
        "title": "Kiểm tra khi lưu đơn",
        "mermaid": `flowchart TD
  A["Bấm Lưu đơn"] --> B{"Được phép thao tác?"}
  B -->|"Không"| X["Báo lỗi, giữ dữ liệu"]
  B -->|"Có"| C{"Sử dụng đơn đang bật?"}
  C -->|"Không"| X
  C -->|"Có"| V1{"Trong hạn ngày áp dụng?"}
  V1 -->|"Không"| X
  V1 -->|"Có"| V2{"Khoảng tăng ca hợp lệ?"}
  V2 -->|"Không"| X
  V2 -->|"Có"| V3{"Đủ mô tả theo cài đặt?"}
  V3 -->|"Không"| X
  V3 -->|"Có"| V4{"Giá trị Chốt đúng chế độ?"}
  V4 -->|"Không"| X
  V4 -->|"Có"| OK["Lưu và gửi duyệt theo thao tác"]`,
        "caption": "Kiểm tra tại máy chủ. Điều kiện có công tắc chỉ áp dụng khi bật; khi sửa, kiểm tra hạn ngày theo cài đặt chung. Không đạt thì giữ dữ liệu nhập và chỉ rõ lỗi."
      }
    ]
  },
  {
    "id": "don-tu/cai-dat/don-dang-ky-ca",
    "title": "Đơn đăng ký ca",
    "kind": "settings",
    "status": "draft",
    "purpose": "Thiết lập điều kiện tạo và xử lý đơn đăng ký ca cho nhân viên và người được tạo hộ. Cấu hình là căn cứ kiểm tra khi lưu, gửi và sửa đơn.",
    "actors": [
      "Quản trị hệ thống",
      "HR/C&B"
    ],
    "related": [
      "don-tu/tao-don/don-dang-ky-ca",
      "don-tu/cai-dat/cai-dat-khac"
    ],
    "sections": [
      {
        "type": "callout",
        "tone": "info",
        "title": "Giả định cần duyệt",
        "html": "<p>Nhãn và ví dụ lấy từ nguồn. Công tắc Sử dụng đơn mặc định bật; công tắc chưa có giá trị nguồn mặc định tắt. Số ngày chưa có giá trị mặc định 0. Cách phối hợp hạn báo trước và hạn tạo muộn, kiểm tra lại khi sửa, cộng dồn và xử lý dữ liệu cũ là đề xuất trong bản nháp.</p>"
      },
      {
        "type": "settings",
        "title": "Thiết lập đơn đăng ký ca",
        "items": [
          {
            "key": "su_dung_don_dang_ky_ca",
            "label": "Sử dụng đơn đăng ký ca",
            "control": "toggle",
            "default": true,
            "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng.",
            "rules": [
              "Đề xuất khi tắt: chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung.",
              "Không xoá đơn cũ. Tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
            ]
          },
          {
            "key": "so_ngay_toi_thieu",
            "label": "Số ngày tối thiểu tính đến thời điểm đăng ký ca, nhân viên có thể làm đơn",
            "control": "number",
            "default": 0,
            "description": "Số ngày phải báo trước so với ngày bắt đầu. Theo ví dụ nguồn, giá trị lớn hơn 0 là hạn tạo trước ngày bắt đầu; 0 không yêu cầu báo trước.",
            "unit": "ngày",
            "example": "Nếu cài đặt 2 ngày, nhân sự đăng ký ca từ ngày 04/07/2020 phải tạo đơn trước 2 ngày là ngày 02/07/2020.",
            "rules": [
              "Nhập số nguyên không âm.",
              "Đề xuất: m > 0 yêu cầu T ≤ D − m; m = 0 bỏ điều kiện báo trước. T là ngày tạo, D là ngày bắt đầu.",
              "Nguồn chưa nêu cận sớm của ngày tạo; cần xác nhận ý nghĩa hạn báo trước."
            ],
            "dependsOn": "su_dung_don_dang_ky_ca"
          },
          {
            "key": "so_ngay_toi_da",
            "label": "Số ngày tối đa tính từ thời điểm đăng ký ca, nhân viên được phép làm đơn",
            "control": "number",
            "default": 0,
            "description": "Số ngày được tạo muộn tính từ ngày bắt đầu. Giá trị 0 không cho tạo đơn có ngày bắt đầu trong quá khứ.",
            "unit": "ngày",
            "example": "Nếu cài đặt 2 ngày, nhân sự đăng ký ca từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020.",
            "rules": [
              "Nhập số nguyên không âm.",
              "Ngày tạo T phải thỏa T ≤ D + M; chấp nhận ngày cuối cùng.",
              "Áp dụng đồng thời với điều kiện báo trước, không tự bỏ điều kiện số ngày tối thiểu."
            ],
            "dependsOn": "su_dung_don_dang_ky_ca"
          },
          {
            "key": "bat_buoc_mo_ta",
            "label": "Mô tả đơn đăng ký ca khi tạo đơn",
            "control": "toggle",
            "default": false,
            "description": "Khi bật, người tạo phải nhập mô tả đơn đăng ký ca để lưu hoặc gửi đơn thành công.",
            "rules": [
              "Nội dung sau khi bỏ khoảng trắng đầu và cuối phải còn ít nhất một ký tự.",
              "Khi tắt, mô tả là trường không bắt buộc."
            ],
            "dependsOn": "su_dung_don_dang_ky_ca"
          }
        ]
      },
      {
        "type": "rules",
        "title": "Quy tắc nghiệp vụ",
        "items": [
          {
            "code": "BR-DKCA-01",
            "text": "Khi tắt Sử dụng đơn, đề xuất chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung. Không tự xoá đơn, đổi trạng thái hoặc xoá công đã ghi nhận. Đơn cũ vẫn được tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-DKCA-02",
            "text": "Các số ngày là số nguyên không âm, tính theo ngày lịch và múi giờ tổ chức. D là ngày bắt đầu nghiệp vụ, T là ngày bấm Lưu hoặc gửi đơn. Nguồn chưa quy định dùng ngày làm việc nên không loại cuối tuần, ngày lễ khỏi phép tính hạn."
          },
          {
            "code": "BR-DKCA-03",
            "text": "Khung ngày tạo đề xuất theo ví dụ nguồn: m > 0 yêu cầu T ≤ D − m đồng thời T ≤ D + M, tương đương T ≤ min(D − m, D + M). Khi m = 0, bỏ điều kiện báo trước và chỉ yêu cầu T ≤ D + M. Nguồn chưa nêu cận sớm. M = 0 chặn D trước hôm nay; m = M = 0 nhận cùng ngày hoặc trước ngày bắt đầu."
          },
          {
            "code": "BR-DKCA-04",
            "text": "Với D = 04/07/2020, m = 2 cho hạn báo trước 02/07/2020; M = 2 cho hạn tạo muộn 06/07/2020. Khi cùng áp dụng, hạn 02/07/2020 chi phối. Cách phối hợp này cần xác nhận vì nguồn chưa giải thích đồng thời hai cài đặt."
          },
          {
            "code": "BR-DKCA-05",
            "text": "Khi sửa, kiểm tra lại dữ liệu theo cấu hình đang có hiệu lực và quyền sửa. Nếu bật cài đặt chung Không cho phép người dùng sửa đơn khi đã quá thời gian tạo đơn, dùng ngày sửa thay T và ngày bắt đầu sau sửa làm D để kiểm tra khung ngày. Khi tắt, bỏ bước chặn riêng vì quá hạn; vẫn kiểm tra nội dung, quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-DKCA-06",
            "text": "Đề xuất đơn đã duyệt chỉ được sửa hoặc mở lại theo quy trình cho phép. Thay đổi ảnh hưởng công phải được duyệt lại và điều chỉnh công sau phê duyệt, nếu kỳ công cho phép. Thay đổi cài đặt không tự tính lại công của đơn cũ."
          },
          {
            "code": "BR-DKCA-07",
            "text": "Khi tắt Sử dụng đơn đăng ký ca, nhân viên không tạo được đơn, kể cả gửi từ bản nháp cũ."
          },
          {
            "code": "BR-DKCA-08",
            "text": "Đề xuất ca đăng ký phải còn hiệu lực, không trùng thời gian ca đã phân hoặc ca trong đơn đã duyệt. Chỉ cập nhật phân ca sau phê duyệt."
          }
        ]
      },
      {
        "type": "diagram",
        "title": "Kiểm tra khi lưu đơn",
        "mermaid": `flowchart TD
  A["Bấm Lưu đơn"] --> B{"Được phép thao tác?"}
  B -->|"Không"| X["Báo lỗi, giữ dữ liệu"]
  B -->|"Có"| C{"Sử dụng đơn đang bật?"}
  C -->|"Không"| X
  C -->|"Có"| V1{"Trong hạn ngày áp dụng?"}
  V1 -->|"Không"| X
  V1 -->|"Có"| V2{"Ca đăng ký hợp lệ?"}
  V2 -->|"Không"| X
  V2 -->|"Có"| V3{"Đủ mô tả theo cài đặt?"}
  V3 -->|"Không"| X
  V3 -->|"Có"| OK["Lưu và gửi duyệt theo thao tác"]`,
        "caption": "Kiểm tra tại máy chủ. Điều kiện có công tắc chỉ áp dụng khi bật; khi sửa, kiểm tra hạn ngày theo cài đặt chung. Không đạt thì giữ dữ liệu nhập và chỉ rõ lỗi."
      }
    ]
  },
  {
    "id": "don-tu/cai-dat/don-cong-tac",
    "title": "Đơn công tác",
    "kind": "settings",
    "status": "draft",
    "purpose": "Thiết lập điều kiện tạo và xử lý đơn công tác cho nhân viên và người được tạo hộ. Cấu hình là căn cứ kiểm tra khi lưu, gửi và sửa đơn.",
    "actors": [
      "Quản trị hệ thống",
      "HR/C&B"
    ],
    "related": [
      "don-tu/tao-don/don-cong-tac",
      "don-tu/danh-muc/ly-do-cong-tac",
      "don-tu/danh-muc/cong-tac-phi",
      "don-tu/danh-muc/phuong-tien-cong-tac",
      "don-tu/cai-dat/cai-dat-khac"
    ],
    "sections": [
      {
        "type": "callout",
        "tone": "info",
        "title": "Giả định cần duyệt",
        "html": "<p>Nhãn và ví dụ lấy từ nguồn. Công tắc Sử dụng đơn mặc định bật; công tắc chưa có giá trị nguồn mặc định tắt. Số ngày chưa có giá trị mặc định 0. Cách phối hợp hạn báo trước và hạn tạo muộn, kiểm tra lại khi sửa, cộng dồn và xử lý dữ liệu cũ là đề xuất trong bản nháp.</p>"
      },
      {
        "type": "settings",
        "title": "Thiết lập đơn công tác",
        "items": [
          {
            "key": "su_dung_don_cong_tac",
            "label": "Sử dụng đơn công tác",
            "control": "toggle",
            "default": true,
            "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng.",
            "rules": [
              "Đề xuất khi tắt: chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung.",
              "Không xoá đơn cũ. Tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
            ]
          },
          {
            "key": "so_ngay_toi_thieu",
            "label": "Số ngày tối thiểu tính đến thời điểm công tác, nhân viên có thể làm đơn",
            "control": "number",
            "default": 0,
            "description": "Số ngày phải báo trước so với ngày bắt đầu. Theo ví dụ nguồn, giá trị lớn hơn 0 là hạn tạo trước ngày bắt đầu; 0 không yêu cầu báo trước.",
            "unit": "ngày",
            "example": "Nếu cài đặt 2 ngày, nhân sự công tác từ ngày 04/07/2020 phải tạo đơn trước 2 ngày là ngày 02/07/2020.",
            "rules": [
              "Nhập số nguyên không âm.",
              "Đề xuất: m > 0 yêu cầu T ≤ D − m; m = 0 bỏ điều kiện báo trước. T là ngày tạo, D là ngày bắt đầu.",
              "Nguồn chưa nêu cận sớm của ngày tạo; cần xác nhận ý nghĩa hạn báo trước."
            ],
            "dependsOn": "su_dung_don_cong_tac"
          },
          {
            "key": "so_ngay_toi_da",
            "label": "Số ngày tối đa tính từ thời điểm công tác, nhân viên được phép làm đơn",
            "control": "number",
            "default": 0,
            "description": "Số ngày được tạo muộn tính từ ngày bắt đầu. Giá trị 0 không cho tạo đơn có ngày bắt đầu trong quá khứ.",
            "unit": "ngày",
            "example": "Nếu cài đặt 2 ngày, nhân sự công tác từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020.",
            "rules": [
              "Nhập số nguyên không âm.",
              "Ngày tạo T phải thỏa T ≤ D + M; chấp nhận ngày cuối cùng.",
              "Áp dụng đồng thời với điều kiện báo trước, không tự bỏ điều kiện số ngày tối thiểu."
            ],
            "dependsOn": "su_dung_don_cong_tac"
          },
          {
            "key": "bat_buoc_mo_ta",
            "label": "Mô tả đơn công tác khi tạo đơn",
            "control": "toggle",
            "default": false,
            "description": "Khi bật, người tạo phải nhập mô tả đơn công tác để lưu hoặc gửi đơn thành công.",
            "rules": [
              "Nội dung sau khi bỏ khoảng trắng đầu và cuối phải còn ít nhất một ký tự.",
              "Khi tắt, mô tả là trường không bắt buộc."
            ],
            "dependsOn": "su_dung_don_cong_tac"
          },
          {
            "key": "ly_do_cong_tac",
            "label": "Lý do công tác",
            "control": "link",
            "default": "",
            "description": "Mở danh mục để quản lý giá trị được chọn trên đơn. Chỉ giá trị đang sử dụng được chọn khi tạo mới.",
            "target": "don-tu/danh-muc/ly-do-cong-tac",
            "rules": [
              "Giữ tham chiếu trên đơn cũ khi ngừng sử dụng một giá trị danh mục."
            ],
            "dependsOn": "su_dung_don_cong_tac"
          },
          {
            "key": "cong_tac_phi",
            "label": "Công tác phí",
            "control": "link",
            "default": "",
            "description": "Mở danh mục để quản lý giá trị được chọn trên đơn. Chỉ giá trị đang sử dụng được chọn khi tạo mới.",
            "target": "don-tu/danh-muc/cong-tac-phi",
            "rules": [
              "Giữ tham chiếu trên đơn cũ khi ngừng sử dụng một giá trị danh mục."
            ],
            "dependsOn": "su_dung_don_cong_tac"
          },
          {
            "key": "phuong_tien_cong_tac",
            "label": "Phương tiện công tác",
            "control": "link",
            "default": "",
            "description": "Mở danh mục để quản lý giá trị được chọn trên đơn. Chỉ giá trị đang sử dụng được chọn khi tạo mới.",
            "target": "don-tu/danh-muc/phuong-tien-cong-tac",
            "rules": [
              "Giữ tham chiếu trên đơn cũ khi ngừng sử dụng một giá trị danh mục."
            ],
            "dependsOn": "su_dung_don_cong_tac"
          }
        ]
      },
      {
        "type": "rules",
        "title": "Quy tắc nghiệp vụ",
        "items": [
          {
            "code": "BR-CONGTAC-01",
            "text": "Khi tắt Sử dụng đơn, đề xuất chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung. Không tự xoá đơn, đổi trạng thái hoặc xoá công đã ghi nhận. Đơn cũ vẫn được tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-CONGTAC-02",
            "text": "Các số ngày là số nguyên không âm, tính theo ngày lịch và múi giờ tổ chức. D là ngày bắt đầu nghiệp vụ, T là ngày bấm Lưu hoặc gửi đơn. Nguồn chưa quy định dùng ngày làm việc nên không loại cuối tuần, ngày lễ khỏi phép tính hạn."
          },
          {
            "code": "BR-CONGTAC-03",
            "text": "Khung ngày tạo đề xuất theo ví dụ nguồn: m > 0 yêu cầu T ≤ D − m đồng thời T ≤ D + M, tương đương T ≤ min(D − m, D + M). Khi m = 0, bỏ điều kiện báo trước và chỉ yêu cầu T ≤ D + M. Nguồn chưa nêu cận sớm. M = 0 chặn D trước hôm nay; m = M = 0 nhận cùng ngày hoặc trước ngày bắt đầu."
          },
          {
            "code": "BR-CONGTAC-04",
            "text": "Với D = 04/07/2020, m = 2 cho hạn báo trước 02/07/2020; M = 2 cho hạn tạo muộn 06/07/2020. Khi cùng áp dụng, hạn 02/07/2020 chi phối. Cách phối hợp này cần xác nhận vì nguồn chưa giải thích đồng thời hai cài đặt."
          },
          {
            "code": "BR-CONGTAC-05",
            "text": "Khi sửa, kiểm tra lại dữ liệu theo cấu hình đang có hiệu lực và quyền sửa. Nếu bật cài đặt chung Không cho phép người dùng sửa đơn khi đã quá thời gian tạo đơn, dùng ngày sửa thay T và ngày bắt đầu sau sửa làm D để kiểm tra khung ngày. Khi tắt, bỏ bước chặn riêng vì quá hạn; vẫn kiểm tra nội dung, quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-CONGTAC-06",
            "text": "Đề xuất đơn đã duyệt chỉ được sửa hoặc mở lại theo quy trình cho phép. Thay đổi ảnh hưởng công phải được duyệt lại và điều chỉnh công sau phê duyệt, nếu kỳ công cho phép. Thay đổi cài đặt không tự tính lại công của đơn cũ."
          },
          {
            "code": "BR-CONGTAC-07",
            "text": "Lý do công tác, Công tác phí và Phương tiện công tác là ba liên kết danh mục riêng, không phải công tắc yêu cầu nhập."
          },
          {
            "code": "BR-CONGTAC-08",
            "text": "Giá trị được chọn phải còn sử dụng khi tạo mới. Nguồn chưa quy định bắt buộc công tác phí hoặc phương tiện; không tự chặn để trống nếu biểu mẫu không có quy tắc riêng."
          },
          {
            "code": "BR-CONGTAC-09",
            "text": "Đề xuất đơn đã duyệt giữ thông tin danh mục tại thời điểm sử dụng để đối soát. Thay đổi đơn giá không tự tính lại chi phí của đơn cũ."
          }
        ]
      },
      {
        "type": "diagram",
        "title": "Kiểm tra khi lưu đơn",
        "mermaid": `flowchart TD
  A["Bấm Lưu đơn"] --> B{"Được phép thao tác?"}
  B -->|"Không"| X["Báo lỗi, giữ dữ liệu"]
  B -->|"Có"| C{"Sử dụng đơn đang bật?"}
  C -->|"Không"| X
  C -->|"Có"| V1{"Trong hạn ngày áp dụng?"}
  V1 -->|"Không"| X
  V1 -->|"Có"| V2{"Khoảng công tác hợp lệ?"}
  V2 -->|"Không"| X
  V2 -->|"Có"| V3{"Đủ mô tả theo cài đặt?"}
  V3 -->|"Không"| X
  V3 -->|"Có"| V4{"Danh mục được chọn hợp lệ?"}
  V4 -->|"Không"| X
  V4 -->|"Có"| OK["Lưu và gửi duyệt theo thao tác"]`,
        "caption": "Kiểm tra tại máy chủ. Điều kiện có công tắc chỉ áp dụng khi bật; khi sửa, kiểm tra hạn ngày theo cài đặt chung. Không đạt thì giữ dữ liệu nhập và chỉ rõ lỗi."
      }
    ]
  },
  {
    "id": "don-tu/cai-dat/don-che-do",
    "title": "Đơn theo chế độ",
    "kind": "settings",
    "status": "draft",
    "purpose": "Thiết lập điều kiện tạo và xử lý đơn theo chế độ cho nhân viên và người được tạo hộ. Cấu hình là căn cứ kiểm tra khi lưu, gửi và sửa đơn.",
    "actors": [
      "Quản trị hệ thống",
      "HR/C&B"
    ],
    "related": [
      "don-tu/tao-don/don-che-do",
      "don-tu/danh-muc/ly-do-che-do",
      "don-tu/cai-dat/cai-dat-khac"
    ],
    "sections": [
      {
        "type": "callout",
        "tone": "info",
        "title": "Giả định cần duyệt",
        "html": "<p>Nhãn và ví dụ lấy từ nguồn. Công tắc Sử dụng đơn mặc định bật; công tắc chưa có giá trị nguồn mặc định tắt. Số ngày chưa có giá trị mặc định 0. Cách phối hợp hạn báo trước và hạn tạo muộn, kiểm tra lại khi sửa, cộng dồn và xử lý dữ liệu cũ là đề xuất trong bản nháp.</p>"
      },
      {
        "type": "settings",
        "title": "Thiết lập đơn theo chế độ",
        "items": [
          {
            "key": "su_dung_don_che_do",
            "label": "Sử dụng đơn theo chế độ",
            "control": "toggle",
            "default": true,
            "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng.",
            "rules": [
              "Đề xuất khi tắt: chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung.",
              "Không xoá đơn cũ. Tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
            ]
          },
          {
            "key": "so_ngay_toi_thieu",
            "label": "Số ngày tối thiểu tính đến thời điểm nghỉ chế độ, nhân viên có thể làm đơn",
            "control": "number",
            "default": 0,
            "description": "Số ngày phải báo trước so với ngày bắt đầu. Theo ví dụ nguồn, giá trị lớn hơn 0 là hạn tạo trước ngày bắt đầu; 0 không yêu cầu báo trước.",
            "unit": "ngày",
            "example": "Nếu cài đặt 2 ngày, nhân sự nghỉ chế độ từ ngày 04/07/2020 phải tạo đơn trước 2 ngày là ngày 02/07/2020.",
            "rules": [
              "Nhập số nguyên không âm.",
              "Đề xuất: m > 0 yêu cầu T ≤ D − m; m = 0 bỏ điều kiện báo trước. T là ngày tạo, D là ngày bắt đầu.",
              "Nguồn chưa nêu cận sớm của ngày tạo; cần xác nhận ý nghĩa hạn báo trước."
            ],
            "dependsOn": "su_dung_don_che_do"
          },
          {
            "key": "so_ngay_toi_da",
            "label": "Số ngày tối đa tính từ thời điểm nghỉ chế độ, nhân viên được phép làm đơn",
            "control": "number",
            "default": 0,
            "description": "Số ngày được tạo muộn tính từ ngày bắt đầu. Giá trị 0 không cho tạo đơn có ngày bắt đầu trong quá khứ.",
            "unit": "ngày",
            "example": "Nếu cài đặt 2 ngày, nhân sự nghỉ chế độ từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020.",
            "rules": [
              "Nhập số nguyên không âm.",
              "Ngày tạo T phải thỏa T ≤ D + M; chấp nhận ngày cuối cùng.",
              "Áp dụng đồng thời với điều kiện báo trước, không tự bỏ điều kiện số ngày tối thiểu."
            ],
            "dependsOn": "su_dung_don_che_do"
          },
          {
            "key": "bat_buoc_mo_ta",
            "label": "Mô tả đơn chế độ khi tạo đơn",
            "control": "toggle",
            "default": false,
            "description": "Khi bật, người tạo phải nhập mô tả đơn theo chế độ để lưu hoặc gửi đơn thành công.",
            "rules": [
              "Nội dung sau khi bỏ khoảng trắng đầu và cuối phải còn ít nhất một ký tự.",
              "Khi tắt, mô tả là trường không bắt buộc."
            ],
            "dependsOn": "su_dung_don_che_do"
          },
          {
            "key": "ly_do_che_do",
            "label": "Lý do đơn theo chế độ",
            "control": "link",
            "default": "",
            "description": "Mở danh mục để quản lý giá trị được chọn trên đơn. Chỉ giá trị đang sử dụng được chọn khi tạo mới.",
            "target": "don-tu/danh-muc/ly-do-che-do",
            "rules": [
              "Giữ tham chiếu trên đơn cũ khi ngừng sử dụng một giá trị danh mục."
            ],
            "dependsOn": "su_dung_don_che_do"
          }
        ]
      },
      {
        "type": "rules",
        "title": "Quy tắc nghiệp vụ",
        "items": [
          {
            "code": "BR-CHEDO-01",
            "text": "Khi tắt Sử dụng đơn, đề xuất chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung. Không tự xoá đơn, đổi trạng thái hoặc xoá công đã ghi nhận. Đơn cũ vẫn được tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-CHEDO-02",
            "text": "Các số ngày là số nguyên không âm, tính theo ngày lịch và múi giờ tổ chức. D là ngày bắt đầu nghiệp vụ, T là ngày bấm Lưu hoặc gửi đơn. Nguồn chưa quy định dùng ngày làm việc nên không loại cuối tuần, ngày lễ khỏi phép tính hạn."
          },
          {
            "code": "BR-CHEDO-03",
            "text": "Khung ngày tạo đề xuất theo ví dụ nguồn: m > 0 yêu cầu T ≤ D − m đồng thời T ≤ D + M, tương đương T ≤ min(D − m, D + M). Khi m = 0, bỏ điều kiện báo trước và chỉ yêu cầu T ≤ D + M. Nguồn chưa nêu cận sớm. M = 0 chặn D trước hôm nay; m = M = 0 nhận cùng ngày hoặc trước ngày bắt đầu."
          },
          {
            "code": "BR-CHEDO-04",
            "text": "Với D = 04/07/2020, m = 2 cho hạn báo trước 02/07/2020; M = 2 cho hạn tạo muộn 06/07/2020. Khi cùng áp dụng, hạn 02/07/2020 chi phối. Cách phối hợp này cần xác nhận vì nguồn chưa giải thích đồng thời hai cài đặt."
          },
          {
            "code": "BR-CHEDO-05",
            "text": "Khi sửa, kiểm tra lại dữ liệu theo cấu hình đang có hiệu lực và quyền sửa. Nếu bật cài đặt chung Không cho phép người dùng sửa đơn khi đã quá thời gian tạo đơn, dùng ngày sửa thay T và ngày bắt đầu sau sửa làm D để kiểm tra khung ngày. Khi tắt, bỏ bước chặn riêng vì quá hạn; vẫn kiểm tra nội dung, quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-CHEDO-06",
            "text": "Đề xuất đơn đã duyệt chỉ được sửa hoặc mở lại theo quy trình cho phép. Thay đổi ảnh hưởng công phải được duyệt lại và điều chỉnh công sau phê duyệt, nếu kỳ công cho phép. Thay đổi cài đặt không tự tính lại công của đơn cũ."
          },
          {
            "code": "BR-CHEDO-07",
            "text": "D là ngày bắt đầu nghỉ chế độ; ngày kết thúc không được trước ngày bắt đầu."
          },
          {
            "code": "BR-CHEDO-08",
            "text": "Danh mục lý do xác định loại chế độ được chọn. Nguồn chưa mô tả công thức công hoặc quyền hưởng chế độ; cần cấu hình và xác minh riêng, không suy ra quyền lợi chỉ từ việc tạo đơn."
          }
        ]
      },
      {
        "type": "diagram",
        "title": "Kiểm tra khi lưu đơn",
        "mermaid": `flowchart TD
  A["Bấm Lưu đơn"] --> B{"Được phép thao tác?"}
  B -->|"Không"| X["Báo lỗi, giữ dữ liệu"]
  B -->|"Có"| C{"Sử dụng đơn đang bật?"}
  C -->|"Không"| X
  C -->|"Có"| V1{"Trong hạn ngày áp dụng?"}
  V1 -->|"Không"| X
  V1 -->|"Có"| V2{"Khoảng chế độ hợp lệ?"}
  V2 -->|"Không"| X
  V2 -->|"Có"| V3{"Đủ mô tả, lý do hợp lệ?"}
  V3 -->|"Không"| X
  V3 -->|"Có"| OK["Lưu và gửi duyệt theo thao tác"]`,
        "caption": "Kiểm tra tại máy chủ. Điều kiện có công tắc chỉ áp dụng khi bật; khi sửa, kiểm tra hạn ngày theo cài đặt chung. Không đạt thì giữ dữ liệu nhập và chỉ rõ lỗi."
      }
    ]
  },
  {
    "id": "don-tu/cai-dat/don-thoi-viec",
    "title": "Đơn thôi việc",
    "kind": "settings",
    "status": "draft",
    "purpose": "Thiết lập điều kiện tạo và xử lý đơn thôi việc cho nhân viên và người được tạo hộ. Cấu hình là căn cứ kiểm tra khi lưu, gửi và sửa đơn.",
    "actors": [
      "Quản trị hệ thống",
      "HR/C&B"
    ],
    "related": [
      "don-tu/tao-don/don-thoi-viec",
      "don-tu/danh-muc/ly-do-thoi-viec",
      "don-tu/cai-dat/cai-dat-khac"
    ],
    "sections": [
      {
        "type": "callout",
        "tone": "info",
        "title": "Giả định cần duyệt",
        "html": "<p>Nhãn và ví dụ lấy từ nguồn. Công tắc Sử dụng đơn mặc định bật; công tắc chưa có giá trị nguồn mặc định tắt. Số ngày chưa có giá trị mặc định 0. Cách phối hợp hạn báo trước và hạn tạo muộn, kiểm tra lại khi sửa, cộng dồn và xử lý dữ liệu cũ là đề xuất trong bản nháp.</p>"
      },
      {
        "type": "settings",
        "title": "Thiết lập đơn thôi việc",
        "items": [
          {
            "key": "su_dung_don_thoi_viec",
            "label": "Sử dụng đơn thôi việc",
            "control": "toggle",
            "default": true,
            "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng.",
            "rules": [
              "Đề xuất khi tắt: chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung.",
              "Không xoá đơn cũ. Tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
            ]
          },
          {
            "key": "ly_do_thoi_viec",
            "label": "Lý do đơn thôi việc",
            "control": "link",
            "default": "",
            "description": "Mở danh mục để quản lý giá trị được chọn trên đơn. Chỉ giá trị đang sử dụng được chọn khi tạo mới.",
            "target": "don-tu/danh-muc/ly-do-thoi-viec",
            "rules": [
              "Giữ tham chiếu trên đơn cũ khi ngừng sử dụng một giá trị danh mục."
            ],
            "dependsOn": "su_dung_don_thoi_viec"
          },
          {
            "key": "so_ngay_toi_thieu",
            "label": "Số ngày tối thiểu tính đến thời điểm thôi việc, nhân viên có thể làm đơn",
            "control": "number",
            "default": 0,
            "description": "Số ngày phải báo trước so với ngày bắt đầu. Theo ví dụ nguồn, giá trị lớn hơn 0 là hạn tạo trước ngày bắt đầu; 0 không yêu cầu báo trước.",
            "unit": "ngày",
            "example": "Nếu cài đặt số ngày là 30, nhân sự muốn thôi việc từ ngày 31/07/2020 phải tạo đơn trước 30 ngày là ngày 01/07/2020.",
            "rules": [
              "Nhập số nguyên không âm.",
              "Đề xuất: m > 0 yêu cầu T ≤ D − m; m = 0 bỏ điều kiện báo trước. T là ngày tạo, D là ngày bắt đầu.",
              "Nguồn chưa nêu cận sớm của ngày tạo; cần xác nhận ý nghĩa hạn báo trước."
            ],
            "dependsOn": "su_dung_don_thoi_viec"
          },
          {
            "key": "so_ngay_toi_da",
            "label": "Số ngày tối đa tính từ thời điểm thôi việc, nhân viên được phép làm đơn",
            "control": "number",
            "default": 0,
            "description": "Số ngày được tạo muộn tính từ ngày bắt đầu. Giá trị 0 không cho tạo đơn có ngày bắt đầu trong quá khứ.",
            "unit": "ngày",
            "example": "Nếu cài đặt 2 ngày, nhân sự thôi việc từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020. Cài đặt 0 để không cho tạo đơn có ngày thôi việc trước ngày hôm nay.",
            "rules": [
              "Nhập số nguyên không âm.",
              "Ngày tạo T phải thỏa T ≤ D + M; chấp nhận ngày cuối cùng.",
              "Áp dụng đồng thời với điều kiện báo trước, không tự bỏ điều kiện số ngày tối thiểu."
            ],
            "dependsOn": "su_dung_don_thoi_viec"
          },
          {
            "key": "bat_buoc_mo_ta",
            "label": "Mô tả đơn thôi việc khi tạo đơn",
            "control": "toggle",
            "default": false,
            "description": "Khi bật, người tạo phải nhập mô tả đơn thôi việc để lưu hoặc gửi đơn thành công.",
            "rules": [
              "Nội dung sau khi bỏ khoảng trắng đầu và cuối phải còn ít nhất một ký tự.",
              "Khi tắt, mô tả là trường không bắt buộc."
            ],
            "dependsOn": "su_dung_don_thoi_viec"
          }
        ]
      },
      {
        "type": "rules",
        "title": "Quy tắc nghiệp vụ",
        "items": [
          {
            "code": "BR-THOIVIEC-01",
            "text": "Khi tắt Sử dụng đơn, đề xuất chặn tạo mới, tạo hộ, gửi bản nháp và sửa nội dung. Không tự xoá đơn, đổi trạng thái hoặc xoá công đã ghi nhận. Đơn cũ vẫn được tra cứu, duyệt hoặc huỷ theo quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-THOIVIEC-02",
            "text": "Các số ngày là số nguyên không âm, tính theo ngày lịch và múi giờ tổ chức. D là ngày bắt đầu nghiệp vụ, T là ngày bấm Lưu hoặc gửi đơn. Nguồn chưa quy định dùng ngày làm việc nên không loại cuối tuần, ngày lễ khỏi phép tính hạn."
          },
          {
            "code": "BR-THOIVIEC-03",
            "text": "Khung ngày tạo đề xuất theo ví dụ nguồn: m > 0 yêu cầu T ≤ D − m đồng thời T ≤ D + M, tương đương T ≤ min(D − m, D + M). Khi m = 0, bỏ điều kiện báo trước và chỉ yêu cầu T ≤ D + M. Nguồn chưa nêu cận sớm. M = 0 chặn D trước hôm nay; m = M = 0 nhận cùng ngày hoặc trước ngày bắt đầu."
          },
          {
            "code": "BR-THOIVIEC-04",
            "text": "Với D = 04/07/2020, m = 2 cho hạn báo trước 02/07/2020; M = 2 cho hạn tạo muộn 06/07/2020. Khi cùng áp dụng, hạn 02/07/2020 chi phối. Cách phối hợp này cần xác nhận vì nguồn chưa giải thích đồng thời hai cài đặt."
          },
          {
            "code": "BR-THOIVIEC-05",
            "text": "Khi sửa, kiểm tra lại dữ liệu theo cấu hình đang có hiệu lực và quyền sửa. Nếu bật cài đặt chung Không cho phép người dùng sửa đơn khi đã quá thời gian tạo đơn, dùng ngày sửa thay T và ngày bắt đầu sau sửa làm D để kiểm tra khung ngày. Khi tắt, bỏ bước chặn riêng vì quá hạn; vẫn kiểm tra nội dung, quyền, trạng thái và kỳ chốt."
          },
          {
            "code": "BR-THOIVIEC-06",
            "text": "Đề xuất đơn đã duyệt chỉ được sửa hoặc mở lại theo quy trình cho phép. Thay đổi ảnh hưởng công phải được duyệt lại và điều chỉnh công sau phê duyệt, nếu kỳ công cho phép. Thay đổi cài đặt không tự tính lại công của đơn cũ."
          },
          {
            "code": "BR-THOIVIEC-07",
            "text": "Ví dụ m = 30, D = 31/07/2020 cho hạn tạo 01/07/2020. Số 30 là tham số minh hoạ, không phải giá trị đang nhập; mặc định m = 0 vì nguồn không có số đang nhập."
          },
          {
            "code": "BR-THOIVIEC-08",
            "text": "Theo nguồn, M = 0 không cho tạo đơn có ngày thôi việc trước hôm nay. Khi m > 0, vẫn phải đáp ứng hạn báo trước."
          },
          {
            "code": "BR-THOIVIEC-09",
            "text": "Thời hạn báo trước pháp lý cần đối chiếu theo Bộ luật Lao động hiện hành và trường hợp áp dụng; không coi tham số mẫu là quy định pháp luật."
          },
          {
            "code": "BR-THOIVIEC-10",
            "text": "Đề xuất chặn đơn thôi việc trùng nhân viên khi đã có đơn Chờ duyệt hoặc Đã duyệt chưa bị huỷ. Lưu hoặc duyệt đơn không tự xoá hồ sơ, kết thúc hợp đồng hoặc thu hồi tài khoản; thực hiện các thủ tục đó theo quy trình riêng."
          }
        ]
      },
      {
        "type": "diagram",
        "title": "Kiểm tra khi lưu đơn",
        "mermaid": `flowchart TD
  A["Bấm Lưu đơn"] --> B{"Được phép thao tác?"}
  B -->|"Không"| X["Báo lỗi, giữ dữ liệu"]
  B -->|"Có"| C{"Sử dụng đơn đang bật?"}
  C -->|"Không"| X
  C -->|"Có"| V1{"Ngày thôi việc trong hạn áp dụng?"}
  V1 -->|"Không"| X
  V1 -->|"Có"| V2{"Đủ mô tả, lý do hợp lệ?"}
  V2 -->|"Không"| X
  V2 -->|"Có"| V3{"Không trùng đơn đang xử lý?"}
  V3 -->|"Không"| X
  V3 -->|"Có"| OK["Lưu và gửi duyệt theo thao tác"]`,
        "caption": "Kiểm tra tại máy chủ. Điều kiện có công tắc chỉ áp dụng khi bật; khi sửa, kiểm tra hạn ngày theo cài đặt chung. Không đạt thì giữ dữ liệu nhập và chỉ rõ lỗi."
      }
    ]
  },
  {
    "id": "don-tu/cai-dat/cai-dat-khac",
    "title": "Cài đặt khác",
    "kind": "settings",
    "status": "draft",
    "purpose": "Thiết lập quyền tạo hộ, điều kiện sửa đơn và thời hạn tự động không duyệt các đơn còn chờ sau chốt đơn từ.",
    "actors": [
      "Quản trị hệ thống",
      "HR/C&B"
    ],
    "related": [
      "don-tu/tao-don/don-xin-nghi",
      "don-tu/tao-don/don-vang-mat",
      "don-tu/tao-don/don-lam-them",
      "don-tu/tao-don/don-checkin-out",
      "don-tu/tao-don/don-doi-ca",
      "don-tu/tao-don/don-tang-ca",
      "don-tu/tao-don/don-dang-ky-ca",
      "don-tu/tao-don/don-cong-tac",
      "don-tu/tao-don/don-che-do",
      "don-tu/tao-don/don-thoi-viec"
    ],
    "sections": [
      {
        "type": "callout",
        "tone": "info",
        "title": "Giả định cần duyệt",
        "html": "<p>Nhãn và ví dụ lấy từ nguồn. Công tắc Sử dụng đơn mặc định bật; công tắc chưa có giá trị nguồn mặc định tắt. Số ngày chưa có giá trị mặc định 0. Cách phối hợp hạn báo trước và hạn tạo muộn, kiểm tra lại khi sửa, cộng dồn và xử lý dữ liệu cũ là đề xuất trong bản nháp.</p>"
      },
      {
        "type": "settings",
        "title": "Thiết lập dùng chung",
        "items": [
          {
            "key": "so_ngay_tu_dong_khong_duyet",
            "label": "Thời gian để hệ thống sẽ tự động chuyển các đơn từ đang ở trạng thái chờ duyệt sang không duyệt sau khi chốt đơn từ",
            "control": "number",
            "default": 3,
            "description": "Tuỳ chỉnh thời gian tự chuyển đơn còn Chờ duyệt sang Không duyệt, tính từ lúc chốt đơn từ tại bảng chấm công.",
            "unit": "ngày",
            "rules": [
              "Nhập số nguyên không âm; mặc định 3 lấy từ nguồn.",
              "Đề xuất đến hạn tại thời điểm chốt đơn từ cộng N ngày lịch theo múi giờ tổ chức.",
              "N = 0 đề xuất xử lý ngay khi chốt; cần duyệt vì nguồn chưa mô tả.",
              "Chỉ áp dụng đơn Chờ duyệt thuộc kỳ và phạm vi đã chốt, không đổi trạng thái khác."
            ]
          },
          {
            "key": "chan_sua_qua_han_tao",
            "label": "Không cho phép người dùng sửa đơn khi đã quá thời gian tạo đơn",
            "control": "toggle",
            "default": false,
            "description": "Khi bật, chặn sửa nếu thời điểm sửa nằm ngoài khung được phép tạo của loại đơn tương ứng.",
            "rules": [
              "Dùng ngày sửa làm T, ngày nghiệp vụ sau sửa làm D để kiểm tra lại khung thời gian.",
              "Khi tắt, bỏ bước chặn riêng vì quá hạn; vẫn kiểm tra quyền sửa, trạng thái, kỳ chốt và nội dung.",
              "Máy chủ kiểm tra toàn bộ dữ liệu sau sửa, không cho thay đổi ngày chỉ để bỏ qua kiểm tra."
            ]
          },
          {
            "key": "nguoi_duoc_phep_tao_ho",
            "label": "Người được phép tạo hộ đơn từ",
            "control": "multiselect",
            "default": [],
            "description": "Chọn nhân sự được tạo đơn thay người khác. Tất cả nhân sự cho phép mọi nhân viên tạo hộ cho nhau. Để trống thì dùng quyền phân hệ đơn từ, các quyền quản lý được tạo hộ.",
            "options": [
              "Tất cả nhân sự"
            ],
            "rules": [
              "Danh sách cần tra cứu được nhân sự đang hoạt động từ hồ sơ; Tất cả nhân sự là lựa chọn đặc biệt.",
              "Đề xuất chọn Tất cả nhân sự thì bỏ lựa chọn cá nhân trùng phạm vi.",
              "Nếu có danh sách cá nhân, áp dụng danh sách; nếu rỗng, lấy quyền phân hệ gồm các quyền quản lý.",
              "Chỉ cấp quyền tạo hộ, không cấp quyền duyệt. Áp dụng lịch, quỹ và hạn mức theo nhân viên được tạo hộ; nhật ký lưu cả nhân viên và người thao tác."
            ]
          }
        ]
      },
      {
        "type": "rules",
        "title": "Quy tắc nghiệp vụ",
        "items": [
          {
            "code": "BR-KHAC-01",
            "text": "Cài đặt khác áp dụng chung cho các loại đơn. Các liên kết Tạo đơn giúp đối chiếu hành vi, không tạo thêm một loại đơn riêng."
          },
          {
            "code": "BR-KHAC-02",
            "text": "Khi loại đơn bị tắt, người tạo hộ cũng không được tạo, gửi nháp hoặc sửa nội dung theo đề xuất chung. Đổi quyền tạo hộ không thay người tạo đã ghi trên đơn cũ."
          },
          {
            "code": "BR-KHAC-03",
            "text": "Quyền tạo hộ: Tất cả nhân sự cho phép mọi nhân viên; có danh sách cá nhân thì áp dụng danh sách; danh sách rỗng thì dùng quyền phân hệ gồm các quyền quản lý. Kiểm tra quyền tại lúc lưu, không chỉ khi mở biểu mẫu."
          },
          {
            "code": "BR-KHAC-04",
            "text": "Khung ngày chung: với m > 0, T ≤ D − m đồng thời T ≤ D + M; với m = 0 chỉ yêu cầu T ≤ D + M. M = 0 chặn D trước hôm nay; m = M = 0 nhận cùng ngày hoặc trước ngày bắt đầu. Chưa có cận sớm từ nguồn. Riêng checkin/out dùng cận tại trang tương ứng."
          },
          {
            "code": "BR-KHAC-05",
            "text": "Nếu bật chặn sửa quá hạn, kiểm tra khung ngày bằng ngày sửa với ngày nghiệp vụ sau sửa. Nếu tắt, bỏ chặn quá hạn sửa; không bỏ quyền, trạng thái hoặc khoá kỳ công. Đơn đã duyệt sửa phải theo quy trình duyệt lại được thống nhất."
          },
          {
            "code": "BR-KHAC-06",
            "text": "Tự động Không duyệt tính từ chốt đơn từ, không từ ngày tạo hay thao tác chốt khác. N = 3 xử lý từ thời điểm chốt cộng 3 ngày; N = 0 đề xuất xử lý ngay. Ý nghĩa 0 và cách tính thời điểm cần duyệt."
          },
          {
            "code": "BR-KHAC-07",
            "text": "Tác vụ chỉ chọn đơn Chờ duyệt thuộc đúng kỳ, nhân viên và phạm vi đã chốt. Kiểm tra lại trạng thái và mốc chốt trong cùng thao tác cập nhật để không ghi đè đơn vừa được duyệt hoặc huỷ."
          },
          {
            "code": "BR-KHAC-08",
            "text": "Đề xuất khi mở lại kỳ thì dừng lịch xử lý mốc chốt cũ; chốt lại dùng mốc mới. Chạy lặp không đổi lại đơn đã Không duyệt và không tạo nhật ký trùng."
          },
          {
            "code": "BR-KHAC-09",
            "text": "Đề xuất ghi nhật ký thời điểm, tác nhân hệ thống và lý do tự động Không duyệt. Không ghi công cho đơn này; giải phóng phần giữ quỹ hoặc hạn mức tạm đúng một lần nếu có."
          },
          {
            "code": "BR-KHAC-10",
            "text": "Vòng đời đề xuất: Nháp được gửi thành Chờ duyệt hoặc Huỷ. Chờ duyệt được duyệt, không duyệt hoặc huỷ theo quyền. Đã duyệt chỉ huỷ khi có quyền, kỳ công cho phép và hoàn tác ảnh hưởng. Không duyệt và Huỷ kết thúc; muốn gửi lại thì tạo yêu cầu mới theo cấu hình hiện hành."
          }
        ]
      },
      {
        "type": "diagram",
        "title": "Kiểm tra chung khi lưu đơn",
        "mermaid": `flowchart TD
  A["Bấm Lưu đơn"] --> B{"Đúng quyền tạo hoặc tạo hộ?"}
  B -->|"Không"| X["Báo lỗi, giữ dữ liệu"]
  B -->|"Có"| C{"Loại đơn đang bật?"}
  C -->|"Không"| X
  C -->|"Có"| D{"Thao tác sửa đơn?"}
  D -->|"Có"| E{"Trạng thái và kỳ cho sửa?"}
  E -->|"Không"| X
  E -->|"Có"| F{"Bật chặn sửa quá hạn?"}
  F -->|"Có"| G{"Trong khung ngày được sửa?"}
  G -->|"Không"| X
  G -->|"Có"| V{"Đạt điều kiện nội dung?"}
  F -->|"Không"| V
  D -->|"Không"| H{"Trong khung ngày được tạo?"}
  H -->|"Không"| X
  H -->|"Có"| V
  V -->|"Không"| X
  V -->|"Có"| OK["Lưu đơn và nhật ký"]`,
        "caption": "Nhân viên được tạo hộ là đối tượng áp dụng lịch, quỹ và hạn mức. Tự động không duyệt chạy sau chốt, không phải điều kiện chặn khi lưu."
      },
      {
        "type": "diagram",
        "title": "Vòng đời đơn và tự động không duyệt",
        "mermaid": `stateDiagram-v2
  state "Nháp" as Nhap
  state "Chờ duyệt" as ChoDuyet
  state "Đã duyệt" as DaDuyet
  state "Không duyệt" as KhongDuyet
  state "Huỷ" as Huy
  [*] --> Nhap
  Nhap --> ChoDuyet: Gửi hợp lệ
  Nhap --> Huy: Huỷ nháp
  ChoDuyet --> DaDuyet: Duyệt đủ cấp
  ChoDuyet --> KhongDuyet: Người duyệt từ chối
  ChoDuyet --> KhongDuyet: Tự động sau N ngày kể từ chốt đơn từ
  ChoDuyet --> Huy: Huỷ theo quyền
  DaDuyet --> Huy: Huỷ được phép và hoàn tác công
  KhongDuyet --> [*]
  Huy --> [*]`,
        "caption": "N mặc định 3 ngày, tính từ chốt đơn từ của kỳ tương ứng; chỉ tự đổi đơn vẫn Chờ duyệt. N = 0 xử lý ngay là đề xuất cần duyệt. Nhãn chuyển trạng thái mô tả nghiệp vụ; các nhánh huỷ cần duyệt quy trình."
      }
    ]
  }
);

