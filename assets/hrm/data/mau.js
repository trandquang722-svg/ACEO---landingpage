(window.HRM_DATA = window.HRM_DATA || []).push(
  {
    "id": "don-tu/tao-don/don-xin-nghi",
    "title": "Tạo đơn xin nghỉ",
    "kind": "form",
    "status": "draft",
    "purpose": "Tạo, theo dõi và phê duyệt yêu cầu nghỉ của nhân viên. Đơn được duyệt là căn cứ cập nhật công và quỹ tương ứng.",
    "actors": [
      "Nhân viên",
      "Người được phép tạo hộ",
      "Người duyệt",
      "HR/C&B",
      "Người theo dõi"
    ],
    "related": [
      "don-tu/cai-dat/don-xin-nghi",
      "don-tu/cai-dat/cai-dat-khac",
      "don-tu/danh-muc/ly-do-xin-nghi",
      "ho-so/nhan-su"
    ],
    "sections": [
      {
        "type": "callout",
        "tone": "info",
        "title": "Trang mẫu để duyệt giao diện",
        "html": "<p>Tên và mã bên dưới là dữ liệu giả. Quy tắc lý do bắt buộc, giữ quỹ dự kiến, chống trùng, khoá kỳ và giao dịch cập nhật công là đề xuất nghiệp vụ. Điều kiện hiển thị trường được ghi tại mô tả và kiểm tra, cần nối với cài đặt khi triển khai.</p>"
      },
      {
        "type": "form",
        "title": "Thông tin đơn xin nghỉ",
        "fields": [
          {
            "key": "nguoi_tao",
            "label": "Người tạo",
            "control": "employee",
            "required": true,
            "source": "Phiên đăng nhập",
            "note": "Tự điền nhân viên đang thao tác, chỉ đọc. Khi tạo hộ vẫn giữ người tạo thực tế.",
            "validation": "Phải là nhân sự còn quyền thao tác."
          },
          {
            "key": "nhan_vien",
            "label": "Nhân viên xin nghỉ",
            "control": "employee",
            "required": true,
            "source": "ho-so/nhan-su",
            "note": "Mặc định là bản thân. Chỉ được đổi khi có quyền tạo hộ theo cài đặt chung.",
            "validation": "Nhân viên còn hiệu lực; người tạo có quyền thao tác cho nhân viên này."
          },
          {
            "key": "loai_nghi",
            "label": "Loại nghỉ",
            "control": "select",
            "required": true,
            "default": "Nghỉ phép",
            "options": [
              "Nghỉ phép",
              "Nghỉ bù",
              "Nghỉ không lương",
              "Nghỉ có lương khác"
            ],
            "note": "Đọc loại nghỉ đang sử dụng. Quyền hưởng và quỹ phụ thuộc chính sách áp dụng cho nhân viên.",
            "validation": "Loại nghỉ phải còn hiệu lực và được phép áp dụng."
          },
          {
            "key": "ly_do",
            "label": "Lý do xin nghỉ",
            "control": "select",
            "required": true,
            "source": "don-tu/danh-muc/ly-do-xin-nghi",
            "options": [
              "Việc cá nhân",
              "Nghỉ bù thời gian đã tích luỹ",
              "Việc cá nhân không hưởng lương"
            ],
            "note": "Lọc theo Loại nghỉ. Bắt buộc lý do là đề xuất cho trang mẫu, nguồn cài đặt chỉ có liên kết danh mục.",
            "validation": "Lý do đang sử dụng, đúng loại nghỉ. Đổi loại nghỉ phải chọn lại lý do không còn phù hợp."
          },
          {
            "key": "tu_ngay",
            "label": "Từ ngày",
            "control": "date",
            "required": true,
            "validation": "Ngày hợp lệ; kiểm tra hạn tạo theo cài đặt Đơn xin nghỉ và múi giờ tổ chức."
          },
          {
            "key": "den_ngay",
            "label": "Đến ngày",
            "control": "date",
            "required": true,
            "validation": "Không trước Từ ngày. Kiểm tra phân ca, lịch nghỉ tuần và lễ trên từng ngày trong khoảng."
          },
          {
            "key": "hinh_thuc_nghi",
            "label": "Hình thức nghỉ",
            "control": "radio",
            "required": true,
            "default": "Cả ngày",
            "options": [
              "Cả ngày",
              "Nửa ca đầu",
              "Nửa ca sau",
              "Theo giờ"
            ],
            "note": "Khi Cho phép xin nghỉ theo giờ tắt: hiện Cả ngày, Nửa ca đầu, Nửa ca sau. Khi bật: hiện Cả ngày, Theo giờ, ẩn hai lựa chọn nửa ca. Cả ngày tương ứng nghỉ trọn thời gian làm việc áp dụng.",
            "validation": "Chỉ nhận lựa chọn hợp lệ theo cài đặt hiện hành. Với nhiều ngày, cách chọn áp dụng cho từng ngày; muốn khác nhau thì tách dòng thời gian theo đề xuất bản mẫu."
          },
          {
            "key": "tu_gio",
            "label": "Từ giờ",
            "control": "time",
            "required": false,
            "note": "Chỉ hiện và bắt buộc khi chọn Theo giờ. Dùng cùng Từ ngày để xác định thời điểm bắt đầu.",
            "validation": "Bắt buộc có giá trị khi Theo giờ; không nhận giờ sai định dạng."
          },
          {
            "key": "den_gio",
            "label": "Đến giờ",
            "control": "time",
            "required": false,
            "note": "Chỉ hiện và bắt buộc khi chọn Theo giờ. Dùng cùng Đến ngày để xác định thời điểm kết thúc.",
            "validation": "Thời điểm kết thúc phải sau thời điểm bắt đầu; không trừ thời gian nghỉ giữa ca nếu cấu hình công loại trừ."
          },
          {
            "key": "so_ngay_nghi",
            "label": "Số ngày nghỉ",
            "control": "number",
            "required": false,
            "default": 0,
            "source": "Kết quả tính từ khoảng nghỉ và cấu hình công",
            "note": "Chỉ đọc, tính lại khi đổi nhân viên, loại nghỉ, ngày hoặc giờ. Hiển thị cả phần lẻ theo quy tắc quy đổi.",
            "validation": "Phải lớn hơn 0 khi gửi. Máy chủ tính lại; không dùng số từ trình duyệt để trừ quỹ."
          },
          {
            "key": "quy_phep_con_lai",
            "label": "Quỹ phép còn lại",
            "control": "number",
            "required": false,
            "default": 0,
            "source": "Quỹ phép của nhân viên và kỳ nghỉ tương ứng",
            "note": "Chỉ đọc. Giá trị 0 là giá trị hiển thị trước khi tải dữ liệu. Nếu nghỉ bù, kiểm tra thêm quỹ nghỉ bù; nghỉ không trừ phép vẫn hiển thị quỹ để tham khảo.",
            "validation": "Tải theo nhân viên và kỳ áp dụng. Nếu khoảng nghỉ qua nhiều kỳ, kiểm tra từng kỳ; không cộng quỹ khác kỳ để bỏ qua giới hạn."
          },
          {
            "key": "mo_ta",
            "label": "Mô tả",
            "control": "textarea",
            "required": false,
            "note": "Bắt buộc có điều kiện khi bật Mô tả đơn xin nghỉ khi tạo đơn; dấu bắt buộc trên giao diện phải cập nhật theo cấu hình.",
            "validation": "Nếu cấu hình yêu cầu, nội dung sau khi bỏ khoảng trắng đầu và cuối phải còn ít nhất một ký tự."
          },
          {
            "key": "nguoi_duyet",
            "label": "Người duyệt",
            "control": "multiselect",
            "required": true,
            "source": "Luồng duyệt áp dụng theo nhân viên và loại đơn",
            "options": [
              "Quản lý trực tiếp",
              "HR/C&B"
            ],
            "note": "Tự xác định theo luồng duyệt. Chỉ được đổi trong phạm vi cấu hình; không cho bỏ cấp duyệt bắt buộc.",
            "validation": "Đủ người duyệt còn quyền ở tất cả cấp. Không mặc định người tạo hộ có quyền duyệt."
          },
          {
            "key": "nguoi_theo_doi",
            "label": "Người theo dõi",
            "control": "multiselect",
            "required": false,
            "source": "ho-so/nhan-su",
            "note": "Chỉ nhận thông báo và xem trong phạm vi được cấp; không phát sinh quyền duyệt.",
            "validation": "Không trùng lặp lựa chọn; kiểm tra quyền xem dữ liệu nhân sự."
          },
          {
            "key": "dinh_kem",
            "label": "Đính kèm",
            "control": "file",
            "required": false,
            "note": "Đính kèm minh chứng nếu cần. Giới hạn dung lượng và định dạng theo cấu hình tệp dùng chung; nguồn không cung cấp một mức cụ thể.",
            "validation": "Tệp tải lên thành công, đúng định dạng và dung lượng đang cho phép; chỉ người có quyền được truy cập."
          }
        ]
      },
      {
        "type": "list",
        "title": "Danh sách đơn xin nghỉ",
        "columns": [
          {
            "label": "Mã đơn"
          },
          {
            "label": "Người tạo"
          },
          {
            "label": "Nhân viên"
          },
          {
            "label": "Loại nghỉ"
          },
          {
            "label": "Lý do"
          },
          {
            "label": "Từ ngày"
          },
          {
            "label": "Đến ngày"
          },
          {
            "label": "Số ngày nghỉ"
          },
          {
            "label": "Người duyệt"
          },
          {
            "label": "Trạng thái"
          }
        ],
        "filters": [
          "Từ ngày – Đến ngày",
          "Nhân viên",
          "Người tạo",
          "Phòng ban",
          "Loại nghỉ",
          "Lý do",
          "Trạng thái",
          "Người duyệt",
          "Đơn của tôi / Đơn tạo hộ"
        ],
        "actions": [
          "Tạo mới",
          "Lưu nháp",
          "Lưu và gửi",
          "Xem chi tiết",
          "Sửa theo quyền",
          "Duyệt",
          "Không duyệt",
          "Huỷ theo quyền",
          "Tải đính kèm",
          "Xuất danh sách theo quyền"
        ],
        "sample": [
          [
            "NGHI-MAU-001",
            "Nhân viên A",
            "Nhân viên A",
            "Nghỉ phép",
            "Việc cá nhân",
            "14/12/2026",
            "14/12/2026",
            "1",
            "Quản lý trực tiếp",
            "Nháp"
          ],
          [
            "NGHI-MAU-002",
            "Nhân viên B",
            "Nhân viên B",
            "Nghỉ bù",
            "Nghỉ bù thời gian đã tích luỹ",
            "15/12/2026",
            "15/12/2026",
            "0,5",
            "Quản lý trực tiếp",
            "Chờ duyệt"
          ],
          [
            "NGHI-MAU-003",
            "Nhân viên A",
            "Nhân viên C",
            "Nghỉ không lương",
            "Việc cá nhân không hưởng lương",
            "16/12/2026",
            "17/12/2026",
            "2",
            "HR/C&B",
            "Đã duyệt"
          ]
        ]
      },
      {
        "type": "states",
        "title": "Trạng thái đơn",
        "rows": [
          {
            "state": "Nháp",
            "color": "gray",
            "meaning": "Đã lưu, chưa gửi duyệt; chưa cập nhật công hoặc giảm quỹ.",
            "transitions": "Gửi hợp lệ → Chờ duyệt; huỷ → Huỷ."
          },
          {
            "state": "Chờ duyệt",
            "color": "blue",
            "meaning": "Đang ở một cấp duyệt; phần giữ quỹ dự kiến theo đề xuất.",
            "transitions": "Đủ cấp → Đã duyệt; từ chối hoặc tự động sau chốt → Không duyệt; huỷ theo quyền → Huỷ."
          },
          {
            "state": "Đã duyệt",
            "color": "green",
            "meaning": "Đủ cấp phê duyệt; ghi nhận công và quỹ chính thức thành công.",
            "transitions": "Huỷ khi được phép → Huỷ và hoàn tác ảnh hưởng. Sửa cần mở lại theo quy trình được duyệt."
          },
          {
            "state": "Không duyệt",
            "color": "red",
            "meaning": "Người duyệt từ chối hoặc hệ thống tự không duyệt sau chốt đơn từ; không ghi nhận công nghỉ.",
            "transitions": "Kết thúc. Có thể tạo yêu cầu mới nếu còn đủ điều kiện."
          },
          {
            "state": "Huỷ",
            "color": "amber",
            "meaning": "Đơn dừng hiệu lực theo quyền; đã hoàn tác phần công hoặc quỹ nếu phát sinh.",
            "transitions": "Kết thúc. Không tự khôi phục hoặc gửi lại cùng đơn."
          }
        ]
      },
      {
        "type": "diagram",
        "title": "Luồng tạo, duyệt và cập nhật bảng công",
        "mermaid": `sequenceDiagram
  actor NV as Nhân viên hoặc người tạo hộ
  participant HT as Hệ thống đơn từ
  actor PD as Người duyệt
  participant QP as Quỹ nghỉ
  participant BC as Bảng chấm công
  NV->>HT: Lưu và gửi đơn xin nghỉ
  HT->>HT: Kiểm tra quyền, cài đặt và khoảng nghỉ
  HT->>QP: Kiểm tra quỹ theo loại nghỉ và kỳ
  QP-->>HT: Quỹ khả dụng
  alt Dữ liệu không hợp lệ
    HT-->>NV: Báo lỗi và giữ nội dung đã nhập
  else Đủ điều kiện gửi
    HT->>QP: Giữ phần quỹ dự kiến nếu có
    HT->>HT: Ghi Chờ duyệt và nhật ký
    loop Các cấp duyệt bắt buộc
      HT->>PD: Chuyển cấp duyệt hiện tại
      PD->>HT: Trả kết quả duyệt
    end
    alt Có cấp không duyệt
      HT->>QP: Giải phóng phần giữ quỹ
      HT->>HT: Ghi Không duyệt
      HT-->>NV: Thông báo kết quả
    else Tất cả cấp đồng ý
      HT->>BC: Kiểm tra kỳ cho phép cập nhật
      BC-->>HT: Trạng thái kỳ công
      HT->>QP: Kiểm tra lại quỹ
      QP-->>HT: Kết quả kiểm tra
      alt Kỳ khoá hoặc không đủ quỹ
        HT-->>PD: Báo lỗi, giữ Chờ duyệt
      else Đủ điều kiện ghi nhận
        HT->>QP: Chuyển giữ quỹ thành giảm chính thức
        HT->>BC: Cập nhật công nghỉ theo từng ngày
        BC-->>HT: Kết quả cập nhật
        alt Ghi nhận thành công
          HT->>HT: Ghi Đã duyệt và hoàn tất giao dịch
          HT-->>NV: Thông báo đã duyệt
        else Có lỗi cập nhật
          HT->>QP: Hoàn tác thay đổi quỹ
          HT->>BC: Hoàn tác phần công đã ghi
          HT->>HT: Giữ Chờ duyệt và ghi lỗi
          HT-->>PD: Thông báo cần xử lý lại
        end
      end
    end
  end`,
        "caption": "Đây là luồng Lưu và gửi; Lưu nháp chỉ lưu nội dung hợp lệ, không gửi duyệt hoặc cập nhật công. Dừng xử lý khi có cấp từ chối. Trạng thái, quỹ và công phải nhất quán; phần giữ quỹ, xử lý lỗi là đề xuất cần duyệt."
      },
      {
        "type": "rules",
        "title": "Quy tắc nghiệp vụ",
        "items": [
          {
            "code": "BR-TD-NGHI-01",
            "text": "Đơn chỉ được tạo, gửi hoặc sửa khi Sử dụng đơn xin nghỉ đang bật. Người tạo hộ phải được phép theo cài đặt chung; lịch, quỹ, giới hạn và luồng duyệt được xác định theo nhân viên xin nghỉ."
          },
          {
            "code": "BR-TD-NGHI-02",
            "text": "Trang mẫu đề xuất Lưu nháp giữ đơn chưa gửi nhưng vẫn kiểm tra các cài đặt có hiệu lực và dữ liệu bắt buộc; chưa cập nhật công, chưa giảm quỹ. Lưu và gửi thực hiện kiểm tra lại tại máy chủ rồi chuyển Chờ duyệt. Nguồn chưa tách quy tắc kiểm tra giữa lưu nháp và gửi."
          },
          {
            "code": "BR-TD-NGHI-03",
            "text": "Khung tạo theo cách hiểu hạn báo trước: D là Từ ngày, T là ngày thao tác. m > 0 yêu cầu T ≤ D − m và T ≤ D + M; m = 0 chỉ yêu cầu T ≤ D + M. M = 0 chặn D trước hôm nay; m = M = 0 nhận cùng ngày hoặc trước D. Nguồn chưa nêu cận sớm và cần duyệt cách phối hợp hai tham số."
          },
          {
            "code": "BR-TD-NGHI-04",
            "text": "Nếu bật chặn ngày chưa phân ca hoặc chặn ngày nghỉ tuần, nghỉ lễ thì kiểm tra từng ngày; một ngày không hợp lệ làm lần lưu thất bại và phải báo rõ ngày."
          },
          {
            "code": "BR-TD-NGHI-05",
            "text": "Công theo ngày thực tế chỉ áp dụng khi cả hai công tắc chặn ngày đều tắt. Nếu một công tắc bật, vô hiệu hoá cách tính đó và dùng phân ca. Thời lượng được tính lại tại máy chủ theo lịch, khoảng nghỉ và cách quy đổi công."
          },
          {
            "code": "BR-TD-NGHI-06",
            "text": "Khi nghỉ theo giờ tắt, dùng cả ngày hoặc nửa ca đầu, nửa ca sau. Khi bật, dùng cả ngày hoặc khoảng giờ, không dùng lựa chọn nửa ca. Với ca qua đêm, so sánh ngày và giờ đầy đủ; quy tắc giao diện cho ca qua đêm cần thống nhất với lịch phân ca."
          },
          {
            "code": "BR-TD-NGHI-07",
            "text": "Đề xuất số ngày tính theo phân ca bằng tổng thời lượng nghỉ hợp lệ chia cho thời lượng công chuẩn tương ứng; cả ngày bằng trọn công của ngày, nửa ca dùng thời lượng nửa ca thực tế. Khi tính ngày thực tế, dùng ngày lịch và tỷ lệ phần ngày theo cấu hình công, không tự cố định 8 giờ cho mọi ca."
          },
          {
            "code": "BR-TD-NGHI-08",
            "text": "Nếu bật tách nghỉ phép, nghỉ bù nhiều ngày, lưu mỗi ngày một dòng để ghi đúng kỳ, kể cả khi qua tháng hoặc năm. Giữ một mã đơn gốc, một luồng duyệt và tổng thời lượng không đổi."
          },
          {
            "code": "BR-TD-NGHI-09",
            "text": "Lý do phải đang sử dụng và phù hợp loại nghỉ. Có lương và Trừ quỹ phép lấy từ cấu hình lý do; đây là hai thuộc tính riêng. Bắt buộc chọn lý do là giả định của trang mẫu, không phải một công tắc có trong nguồn."
          },
          {
            "code": "BR-TD-NGHI-10",
            "text": "Đề xuất không cho âm quỹ khi chưa có chính sách cho phép. Nghỉ phép kiểm tra quỹ phép, nghỉ bù kiểm tra quỹ nghỉ bù; nghỉ không trừ quỹ không tiêu hao quỹ phép. Đơn Chờ duyệt được tính là phần dự kiến giữ quỹ; Đã duyệt mới ghi giảm chính thức."
          },
          {
            "code": "BR-TD-NGHI-11",
            "text": "Kiểm tra đủ quỹ khi gửi và khi duyệt cuối. Không giữ hoặc trừ hai lần cho cùng mã đơn; loại phần cũ khi sửa. Khoảng nghỉ qua nhiều kỳ phải có quỹ hợp lệ ở từng kỳ, không tự cộng dồn quỹ chưa được chuyển."
          },
          {
            "code": "BR-TD-NGHI-12",
            "text": "Khi công tắc mô tả bật, không chấp nhận chuỗi trống hoặc chỉ khoảng trắng. Tệp đính kèm không thay thế nội dung mô tả bắt buộc."
          },
          {
            "code": "BR-TD-NGHI-13",
            "text": "Đề xuất chặn khoảng nghỉ trùng đơn Chờ duyệt hoặc Đã duyệt của cùng nhân viên; bỏ qua Nháp, Không duyệt, Huỷ. Kiểm tra trùng theo thời điểm và cùng phần ca, không chặn hai nửa ca khác nhau chỉ vì cùng ngày."
          },
          {
            "code": "BR-TD-NGHI-14",
            "text": "Chỉ chuyển Đã duyệt sau khi đủ cấp duyệt, kỳ công cho phép và đủ quỹ. Ghi trạng thái, giảm quỹ và cập nhật công như một giao dịch nghiệp vụ; nếu một bước lỗi thì hoàn tác và giữ trạng thái trước duyệt. Gửi lại yêu cầu không tạo công hoặc trừ quỹ trùng."
          },
          {
            "code": "BR-TD-NGHI-15",
            "text": "Không duyệt hoặc Huỷ giải phóng phần giữ quỹ tạm. Huỷ Đã duyệt cần quyền và kỳ công cho phép, hoàn tác ảnh hưởng công, quỹ đúng một lần. Tự động Không duyệt chỉ đổi đơn Chờ duyệt sau N ngày kể từ chốt đơn từ, không tính từ ngày tạo."
          },
          {
            "code": "BR-TD-NGHI-16",
            "text": "Khi sửa, áp dụng quyền, trạng thái, cài đặt hiện hành và tính lại thời lượng. Nếu bật chặn sửa quá hạn thì dùng ngày sửa làm T; nếu tắt thì không chặn riêng vì quá hạn tạo. Sửa Đã duyệt chỉ theo quy trình mở lại, duyệt lại và điều chỉnh công được phê duyệt."
          },
          {
            "code": "BR-TD-NGHI-17",
            "text": "Nhật ký lưu người tạo, nhân viên, người duyệt, phiên bản nội dung, cấu hình áp dụng và các mốc chuyển trạng thái. Người theo dõi không có quyền duyệt chỉ nhờ được theo dõi."
          }
        ]
      }
    ]
  },
  {
    "id": "don-tu/danh-muc/ly-do-xin-nghi",
    "title": "Lý do xin nghỉ",
    "kind": "catalog",
    "status": "draft",
    "purpose": "Quản lý danh mục lý do để nhân viên chọn khi lập đơn xin nghỉ. Mỗi lý do xác định loại nghỉ, cách ghi nhận có lương và việc trừ quỹ phép.",
    "actors": [
      "Quản trị hệ thống",
      "HR/C&B"
    ],
    "related": [
      "don-tu/cai-dat/don-xin-nghi",
      "don-tu/tao-don/don-xin-nghi"
    ],
    "sections": [
      {
        "type": "callout",
        "tone": "info",
        "title": "Dữ liệu và quy tắc mẫu",
        "html": "<p>Các dòng dưới đây là dữ liệu giả để duyệt giao diện. Thuộc tính có lương, trừ quỹ và việc bắt buộc chọn lý do là đề xuất; HR xác nhận theo chính sách được áp dụng. Bản nguồn chỉ cung cấp liên kết Lý do xin nghỉ, chưa mô tả chi tiết danh mục.</p>"
      },
      {
        "type": "list",
        "title": "Danh mục lý do xin nghỉ",
        "columns": [
          {
            "label": "Mã"
          },
          {
            "label": "Tên lý do"
          },
          {
            "label": "Loại nghỉ"
          },
          {
            "label": "Có lương",
            "note": "Thuộc tính nghiệp vụ đã được HR xác nhận; không tự quyết định mức hưởng."
          },
          {
            "label": "Trừ quỹ phép",
            "note": "Tách biệt với quỹ nghỉ bù."
          },
          {
            "label": "Trạng thái"
          }
        ],
        "sample": [
          [
            "NGHI-PHEP",
            "Việc cá nhân",
            "Nghỉ phép",
            "Có",
            "Có",
            "Đang sử dụng"
          ],
          [
            "NGHI-BU",
            "Nghỉ bù thời gian đã tích luỹ",
            "Nghỉ bù",
            "Có",
            "Không",
            "Đang sử dụng"
          ],
          [
            "NGHI-KL",
            "Việc cá nhân không hưởng lương",
            "Nghỉ không lương",
            "Không",
            "Không",
            "Đang sử dụng"
          ]
        ],
        "filters": [
          "Mã hoặc tên lý do",
          "Loại nghỉ",
          "Có lương",
          "Trừ quỹ phép",
          "Trạng thái"
        ],
        "actions": [
          "Thêm lý do",
          "Xem chi tiết",
          "Sửa theo quyền",
          "Ngừng sử dụng",
          "Sử dụng lại sau kiểm tra",
          "Xoá nếu chưa phát sinh"
        ]
      },
      {
        "type": "form",
        "title": "Thêm hoặc sửa lý do xin nghỉ",
        "fields": [
          {
            "key": "ma",
            "label": "Mã",
            "control": "text",
            "required": true,
            "validation": "Không trống, không trùng sau chuẩn hoá khoảng trắng và chữ hoa, chữ thường. Không đổi khi đã được sử dụng.",
            "note": "Ví dụ mã giả: NGHI-PHEP."
          },
          {
            "key": "ten_ly_do",
            "label": "Tên lý do",
            "control": "text",
            "required": true,
            "validation": "Không trống hoặc chỉ khoảng trắng. Đề xuất không trùng tên trong cùng loại nghỉ sau chuẩn hoá."
          },
          {
            "key": "loai_nghi",
            "label": "Loại nghỉ",
            "control": "select",
            "required": true,
            "default": "Nghỉ phép",
            "options": [
              "Nghỉ phép",
              "Nghỉ bù",
              "Nghỉ không lương",
              "Nghỉ có lương khác"
            ],
            "validation": "Chọn loại nghỉ còn sử dụng.",
            "note": "Đổi loại nghỉ sau khi đã phát sinh cần tạo lý do mới; không làm đổi nội dung đơn cũ."
          },
          {
            "key": "co_luong",
            "label": "Có lương",
            "control": "toggle",
            "required": true,
            "default": true,
            "note": "Giá trị mẫu mặc định Có. HR xác nhận điều kiện hưởng; số tiền hoặc tỷ lệ lương được tính theo cấu hình liên quan.",
            "validation": "Không tự suy ra thuộc tính này từ việc Trừ quỹ phép."
          },
          {
            "key": "tru_quy_phep",
            "label": "Trừ quỹ phép",
            "control": "toggle",
            "required": true,
            "default": true,
            "note": "Bật để trừ quỹ phép khi đơn được duyệt. Với nghỉ bù, dùng quỹ nghỉ bù theo quy tắc riêng, không trừ quỹ phép mặc định.",
            "validation": "Phải phù hợp chính sách của loại nghỉ; thay đổi thuộc tính sau khi đã dùng cần lý do mới theo đề xuất."
          },
          {
            "key": "trang_thai",
            "label": "Trạng thái",
            "control": "select",
            "required": true,
            "default": "Đang sử dụng",
            "options": [
              "Đang sử dụng",
              "Ngừng sử dụng"
            ],
            "validation": "Giá trị hợp lệ trong danh sách.",
            "note": "Ngừng sử dụng chỉ ngăn lựa chọn mới; không xoá lịch sử."
          },
          {
            "key": "mo_ta",
            "label": "Mô tả áp dụng",
            "control": "textarea",
            "required": false,
            "note": "Nêu phạm vi, điều kiện và tài liệu chính sách để HR đối chiếu.",
            "validation": "Không dùng mô tả thay cho các thuộc tính nghiệp vụ đã chọn."
          }
        ]
      },
      {
        "type": "rules",
        "title": "Quy tắc nghiệp vụ",
        "items": [
          {
            "code": "BR-DM-NGHI-01",
            "text": "Mã phải duy nhất sau chuẩn hoá khoảng trắng và không phân biệt chữ hoa, chữ thường. Tên lý do không được trống; đề xuất không trùng tên trong cùng loại nghỉ để tránh chọn nhầm."
          },
          {
            "code": "BR-DM-NGHI-02",
            "text": "Không xoá lý do đã dùng trên bất kỳ đơn nào, kể cả Nháp, Không duyệt hoặc Huỷ. Chỉ được ngừng sử dụng để giữ lịch sử và tham chiếu. Chỉ cho xoá lý do chưa từng được tham chiếu."
          },
          {
            "code": "BR-DM-NGHI-03",
            "text": "Chỉ lý do Đang sử dụng xuất hiện khi tạo mới hoặc chọn lại lý do. Đơn cũ giữ mã, tên và thuộc tính đã áp dụng; lý do ngừng sử dụng vẫn được xem và tra cứu."
          },
          {
            "code": "BR-DM-NGHI-04",
            "text": "Đề xuất đơn đã chọn lý do trước khi ngừng sử dụng vẫn được duyệt nếu không thay nội dung. Khi sửa khoảng nghỉ hoặc gửi lại bản nháp có lý do đã ngừng sử dụng, yêu cầu chọn lý do còn hiệu lực."
          },
          {
            "code": "BR-DM-NGHI-05",
            "text": "Có lương và Trừ quỹ phép là hai thuộc tính độc lập. Không dùng Có lương để tự suy ra phải trừ phép hoặc không trừ phép. Mức hưởng thực tế theo chính sách và điều kiện áp dụng đã được xác nhận."
          },
          {
            "code": "BR-DM-NGHI-06",
            "text": "Trừ quỹ phép chỉ điều khiển quỹ phép. Nghỉ bù không tự tiêu hao quỹ phép; nếu có trừ quỹ nghỉ bù, thực hiện theo cấu hình quỹ bù và loại nghỉ tương ứng."
          },
          {
            "code": "BR-DM-NGHI-07",
            "text": "Đề xuất không đổi mã, loại nghỉ, Có lương hoặc Trừ quỹ phép của lý do đã sử dụng. Khi chính sách thay đổi, tạo lý do mới và ngừng lý do cũ; không tính lại công, lương hoặc quỹ của đơn lịch sử."
          },
          {
            "code": "BR-DM-NGHI-08",
            "text": "Cho sửa tên hiển thị và mô tả theo quyền, có nhật ký; lưu thông tin đã áp dụng trên đơn để việc đổi tên danh mục không làm sai diễn giải chứng từ cũ."
          },
          {
            "code": "BR-DM-NGHI-09",
            "text": "Ngừng sử dụng không tự huỷ hoặc không duyệt các đơn đang chờ. Thao tác sử dụng lại phải kiểm tra cấu hình loại nghỉ và quyền quản trị trước khi cho chọn mới."
          },
          {
            "code": "BR-DM-NGHI-10",
            "text": "Mọi thay đổi danh mục phải được kiểm tra quyền ở máy chủ và ghi nhật ký. Trang cài đặt và biểu mẫu dùng cùng một nguồn danh mục, không sao chép danh sách rời."
          }
        ]
      }
    ]
  },
  {
    "id": "ho-so/doi-tuong/hop-dong/loai-hop-dong",
    "title": "Loại hợp đồng lao động",
    "kind": "catalog",
    "status": "draft",
    "purpose": "Quản lý loại hợp đồng phục vụ lập hồ sơ, kiểm soát thời hạn và chọn mẫu in. Phân loại nghiệp vụ và thuộc tính BHXH cần được HR xác nhận theo từng trường hợp áp dụng.",
    "actors": [
      "Quản trị hệ thống",
      "HR/C&B",
      "Nhân sự phụ trách hợp đồng"
    ],
    "related": [
      "ho-so/hop-dong",
      "ho-so/doi-tuong/hop-dong/cai-dat-chung",
      "ho-so/nhan-su"
    ],
    "sections": [
      {
        "type": "callout",
        "tone": "info",
        "title": "Phạm vi danh mục mẫu",
        "html": "<p>Danh mục gồm hợp đồng lao động không xác định thời hạn, xác định thời hạn tối đa 36 tháng theo phạm vi mẫu, thử việc và cộng tác để quản lý giao diện. Nhóm thử việc hoặc cộng tác là phân loại vận hành, không mặc định là một loại hợp đồng lao động riêng. HR xác định bản chất quan hệ, thời hạn, nghĩa vụ BHXH và mẫu ký theo Bộ luật Lao động hiện hành cùng quy định có liên quan trước khi áp dụng.</p>"
      },
      {
        "type": "list",
        "title": "Danh mục loại hợp đồng",
        "columns": [
          {
            "label": "Mã"
          },
          {
            "label": "Tên loại hợp đồng"
          },
          {
            "label": "Nhóm nghiệp vụ"
          },
          {
            "label": "Thời hạn"
          },
          {
            "label": "Có đóng BHXH",
            "note": "Đánh giá theo hồ sơ và điều kiện áp dụng, không suy ra chỉ từ tên hợp đồng."
          },
          {
            "label": "Mẫu in"
          },
          {
            "label": "Trạng thái"
          }
        ],
        "filters": [
          "Mã hoặc tên loại",
          "Nhóm nghiệp vụ",
          "Thời hạn",
          "Có đóng BHXH",
          "Có mẫu in / Chưa gán",
          "Trạng thái"
        ],
        "actions": [
          "Thêm loại hợp đồng",
          "Xem chi tiết",
          "Sửa theo quyền",
          "Gán hoặc đổi mẫu in",
          "Xem trước mẫu",
          "Ngừng sử dụng",
          "Sử dụng lại sau kiểm tra",
          "Xoá nếu chưa phát sinh"
        ],
        "sample": [
          [
            "HD-KXD",
            "Không xác định thời hạn",
            "Lao động không xác định thời hạn",
            "Không xác định thời hạn",
            "Theo hồ sơ và điều kiện áp dụng",
            "Mẫu hợp đồng không xác định thời hạn",
            "Đang sử dụng"
          ],
          [
            "HD-XD",
            "Xác định thời hạn",
            "Lao động xác định thời hạn",
            "Tối đa 36 tháng",
            "Theo hồ sơ và điều kiện áp dụng",
            "Mẫu hợp đồng xác định thời hạn",
            "Đang sử dụng"
          ],
          [
            "HD-TV",
            "Thử việc / Hợp đồng thử việc",
            "Thử việc riêng",
            "Theo vị trí và điều kiện áp dụng, đơn vị ngày",
            "Theo hồ sơ và điều kiện áp dụng",
            "Mẫu thoả thuận thử việc",
            "Đang sử dụng"
          ],
          [
            "HD-CTV",
            "Cộng tác",
            "Cộng tác hoặc dịch vụ cần phân loại",
            "Theo thoả thuận được xác nhận",
            "Theo hồ sơ và điều kiện áp dụng",
            "Mẫu thoả thuận cộng tác",
            "Đang sử dụng"
          ]
        ]
      },
      {
        "type": "form",
        "title": "Thêm hoặc sửa loại hợp đồng",
        "fields": [
          {
            "key": "ma",
            "label": "Mã loại hợp đồng",
            "control": "text",
            "required": true,
            "validation": "Không trống, không trùng sau chuẩn hoá; không đổi mã khi đã phát sinh hợp đồng.",
            "note": "Các mã trong danh sách là mã giả."
          },
          {
            "key": "ten",
            "label": "Tên loại hợp đồng",
            "control": "text",
            "required": true,
            "validation": "Không trống hoặc chỉ khoảng trắng. Tên cần phân biệt rõ nhóm và phạm vi sử dụng."
          },
          {
            "key": "nhom_nghiep_vu",
            "label": "Nhóm nghiệp vụ",
            "control": "select",
            "required": true,
            "default": "Lao động xác định thời hạn",
            "options": [
              "Lao động không xác định thời hạn",
              "Lao động xác định thời hạn",
              "Thử việc riêng",
              "Cộng tác hoặc dịch vụ cần phân loại"
            ],
            "validation": "Chọn nhóm hợp lệ; đổi nhóm của loại đã dùng cần tạo loại mới theo đề xuất.",
            "note": "Thử việc trong hợp đồng lao động và hợp đồng thử việc riêng cần phân biệt trong hồ sơ. Tên Cộng tác không thay thế đánh giá bản chất quan hệ."
          },
          {
            "key": "don_vi_thoi_han",
            "label": "Đơn vị thời hạn",
            "control": "select",
            "required": true,
            "default": "Tháng",
            "options": [
              "Không xác định",
              "Tháng",
              "Ngày",
              "Theo thoả thuận"
            ],
            "validation": "Không xác định cho nhóm không xác định thời hạn; Tháng cho nhóm xác định thời hạn; Ngày cho thử việc riêng theo phạm vi mẫu.",
            "note": "Nhóm cộng tác cần xác nhận thời hạn theo thoả thuận và bản chất quan hệ."
          },
          {
            "key": "thoi_han_toi_da",
            "label": "Thời hạn tối đa",
            "control": "number",
            "required": false,
            "default": 36,
            "note": "Bắt buộc số dương với nhóm xác định thời hạn hoặc thử việc riêng. Nhóm không xác định thời hạn ẩn và không áp dụng giá trị số. Mặc định 36 chỉ dành cho nhóm xác định thời hạn.",
            "validation": "Số nguyên dương khi áp dụng. Nhóm xác định thời hạn không vượt 36 tháng trong bản mẫu. Khi đổi đơn vị hoặc nhóm, xoá giá trị cũ và yêu cầu nhập lại; không tự chuyển 36 tháng thành 36 ngày."
          },
          {
            "key": "co_dong_bhxh",
            "label": "Có đóng BHXH",
            "control": "select",
            "required": true,
            "default": "Theo hồ sơ và điều kiện áp dụng",
            "options": [
              "Theo hồ sơ và điều kiện áp dụng",
              "Có",
              "Không"
            ],
            "note": "Đây là mặc định gợi ý khi lập hợp đồng. HR xác định nghĩa vụ theo hồ sơ, bản chất quan hệ và quy định hiện hành; Không chỉ được dùng khi đã có căn cứ.",
            "validation": "Không tự miễn hoặc bắt buộc BHXH chỉ theo nhãn Thử việc hay Cộng tác. Phải ghi căn cứ xác nhận nếu chọn Có hoặc Không."
          },
          {
            "key": "can_cu_bhxh",
            "label": "Căn cứ xác nhận BHXH",
            "control": "textarea",
            "required": false,
            "note": "Bắt buộc có điều kiện khi chọn Có hoặc Không; nêu chính sách hoặc hồ sơ đã được HR xác minh.",
            "validation": "Không trống khi Có đóng BHXH là Có hoặc Không."
          },
          {
            "key": "mau_in",
            "label": "Mẫu in",
            "control": "select",
            "required": false,
            "default": "Chưa gán",
            "source": "Kho mẫu in hợp đồng do quản trị quản lý",
            "options": [
              "Chưa gán",
              "Mẫu hợp đồng không xác định thời hạn",
              "Mẫu hợp đồng xác định thời hạn",
              "Mẫu thoả thuận thử việc",
              "Mẫu thoả thuận cộng tác"
            ],
            "validation": "Nếu gán, mẫu phải còn hiệu lực và tương thích nhóm nghiệp vụ.",
            "note": "Cho phép lưu danh mục khi chưa gán; thao tác in phải yêu cầu có mẫu hợp lệ."
          },
          {
            "key": "trang_thai",
            "label": "Trạng thái",
            "control": "select",
            "required": true,
            "default": "Đang sử dụng",
            "options": [
              "Đang sử dụng",
              "Ngừng sử dụng"
            ],
            "validation": "Chọn giá trị hợp lệ. Ngừng sử dụng không làm chấm dứt hợp đồng đã ký."
          },
          {
            "key": "mo_ta",
            "label": "Mô tả và phạm vi áp dụng",
            "control": "textarea",
            "required": false,
            "note": "Nêu trường hợp được dùng loại hợp đồng, chính sách thời hạn và người chịu trách nhiệm xác nhận.",
            "validation": "Nội dung phải nhất quán với nhóm, thời hạn và cấu hình BHXH."
          }
        ]
      },
      {
        "type": "rules",
        "title": "Quy tắc nghiệp vụ",
        "items": [
          {
            "code": "BR-DM-HD-01",
            "text": "Mã loại hợp đồng duy nhất sau chuẩn hoá khoảng trắng và không phân biệt chữ hoa, chữ thường. Chỉ loại Đang sử dụng được chọn để lập hợp đồng mới."
          },
          {
            "code": "BR-DM-HD-02",
            "text": "Nhóm không xác định thời hạn không áp dụng thời hạn tối đa dạng số và không bắt buộc ngày kết thúc. Ngày hiệu lực vẫn phải có trên hợp đồng cụ thể."
          },
          {
            "code": "BR-DM-HD-03",
            "text": "Theo phạm vi bản mẫu, nhóm xác định thời hạn nhập tối đa 36 tháng và yêu cầu ngày kết thúc sau ngày hiệu lực trên hợp đồng cụ thể. So sánh mốc tháng theo lịch, không quy đổi cố định một tháng thành 30 ngày. HR đối chiếu theo Bộ luật Lao động hiện hành và trường hợp áp dụng trước khi cấu hình chính thức."
          },
          {
            "code": "BR-DM-HD-04",
            "text": "Thử việc riêng dùng đơn vị ngày và thời hạn được HR xác nhận theo công việc, đối tượng và Bộ luật Lao động hiện hành. Không mặc định giới hạn 36 tháng của hợp đồng xác định thời hạn cho thử việc; nguồn chưa cung cấp thời hạn thử việc cụ thể."
          },
          {
            "code": "BR-DM-HD-05",
            "text": "Phải phân biệt thử việc ghi trong hợp đồng lao động với hợp đồng thử việc riêng. Nhóm nghiệp vụ phục vụ quản lý không tự xác định loại quan hệ pháp lý."
          },
          {
            "code": "BR-DM-HD-06",
            "text": "Cộng tác hoặc dịch vụ cần được HR xác định theo bản chất công việc và thoả thuận. Không kết luận quan hệ này không phải lao động, không có BHXH hoặc không có nghĩa vụ khác chỉ dựa vào tên gọi."
          },
          {
            "code": "BR-DM-HD-07",
            "text": "Có đóng BHXH là mặc định gợi ý cho biểu mẫu, không tự tạo hoặc miễn nghĩa vụ. Dùng lựa chọn Theo hồ sơ và điều kiện áp dụng khi chưa kết luận; chọn Có hoặc Không phải có căn cứ do HR xác nhận theo quy định hiện hành."
          },
          {
            "code": "BR-DM-HD-08",
            "text": "Khi đổi nhóm hoặc đơn vị thời hạn, xoá giá trị thời hạn cũ và yêu cầu cấu hình lại nếu nhóm mới cần số. Chỉ lưu khi nhóm, đơn vị và giới hạn nhất quán."
          },
          {
            "code": "BR-DM-HD-09",
            "text": "Mẫu in phải phù hợp nhóm, còn hiệu lực và có các trường bắt buộc. Cho phép lưu loại chưa gán mẫu; không cho in hợp đồng khi chưa có mẫu hợp lệ. Lưu phiên bản mẫu đã sử dụng để chứng từ cũ không đổi khi thay mẫu."
          },
          {
            "code": "BR-DM-HD-10",
            "text": "Không xoá loại đã dùng ở hợp đồng bất kỳ trạng thái nào. Chỉ ngừng sử dụng để ngăn chọn mới; không xoá hoặc tự chấm dứt hợp đồng lịch sử. Chỉ xoá nếu chưa từng được tham chiếu."
          },
          {
            "code": "BR-DM-HD-11",
            "text": "Đề xuất không đổi mã, nhóm hoặc giới hạn thời hạn của loại đã sử dụng; tạo loại mới khi chính sách thay đổi. Đổi mặc định BHXH hoặc mẫu in chỉ áp dụng hồ sơ tạo mới hoặc hồ sơ được cập nhật có kiểm soát, không sửa hợp đồng đã ký."
          },
          {
            "code": "BR-DM-HD-12",
            "text": "Các số liệu và tên mẫu là dữ liệu minh hoạ phục vụ duyệt giao diện, chưa phải kết luận về điều kiện pháp lý cho một nhân viên cụ thể. Mọi thay đổi cần quyền quản trị và nhật ký trước, sau."
          }
        ]
      }
    ]
  }
);

