/** Đơn từ: schemas copied from the legacy definitions at implementation time; no runtime dependency.
 * Public HRM.donTu: validate(request,{today?,existing?,checkPermission?}), normalizeData, saveRequest,
 * transition(id,status,note), processClosures(now?), settings(type), definitions, types.
 * settings path: donTu.<type>.<original_setting_key>; other settings: donTu.cai-dat-khac.
 */
(function(window){
'use strict';
const H=window.HRM;if(!H)return;
const {store,ui,util:u,session}=H, {esc,arr,clone}=u;
const definitions={
  "xin-nghi": [
    {
      "key": "su_dung_don_xin_nghi",
      "label": "Sử dụng đơn xin nghỉ",
      "control": "toggle",
      "default": true,
      "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng."
    },
    {
      "key": "cho_phep_nghi_theo_gio",
      "label": "Cho phép xin nghỉ theo giờ",
      "control": "toggle",
      "default": false,
      "description": "Khi bật, chọn giờ bắt đầu và kết thúc nghỉ thay cho nửa ca đầu, nửa ca sau.",
      "dependsOn": "su_dung_don_xin_nghi"
    },
    {
      "key": "chan_ngay_chua_phan_ca",
      "label": "Không cho phép tạo đơn xin nghỉ vào ngày chưa phân ca",
      "control": "toggle",
      "default": false,
      "description": "Khi bật, từ chối đơn có thời gian nghỉ rơi vào ngày chưa được phân ca.",
      "dependsOn": "su_dung_don_xin_nghi"
    },
    {
      "key": "chan_ngay_nghi_tuan_le",
      "label": "Không cho phép tạo đơn xin nghỉ vào ngày nghỉ tuần hoặc nghỉ lễ",
      "control": "toggle",
      "default": false,
      "description": "Khi bật, từ chối đơn có thời gian nghỉ rơi vào ngày nghỉ tuần hoặc ngày nghỉ lễ.",
      "dependsOn": "su_dung_don_xin_nghi"
    },
    {
      "key": "tinh_cong_theo_ngay_thuc_te",
      "label": "Công đơn xin nghỉ tính theo ngày thực tế, không theo phân ca",
      "control": "toggle",
      "default": false,
      "description": "Khi bật và có hiệu lực, tính công nghỉ theo các ngày thực tế trong khoảng nghỉ thay cho căn cứ phân ca.",
      "dependsOn": "su_dung_don_xin_nghi"
    },
    {
      "key": "tach_nghi_phep_nghi_bu",
      "label": "Tách đơn nghỉ phép, nghỉ bù khi tạo nhiều ngày",
      "control": "toggle",
      "default": false,
      "description": "Tách dữ liệu nghỉ phép, nghỉ bù nhiều ngày liên tiếp thành mỗi ngày một dòng để phân bổ đúng tháng.",
      "dependsOn": "su_dung_don_xin_nghi"
    },
    {
      "key": "so_ngay_toi_thieu",
      "label": "Số ngày tối thiểu tính đến thời điểm nghỉ, nhân viên có thể làm đơn",
      "control": "number",
      "default": 0,
      "description": "Số ngày phải báo trước so với ngày bắt đầu. Theo ví dụ nguồn, giá trị lớn hơn 0 là hạn tạo trước ngày bắt đầu; 0 không yêu cầu báo trước.",
      "example": "Nếu cài đặt 2 ngày, nhân sự nghỉ từ ngày 04/07/2020 phải tạo đơn trước 2 ngày là ngày 02/07/2020.",
      "dependsOn": "su_dung_don_xin_nghi",
      "unit": "ngày"
    },
    {
      "key": "so_ngay_toi_da",
      "label": "Số ngày tối đa tính từ thời điểm nghỉ, nhân viên được phép làm đơn",
      "control": "number",
      "default": 0,
      "description": "Số ngày được tạo muộn tính từ ngày bắt đầu. Giá trị 0 không cho tạo đơn có ngày bắt đầu trong quá khứ.",
      "example": "Nếu cài đặt 2 ngày, nhân sự nghỉ từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020.",
      "dependsOn": "su_dung_don_xin_nghi",
      "unit": "ngày"
    },
    {
      "key": "bat_buoc_mo_ta",
      "label": "Mô tả đơn xin nghỉ khi tạo đơn",
      "control": "toggle",
      "default": false,
      "description": "Khi bật, người tạo phải nhập mô tả đơn xin nghỉ để lưu hoặc gửi đơn thành công.",
      "dependsOn": "su_dung_don_xin_nghi"
    },
    {
      "key": "ly_do_xin_nghi",
      "label": "Lý do xin nghỉ",
      "control": "link",
      "default": "",
      "description": "Mở danh mục để quản lý giá trị được chọn trên đơn. Chỉ giá trị đang sử dụng được chọn khi tạo mới.",
      "dependsOn": "su_dung_don_xin_nghi",
      "target": "don-tu/danh-muc/ly-do-xin-nghi"
    }
  ],
  "vang-mat": [
    {
      "key": "su_dung_don_vang_mat",
      "label": "Sử dụng đơn vắng mặt",
      "control": "toggle",
      "default": true,
      "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng."
    },
    {
      "key": "so_ngay_toi_thieu",
      "label": "Số ngày tối thiểu tính đến thời điểm vắng mặt, nhân viên có thể làm đơn",
      "control": "number",
      "default": 0,
      "description": "Số ngày phải báo trước so với ngày bắt đầu. Theo ví dụ nguồn, giá trị lớn hơn 0 là hạn tạo trước ngày bắt đầu; 0 không yêu cầu báo trước.",
      "example": "Nếu cài đặt 2 ngày, nhân sự vắng mặt từ ngày 04/07/2020 phải tạo đơn trước 2 ngày là ngày 02/07/2020.",
      "dependsOn": "su_dung_don_vang_mat",
      "unit": "ngày"
    },
    {
      "key": "so_ngay_toi_da",
      "label": "Số ngày tối đa tính từ thời điểm vắng mặt, nhân viên được phép làm đơn",
      "control": "number",
      "default": 0,
      "description": "Số ngày được tạo muộn tính từ ngày bắt đầu. Giá trị 0 không cho tạo đơn có ngày bắt đầu trong quá khứ.",
      "example": "Nếu cài đặt 2 ngày, nhân sự vắng mặt từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020.",
      "dependsOn": "su_dung_don_vang_mat",
      "unit": "ngày"
    },
    {
      "key": "bat_buoc_mo_ta",
      "label": "Mô tả đơn vắng mặt khi tạo đơn",
      "control": "toggle",
      "default": false,
      "description": "Khi bật, người tạo phải nhập mô tả đơn vắng mặt để lưu hoặc gửi đơn thành công.",
      "dependsOn": "su_dung_don_vang_mat"
    },
    {
      "key": "tinh_muon_som_theo_cham_cong_that",
      "label": "Tính đi muộn, về sớm theo giờ chấm công thật với đơn vắng mặt yêu cầu chốt",
      "control": "toggle",
      "default": false,
      "description": "Khi bật, với đơn yêu cầu chốt, chốt ra trước đơn chỉ lấy chốt trước giờ kết thúc đơn; chốt vào sau đơn chỉ lấy chốt sau giờ bắt đầu đơn. Tính phần muộn, sớm theo chấm công thật.",
      "example": "Đơn 09:00-09:30, chấm ra 08:58 tính về sớm 2 phút, chấm vào 09:32 tính đi muộn 2 phút.",
      "dependsOn": "su_dung_don_vang_mat"
    },
    {
      "key": "ly_do_vang_mat",
      "label": "Lý do vắng mặt",
      "control": "link",
      "default": "",
      "description": "Mở danh mục để quản lý giá trị được chọn trên đơn. Chỉ giá trị đang sử dụng được chọn khi tạo mới.",
      "dependsOn": "su_dung_don_vang_mat",
      "target": "don-tu/danh-muc/ly-do-vang-mat"
    }
  ],
  "lam-them": [
    {
      "key": "su_dung_don_lam_them",
      "label": "Sử dụng đơn làm thêm",
      "control": "toggle",
      "default": true,
      "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng."
    },
    {
      "key": "so_ngay_toi_thieu",
      "label": "Số ngày tối thiểu tính đến thời điểm làm thêm, nhân viên có thể làm đơn",
      "control": "number",
      "default": 0,
      "description": "Số ngày phải báo trước so với ngày bắt đầu. Theo ví dụ nguồn, giá trị lớn hơn 0 là hạn tạo trước ngày bắt đầu; 0 không yêu cầu báo trước.",
      "example": "Nếu cài đặt 2 ngày, nhân sự làm thêm từ ngày 04/07/2020 phải tạo đơn trước 2 ngày là ngày 02/07/2020.",
      "dependsOn": "su_dung_don_lam_them",
      "unit": "ngày"
    },
    {
      "key": "so_ngay_toi_da",
      "label": "Số ngày tối đa tính từ thời điểm làm thêm, nhân viên được phép làm đơn",
      "control": "number",
      "default": 0,
      "description": "Số ngày được tạo muộn tính từ ngày bắt đầu. Giá trị 0 không cho tạo đơn có ngày bắt đầu trong quá khứ.",
      "example": "Nếu cài đặt 2 ngày, nhân sự làm thêm từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020.",
      "dependsOn": "su_dung_don_lam_them",
      "unit": "ngày"
    },
    {
      "key": "bat_buoc_mo_ta",
      "label": "Mô tả đơn làm thêm khi tạo đơn",
      "control": "toggle",
      "default": false,
      "description": "Khi bật, người tạo phải nhập mô tả đơn làm thêm để lưu hoặc gửi đơn thành công.",
      "dependsOn": "su_dung_don_lam_them"
    },
    {
      "key": "bat_buoc_ly_do_tung_khoang",
      "label": "Bắt buộc chọn lý do khi tạo đơn làm thêm",
      "control": "toggle",
      "default": false,
      "description": "Khi bật, từng khoảng thời gian làm thêm phải có lý do từ danh mục đang sử dụng.",
      "dependsOn": "su_dung_don_lam_them"
    },
    {
      "key": "che_do_chot",
      "label": "Đơn làm thêm yêu cầu chốt",
      "control": "select",
      "default": "Không cần chốt vân tay",
      "description": "Xác định giá trị mặc định và quyền thay đổi trường Chốt khi tạo mới.",
      "example": "Có chốt vân tay: mặc định Có, đổi được sang Không. Không cần chốt vân tay: mặc định Không, đổi được sang Có. Chốt bắt buộc phải có: cố định Có. Chốt không bắt buộc có: cố định Không. Chốt vân tay theo lý do làm thêm: tự áp dụng theo từng lý do.",
      "options": [
        "Có chốt vân tay",
        "Không cần chốt vân tay",
        "Chốt bắt buộc phải có",
        "Chốt không bắt buộc có",
        "Chốt vân tay theo lý do làm thêm"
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
      "example": "Giới hạn 300 giờ theo năm. Một phòng ban có ngày 4 giờ, tháng 30 giờ, năm 300 giờ; toàn hệ thống có năm 300 giờ.",
      "dependsOn": "su_dung_don_lam_them",
      "unit": "giờ"
    },
    {
      "key": "cong_don_gio_tang_ca",
      "label": "Cho phép cộng dồn giờ tăng ca vào giới hạn làm thêm",
      "control": "toggle",
      "default": false,
      "description": "Khi bật, giờ tăng ca được cộng vào tổng giờ đối chiếu với hạn mức làm thêm. Tạo đơn tăng ca vẫn không bị chặn vì vượt hạn mức này.",
      "dependsOn": "su_dung_don_lam_them"
    },
    {
      "key": "ly_do_lam_them",
      "label": "Lý do làm thêm",
      "control": "link",
      "default": "",
      "description": "Mở danh mục để quản lý giá trị được chọn trên đơn. Chỉ giá trị đang sử dụng được chọn khi tạo mới.",
      "dependsOn": "su_dung_don_lam_them",
      "target": "don-tu/danh-muc/ly-do-lam-them"
    }
  ],
  "checkin-out": [
    {
      "key": "su_dung_don_checkin_out",
      "label": "Sử dụng đơn check inout",
      "control": "toggle",
      "default": true,
      "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng."
    },
    {
      "key": "so_ngay_toi_da",
      "label": "Số ngày tối đa tính từ thời điểm quên checkin/out, nhân viên được phép làm đơn",
      "control": "number",
      "default": 30,
      "description": "Giới hạn thời gian nộp bổ sung từ ngày quên checkin/out. Giá trị đang nhập trong nguồn là 30 ngày.",
      "example": "Nếu cài đặt số ngày là 3, nhân sự muốn tạo đơn checkin/out vào ngày 01/07/2020 phải tạo đơn trước ngày 04/07/2020.",
      "dependsOn": "su_dung_don_checkin_out",
      "unit": "ngày"
    },
    {
      "key": "bat_buoc_mo_ta",
      "label": "Mô tả đơn check inout",
      "control": "toggle",
      "default": false,
      "description": "Khi bật, người tạo phải nhập mô tả đơn checkin/out để lưu hoặc gửi đơn thành công.",
      "dependsOn": "su_dung_don_checkin_out"
    },
    {
      "key": "gioi_han_theo_thang_tu_nhien",
      "label": "Cho phép giới hạn số lần tạo đơn check in/out theo chu kỳ tháng tự nhiên",
      "control": "toggle",
      "default": false,
      "description": "Khi bật, dùng chu kỳ từ ngày 01 đến ngày cuối tháng để tính số lần giới hạn. Khi tắt, dùng chu kỳ trong cấu hình cài đặt phép.",
      "dependsOn": "su_dung_don_checkin_out"
    },
    {
      "key": "ly_do_checkin_out",
      "label": "Lý do checkin/out",
      "control": "link",
      "default": "",
      "description": "Mở danh mục để quản lý giá trị được chọn trên đơn. Chỉ giá trị đang sử dụng được chọn khi tạo mới.",
      "dependsOn": "su_dung_don_checkin_out",
      "target": "don-tu/danh-muc/ly-do-checkin-out"
    }
  ],
  "doi-ca": [
    {
      "key": "su_dung_don_doi_ca",
      "label": "Sử dụng đơn đổi ca",
      "control": "toggle",
      "default": true,
      "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng."
    },
    {
      "key": "so_ngay_toi_thieu",
      "label": "Số ngày tối thiểu tính đến thời điểm đổi ca, nhân viên có thể làm đơn",
      "control": "number",
      "default": 0,
      "description": "Số ngày phải báo trước so với ngày bắt đầu. Theo ví dụ nguồn, giá trị lớn hơn 0 là hạn tạo trước ngày bắt đầu; 0 không yêu cầu báo trước.",
      "example": "Nếu cài đặt 2 ngày, nhân sự đổi ca từ ngày 04/07/2020 phải tạo đơn trước 2 ngày là ngày 02/07/2020.",
      "dependsOn": "su_dung_don_doi_ca",
      "unit": "ngày"
    },
    {
      "key": "so_ngay_toi_da",
      "label": "Số ngày tối đa tính từ thời điểm đổi ca, nhân viên được phép làm đơn",
      "control": "number",
      "default": 2,
      "description": "Số ngày được tạo muộn tính từ ngày bắt đầu. Giá trị 0 không cho tạo đơn có ngày bắt đầu trong quá khứ.",
      "example": "Nếu cài đặt 2 ngày, nhân sự đổi ca từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020.",
      "dependsOn": "su_dung_don_doi_ca",
      "unit": "ngày"
    },
    {
      "key": "bat_buoc_mo_ta",
      "label": "Mô tả đơn đổi ca khi tạo đơn",
      "control": "toggle",
      "default": false,
      "description": "Khi bật, người tạo phải nhập mô tả đơn đổi ca để lưu hoặc gửi đơn thành công.",
      "dependsOn": "su_dung_don_doi_ca"
    }
  ],
  "tang-ca": [
    {
      "key": "su_dung_don_tang_ca",
      "label": "Sử dụng đơn tăng ca",
      "control": "toggle",
      "default": true,
      "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng."
    },
    {
      "key": "so_ngay_toi_thieu",
      "label": "Số ngày tối thiểu tính đến thời điểm tăng ca, nhân viên có thể làm đơn",
      "control": "number",
      "default": 0,
      "description": "Số ngày phải báo trước so với ngày bắt đầu. Theo ví dụ nguồn, giá trị lớn hơn 0 là hạn tạo trước ngày bắt đầu; 0 không yêu cầu báo trước.",
      "example": "Nếu cài đặt 2 ngày, nhân sự tăng ca từ ngày 04/07/2020 phải tạo đơn trước 2 ngày là ngày 02/07/2020.",
      "dependsOn": "su_dung_don_tang_ca",
      "unit": "ngày"
    },
    {
      "key": "so_ngay_toi_da",
      "label": "Số ngày tối đa tính từ thời điểm tăng ca, nhân viên được phép làm đơn",
      "control": "number",
      "default": 0,
      "description": "Số ngày được tạo muộn tính từ ngày bắt đầu. Giá trị 0 không cho tạo đơn có ngày bắt đầu trong quá khứ.",
      "example": "Nếu cài đặt 2 ngày, nhân sự tăng ca từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020.",
      "dependsOn": "su_dung_don_tang_ca",
      "unit": "ngày"
    },
    {
      "key": "bat_buoc_mo_ta",
      "label": "Mô tả đơn tăng ca khi tạo đơn",
      "control": "toggle",
      "default": false,
      "description": "Khi bật, người tạo phải nhập mô tả đơn tăng ca để lưu hoặc gửi đơn thành công.",
      "dependsOn": "su_dung_don_tang_ca"
    },
    {
      "key": "che_do_chot",
      "label": "Đơn tăng ca yêu cầu chốt",
      "control": "select",
      "default": "Không cần chốt vân tay",
      "description": "Thiết lập mặc định yêu cầu chốt và trường hợp không cho người tạo thay đổi.",
      "example": "Yêu cầu chốt vân tay: mặc định yêu cầu chốt, người tạo có thể chọn lại. Không cần chốt vân tay: mặc định không yêu cầu chốt, người tạo có thể chọn lại. Yêu cầu chốt bắt buộc: tự đặt yêu cầu chốt và không cho thay đổi.",
      "options": [
        "Không cần chốt vân tay",
        "Yêu cầu chốt vân tay",
        "Yêu cầu chốt bắt buộc"
      ],
      "dependsOn": "su_dung_don_tang_ca"
    }
  ],
  "dang-ky-ca": [
    {
      "key": "su_dung_don_dang_ky_ca",
      "label": "Sử dụng đơn đăng ký ca",
      "control": "toggle",
      "default": true,
      "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng."
    },
    {
      "key": "so_ngay_toi_thieu",
      "label": "Số ngày tối thiểu tính đến thời điểm đăng ký ca, nhân viên có thể làm đơn",
      "control": "number",
      "default": 0,
      "description": "Số ngày phải báo trước so với ngày bắt đầu. Theo ví dụ nguồn, giá trị lớn hơn 0 là hạn tạo trước ngày bắt đầu; 0 không yêu cầu báo trước.",
      "example": "Nếu cài đặt 2 ngày, nhân sự đăng ký ca từ ngày 04/07/2020 phải tạo đơn trước 2 ngày là ngày 02/07/2020.",
      "dependsOn": "su_dung_don_dang_ky_ca",
      "unit": "ngày"
    },
    {
      "key": "so_ngay_toi_da",
      "label": "Số ngày tối đa tính từ thời điểm đăng ký ca, nhân viên được phép làm đơn",
      "control": "number",
      "default": 0,
      "description": "Số ngày được tạo muộn tính từ ngày bắt đầu. Giá trị 0 không cho tạo đơn có ngày bắt đầu trong quá khứ.",
      "example": "Nếu cài đặt 2 ngày, nhân sự đăng ký ca từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020.",
      "dependsOn": "su_dung_don_dang_ky_ca",
      "unit": "ngày"
    },
    {
      "key": "bat_buoc_mo_ta",
      "label": "Mô tả đơn đăng ký ca khi tạo đơn",
      "control": "toggle",
      "default": false,
      "description": "Khi bật, người tạo phải nhập mô tả đơn đăng ký ca để lưu hoặc gửi đơn thành công.",
      "dependsOn": "su_dung_don_dang_ky_ca"
    }
  ],
  "cong-tac": [
    {
      "key": "su_dung_don_cong_tac",
      "label": "Sử dụng đơn công tác",
      "control": "toggle",
      "default": true,
      "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng."
    },
    {
      "key": "so_ngay_toi_thieu",
      "label": "Số ngày tối thiểu tính đến thời điểm công tác, nhân viên có thể làm đơn",
      "control": "number",
      "default": 0,
      "description": "Số ngày phải báo trước so với ngày bắt đầu. Theo ví dụ nguồn, giá trị lớn hơn 0 là hạn tạo trước ngày bắt đầu; 0 không yêu cầu báo trước.",
      "example": "Nếu cài đặt 2 ngày, nhân sự công tác từ ngày 04/07/2020 phải tạo đơn trước 2 ngày là ngày 02/07/2020.",
      "dependsOn": "su_dung_don_cong_tac",
      "unit": "ngày"
    },
    {
      "key": "so_ngay_toi_da",
      "label": "Số ngày tối đa tính từ thời điểm công tác, nhân viên được phép làm đơn",
      "control": "number",
      "default": 0,
      "description": "Số ngày được tạo muộn tính từ ngày bắt đầu. Giá trị 0 không cho tạo đơn có ngày bắt đầu trong quá khứ.",
      "example": "Nếu cài đặt 2 ngày, nhân sự công tác từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020.",
      "dependsOn": "su_dung_don_cong_tac",
      "unit": "ngày"
    },
    {
      "key": "bat_buoc_mo_ta",
      "label": "Mô tả đơn công tác khi tạo đơn",
      "control": "toggle",
      "default": false,
      "description": "Khi bật, người tạo phải nhập mô tả đơn công tác để lưu hoặc gửi đơn thành công.",
      "dependsOn": "su_dung_don_cong_tac"
    },
    {
      "key": "ly_do_cong_tac",
      "label": "Lý do công tác",
      "control": "link",
      "default": "",
      "description": "Mở danh mục để quản lý giá trị được chọn trên đơn. Chỉ giá trị đang sử dụng được chọn khi tạo mới.",
      "dependsOn": "su_dung_don_cong_tac",
      "target": "don-tu/danh-muc/ly-do-cong-tac"
    },
    {
      "key": "cong_tac_phi",
      "label": "Công tác phí",
      "control": "link",
      "default": "",
      "description": "Mở danh mục để quản lý giá trị được chọn trên đơn. Chỉ giá trị đang sử dụng được chọn khi tạo mới.",
      "dependsOn": "su_dung_don_cong_tac",
      "target": "don-tu/danh-muc/cong-tac-phi"
    },
    {
      "key": "phuong_tien_cong_tac",
      "label": "Phương tiện công tác",
      "control": "link",
      "default": "",
      "description": "Mở danh mục để quản lý giá trị được chọn trên đơn. Chỉ giá trị đang sử dụng được chọn khi tạo mới.",
      "dependsOn": "su_dung_don_cong_tac",
      "target": "don-tu/danh-muc/phuong-tien-cong-tac"
    }
  ],
  "che-do": [
    {
      "key": "su_dung_don_che_do",
      "label": "Sử dụng đơn theo chế độ",
      "control": "toggle",
      "default": true,
      "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng."
    },
    {
      "key": "so_ngay_toi_thieu",
      "label": "Số ngày tối thiểu tính đến thời điểm nghỉ chế độ, nhân viên có thể làm đơn",
      "control": "number",
      "default": 0,
      "description": "Số ngày phải báo trước so với ngày bắt đầu. Theo ví dụ nguồn, giá trị lớn hơn 0 là hạn tạo trước ngày bắt đầu; 0 không yêu cầu báo trước.",
      "example": "Nếu cài đặt 2 ngày, nhân sự nghỉ chế độ từ ngày 04/07/2020 phải tạo đơn trước 2 ngày là ngày 02/07/2020.",
      "dependsOn": "su_dung_don_che_do",
      "unit": "ngày"
    },
    {
      "key": "so_ngay_toi_da",
      "label": "Số ngày tối đa tính từ thời điểm nghỉ chế độ, nhân viên được phép làm đơn",
      "control": "number",
      "default": 0,
      "description": "Số ngày được tạo muộn tính từ ngày bắt đầu. Giá trị 0 không cho tạo đơn có ngày bắt đầu trong quá khứ.",
      "example": "Nếu cài đặt 2 ngày, nhân sự nghỉ chế độ từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020.",
      "dependsOn": "su_dung_don_che_do",
      "unit": "ngày"
    },
    {
      "key": "bat_buoc_mo_ta",
      "label": "Mô tả đơn chế độ khi tạo đơn",
      "control": "toggle",
      "default": false,
      "description": "Khi bật, người tạo phải nhập mô tả đơn theo chế độ để lưu hoặc gửi đơn thành công.",
      "dependsOn": "su_dung_don_che_do"
    },
    {
      "key": "ly_do_che_do",
      "label": "Lý do đơn theo chế độ",
      "control": "link",
      "default": "",
      "description": "Mở danh mục để quản lý giá trị được chọn trên đơn. Chỉ giá trị đang sử dụng được chọn khi tạo mới.",
      "dependsOn": "su_dung_don_che_do",
      "target": "don-tu/danh-muc/ly-do-che-do"
    }
  ],
  "thoi-viec": [
    {
      "key": "su_dung_don_thoi_viec",
      "label": "Sử dụng đơn thôi việc",
      "control": "toggle",
      "default": true,
      "description": "Bật để cho phép tạo loại đơn này. Tắt khi tổ chức không sử dụng."
    },
    {
      "key": "ly_do_thoi_viec",
      "label": "Lý do đơn thôi việc",
      "control": "link",
      "default": "",
      "description": "Mở danh mục để quản lý giá trị được chọn trên đơn. Chỉ giá trị đang sử dụng được chọn khi tạo mới.",
      "dependsOn": "su_dung_don_thoi_viec",
      "target": "don-tu/danh-muc/ly-do-thoi-viec"
    },
    {
      "key": "so_ngay_toi_thieu",
      "label": "Số ngày tối thiểu tính đến thời điểm thôi việc, nhân viên có thể làm đơn",
      "control": "number",
      "default": 0,
      "description": "Số ngày phải báo trước so với ngày bắt đầu. Theo ví dụ nguồn, giá trị lớn hơn 0 là hạn tạo trước ngày bắt đầu; 0 không yêu cầu báo trước.",
      "example": "Nếu cài đặt số ngày là 30, nhân sự muốn thôi việc từ ngày 31/07/2020 phải tạo đơn trước 30 ngày là ngày 01/07/2020.",
      "dependsOn": "su_dung_don_thoi_viec",
      "unit": "ngày"
    },
    {
      "key": "so_ngay_toi_da",
      "label": "Số ngày tối đa tính từ thời điểm thôi việc, nhân viên được phép làm đơn",
      "control": "number",
      "default": 0,
      "description": "Số ngày được tạo muộn tính từ ngày bắt đầu. Giá trị 0 không cho tạo đơn có ngày bắt đầu trong quá khứ.",
      "example": "Nếu cài đặt 2 ngày, nhân sự thôi việc từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020. Cài đặt 0 để không cho tạo đơn có ngày thôi việc trước ngày hôm nay.",
      "dependsOn": "su_dung_don_thoi_viec",
      "unit": "ngày"
    },
    {
      "key": "bat_buoc_mo_ta",
      "label": "Mô tả đơn thôi việc khi tạo đơn",
      "control": "toggle",
      "default": false,
      "description": "Khi bật, người tạo phải nhập mô tả đơn thôi việc để lưu hoặc gửi đơn thành công.",
      "dependsOn": "su_dung_don_thoi_viec"
    }
  ],
  "cai-dat-khac": [
    {
      "key": "so_ngay_tu_dong_khong_duyet",
      "label": "Thời gian để hệ thống sẽ tự động chuyển các đơn từ đang ở trạng thái chờ duyệt sang không duyệt sau khi chốt đơn từ",
      "control": "number",
      "default": 3,
      "description": "Tuỳ chỉnh thời gian tự chuyển đơn còn Chờ duyệt sang Không duyệt, tính từ lúc chốt đơn từ tại bảng chấm công.",
      "unit": "ngày"
    },
    {
      "key": "chan_sua_qua_han_tao",
      "label": "Không cho phép người dùng sửa đơn khi đã quá thời gian tạo đơn",
      "control": "toggle",
      "default": false,
      "description": "Khi bật, chặn sửa nếu thời điểm sửa nằm ngoài khung được phép tạo của loại đơn tương ứng."
    },
    {
      "key": "nguoi_duoc_phep_tao_ho",
      "label": "Người được phép tạo hộ đơn từ",
      "control": "multiselect",
      "default": [],
      "description": "Chọn nhân sự được tạo đơn thay người khác. Tất cả nhân sự cho phép mọi nhân viên tạo hộ cho nhau. Để trống thì dùng quyền phân hệ đơn từ, các quyền quản lý được tạo hộ.",
      "options": [
        "Tất cả nhân sự"
      ]
    }
  ]
};
  definitions['checkin-out'].push({key:'so_lan_toi_da_moi_thang',label:'Số lần tối đa mỗi tháng',control:'number',default:3,description:'Đếm đơn chờ duyệt và đã duyệt theo tháng tự nhiên của ngày cần bổ sung chấm công. Giá trị 0 không giới hạn.',example:'Hạn mức 3: từ đơn thứ 4 trong cùng tháng, hệ thống sẽ chặn lưu.',dependsOn:'su_dung_don_checkin_out'});
  const types={
    'xin-nghi':{label:'Đơn xin nghỉ',short:'Xin nghỉ',mark:'NP',color:'#1463E6',reason:'ly_do_xin_nghi'},
    'vang-mat':{label:'Đơn vắng mặt',short:'Vắng mặt',mark:'VM',color:'#B36B21',reason:'ly_do_vang_mat'},
    'lam-them':{label:'Đơn làm thêm (OT)',short:'Làm thêm',mark:'OT',color:'#7C50D9',reason:'ly_do_lam_them'},
    'checkin-out':{label:'Đơn checkin/out',short:'Checkin/out',mark:'CC',color:'#1799A6',reason:'ly_do_checkin_out'},
    'doi-ca':{label:'Đơn đổi ca',short:'Đổi ca',mark:'ĐC',color:'#E27F43'},
    'tang-ca':{label:'Đơn tăng ca',short:'Tăng ca',mark:'TC',color:'#536DD9',reason:'ly_do_lam_them'},
    'dang-ky-ca':{label:'Đơn đăng ký ca',short:'Đăng ký ca',mark:'CA',color:'#31977E'},
    'cong-tac':{label:'Đơn công tác',short:'Công tác',mark:'CT',color:'#308BB8',reason:'ly_do_cong_tac'},
    'che-do':{label:'Đơn làm theo chế độ',short:'Theo chế độ',mark:'CĐ',color:'#B6549A',reason:'ly_do_che_do'},
    'thoi-viec':{label:'Đơn thôi việc',short:'Thôi việc',mark:'TV',color:'#D05D69',reason:'ly_do_thoi_viec'}
  };
  const catalogs={loai_nghi:'Loại nghỉ',ca_lam_viec:'Ca làm việc',ly_do_xin_nghi:'Lý do xin nghỉ',ly_do_vang_mat:'Lý do vắng mặt',ly_do_lam_them:'Lý do làm thêm',ly_do_checkin_out:'Lý do checkin/out',ly_do_cong_tac:'Lý do công tác',cong_tac_phi:'Công tác phí',phuong_tien_cong_tac:'Phương tiện công tác',ly_do_che_do:'Lý do đơn theo chế độ',ly_do_thoi_viec:'Lý do thôi việc'};
  H.catalogLabels={...(H.catalogLabels||{}),...catalogs};
  const options=key=>store.catalog(key).filter(x=>x.active!==false).map(x=>({value:x.id,label:x.name}));
  const catalogName=(key,id)=>key&&id?store.catalog(key).find(x=>x.id===id)?.name||'—':'—';
  const typeMarker=type=>{const t=types[type]||{mark:'ĐT',color:'#1463e6'};return `<span class="type-marker" style="--tone:${t.color};--tint:${t.color}14">${t.mark}</span>`;};
  const settingKey=type=>`su_dung_don_${type.replace(/-/g,'_')}`;
  function settings(type){const result={};arr(definitions[type]).forEach(d=>result[d.key]=clone(store.setting(`donTu.${type}.${d.key}`,d.default)));return result;}
  const enabled=type=>settings(type)[settingKey(type)]!==false;
  const other=()=>settings('cai-dat-khac');
  const startDate=request=>request.data?.from||request.data?.date||request.data?.lastDay||'';
  const endDate=request=>request.data?.to||startDate(request);
  const active=r=>['cho-duyet','da-duyet'].includes(r.status);
  const duration=request=>request.type==='xin-nghi'||request.type==='che-do'?`${u.number(request.data?.days)} ngày`:['lam-them','tang-ca'].includes(request.type)?`${u.number(request.data?.hours)} giờ`:request.type==='vang-mat'?`${u.number(Math.max(0,u.hours(request.data?.fromTime,request.data?.toTime)||0))} giờ`:['cong-tac','dang-ky-ca'].includes(request.type)?`${u.workingDays(startDate(request),endDate(request))} ngày`:'—';
  const dateLabel=r=>u.date(startDate(r))+(endDate(r)!==startDate(r)?` – ${u.date(endDate(r))}`:'');
  const person=id=>store.get('employees',id);
  const visible=()=>store.list('requests').filter(r=>session.canSee(r));
  function canProxy(){const allowed=arr(other().nguoi_duoc_phep_tao_ho);return allowed.length?allowed.includes('all')||allowed.includes('Tất cả nhân sự')||allowed.includes(session.employeeId):session.isHR||session.isManager;}
  function proxyTargets(){return store.list('employees').filter(e=>e.status!=='nghi-viec');}
  function shiftFor(employeeId,date){
    const employee=person(employeeId)||{};
    const changes=store.list('requests').filter(r=>r.employeeId===employeeId&&r.status==='da-duyet');
    const changed=changes.filter(r=>r.type==='doi-ca'&&r.data?.date===date).slice(-1)[0];if(changed)return store.catalog('ca_lam_viec').find(x=>x.id===changed.data.toShiftId);
    const registered=changes.filter(r=>r.type==='dang-ky-ca'&&r.data?.from<=date&&r.data?.to>=date&&arr(r.data.weekdays).map(Number).includes(u.day(date).getDay())).slice(-1)[0];if(registered)return store.catalog('ca_lam_viec').find(x=>x.id===registered.data.shiftId);
    const assignment=arr(employee.shiftAssignments).find(x=>x.date===date);const shiftId=assignment?.shiftId||employee.shiftId;
    return shiftId&&u.isWorkingDay(date)?store.catalog('ca_lam_viec').find(x=>x.id===shiftId):null;
  }
  function normalizeData(request){
    const r=clone(request),d=r.data||(r.data={}),s=settings(r.type);
    if(['lam-them','tang-ca'].includes(r.type)){
      d.hours=Math.max(0,u.hours(d.fromTime,d.toTime)||0);const mode=s.che_do_chot;
      if(mode==='Chốt bắt buộc phải có')d.requireCheck=true;
      if(mode==='Chốt không bắt buộc có')d.requireCheck=false;
      if(mode==='Chốt vân tay theo lý do làm thêm')d.requireCheck=store.catalog('ly_do_lam_them').find(x=>x.id===d.reasonId)?.requireCheck==='co';
    }
    if(r.type==='xin-nghi'){
      const actual=s.tinh_cong_theo_ngay_thuc_te&&!s.chan_ngay_chua_phan_ca&&!s.chan_ngay_nghi_tuan_le;
      const count=actual?u.dates(d.from,d.to).length:u.workingDays(d.from,d.to);
      d.days=Math.round(count*(d.part==='theo-gio'?Math.max(0,u.hours(d.fromTime,d.toTime)||0)/8:['nua-dau','nua-sau'].includes(d.part)?0.5:1)*100)/100;
    }
    if(r.type==='che-do')d.days=u.workingDays(d.from,d.to);
    if(r.type==='dang-ky-ca')d.weekdays=arr(d.weekdays).map(Number);
    if(r.type==='cong-tac')d.costs=arr(d.costs).map(c=>({costId:c.costId,qty:Number(c.qty),amount:Number(c.amount)}));
    return r;
  }
  function checkTimeWindow(r,reference,errors){const d=startDate(r),s=settings(r.type),key=r.data?.from?'from':r.data?.date?'date':'lastDay';if(!d)return;const delta=u.diffDays(d,reference);if(Number(s.so_ngay_toi_thieu)>0&&delta<Number(s.so_ngay_toi_thieu))errors[key]=`Phải báo trước ít nhất ${s.so_ngay_toi_thieu} ngày so với ngày ${u.date(reference)}.`;if(-delta>Number(s.so_ngay_toi_da??0))errors[key]=`Chỉ được tạo muộn tối đa ${s.so_ngay_toi_da??0} ngày tính từ ngày bắt đầu.`;if(r.type==='checkin-out'&&delta>0)errors[key]='Không thể bổ sung chấm công cho ngày trong tương lai.';}
  function periodKey(date,kind){if(kind==='ngay')return date;if(kind==='thang')return String(date).slice(0,7);if(kind==='nam')return String(date).slice(0,4);const dow=u.day(date).getDay();return u.addDays(date,-(dow===0?6:dow-1));}
  function otErrors(r,errors){if(r.type!=='lam-them')return;const s=settings('lam-them'),emp=person(r.employeeId),department=store.catalog('phong_ban').find(d=>d.id===emp?.departmentId);const existing=store.list('requests').filter(x=>x.id!==r.id&&x.employeeId===r.employeeId&&active(x)&&(x.type==='lam-them'||s.cong_don_gio_tang_ca&&x.type==='tang-ca'));
    arr(s.gio_lam_them_toi_da).filter(limit=>['Toàn hệ thống','Toàn công ty','all',''].includes(limit.pham_vi)||limit.pham_vi===emp?.departmentId||limit.pham_vi===department?.name).forEach(limit=>{for(const kind of ['ngay','tuan','thang','nam']){const cap=Number(limit[kind]);if(!(cap>0))continue;const total=existing.filter(x=>periodKey(x.data?.date,kind)===periodKey(r.data.date,kind)).reduce((sum,x)=>sum+Number(x.data?.hours??Math.max(0,u.hours(x.data?.fromTime,x.data?.toTime)||0)),0)+r.data.hours;if(total>cap+.00001){const label={ngay:'ngày',tuan:'tuần',thang:'tháng',nam:'năm'}[kind];errors.toTime=`Vượt giới hạn ${cap} giờ/${label} (${department?.id===limit.pham_vi?department.name:limit.pham_vi}): tổng ${u.number(total)} giờ gồm đơn chờ duyệt, đã duyệt và đơn này.`;}}});
  }
  function validate(input,context={}){
    const r=normalizeData(input),d=r.data,s=settings(r.type),errors={},reference=context.today||u.today(),existing=context.existing;
    if(!types[r.type])return {_form:'Loại đơn không hợp lệ.'};
    if(context.checkPermission!==false){if(!person(r.employeeId))errors.employeeId='Vui lòng chọn nhân viên.';if(r.employeeId!==session.employeeId&&r.employeeId!==existing?.employeeId&&!canProxy())errors.employeeId='Bạn chưa có quyền tạo hộ đơn từ.';if(existing&&!canEdit(existing))errors._form='Bạn không có quyền sửa đơn này hoặc đơn đã chốt.';}
    if(!enabled(r.type))errors._form='Loại đơn này đã tắt trong cài đặt. Không thể tạo hoặc sửa đơn.';
    if(!person(r.employeeId))errors.employeeId='Nhân viên không tồn tại.';
    if(!person(r.approverId))errors.approverId='Vui lòng chọn người duyệt. Nhân viên chưa có quản lý trực tiếp.';
    if(s.bat_buoc_mo_ta&&!String(r.description||'').trim())errors.description='Cài đặt yêu cầu nhập mô tả đơn.';
    const required={ 'xin-nghi':['leaveTypeId','reasonId','from','to','part'],'vang-mat':['reasonId','date','fromTime','toTime'],'lam-them':['date','fromTime','toTime'],'tang-ca':['date','fromTime','toTime'],'checkin-out':['reasonId','date','kind'],'doi-ca':['date','fromShiftId','toShiftId'],'dang-ky-ca':['from','to','shiftId','weekdays'],'cong-tac':['reasonId','from','to','place','vehicleId'],'che-do':['reasonId','from','to'],'thoi-viec':['reasonId','lastDay'] }[r.type];
    required.forEach(k=>{if(d[k]===undefined||d[k]===null||d[k]===''||Array.isArray(d[k])&&!d[k].length)errors[k]='Vui lòng điền trường này.';});
    ['from','to','date','lastDay'].forEach(k=>{if(d[k]&&(Number.isNaN(+u.day(d[k]))||u.iso(u.day(d[k]))!==d[k]))errors[k]='Ngày không hợp lệ.';});
    ['fromTime','toTime','checkinTime','checkoutTime'].forEach(k=>{if(d[k]&&!Number.isFinite(u.hours('00:00',d[k])))errors[k]='Giờ phải hợp lệ trong khoảng 00:00–23:59.';});
    if(d.from&&d.to&&d.to<d.from)errors.to='Ngày kết thúc phải từ ngày bắt đầu trở đi.';
    if(d.from&&d.to&&u.diffDays(d.to,d.from)>366)errors.to='Khoảng thời gian tối đa của một đơn là 366 ngày.';
    if(!existing||other().chan_sua_qua_han_tao){checkTimeWindow(r,reference,errors);if(existing){const oldErrors={};checkTimeWindow(existing,reference,oldErrors);if(Object.keys(oldErrors).length)errors._form='Đơn gốc đã quá hạn tạo. Cài đặt không cho sửa sau thời hạn.';}}
    if(isClosed(r))errors._form='Tháng của đơn đã chốt. Không thể thêm hoặc chỉnh sửa nội dung.';
    if(['vang-mat','lam-them','tang-ca'].includes(r.type)||r.type==='xin-nghi'&&d.part==='theo-gio')if(!(u.hours(d.fromTime,d.toTime)>0))errors.toTime='Giờ kết thúc phải sau giờ bắt đầu trong cùng ngày.';
    if(r.type==='xin-nghi'){
      if(!['ca-ngay','nua-dau','nua-sau','theo-gio'].includes(d.part))errors.part='Hình thức nghỉ không hợp lệ.';
      if(d.part==='theo-gio'&&!s.cho_phep_nghi_theo_gio)errors.part='Cài đặt hiện không cho phép nghỉ theo giờ.';
      if(d.part==='theo-gio'&&u.hours(d.fromTime,d.toTime)>8)errors.toTime='Nghỉ theo giờ không được quá 8 giờ/ngày.';
      const selectedDates=u.dates(d.from,d.to);
      if(s.chan_ngay_nghi_tuan_le){const off=selectedDates.find(date=>!u.isWorkingDay(date));if(off)errors.from=`Ngày ${u.date(off)} là ngày nghỉ tuần hoặc ngày lễ.`;}
      if(s.chan_ngay_chua_phan_ca){const unassigned=selectedDates.find(date=>!shiftFor(r.employeeId,date));if(unassigned)errors.from=`Nhân viên chưa được phân ca ngày ${u.date(unassigned)}. Cần có đơn đăng ký ca đã duyệt hoặc ca trong hồ sơ.`;}
      if(!(d.days>0))errors.to='Khoảng nghỉ không có ngày làm việc hợp lệ.';
      const leave=store.catalog('loai_nghi').find(x=>x.id===d.leaveTypeId);if(leave?.useLeaveQuota&&d.days>Number(person(r.employeeId)?.leaveQuota||0))errors.leaveTypeId=`Quỹ phép chỉ còn ${u.number(person(r.employeeId)?.leaveQuota)} ngày; đơn cần ${u.number(d.days)} ngày.`;
    }
    if(r.type==='doi-ca'&&d.fromShiftId&&d.fromShiftId===d.toShiftId)errors.toShiftId='Ca mới phải khác ca hiện tại.';
    if(r.type==='dang-ky-ca'&&arr(d.weekdays).some(n=>!Number.isInteger(n)||n<0||n>6))errors.weekdays='Ngày trong tuần không hợp lệ.';
    if(r.type==='che-do'&&!(d.days>0))errors.to='Khoảng chế độ không có ngày làm việc.';
    if(['lam-them','tang-ca'].includes(r.type)){
      if((s.bat_buoc_ly_do_tung_khoang||s.che_do_chot==='Chốt vân tay theo lý do làm thêm')&&!d.reasonId)errors.reasonId='Cài đặt yêu cầu chọn lý do làm thêm.';
      otErrors(r,errors);
    }
    if(r.type==='checkin-out'){
      if(!['checkin','checkout','ca-hai'].includes(d.kind))errors.kind='Loại bổ sung chấm công không hợp lệ.';
      if(['checkin','ca-hai'].includes(d.kind)&&!d.checkinTime)errors.checkinTime='Vui lòng nhập giờ checkin.';
      if(['checkout','ca-hai'].includes(d.kind)&&!d.checkoutTime)errors.checkoutTime='Vui lòng nhập giờ checkout.';
      if(d.kind==='ca-hai'&&d.checkinTime&&d.checkoutTime&&u.hours(d.checkinTime,d.checkoutTime)<=0)errors.checkoutTime='Checkout phải sau checkin.';
      const cap=Number(s.so_lan_toi_da_moi_thang??3),count=store.list('requests').filter(x=>x.id!==r.id&&x.type==='checkin-out'&&x.employeeId===r.employeeId&&active(x)&&String(x.data?.date).slice(0,7)===String(d.date).slice(0,7)).length;
      if(s.gioi_han_theo_thang_tu_nhien&&cap>0&&count>=cap)errors.date=`Đã đạt ${count}/${cap} lần bổ sung checkin/out trong tháng ${String(d.date).slice(0,7)} (tháng tự nhiên).`;
    }
    const referenceCatalogs={reasonId:types[r.type].reason,leaveTypeId:'loai_nghi',fromShiftId:'ca_lam_viec',toShiftId:'ca_lam_viec',shiftId:'ca_lam_viec',vehicleId:'phuong_tien_cong_tac'};
    Object.entries(referenceCatalogs).forEach(([field,key])=>{if(key&&d[field]){const record=store.catalog(key).find(x=>x.id===d[field]);if(!record||record.active===false&&d[field]!==existing?.data?.[field])errors[field]='Danh mục không tồn tại hoặc đã ngừng sử dụng.';}});
    if(r.type==='cong-tac'&&arr(d.costs).some(c=>!store.catalog('cong_tac_phi').some(x=>x.id===c.costId&&x.active!==false)||!(c.qty>0)||!(c.amount>=0)))errors.costs='Công tác phí phải có loại đang sử dụng, số lượng > 0 và đơn giá không âm.';
    return errors;
  }
  function closures(){return arr(store.setting('donTu.cai-dat-khac.closedPeriods',[]));}
  const isClosed=r=>closures().some(c=>c.month===startDate(r).slice(0,7));
  function canEdit(r){return r.status==='cho-duyet'&&!isClosed(r)&&(session.isHR||r.createdBy===session.employeeId||r.employeeId===session.employeeId);}
  function saveRequest(input,context={}){
    const existing=input.id?store.get('requests',input.id):null,request=normalizeData(input),errors=validate(request,{...context,existing});
    if(Object.keys(errors).length)return {errors};
    const now=new Date().toISOString(),files=arr(context.files),history=[...arr(existing?.history),{at:now,by:session.employeeId,action:existing?'Sửa đơn':'Tạo đơn',note:!existing&&request.employeeId!==session.employeeId?`Tạo hộ cho ${person(request.employeeId)?.name}`:''}];
    if(files.length)history.push({at:now,by:session.employeeId,action:'Đính kèm tệp (mô phỏng)',note:files.map(file=>file.name).join(', ')});
    const payload={type:request.type,employeeId:request.employeeId,approverId:request.approverId,followerIds:arr(request.followerIds),description:request.description||'',data:request.data,status:'cho-duyet',history};
    let saved;store.transaction(()=>{saved=existing?store.update('requests',existing.id,payload):store.insert('requests',{...payload,createdBy:session.employeeId,createdAt:now});});return {request:saved};
  }
  // Ledger is recorded in the contracted history shape, without extra request fields.
  function quotaDebitOf(request){
    const entry=arr(request.history).filter(h=>h.action==='Ghi nhận quỹ phép').slice(-1)[0];
    if(entry)return Math.max(0,Number.parseFloat(entry.note)||0);
    return request.type==='xin-nghi'&&store.catalog('loai_nghi').find(x=>x.id===request.data?.leaveTypeId)?.useLeaveQuota?Number(request.data?.days||0):0;
  }
  function transition(id,status,note=''){
    processClosures();
    const r=store.get('requests',id);if(!r)return {error:'Không tìm thấy đơn.'};
    const approved=r.status==='da-duyet',pending=r.status==='cho-duyet';let permitted=false;
    if(status==='da-duyet')permitted=session.canApprove(r);
    if(status==='khong-duyet')permitted=session.canApprove(r)||(approved&&session.isHR);
    if(status==='huy')permitted=pending&&(session.isHR||r.createdBy===session.employeeId||r.employeeId===session.employeeId)||approved&&session.isHR;
    if(!permitted)return {error:'Bạn không có quyền thực hiện hoặc trạng thái đơn đã thay đổi.'};
    if(status==='khong-duyet'&&!String(note).trim())return {error:'Không duyệt phải có ghi chú.'};
    const leave=store.catalog('loai_nghi').find(x=>x.id===r.data?.leaveTypeId),employee=person(r.employeeId),usesQuota=r.type==='xin-nghi'&&leave?.useLeaveQuota;
    const days=Number(r.data?.days||0),debit=status==='da-duyet'&&usesQuota,refund=approved&&['huy','khong-duyet'].includes(status)?quotaDebitOf(r):0;
    if((debit||refund)&&!employee)return {error:'Không tìm thấy nhân viên để cập nhật quỹ phép.'};
    if(debit&&days>Number(employee?.leaveQuota||0))return {error:`Quỹ phép không đủ: còn ${u.number(employee?.leaveQuota)} ngày, cần ${u.number(days)} ngày.`};
    if(debit&&(!Number.isFinite(days)||days<=0))return {error:'Số ngày nghỉ không hợp lệ.'};
    if(status==='da-duyet'&&r.type==='lam-them'){const errors={};otErrors(normalizeData(r),errors);if(Object.keys(errors).length)return {error:Object.values(errors)[0]};}
    const now=new Date().toISOString(),history=[...arr(r.history),{at:now,by:session.employeeId,action:({'da-duyet':'Duyệt đơn','khong-duyet':'Không duyệt','huy':'Huỷ đơn'})[status],note:String(note).trim()}];
    if(status==='da-duyet'&&r.type==='xin-nghi')history.push({at:now,by:session.employeeId,action:'Ghi nhận quỹ phép',note:`${debit?days:0} ngày đã trừ.`});
    if(refund)history.push({at:now,by:session.employeeId,action:'Hoàn quỹ phép',note:`${refund} ngày đã hoàn.`});
    store.transaction(()=>{if(debit||refund)store.update('employees',employee.id,{leaveQuota:Math.round((Number(employee.leaveQuota||0)+(refund||-days))*100)/100});store.update('requests',id,{status,history});});return {request:store.get('requests',id)};
  }
  function processClosures(now=new Date()){
    let changed=0;store.transaction(()=>{closures().filter(c=>new Date(c.dueAt)<=now).forEach(c=>store.list('requests').filter(r=>r.status==='cho-duyet'&&startDate(r).slice(0,7)===c.month).forEach(r=>{store.update('requests',r.id,{status:'khong-duyet',history:[...arr(r.history),{at:now.toISOString(),by:c.by,action:'Tự động không duyệt sau chốt',note:`Kỳ ${c.month} chốt lúc ${u.date(c.at)}; hết ${c.days??other().so_ngay_tu_dong_khong_duyet} ngày chờ xử lý.`}]});changed++;}));});return changed;
  }
  function fieldsFor(type,employeeId){
    const s=settings(type),date=u.today(),dateField=(name,label)=>({name,label,type:'date',required:true,default:date}),select=(name,label,key,required=true)=>({name,label,type:'select',options:options(key),required}),timeField=(name,label,initial)=>({name,label,type:'time',required:true,default:initial});
    let fields=[];
    if(type==='xin-nghi')fields=[select('leaveTypeId','Loại nghỉ','loai_nghi'),select('reasonId','Lý do xin nghỉ','ly_do_xin_nghi'),dateField('from','Từ ngày'),dateField('to','Đến ngày'),{name:'part',label:'Hình thức nghỉ',type:'radio',full:true,default:'ca-ngay',required:true,options:[{value:'ca-ngay',label:'Cả ngày'},{value:'nua-dau',label:'Nửa đầu ca'},{value:'nua-sau',label:'Nửa sau ca'},...(s.cho_phep_nghi_theo_gio?[{value:'theo-gio',label:'Theo giờ'}]:[])]},timeField('fromTime','Từ giờ','08:00'),timeField('toTime','Đến giờ','12:00')];
    if(type==='vang-mat')fields=[select('reasonId','Lý do vắng mặt','ly_do_vang_mat'),dateField('date','Ngày vắng mặt'),timeField('fromTime','Từ giờ','09:00'),timeField('toTime','Đến giờ','10:00'),{name:'requireCheck',label:'Yêu cầu chốt',type:'toggle',default:false,hint:s.tinh_muon_som_theo_cham_cong_that?'Khi tính công, đối soát giờ chấm thực tế; bản chạy thử chưa kết nối máy chấm công.':''}];
    if(['lam-them','tang-ca'].includes(type))fields=[dateField('date',type==='lam-them'?'Ngày làm thêm':'Ngày tăng ca'),select('reasonId','Lý do làm thêm','ly_do_lam_them',!!s.bat_buoc_ly_do_tung_khoang||s.che_do_chot==='Chốt vân tay theo lý do làm thêm'),timeField('fromTime','Từ giờ','18:00'),timeField('toTime','Đến giờ','20:00'),{name:'requireCheck',label:'Chốt vân tay',type:'toggle',default:s.che_do_chot==='Có chốt vân tay'||s.che_do_chot==='Chốt bắt buộc phải có',disabled:['Chốt bắt buộc phải có','Chốt không bắt buộc có','Chốt vân tay theo lý do làm thêm'].includes(s.che_do_chot),hint:s.che_do_chot}];
    if(type==='checkin-out')fields=[select('reasonId','Lý do bổ sung','ly_do_checkin_out'),dateField('date','Ngày cần bổ sung'),{name:'kind',label:'Loại bổ sung',type:'radio',full:true,required:true,default:'ca-hai',options:[{value:'checkin',label:'Checkin'},{value:'checkout',label:'Checkout'},{value:'ca-hai',label:'Cả hai'}]},timeField('checkinTime','Giờ checkin','08:00'),timeField('checkoutTime','Giờ checkout','17:30')];
    if(type==='doi-ca')fields=[dateField('date','Ngày đổi ca'),select('fromShiftId','Ca hiện tại','ca_lam_viec'),select('toShiftId','Ca muốn đổi','ca_lam_viec'),{name:'swapWithEmployeeId',label:'Đổi ca với nhân viên',type:'employee',employeeFilter:e=>e.id!==employeeId}];
    if(type==='dang-ky-ca')fields=[dateField('from','Từ ngày'),dateField('to','Đến ngày'),select('shiftId','Ca đăng ký','ca_lam_viec'),{name:'weekdays',label:'Ngày trong tuần',type:'multiselect',required:true,default:['1','2','3','4','5','6'],options:[1,2,3,4,5,6].map(n=>({value:String(n),label:`Thứ ${n+1}`})),hint:'Giữ Ctrl / ⌘ để chọn nhiều ngày.'}];
    if(type==='cong-tac')fields=[select('reasonId','Lý do công tác','ly_do_cong_tac'),select('vehicleId','Phương tiện','phuong_tien_cong_tac'),dateField('from','Từ ngày'),dateField('to','Đến ngày'),{name:'place',label:'Địa điểm công tác',required:true,full:true}];
    if(type==='che-do')fields=[select('reasonId','Lý do đơn theo chế độ','ly_do_che_do'),dateField('from','Từ ngày'),dateField('to','Đến ngày')];
    if(type==='thoi-viec')fields=[select('reasonId','Lý do thôi việc','ly_do_thoi_viec'),dateField('lastDay','Ngày làm việc cuối cùng'),{name:'handoverTo',label:'Người nhận bàn giao',type:'employee',employeeFilter:e=>e.id!==employeeId}];
    return fields;
  }
  function requestForm(type,{record=null,copy=false}={}){
    if(!types[type]){ui.toast('Loại đơn không tồn tại.','error');return;}
    if(!enabled(type)){ui.toast('Loại đơn này đã ngừng sử dụng trong cài đặt.','error');return;}
    if(record&&!copy&&!canEdit(record)){ui.toast('Đơn này không được phép chỉnh sửa.','error');return;}
    const employeeId=copy?session.employeeId:record?.employeeId||session.employeeId,employee=person(employeeId),source=record?clone(record):{};
    const view=ui.drawer({title:`${record&&!copy?'Chỉnh sửa':copy?'Sao chép':'Tạo'} ${types[type].label.charAt(0).toLowerCase()+types[type].label.slice(1)}`,subtitle:record&&!copy?record.code:'ĐƠN TỪ / TẠO ĐƠN',footer:`<button class="button" data-cancel>Đóng</button><button class="button primary" data-submit>${ui.icon('check')}Gửi duyệt</button>`});
    view.body.innerHTML=`<div class="info-banner">${ui.icon('info')}<div>Đơn được gửi đến quản lý trực tiếp. Quỹ phép chỉ bị trừ sau khi duyệt.${type==='checkin-out'?' Bổ sung chấm công được tính theo ngày cần bổ sung.':''}</div></div><div data-form-summary></div><div data-request-form></div><div data-costs></div><div class="field-error" data-general-error role="alert" style="margin-top:12px"></div>`;
    const common=[...(canProxy()?[{name:'employeeId',label:'Tạo hộ cho',type:'employee',required:true,default:employeeId,disabled:!!record&&!copy,employeeFilter:e=>proxyTargets().some(p=>p.id===e.id)}]:[]),{name:'approverId',label:'Người duyệt',type:'employee',required:true,default:copy?session.employee.managerId||'':source.approverId||employee?.managerId||''},{name:'followerIds',label:'Người theo dõi',type:'multiselect',options:proxyTargets().map(e=>({value:e.id,label:e.name})),hint:'Bấm vào tên để chọn hoặc bỏ chọn.'},{type:'section',label:'Thông tin đơn'}];
    const fields=[...common,...fieldsFor(type,employeeId),{name:'description',label:'Mô tả',type:'textarea',full:true,required:!!settings(type).bat_buoc_mo_ta,placeholder:'Nội dung cần gửi đến người duyệt…'},{name:'attachments',label:'Đính kèm',type:'file',full:true}];
    const values={...source.data,employeeId,approverId:copy?session.employee.managerId||'':source.approverId||employee?.managerId||'',followerIds:source.followerIds||[],description:source.description||''};if(copy){['from','to','date','lastDay'].forEach(k=>{if(k in values)values[k]=u.today();});}
    const form=ui.formBuilder($('[data-request-form]',view.el),fields,values);let costs=clone(arr(source.data?.costs));
    const costContainer=$('[data-costs]',view.el);
    function renderCosts(){if(type!=='cong-tac')return;costContainer.innerHTML=`<h3 style="margin:24px 0 12px">Công tác phí</h3><p class="small muted">Thành tiền = số lượng × đơn giá. Mức chi trên danh mục là dữ liệu minh hoạ.</p>${costs.map((cost,i)=>`<div class="cost-line" data-cost="${i}"><label class="field-label">Loại chi phí<select data-cost-type aria-label="Loại chi phí"><option value="">Chọn chi phí</option>${options('cong_tac_phi').map(o=>`<option value="${esc(o.value)}" ${o.value===cost.costId?'selected':''}>${esc(o.label)}</option>`).join('')}</select></label><label class="field-label">Số lượng<input type="number" min="0.01" step="0.5" value="${Number(cost.qty||1)}" data-cost-qty aria-label="Số lượng"></label><label class="field-label">Đơn giá<input type="number" min="0" step="1000" value="${Number(cost.amount||0)}" data-cost-amount aria-label="Đơn giá"></label><button class="icon-button" type="button" data-cost-remove aria-label="Xoá chi phí">${ui.icon('close')}</button></div>`).join('')}<button class="button small" type="button" data-cost-add>${ui.icon('plus')}Thêm chi phí</button><strong class="small" style="float:right" data-cost-total>${u.money(costs.reduce((sum,c)=>sum+Number(c.qty)*Number(c.amount),0))}</strong><div class="field-error" data-cost-error></div>`;$$('[data-cost]',costContainer).forEach(line=>{const i=Number(line.dataset.cost);$('[data-cost-type]',line).onchange=e=>{costs[i].costId=e.target.value;costs[i].amount=store.catalog('cong_tac_phi').find(x=>x.id===e.target.value)?.amount||0;renderCosts();};$('[data-cost-qty]',line).oninput=e=>{costs[i].qty=Number(e.target.value);updateCostTotal();};$('[data-cost-amount]',line).oninput=e=>{costs[i].amount=Number(e.target.value);updateCostTotal();};$('[data-cost-remove]',line).onclick=()=>{costs.splice(i,1);renderCosts();};});$('[data-cost-add]',costContainer).onclick=()=>{costs.push({costId:'',qty:1,amount:0});renderCosts();};}
    function updateCostTotal(){$('[data-cost-total]',costContainer).textContent=u.money(costs.reduce((sum,c)=>sum+c.qty*c.amount,0));}
    renderCosts();let selectedEmployee=employeeId;
    function gather(){const vals=form.values(),data={};fieldsFor(type,vals.employeeId||employeeId).forEach(f=>{data[f.name]=vals[f.name];});if(type==='cong-tac')data.costs=costs;return normalizeData({...(record&&!copy?source:{}),type,employeeId:vals.employeeId||employeeId,approverId:vals.approverId,followerIds:vals.followerIds||[],description:vals.description,data});}
    function conditional(){const vals=form.values(),s=settings(type),r=gather(),e=person(r.employeeId);if(vals.employeeId&&vals.employeeId!==selectedEmployee){selectedEmployee=vals.employeeId;form.set('approverId',person(selectedEmployee)?.managerId||'');const wrapper=form.field('approverId');if(wrapper){const button=$('[data-picker-open]',wrapper);button.innerHTML=person(selectedEmployee)?.managerId?`${ui.avatar(person(selectedEmployee).managerId)}<span>${esc(person(person(selectedEmployee).managerId)?.name)}</span>${ui.icon('down')}`:`<span>Chọn người duyệt</span>${ui.icon('down')}`;}}
      const hide=(name,hidden)=>{const field=form.field(name);if(field){field.hidden=hidden;$$('input,select',field).forEach(input=>input.disabled=hidden);}};
      if(type==='xin-nghi'){hide('fromTime',vals.part!=='theo-gio');hide('toTime',vals.part!=='theo-gio');$('[data-form-summary]',view.el).innerHTML=`<div class="quota-summary"><span>Quỹ phép còn lại của ${esc(e?.name)}<br><small class="muted">Thời lượng đơn: ${u.number(r.data.days)} ngày</small></span><strong>${u.number(e?.leaveQuota)} ngày</strong></div>`;}
      if(['lam-them','tang-ca'].includes(type)){if(['Chốt bắt buộc phải có','Chốt không bắt buộc có','Chốt vân tay theo lý do làm thêm'].includes(s.che_do_chot))form.set('requireCheck',r.data.requireCheck);$('[data-form-summary]',view.el).innerHTML=`<div class="quota-summary"><span>Tổng thời gian ${type==='lam-them'?'làm thêm':'tăng ca'}<br><small class="muted">Hạn mức tính trên đơn chờ duyệt và đã duyệt.</small></span><strong>${u.number(r.data.hours)} giờ</strong></div>`;}
      if(type==='checkin-out'){hide('checkinTime',vals.kind==='checkout');hide('checkoutTime',vals.kind==='checkin');const s=settings(type),count=store.list('requests').filter(x=>x.id!==record?.id&&x.employeeId===r.employeeId&&x.type===type&&active(x)&&String(x.data?.date).slice(0,7)===String(vals.date).slice(0,7)).length;$('[data-form-summary]',view.el).innerHTML=`<div class="quota-summary"><span>Bổ sung chấm công trong tháng ${esc(String(vals.date||'').slice(0,7))}<br><small class="muted">${s.gioi_han_theo_thang_tu_nhien?'Đang áp dụng giới hạn tháng tự nhiên':'Giới hạn tháng tự nhiên đang tắt'}</small></span><strong>${count} / ${s.so_lan_toi_da_moi_thang??3} lần</strong></div>`;}
      if(type==='che-do')$('[data-form-summary]',view.el).innerHTML=`<div class="quota-summary"><span>Số ngày làm theo chế độ</span><strong>${u.number(r.data.days)} ngày</strong></div>`;
    }
    form.el.addEventListener('change',conditional);form.el.addEventListener('input',event=>{if(event.target.type!=='search')conditional();});conditional();
    $('[data-cancel]',view.el).onclick=view.close;$('[data-submit]',view.el).onclick=()=>{const request=gather(),errors=form.validate();if(type==='xin-nghi'&&request.data.part!=='theo-gio'){delete errors.fromTime;delete errors.toTime;}if(type==='checkin-out'){if(request.data.kind==='checkin')delete errors.checkoutTime;if(request.data.kind==='checkout')delete errors.checkinTime;}Object.assign(errors,validate(request,{existing:record&&!copy?record:null}));form.errors(errors);$('[data-general-error]',view.el).textContent=errors._form||(errors.employeeId&&!form.field('employeeId')?errors.employeeId:'');if($('[data-cost-error]',view.el))$('[data-cost-error]',view.el).textContent=errors.costs||'';if(Object.keys(errors).length){const bad=$('.invalid',form.el);bad?.scrollIntoView({block:'center',behavior:'smooth'});return;}const result=saveRequest(request,{files:form.values().attachments});if(result.errors){form.errors(result.errors);$('[data-general-error]',view.el).textContent=Object.values(result.errors).join(' ');return;}view.close();ui.toast('Đã gửi đơn đến người duyệt.');if(location.hash==='#/don-tu/cua-toi')listPage('mine');else H.navigate('don-tu/cua-toi');};
  }
  // Scoped selectors shared by the forms; core uses its own private helpers.
  function $(selector,root=document){return root.querySelector(selector);}function $$(selector,root=document){return Array.from(root.querySelectorAll(selector));}
  function detailDrawer(id){const request=store.get('requests',id);if(!request||!session.canSee(request)){ui.toast('Không tìm thấy đơn hoặc bạn không có quyền xem.','error');return;}
    const r=request,d=r.data||{},type=types[r.type]||{label:r.type},canAct=session.canApprove(r),owner=r.createdBy===session.employeeId||r.employeeId===session.employeeId;
    const view=ui.drawer({title:type.label,subtitle:r.code,footer:`${canAct?`<button class="button success" data-action="da-duyet">${ui.icon('check')}Duyệt</button><button class="button danger" data-action="khong-duyet">Không duyệt</button>`:''}${r.status==='da-duyet'&&session.isHR?'<button class="button danger" data-action="khong-duyet">Thu hồi duyệt</button>':''}${(r.status==='cho-duyet'&&(owner||session.isHR)||r.status==='da-duyet'&&session.isHR)?'<button class="button danger" data-action="huy">Huỷ đơn</button>':''}${canEdit(r)?`<button class="button" data-edit>${ui.icon('edit')}Sửa</button>`:''}<button class="button" data-copy>${ui.icon('copy')}Sao chép</button>`});
    const field=(label,value,full=false)=>`<div class="detail-field${full?' full':''}"><label>${esc(label)}</label><div>${value}</div></div>`;
    let extra='';const schema=fieldsFor(r.type,r.employeeId);schema.forEach(f=>{if(d[f.name]===undefined||d[f.name]===''||r.type==='xin-nghi'&&['fromTime','toTime'].includes(f.name)&&d.part!=='theo-gio')return;let value=d[f.name];if(f.type==='select'){const opts=arr(f.options);value=opts.find(o=>String(o.value)===String(value))?.label||Object.values(store.data.catalogs).flat().find(x=>x.id===value)?.name||value;}if(f.type==='radio')value=arr(f.options).find(o=>o.value===value)?.label||value;if(f.type==='employee')value=person(value)?.name||'—';if(f.type==='date')value=u.date(value);if(f.type==='toggle')value=value?'Có':'Không';if(f.type==='multiselect')value=arr(value).map(v=>arr(f.options).find(o=>String(o.value)===String(v))?.label||v).join(', ');extra+=field(f.label,esc(value));});
    view.body.innerHTML=`<div class="detail-summary"><div class="cell-person">${ui.avatar(r.employeeId,true)}<div><strong>${esc(person(r.employeeId)?.name||'Nhân viên')}</strong><p class="small muted" style="margin:5px 0 0">${esc(person(r.employeeId)?.code)} · ${esc(catalogName('phong_ban',person(r.employeeId)?.departmentId))}</p></div></div>${ui.badge(r.status)}</div>${isClosed(r)?'<div class="info-banner warning">Kỳ đơn đã chốt; các đơn chờ duyệt sẽ được xử lý khi hết thời gian chờ.</div>':''}<div data-detail-tabs></div><div data-detail-info><div class="detail-grid">${field('Thời gian',esc(dateLabel(r)))}${field('Thời lượng',esc(duration(r)))}${field('Người duyệt',esc(person(r.approverId)?.name||'Chưa có'))}${field('Người tạo',esc(person(r.createdBy)?.name||'—'))}${extra}${field('Người theo dõi',esc(arr(r.followerIds).map(id=>person(id)?.name||id).join(', ')||'Không có'))}${field('Ngày tạo',`${u.date(r.createdAt)} ${esc(String(r.createdAt||'').slice(11,16))}`)}${field('Mô tả',esc(r.description||'Không có mô tả').replace(/\n/g,'<br>'),true)}${arr(r.history).some(h=>h.action==='Đính kèm tệp (mô phỏng)')?field('Tệp đính kèm (mô phỏng)',arr(r.history).filter(h=>h.action==='Đính kèm tệp (mô phỏng)').map(h=>`<span class="chip">${esc(h.note)}</span>`).join(' '),true):''}</div>${r.type==='cong-tac'&&arr(d.costs).length?`<hr class="section-divider"><h3>Công tác phí</h3><div class="table-scroll"><table><thead><tr><th>Chi phí</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead><tbody>${d.costs.map(c=>`<tr><td>${esc(catalogName('cong_tac_phi',c.costId))}</td><td>${u.number(c.qty)}</td><td>${u.money(c.amount)}</td><td>${u.money(c.qty*c.amount)}</td></tr>`).join('')}</tbody></table></div><p style="text-align:right"><strong>Tổng: ${u.money(d.costs.reduce((sum,c)=>sum+c.qty*c.amount,0))}</strong></p>`:''}</div><div data-detail-history hidden>${ui.timeline(r.history)}</div>`;
    ui.tabs($('[data-detail-tabs]',view.el),[{id:'info',label:'Thông tin đơn'},{id:'history',label:`Lịch sử xử lý (${arr(r.history).length})`}],id=>{$('[data-detail-info]',view.el).hidden=id!=='info';$('[data-detail-history]',view.el).hidden=id!=='history';},'info');
    $$('[data-action]',view.el).forEach(button=>button.onclick=async()=>{const status=button.dataset.action,approved=r.status==='da-duyet';const result=await ui.confirmDialog({title:status==='da-duyet'?'Duyệt đơn':status==='huy'?'Huỷ đơn':approved?'Thu hồi phê duyệt':'Không duyệt đơn',message:`${r.code} · ${person(r.employeeId)?.name}${approved?' — sẽ hoàn quỹ phép nếu đơn đã trừ phép.':''}`,requireNote:status==='khong-duyet'||approved,confirmLabel:status==='da-duyet'?'Duyệt đơn':status==='huy'?'Huỷ đơn':'Không duyệt',danger:status!=='da-duyet'});if(!result)return;const change=transition(r.id,status,typeof result==='string'?result:'');if(change.error){ui.toast(change.error,'error');return;}view.close();ui.toast('Đã cập nhật trạng thái đơn.');refreshPage();detailDrawer(r.id);});if($('[data-edit]',view.el))$('[data-edit]',view.el).onclick=()=>{view.close();requestForm(r.type,{record:r});};$('[data-copy]',view.el).onclick=()=>{view.close();requestForm(r.type,{record:r,copy:true});};return view;
  }
  function splitRows(requests){return requests.flatMap(r=>{const d=r.data||{},leave=store.catalog('loai_nghi').find(x=>x.id===d.leaveTypeId),s=settings('xin-nghi');if(r.type!=='xin-nghi'||!s.tach_nghi_phep_nghi_bu||!(leave?.useLeaveQuota||/nghi bu|nghi phep/.test(u.fold(leave?.name)))||d.from===d.to)return [r];const all=u.dates(d.from,d.to),actual=s.tinh_cong_theo_ngay_thuc_te&&!s.chan_ngay_chua_phan_ca&&!s.chan_ngay_nghi_tuan_le;const days=actual?all:all.filter(date=>u.isWorkingDay(date));return days.length?days.map((date,i)=>({...r,id:`${r.id}::${date}`,rootId:r.id,displayDay:date,lineNumber:i+1,lineCount:days.length,data:{...d,from:date,to:date,days:i===days.length-1?Math.round((Number(d.days||0)-Math.round(Number(d.days||0)/days.length*10000)/10000*(days.length-1))*10000)/10000:Math.round(Number(d.days||0)/days.length*10000)/10000}})):[r];});}
  function requestColumns(){return [
    {key:'code',label:'Mã đơn',render:r=>`<span style="color:#1463e6;font-weight:500">${esc(r.code)}</span>${r.lineCount?`<small class="muted" style="display:block;margin-top:3px">Dòng ${r.lineNumber}/${r.lineCount} · cùng đơn duyệt</small>`:''}`},
    {key:'type',label:'Loại đơn',value:r=>types[r.type]?.label||r.type,render:r=>`<span class="cell-type">${typeMarker(r.type)}${esc(types[r.type]?.short||r.type)}</span>`},
    {key:'employeeId',label:'Nhân viên',value:r=>person(r.employeeId)?.name||r.employeeId,render:r=>`<div class="cell-person">${ui.avatar(r.employeeId)}<span>${esc(person(r.employeeId)?.name||r.employeeId)}<small>${esc(catalogName('phong_ban',person(r.employeeId)?.departmentId))}</small></span></div>`},
    {key:'date',label:'Thời gian',value:r=>startDate(r),render:r=>`<span style="font-size:12px">${esc(dateLabel(r))}</span>`},
    {key:'duration',label:'Ngày / giờ',value:duration},
    {key:'reason',label:'Lý do',value:r=>catalogName(types[r.type]?.reason||'ly_do_xin_nghi',r.data?.reasonId),render:r=>`<div class="cell-ellipsis" title="${esc(catalogName(types[r.type]?.reason||'ly_do_xin_nghi',r.data?.reasonId))}">${esc(catalogName(types[r.type]?.reason||'ly_do_xin_nghi',r.data?.reasonId))}</div>`},
    {key:'approverId',label:'Người duyệt',value:r=>person(r.approverId)?.name||'Chưa có'},
    {key:'status',label:'Trạng thái',value:r=>({'cho-duyet':'Chờ duyệt','da-duyet':'Đã duyệt','khong-duyet':'Không duyệt',huy:'Đã huỷ'})[r.status]||r.status,render:r=>ui.badge(r.status)},
    {key:'createdAt',label:'Ngày tạo',value:r=>r.createdAt,render:r=>`<span class="muted small">${u.date(r.createdAt)}</span>`}
  ];}
  let tableInstance=null,currentPage='';
  function listPage(scope){
    if(scope==='all'&&!session.isHR){ui.main().innerHTML=ui.empty('Cần quyền HR / Quản trị','Bạn có thể xem Đơn của tôi hoặc Đơn cần duyệt.');return;}
    currentPage=scope;const title={mine:'Đơn của tôi',approval:'Đơn cần duyệt',all:'Tất cả đơn'}[scope]||'Danh sách đơn';const requests=()=>visible().filter(r=>scope==='mine'?r.employeeId===session.employeeId||r.createdBy===session.employeeId:scope==='approval'?session.canApprove(r):true).sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));
    const count=requests().length;ui.main().innerHTML=ui.pageHeader(title,`${count} đơn · Theo dõi yêu cầu và tiến trình phê duyệt.`,`${scope==='all'?`<button class="button" data-close-period>${ui.icon('calendar')}Chốt đơn từ tháng…</button>`:''}<button class="button primary" data-create>${ui.icon('plus')}Tạo đơn</button>`)+(scope==='all'&&closures().length?`<div class="info-banner">${ui.icon('info')}<span>Kỳ đã chốt: ${closures().map(c=>`${esc(c.month)} (xử lý đơn chờ từ ${u.date(c.dueAt)})`).join(' · ')}</span></div>`:'')+'<div data-requests-table></div>';
    tableInstance=ui.dataTable($('[data-requests-table]',ui.main()),{rows:()=>splitRows(requests()),columns:requestColumns(),filename:'aceo-don-tu.csv',searchPlaceholder:'Mã đơn, tên nhân viên…',searchText:r=>[r.code,types[r.type]?.label,person(r.employeeId)?.name,person(r.employeeId)?.code,r.description,catalogName(types[r.type]?.reason||'',r.data?.reasonId)].join(' '),filters:[
      {key:'type',label:'Loại đơn',options:Object.entries(types).map(([value,t])=>({value,label:t.short}))},
      {key:'status',label:'Trạng thái',options:[{value:'cho-duyet',label:'Chờ duyệt'},{value:'da-duyet',label:'Đã duyệt'},{value:'khong-duyet',label:'Không duyệt'},{value:'huy',label:'Đã huỷ'}]},
      {key:'department',label:'Phòng ban',options:options('phong_ban'),test:(r,v)=>person(r.employeeId)?.departmentId===v},
      {key:'from',label:'Từ',type:'date',test:(r,v)=>endDate(r)>=v},
      {key:'to',label:'Đến',type:'date',test:(r,v)=>startDate(r)<=v}
    ],onRow:r=>detailDrawer(r.rootId||r.id)});$('[data-create]',ui.main()).onclick=createChooser;if($('[data-close-period]',ui.main()))$('[data-close-period]',ui.main()).onclick=closePeriodDialog;
  }
  function createChooser(){const items=Object.entries(types).filter(([key])=>enabled(key));const view=ui.modal({title:'Chọn loại đơn',content:`<div class="quick-create" style="grid-template-columns:1fr 1fr">${items.map(([key,t])=>`<a href="#/don-tu/tao-don/${key}">${typeMarker(key)}${esc(t.short)}</a>`).join('')}</div>${!items.length?ui.empty('Tất cả loại đơn đã tắt','HR có thể bật lại tại Cài đặt chung.'):''}`});$$('a',view.el).forEach(a=>a.onclick=()=>{const type=a.hash.split('/').pop();view.close();if(location.hash===a.hash)requestForm(type);});}
  function closePeriodDialog(){if(!session.isHR)return;const view=ui.modal({title:'Chốt đơn từ theo tháng',content:`<div class="info-banner warning">Sau khi chốt, đơn chờ duyệt thuộc tháng này sẽ chuyển sang Không duyệt sau ${other().so_ngay_tu_dong_khong_duyet} ngày. Hệ thống xử lý khi ứng dụng đang mở hoặc được mở lại.</div><div class="field"><label class="field-label" for="close-month">Tháng cần chốt</label><input id="close-month" type="month" value="${u.today().slice(0,7)}"><span class="field-error" data-close-error></span></div>`,footer:'<button class="button" data-cancel>Đóng</button><button class="button primary" data-confirm>Chốt tháng</button>'});$('[data-cancel]',view.el).onclick=view.close;$('[data-confirm]',view.el).onclick=()=>{const month=$('#close-month',view.el).value;if(!/^\d{4}-\d{2}$/.test(month)){$('[data-close-error]',view.el).textContent='Vui lòng chọn tháng cần chốt.';return;}if(closures().some(c=>c.month===month)){$('[data-close-error]',view.el).textContent='Tháng này đã được chốt.';return;}const days=Number(other().so_ngay_tu_dong_khong_duyet||0),now=new Date(),due=new Date(now);due.setDate(due.getDate()+days);store.transaction(()=>{store.saveSetting('donTu.cai-dat-khac.closedPeriods',[...closures(),{month,at:now.toISOString(),dueAt:due.toISOString(),by:session.employeeId,days}]);store.list('requests').filter(r=>startDate(r).slice(0,7)===month).forEach(r=>store.update('requests',r.id,{history:[...arr(r.history),{at:now.toISOString(),by:session.employeeId,action:'Chốt đơn từ',note:`Kỳ ${month}; tự động xử lý đơn chờ duyệt sau ${days} ngày.`}]}));});const processed=processClosures();view.close();listPage('all');ui.toast(`Đã chốt tháng ${month}.${processed?` ${processed} đơn đã chuyển sang Không duyệt.`:''}`);};}
  function overview(){currentPage='overview';tableInstance=null;const rows=visible(),month=u.today().slice(0,7),pending=rows.filter(r=>r.status==='cho-duyet'),approved=rows.filter(r=>r.status==='da-duyet'&&arr(r.history).some(h=>/Duyệt đơn/.test(h.action)&&String(h.at).slice(0,7)===month)||r.status==='da-duyet'&&!arr(r.history).some(h=>/Duyệt đơn/.test(h.action))&&String(r.createdAt).slice(0,7)===month),rejected=rows.filter(r=>r.status==='khong-duyet'),ot=rows.filter(r=>['lam-them','tang-ca'].includes(r.type)&&r.status==='da-duyet'&&String(r.data?.date).slice(0,7)===month).reduce((sum,r)=>sum+Number(r.data?.hours||0),0),mine=rows.filter(r=>session.canApprove(r));
    const stats=[{label:'Đơn đang chờ duyệt',value:pending.length,note:'Cần được xử lý',icon:'clock',tone:'#E59C00',tint:'#FFF6DF'},{label:'Đã duyệt tháng này',value:approved.length,note:`Tháng ${month.split('-').reverse().join('/')}`,icon:'check',tone:'#16A06B',tint:'#E8F8F1'},{label:'Đơn không được duyệt',value:rejected.length,note:'Trong phạm vi bạn được xem',icon:'file',tone:'#E5484D',tint:'#FFF0F0'},{label:'Giờ OT đã duyệt tháng',value:u.number(ot),note:'Gồm làm thêm và tăng ca',icon:'briefcase',tone:'#7C50D9',tint:'#F2EDFC'}];
    const counts=Object.keys(types).map(type=>({type,count:rows.filter(r=>r.type===type&&String(r.createdAt).slice(0,7)===month).length})),max=Math.max(1,...counts.map(x=>x.count));
    ui.main().innerHTML=ui.pageHeader('Tổng quan đơn từ',`Xin chào ${session.employee.name.split(' ').slice(-2).join(' ')}. Cùng xử lý công việc hôm nay.`,`<span class="prototype-tag">DỮ LIỆU CHẠY THỬ</span><button class="button primary" data-create>${ui.icon('plus')}Tạo đơn mới</button>`)+`<div class="stats-grid">${stats.map(s=>`<div class="panel stat-card"><span class="stat-icon" style="--tone:${s.tone};--tint:${s.tint}">${ui.icon(s.icon)}</span><div><div class="stat-label">${s.label}</div><div class="stat-value">${s.value}</div><div class="stat-note">${s.note}</div></div></div>`).join('')}</div><div class="overview-grid"><section class="panel panel-pad"><div class="panel-title"><h2>Đơn từ theo loại</h2><small>Tháng ${month.split('-').reverse().join('/')}</small></div><div class="chart">${counts.map(c=>`<div class="chart-column"><div class="bar" style="height:${Math.max(2,c.count/max*135)}px" title="${esc(types[c.type].label)}: ${c.count} đơn"><span>${c.count}</span></div><div class="chart-label">${esc(types[c.type].short)}</div></div>`).join('')}</div><div class="small muted" style="margin-top:15px">${rows.filter(r=>String(r.createdAt).slice(0,7)===month).length} đơn được tạo trong tháng · tất cả trạng thái</div></section><section class="panel panel-pad"><div class="panel-title"><h2>Tạo đơn nhanh</h2>${ui.icon('plus')}</div><div class="quick-create">${Object.entries(types).filter(([key])=>enabled(key)).slice(0,6).map(([key,t])=>`<a href="#/don-tu/tao-don/${key}">${typeMarker(key)}${esc(t.short)}</a>`).join('')}</div><p class="small muted" style="margin:16px 0 0">Gửi yêu cầu, theo dõi và nhận phê duyệt trong cùng một không gian.</p></section></div><div class="panel-title" style="margin:24px 0 14px"><h2>Đơn chờ tôi duyệt <span class="badge cho-duyet">${mine.length}</span></h2><a class="small" href="#/don-tu/can-duyet">Xem tất cả</a></div><div data-overview-requests></div>`;
    tableInstance=ui.dataTable($('[data-overview-requests]',ui.main()),{rows:()=>visible().filter(r=>session.canApprove(r)),columns:requestColumns().filter(c=>!['reason','createdAt'].includes(c.key)),filters:[],pageSize:10,onRow:r=>detailDrawer(r.id)});$('[data-create]',ui.main()).onclick=createChooser;
  }
  function refreshPage(){if(currentPage==='overview')overview();else if(['mine','approval','all'].includes(currentPage)&&tableInstance)tableInstance.refresh();H.refresh();}
  const catalogFields={
    loai_nghi:[{name:'paid',label:'Nghỉ có lương',type:'toggle',default:true},{name:'useLeaveQuota',label:'Sử dụng quỹ phép năm',type:'toggle',default:false}],
    ca_lam_viec:[{name:'start',label:'Giờ vào ca',type:'time',required:true,default:'08:00'},{name:'end',label:'Giờ kết thúc',type:'time',required:true,default:'17:30'},{name:'breakStart',label:'Nghỉ giữa ca từ',type:'time',default:'12:00'},{name:'breakEnd',label:'Nghỉ giữa ca đến',type:'time',default:'13:30'},{name:'workDays',label:'Số công',type:'number',min:0,max:2,default:1}],
    ly_do_lam_them:[{name:'requireCheck',label:'Yêu cầu chốt vân tay',type:'select',required:true,default:'khong',options:[{value:'co',label:'Có'},{value:'khong',label:'Không'}]}],
    cong_tac_phi:[{name:'amount',label:'Đơn giá (VNĐ)',type:'money',min:0,required:true,default:0},{name:'unit',label:'Đơn vị tính',type:'select',required:true,default:'ngày',options:['ngày','chuyến','km']}]
  };
  const catalogColumns={
    loai_nghi:[{key:'paid',label:'Có lương',value:r=>r.paid?'Có':'Không'},{key:'useLeaveQuota',label:'Trừ quỹ phép',value:r=>r.useLeaveQuota?'Có':'Không'}],
    ca_lam_viec:[{key:'start',label:'Giờ vào'},{key:'end',label:'Giờ ra'},{key:'breakStart',label:'Nghỉ từ'},{key:'breakEnd',label:'Nghỉ đến'},{key:'workDays',label:'Số công'}],
    ly_do_lam_them:[{key:'requireCheck',label:'Yêu cầu chốt',value:r=>r.requireCheck==='co'?'Có':'Không'}],
    cong_tac_phi:[{key:'amount',label:'Đơn giá',value:r=>u.money(r.amount)},{key:'unit',label:'Đơn vị tính'}]
  };
  function settingsRoute(id){const type=id.replace(/^don-/,'');if(!definitions[type]){ui.main().innerHTML=ui.empty('Không tìm thấy cấu hình');return;}currentPage='settings';tableInstance=null;ui.settingsPage({title:type==='cai-dat-khac'?'Cài đặt khác':types[type]?.label||type,path:`donTu.${type}`,items:definitions[type]});}
  H.donTu={types,definitions,settings,normalizeData,validate,saveRequest,transition,processClosures,canProxy,shiftFor,splitRows,requestForm,detailDrawer,periodKey};
  H.registerModule({id:'don-tu',label:'Đơn từ',icon:'file',color:'#1463E6',nav:()=>[
    {label:'Tổng quan',icon:'grid',path:'don-tu/tong-quan'},
    {label:'Đơn của tôi',icon:'user',path:'don-tu/cua-toi'},
    {label:'Đơn cần duyệt',icon:'check',path:'don-tu/can-duyet',count:()=>store.list('requests').filter(r=>session.canApprove(r)).length||''},
    {label:'Tất cả đơn',icon:'file',path:'don-tu/tat-ca',hrOnly:true},
    {label:'Tạo đơn',icon:'plus',children:Object.entries(types).filter(([key])=>enabled(key)).map(([key,t])=>({label:t.label,path:`don-tu/tao-don/${key}`,marker:typeMarker(key)}))},
    {label:'Danh mục',icon:'box',hrOnly:true,children:Object.entries(catalogs).map(([key,label])=>({label,path:`don-tu/danh-muc/${key.replace(/_/g,'-')}`}))},
    {label:'Cài đặt chung',icon:'settings',hrOnly:true,children:[...Object.entries(types).map(([key,t])=>({label:t.label,path:`don-tu/cai-dat/don-${key}`})),{label:'Cài đặt khác',path:'don-tu/cai-dat/cai-dat-khac'}]}
  ],routes:{
    'tong-quan':overview,'cua-toi':()=>listPage('mine'),'don-cua-toi':()=>listPage('mine'),'can-duyet':()=>listPage('approval'),'don-can-duyet':()=>listPage('approval'),'tat-ca':()=>listPage('all'),
    'tao-don/:type':({params})=>{overview();requestForm(params.type.replace(/^don-/,''));},
    'chi-tiet/:id':({params})=>{listPage('mine');detailDrawer(params.id);},
    'danh-muc/:key':({params})=>{currentPage='catalog';tableInstance=null;const key=params.key.replace(/-/g,'_');if(!catalogs[key]){ui.main().innerHTML=ui.empty('Danh mục không tồn tại');return;}ui.catalogPage(key,catalogColumns[key]||[],catalogFields[key]||[]);},
    'cai-dat/:type':({params})=>settingsRoute(params.type)
  }});
  processClosures();
  if(typeof document!=='undefined')setInterval(()=>{if(processClosures())refreshPage();},60000);
})(window);
