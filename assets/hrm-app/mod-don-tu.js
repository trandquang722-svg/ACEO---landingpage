/** Đơn từ: schemas copied from the legacy definitions at implementation time; no runtime dependency.
 * Public HRM.donTu: validate(request,{today?,existing?,checkPermission?}), normalizeData, saveRequest,
 * transition(id,status,note,opts?), processClosures(now?), settings(type), definitions, types,
 * workflowFor(type), buildApprovalSteps(request,creatorId?), saveWorkflow(type,workflow).
 * settings path: donTu.<type>.<original_setting_key>; other settings: donTu.cai-dat-khac; workflows: donTu.workflows.<type>.
 */
(function (window) {
  'use strict';
  const H = window.HRM;
  if (!H) return;
  const { store, ui, util: u, session } = H;
  const { esc, arr, clone } = u;

  const definitions = {
    'xin-nghi': [
      { key: 'su_dung_don_xin_nghi', label: 'Sử dụng đơn xin nghỉ', control: 'toggle', default: true, description: 'Hãy tắt nó nếu công ty bạn không sử dụng đơn này.' },
      { key: 'cho_phep_nghi_theo_gio', label: 'Cho phép xin nghỉ theo giờ', control: 'toggle', default: false, description: 'Khi bật cài đặt này, hệ thống sẽ cho phép người dùng tạo đơn xin nghỉ theo giờ thay vì chọn nửa ca đầu, nửa ca sau.', dependsOn: 'su_dung_don_xin_nghi' },
      { key: 'chan_ngay_chua_phan_ca', label: 'Không cho phép tạo đơn xin nghỉ vào ngày chưa phân ca', control: 'toggle', default: false, description: 'Khi bật tùy chọn này, người dùng sẽ không thể tạo đơn xin nghỉ có thời gian nghỉ rơi vào ngày chưa được phân ca. Đồng thời, cài đặt "Công đơn xin nghỉ tính theo ngày thực tế, không theo phân ca" sẽ bị vô hiệu hóa.', dependsOn: 'su_dung_don_xin_nghi' },
      { key: 'chan_ngay_nghi_tuan_le', label: 'Không cho phép tạo đơn xin nghỉ vào ngày nghỉ tuần hoặc nghỉ lễ', control: 'toggle', default: false, description: 'Khi bật tùy chọn này, người dùng sẽ không thể tạo đơn xin nghỉ có thời gian nghỉ rơi vào ngày nghỉ tuần hoặc ngày nghỉ lễ. Đồng thời, cài đặt "Công đơn xin nghỉ tính theo ngày thực tế, không theo phân ca" sẽ bị vô hiệu hóa.', dependsOn: 'su_dung_don_xin_nghi' },
      { key: 'tinh_cong_theo_ngay_thuc_te', label: 'Công đơn xin nghỉ tính theo ngày thực tế, không theo phân ca', control: 'toggle', default: false, description: 'Khi bật và có hiệu lực, tính công nghỉ theo các ngày thực tế trong khoảng nghỉ thay cho căn cứ phân ca.', dependsOn: 'su_dung_don_xin_nghi' },
      { key: 'tach_nghi_phep_nghi_bu', label: 'Tách đơn nghỉ phép, nghỉ bù khi tạo nhiều ngày', control: 'toggle', default: false, description: 'Khi bật cài đặt này, đối với đơn nghỉ phép, nghỉ bù nhiều ngày liên tiếp hệ thống sẽ tách ra mỗi ngày 1 dòng để hiển thị dữ liệu nghỉ phép, nghỉ bù theo đúng tháng tương ứng.', dependsOn: 'su_dung_don_xin_nghi' },
      { key: 'so_ngay_toi_thieu', label: 'Số ngày tối thiểu tính đến thời điểm nghỉ, nhân viên có thể làm đơn', control: 'number', default: 0, placeholder: 'Số ngày tối thiểu', description: 'Số ngày phải báo trước so với ngày bắt đầu; giá trị 0 không yêu cầu báo trước.', example: 'Nếu bạn cài đặt số ngày là 2, nhân sự muốn xin nghỉ từ ngày 04/07/2020 thì nhân sự đó phải tạo đơn trước 2 ngày là ngày 02/07/2020.', dependsOn: 'su_dung_don_xin_nghi', unit: 'ngày' },
      { key: 'so_ngay_toi_da', label: 'Số ngày tối đa tính từ thời điểm nghỉ, nhân viên được phép làm đơn', control: 'number', default: 0, placeholder: 'Số ngày tối đa', description: 'Số ngày được tạo muộn tính từ ngày bắt đầu; giá trị 0 không cho tạo đơn có ngày bắt đầu trong quá khứ.', example: 'Nếu bạn cài đặt số ngày là 2, nhân sự muốn xin nghỉ từ ngày 04/07/2020 thì nhân sự đó chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020.', dependsOn: 'su_dung_don_xin_nghi', unit: 'ngày' },
      { key: 'bat_buoc_mo_ta', label: 'Mô tả đơn xin nghỉ khi tạo đơn', control: 'toggle', default: false, description: 'Khi bật cài đặt này, nhân sự tạo đơn cần phải nhập nội dung mô tả thì hệ thống mới ghi nhận tạo mới thành công.', dependsOn: 'su_dung_don_xin_nghi' },
      { key: 'ly_do_xin_nghi', label: 'Lý do xin nghỉ', control: 'link', default: '', description: 'Mở danh mục để quản lý giá trị được chọn trên đơn. Chỉ giá trị đang sử dụng được chọn khi tạo mới.', dependsOn: 'su_dung_don_xin_nghi', target: 'don-tu/cai-dat/danh-muc/ly-do-xin-nghi' }
    ],
    'vang-mat': [
      { key: 'su_dung_don_vang_mat', label: 'Sử dụng đơn vắng mặt', control: 'toggle', default: true, description: 'Hãy tắt nó nếu công ty bạn không sử dụng đơn này.' },
      { key: 'so_ngay_toi_thieu', label: 'Số ngày tối thiểu tính đến thời điểm vắng mặt, nhân viên có thể làm đơn', control: 'number', default: 0, placeholder: 'Số ngày tối thiểu', description: 'Số ngày phải báo trước so với ngày bắt đầu; 0 không yêu cầu báo trước.', example: 'Nếu cài đặt 2 ngày, nhân sự vắng mặt từ ngày 04/07/2020 phải tạo đơn trước 2 ngày là ngày 02/07/2020.', dependsOn: 'su_dung_don_vang_mat', unit: 'ngày' },
      { key: 'so_ngay_toi_da', label: 'Số ngày tối đa tính từ thời điểm vắng mặt, nhân viên được phép làm đơn', control: 'number', default: 0, placeholder: 'Số ngày tối đa', description: 'Số ngày được tạo muộn tính từ ngày bắt đầu; 0 không cho tạo đơn trong quá khứ.', example: 'Nếu cài đặt 2 ngày, nhân sự vắng mặt từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020.', dependsOn: 'su_dung_don_vang_mat', unit: 'ngày' },
      { key: 'bat_buoc_mo_ta', label: 'Mô tả đơn vắng mặt khi tạo đơn', control: 'toggle', default: false, description: 'Khi bật, người tạo phải nhập mô tả đơn vắng mặt để lưu hoặc gửi đơn thành công.', dependsOn: 'su_dung_don_vang_mat' },
      { key: 'tinh_muon_som_theo_cham_cong_that', label: 'Tính đi muộn, về sớm theo giờ chấm công thật với đơn vắng mặt yêu cầu chốt', control: 'toggle', default: false, description: 'Khi bật, với đơn yêu cầu chốt, chốt ra trước đơn chỉ lấy chốt trước giờ kết thúc đơn; chốt vào sau đơn chỉ lấy chốt sau giờ bắt đầu đơn.', example: 'Đơn 09:00-09:30, chấm ra 08:58 tính về sớm 2 phút, chấm vào 09:32 tính đi muộn 2 phút.', dependsOn: 'su_dung_don_vang_mat' },
      { key: 'ly_do_vang_mat', label: 'Lý do vắng mặt', control: 'link', default: '', description: 'Mở danh mục để quản lý giá trị được chọn trên đơn.', dependsOn: 'su_dung_don_vang_mat', target: 'don-tu/cai-dat/danh-muc/ly-do-vang-mat' }
    ],
    'lam-them': [
      { key: 'su_dung_don_lam_them', label: 'Sử dụng đơn làm thêm', control: 'toggle', default: true, description: 'Hãy tắt nó nếu công ty bạn không sử dụng đơn này.' },
      { key: 'so_ngay_toi_thieu', label: 'Số ngày tối thiểu tính đến thời điểm làm thêm, nhân viên có thể làm đơn', control: 'number', default: 0, placeholder: 'Số ngày tối thiểu', description: 'Số ngày phải báo trước so với ngày bắt đầu; 0 không yêu cầu báo trước.', example: 'Nếu cài đặt 2 ngày, nhân sự làm thêm từ ngày 04/07/2020 phải tạo đơn trước 2 ngày là ngày 02/07/2020.', dependsOn: 'su_dung_don_lam_them', unit: 'ngày' },
      { key: 'so_ngay_toi_da', label: 'Số ngày tối đa tính từ thời điểm làm thêm, nhân viên được phép làm đơn', control: 'number', default: 0, placeholder: 'Số ngày tối đa', description: 'Số ngày được tạo muộn tính từ ngày bắt đầu; 0 không cho tạo đơn trong quá khứ.', example: 'Nếu cài đặt 2 ngày, nhân sự làm thêm từ ngày 04/07/2020 chỉ có thể tạo đơn muộn nhất là ngày 06/07/2020.', dependsOn: 'su_dung_don_lam_them', unit: 'ngày' },
      { key: 'bat_buoc_mo_ta', label: 'Mô tả đơn làm thêm khi tạo đơn', control: 'toggle', default: false, description: 'Khi bật, người tạo phải nhập mô tả đơn làm thêm để lưu hoặc gửi đơn thành công.', dependsOn: 'su_dung_don_lam_them' },
      { key: 'bat_buoc_ly_do_tung_khoang', label: 'Bắt buộc chọn lý do khi tạo đơn làm thêm', control: 'toggle', default: false, description: 'Khi bật, từng khoảng thời gian làm thêm phải có lý do từ danh mục đang sử dụng.', dependsOn: 'su_dung_don_lam_them' },
      { key: 'che_do_chot', label: 'Đơn làm thêm yêu cầu chốt', control: 'select', default: 'Không cần chốt vân tay', description: 'Xác định giá trị mặc định và quyền thay đổi trường Chốt khi tạo mới.', options: ['Có chốt vân tay', 'Không cần chốt vân tay', 'Chốt bắt buộc phải có', 'Chốt không bắt buộc có', 'Chốt vân tay theo lý do làm thêm'], dependsOn: 'su_dung_don_lam_them' },
      { key: 'gio_lam_them_toi_da', label: 'Số giờ tối đa nhân viên được phép làm thêm', control: 'matrix', default: [{ pham_vi: 'Toàn hệ thống', ngay: 0, tuan: 0, thang: 0, nam: 300 }, { pham_vi: 'Phòng ban mẫu', ngay: 4, tuan: 0, thang: 30, nam: 300 }], description: 'Đặt hạn mức giờ theo ngày, tuần, tháng, năm cho toàn hệ thống hoặc từng phòng ban.', dependsOn: 'su_dung_don_lam_them', unit: 'giờ' },
      { key: 'cong_don_gio_tang_ca', label: 'Cho phép cộng dồn giờ tăng ca vào giới hạn làm thêm', control: 'toggle', default: false, description: 'Khi bật, giờ tăng ca được cộng vào tổng giờ đối chiếu với hạn mức làm thêm.', dependsOn: 'su_dung_don_lam_them' },
      { key: 'ly_do_lam_them', label: 'Lý do làm thêm', control: 'link', default: '', description: 'Mở danh mục để quản lý lý do và cấu hình chốt vân tay theo lý do.', dependsOn: 'su_dung_don_lam_them', target: 'don-tu/cai-dat/danh-muc/ly-do-lam-them' }
    ],
    'checkin-out': [
      { key: 'su_dung_don_checkin_out', label: 'Sử dụng đơn check in/out', control: 'toggle', default: true, description: 'Hãy tắt nó nếu công ty bạn không sử dụng đơn này.' },
      { key: 'so_ngay_toi_da', label: 'Số ngày tối đa tính từ thời điểm quên checkin/out, nhân viên được phép làm đơn', control: 'number', default: 30, placeholder: 'Số ngày tối đa', description: 'Giới hạn thời gian nộp bổ sung từ ngày quên checkin/out.', example: 'Nếu cài đặt số ngày là 3, nhân sự muốn tạo đơn checkin/out vào ngày 01/07/2020 phải tạo đơn trước ngày 04/07/2020.', dependsOn: 'su_dung_don_checkin_out', unit: 'ngày' },
      { key: 'bat_buoc_mo_ta', label: 'Mô tả đơn check in/out', control: 'toggle', default: false, description: 'Khi bật, người tạo phải nhập mô tả đơn checkin/out để lưu hoặc gửi đơn thành công.', dependsOn: 'su_dung_don_checkin_out' },
      { key: 'gioi_han_theo_thang_tu_nhien', label: 'Cho phép giới hạn số lần tạo đơn check in/out theo chu kỳ tháng tự nhiên', control: 'toggle', default: false, description: 'Khi bật, dùng chu kỳ từ ngày 01 đến ngày cuối tháng để tính số lần giới hạn.', dependsOn: 'su_dung_don_checkin_out' },
      { key: 'so_lan_toi_da_moi_thang', label: 'Số lần tối đa mỗi tháng', control: 'number', default: 3, placeholder: 'Số lần tối đa', description: 'Đếm đơn chờ duyệt và đã duyệt theo tháng tự nhiên của ngày cần bổ sung chấm công. Giá trị 0 không giới hạn.', example: 'Hạn mức 3: từ đơn thứ 4 trong cùng tháng, hệ thống sẽ chặn lưu.', dependsOn: 'su_dung_don_checkin_out' },
      { key: 'ly_do_checkin_out', label: 'Lý do checkin/out', control: 'link', default: '', description: 'Mở danh mục để quản lý giá trị được chọn trên đơn.', dependsOn: 'su_dung_don_checkin_out', target: 'don-tu/cai-dat/danh-muc/ly-do-checkin-out' }
    ],
    'doi-ca': [
      { key: 'su_dung_don_doi_ca', label: 'Sử dụng đơn đổi ca', control: 'toggle', default: true, description: 'Hãy tắt nó nếu công ty bạn không sử dụng đơn này.' },
      { key: 'so_ngay_toi_thieu', label: 'Số ngày tối thiểu tính đến thời điểm đổi ca, nhân viên có thể làm đơn', control: 'number', default: 0, placeholder: 'Số ngày tối thiểu', description: 'Số ngày phải báo trước so với ngày đổi ca; 0 không yêu cầu báo trước.', dependsOn: 'su_dung_don_doi_ca', unit: 'ngày' },
      { key: 'so_ngay_toi_da', label: 'Số ngày tối đa tính từ thời điểm đổi ca, nhân viên được phép làm đơn', control: 'number', default: 2, placeholder: 'Số ngày tối đa', description: 'Số ngày được tạo muộn tính từ ngày đổi ca.', dependsOn: 'su_dung_don_doi_ca', unit: 'ngày' },
      { key: 'bat_buoc_mo_ta', label: 'Mô tả đơn đổi ca khi tạo đơn', control: 'toggle', default: false, description: 'Khi bật, người tạo phải nhập mô tả đơn đổi ca để gửi đơn thành công.', dependsOn: 'su_dung_don_doi_ca' }
    ],
    'tang-ca': [
      { key: 'su_dung_don_tang_ca', label: 'Sử dụng đơn tăng ca', control: 'toggle', default: true, description: 'Hãy tắt nó nếu công ty bạn không sử dụng đơn này.' },
      { key: 'so_ngay_toi_thieu', label: 'Số ngày tối thiểu tính đến thời điểm tăng ca, nhân viên có thể làm đơn', control: 'number', default: 0, placeholder: 'Số ngày tối thiểu', description: 'Số ngày phải báo trước so với ngày tăng ca; 0 không yêu cầu báo trước.', dependsOn: 'su_dung_don_tang_ca', unit: 'ngày' },
      { key: 'so_ngay_toi_da', label: 'Số ngày tối đa tính từ thời điểm tăng ca, nhân viên được phép làm đơn', control: 'number', default: 0, placeholder: 'Số ngày tối đa', description: 'Số ngày được tạo muộn tính từ ngày tăng ca.', dependsOn: 'su_dung_don_tang_ca', unit: 'ngày' },
      { key: 'bat_buoc_mo_ta', label: 'Mô tả đơn tăng ca khi tạo đơn', control: 'toggle', default: false, description: 'Khi bật, người tạo phải nhập mô tả đơn tăng ca để gửi đơn thành công.', dependsOn: 'su_dung_don_tang_ca' },
      { key: 'che_do_chot', label: 'Đơn tăng ca yêu cầu chốt', control: 'select', default: 'Không cần chốt vân tay', description: 'Thiết lập mặc định yêu cầu chốt và trường hợp không cho người tạo thay đổi.', options: ['Không cần chốt vân tay', 'Yêu cầu chốt vân tay', 'Yêu cầu chốt bắt buộc'], dependsOn: 'su_dung_don_tang_ca' }
    ],
    'dang-ky-ca': [
      { key: 'su_dung_don_dang_ky_ca', label: 'Sử dụng đơn đăng ký ca', control: 'toggle', default: true, description: 'Hãy tắt nó nếu công ty bạn không sử dụng đơn này.' },
      { key: 'so_ngay_toi_thieu', label: 'Số ngày tối thiểu tính đến thời điểm đăng ký ca, nhân viên có thể làm đơn', control: 'number', default: 0, placeholder: 'Số ngày tối thiểu', description: 'Số ngày phải báo trước so với ngày bắt đầu ca; 0 không yêu cầu báo trước.', dependsOn: 'su_dung_don_dang_ky_ca', unit: 'ngày' },
      { key: 'so_ngay_toi_da', label: 'Số ngày tối đa tính từ thời điểm đăng ký ca, nhân viên được phép làm đơn', control: 'number', default: 0, placeholder: 'Số ngày tối đa', description: 'Số ngày được tạo muộn tính từ ngày bắt đầu ca.', dependsOn: 'su_dung_don_dang_ky_ca', unit: 'ngày' },
      { key: 'bat_buoc_mo_ta', label: 'Mô tả đơn đăng ký ca khi tạo đơn', control: 'toggle', default: false, description: 'Khi bật, người tạo phải nhập mô tả đơn đăng ký ca để gửi đơn thành công.', dependsOn: 'su_dung_don_dang_ky_ca' }
    ],
    'cong-tac': [
      { key: 'su_dung_don_cong_tac', label: 'Sử dụng đơn công tác', control: 'toggle', default: true, description: 'Hãy tắt nó nếu công ty bạn không sử dụng đơn này.' },
      { key: 'so_ngay_toi_thieu', label: 'Số ngày tối thiểu tính đến thời điểm công tác, nhân viên có thể làm đơn', control: 'number', default: 0, placeholder: 'Số ngày tối thiểu', description: 'Số ngày phải báo trước so với ngày bắt đầu công tác.', dependsOn: 'su_dung_don_cong_tac', unit: 'ngày' },
      { key: 'so_ngay_toi_da', label: 'Số ngày tối đa tính từ thời điểm công tác, nhân viên được phép làm đơn', control: 'number', default: 0, placeholder: 'Số ngày tối đa', description: 'Số ngày được tạo muộn tính từ ngày bắt đầu công tác.', dependsOn: 'su_dung_don_cong_tac', unit: 'ngày' },
      { key: 'bat_buoc_mo_ta', label: 'Mô tả đơn công tác khi tạo đơn', control: 'toggle', default: false, description: 'Khi bật, người tạo phải nhập mô tả đơn công tác để gửi đơn thành công.', dependsOn: 'su_dung_don_cong_tac' },
      { key: 'ly_do_cong_tac', label: 'Lý do công tác', control: 'link', default: '', description: 'Mở danh mục để quản lý lý do công tác.', dependsOn: 'su_dung_don_cong_tac', target: 'don-tu/cai-dat/danh-muc/ly-do-cong-tac' },
      { key: 'cong_tac_phi', label: 'Công tác phí', control: 'link', default: '', description: 'Mở danh mục để quản lý định mức công tác phí.', dependsOn: 'su_dung_don_cong_tac', target: 'don-tu/cai-dat/danh-muc/cong-tac-phi' },
      { key: 'phuong_tien_cong_tac', label: 'Phương tiện công tác', control: 'link', default: '', description: 'Mở danh mục để quản lý phương tiện công tác.', dependsOn: 'su_dung_don_cong_tac', target: 'don-tu/cai-dat/danh-muc/phuong-tien-cong-tac' }
    ],
    'che-do': [
      { key: 'su_dung_don_che_do', label: 'Sử dụng đơn theo chế độ', control: 'toggle', default: true, description: 'Hãy tắt nó nếu công ty bạn không sử dụng đơn này.' },
      { key: 'so_ngay_toi_thieu', label: 'Số ngày tối thiểu tính đến thời điểm nghỉ chế độ, nhân viên có thể làm đơn', control: 'number', default: 0, placeholder: 'Số ngày tối thiểu', description: 'Số ngày phải báo trước so với ngày bắt đầu nghỉ chế độ.', dependsOn: 'su_dung_don_che_do', unit: 'ngày' },
      { key: 'so_ngay_toi_da', label: 'Số ngày tối đa tính từ thời điểm nghỉ chế độ, nhân viên được phép làm đơn', control: 'number', default: 0, placeholder: 'Số ngày tối đa', description: 'Số ngày được tạo muộn tính từ ngày bắt đầu nghỉ chế độ.', dependsOn: 'su_dung_don_che_do', unit: 'ngày' },
      { key: 'bat_buoc_mo_ta', label: 'Mô tả đơn chế độ khi tạo đơn', control: 'toggle', default: false, description: 'Khi bật, người tạo phải nhập mô tả đơn theo chế độ để gửi đơn thành công.', dependsOn: 'su_dung_don_che_do' },
      { key: 'ly_do_che_do', label: 'Lý do đơn theo chế độ', control: 'link', default: '', description: 'Mở danh mục để quản lý lý do đơn theo chế độ.', dependsOn: 'su_dung_don_che_do', target: 'don-tu/cai-dat/danh-muc/ly-do-che-do' }
    ],
    'thoi-viec': [
      { key: 'su_dung_don_thoi_viec', label: 'Sử dụng đơn thôi việc', control: 'toggle', default: true, description: 'Hãy tắt nó nếu công ty bạn không sử dụng đơn này.' },
      { key: 'ly_do_thoi_viec', label: 'Lý do đơn thôi việc', control: 'link', default: '', description: 'Mở danh mục để quản lý lý do thôi việc.', dependsOn: 'su_dung_don_thoi_viec', target: 'don-tu/cai-dat/danh-muc/ly-do-thoi-viec' },
      { key: 'so_ngay_toi_thieu', label: 'Số ngày tối thiểu tính đến thời điểm thôi việc, nhân viên có thể làm đơn', control: 'number', default: 0, placeholder: 'Số ngày tối thiểu', description: 'Số ngày phải báo trước so với ngày thôi việc.', example: 'Nếu cài đặt số ngày là 30, nhân sự muốn thôi việc từ ngày 31/07/2020 phải tạo đơn trước 30 ngày là ngày 01/07/2020.', dependsOn: 'su_dung_don_thoi_viec', unit: 'ngày' },
      { key: 'so_ngay_toi_da', label: 'Số ngày tối đa tính từ thời điểm thôi việc, nhân viên được phép làm đơn', control: 'number', default: 0, placeholder: 'Số ngày tối đa', description: 'Số ngày được tạo muộn tính từ ngày thôi việc; 0 để không cho tạo đơn trước hôm nay.', dependsOn: 'su_dung_don_thoi_viec', unit: 'ngày' },
      { key: 'bat_buoc_mo_ta', label: 'Mô tả đơn thôi việc khi tạo đơn', control: 'toggle', default: false, description: 'Khi bật, người tạo phải nhập mô tả đơn thôi việc để gửi đơn thành công.', dependsOn: 'su_dung_don_thoi_viec' }
    ],
    'tam-ung': [
      { key: 'su_dung_don_tam_ung', label: 'Sử dụng đơn tạm ứng lương', control: 'toggle', default: true, description: 'Đơn đã duyệt tự vào cột Tạm ứng của bảng lương tháng được chọn để khấu trừ.' },
      { key: 'ty_le_toi_da', label: 'Mức tạm ứng tối đa so với lương cơ bản', control: 'number', default: 50, placeholder: 'Phần trăm', description: 'Ví dụ 50: được tạm ứng tối đa 50% lương cơ bản theo hợp đồng đang hiệu lực.', dependsOn: 'su_dung_don_tam_ung', unit: '%' },
      { key: 'so_lan_toi_da_moi_thang', label: 'Số lần tạm ứng tối đa mỗi tháng lương', control: 'number', default: 1, placeholder: 'Số lần', description: 'Đếm đơn chờ duyệt và đã duyệt khấu trừ cùng một tháng lương.', dependsOn: 'su_dung_don_tam_ung' },
      { key: 'bat_buoc_mo_ta', label: 'Mô tả đơn tạm ứng khi tạo đơn', control: 'toggle', default: true, description: 'Khi bật, người tạo phải nêu lý do tạm ứng.', dependsOn: 'su_dung_don_tam_ung' }
    ],
    'cai-dat-khac': [
      { key: 'so_ngay_tu_dong_khong_duyet', label: 'Thời gian để hệ thống tự động chuyển đơn chờ duyệt sang không duyệt sau khi chốt đơn từ', control: 'number', default: 3, placeholder: 'Số ngày chờ xử lý', description: 'Tuỳ chỉnh thời gian tự chuyển đơn còn Chờ duyệt sang Không duyệt, tính từ lúc chốt đơn từ.', unit: 'ngày' },
      { key: 'chan_sua_qua_han_tao', label: 'Không cho phép người dùng sửa đơn khi đã quá thời gian tạo đơn', control: 'toggle', default: false, description: 'Khi bật, chặn sửa nếu thời điểm sửa nằm ngoài khung được phép tạo của loại đơn tương ứng.' },
      { key: 'nguoi_duoc_phep_tao_ho', label: 'Người được phép tạo hộ đơn từ', control: 'multiselect', default: [], description: 'Chọn nhân sự được tạo đơn thay người khác. Để trống thì dùng quyền quản lý và HR mặc định.', options: ['Tất cả nhân sự'] }
    ]
  };

  const types = {
    'xin-nghi': { label: 'Đơn xin nghỉ', short: 'Xin nghỉ', mark: 'NP', color: 'var(--aceo-brand)', reason: 'ly_do_xin_nghi' },
    'vang-mat': { label: 'Đơn vắng mặt', short: 'Vắng mặt', mark: 'VM', color: 'var(--aceo-warning)', reason: 'ly_do_vang_mat' },
    'lam-them': { label: 'Đơn làm thêm (OT)', short: 'Làm thêm', mark: 'OT', color: 'var(--aceo-purple)', reason: 'ly_do_lam_them' },
    'checkin-out': { label: 'Đơn bổ sung, giải trình chấm công', short: 'Giải trình công', mark: 'CC', color: 'var(--aceo-brand)', reason: 'ly_do_checkin_out' },
    'doi-ca': { label: 'Đơn đổi ca', short: 'Đổi ca', mark: 'ĐC', color: 'var(--aceo-warning)' },
    'tang-ca': { label: 'Đơn tăng ca', short: 'Tăng ca', mark: 'TC', color: 'var(--aceo-brand)', reason: 'ly_do_lam_them' },
    'dang-ky-ca': { label: 'Đơn đăng ký ca', short: 'Đăng ký ca', mark: 'CA', color: 'var(--aceo-success)' },
    'cong-tac': { label: 'Đơn công tác', short: 'Công tác', mark: 'CT', color: 'var(--aceo-brand)', reason: 'ly_do_cong_tac' },
    'che-do': { label: 'Đơn làm theo chế độ', short: 'Theo chế độ', mark: 'CĐ', color: 'var(--aceo-purple)', reason: 'ly_do_che_do' },
    'thoi-viec': { label: 'Đơn thôi việc', short: 'Thôi việc', mark: 'TV', color: 'var(--aceo-danger)', reason: 'ly_do_thoi_viec' },
    'tam-ung': { label: 'Đơn tạm ứng lương', short: 'Tạm ứng', mark: 'TU', color: 'var(--aceo-success)' }
  };

  const catalogs = {
    loai_nghi: 'Loại nghỉ',
    ca_lam_viec: 'Ca làm việc',
    ly_do_xin_nghi: 'Lý do xin nghỉ',
    ly_do_vang_mat: 'Lý do vắng mặt',
    ly_do_lam_them: 'Lý do làm thêm',
    ly_do_checkin_out: 'Lý do checkin/out',
    ly_do_cong_tac: 'Lý do công tác',
    cong_tac_phi: 'Công tác phí',
    phuong_tien_cong_tac: 'Phương tiện công tác',
    ly_do_che_do: 'Lý do đơn theo chế độ',
    ly_do_thoi_viec: 'Lý do thôi việc'
  };
  H.catalogLabels = { ...(H.catalogLabels || {}), ...catalogs };

  const approverTypeLabels = {
    manager: 'Quản lý trực tiếp',
    dept_head: 'Trưởng phòng ban',
    hr: 'Nhân sự (HR)',
    specific: 'Người cụ thể'
  };

  const options = key => store.catalog(key).filter(x => x.active !== false).map(x => ({ value: x.id, label: x.name }));
  const catalogName = (key, id) => (key && id ? store.catalog(key).find(x => x.id === id)?.name || '—' : '—');
  const typeMarker = type => { const t = types[type] || { mark: 'ĐT', color: 'var(--aceo-brand)' }; return `<span class="type-marker" style="--tone:${t.color};--tint:color-mix(in srgb, ${t.color} 10%, var(--aceo-surface))">${t.mark}</span>`; };
  const settingKey = type => `su_dung_don_${type.replace(/-/g, '_')}`;
  function settings(type) {
    const result = {};
    arr(definitions[type]).forEach(d => { result[d.key] = clone(store.setting(`donTu.${type}.${d.key}`, d.default)); });
    return result;
  }
  const enabled = type => settings(type)[settingKey(type)] !== false;
  const other = () => settings('cai-dat-khac');
  const startDate = request => request.data?.from || request.data?.date || request.data?.lastDay || '';
  const endDate = request => request.data?.to || startDate(request);
  const PAY_MASK = u.payMask || '•••';
  const PAY_MASK_TITLE = u.payMaskTitle || 'Chỉ người có quyền lương được xem';
  const payMaskHTML = () => (ui.payMask ? ui.payMask() : `<span class="pay-masked" title="${PAY_MASK_TITLE}">${PAY_MASK}</span>`);
  const canSeePay = id => !!id && (H.hoSo?.canSeePay ? H.hoSo.canSeePay(id) : (id === session.employeeId || !!H.hoSo?.canSeeSalary?.(id)));
  function canSeeRequestMoney(request) {
    if (!request) return false;
    const orig = store.get('requests', request.rootId || request.id) || request;
    return orig.employeeId === session.employeeId || canSeePay(orig.employeeId) || session.isCurrentApprover(orig);
  }
  const active = r => ['cho-duyet', 'da-duyet'].includes(r.status);
  const duration = request =>
    request.type === 'xin-nghi' || request.type === 'che-do' ? `${u.number(request.data?.days)} ngày`
      : ['lam-them', 'tang-ca'].includes(request.type) ? `${u.number(request.data?.hours)} giờ`
        : request.type === 'vang-mat' ? `${u.number(Math.max(0, u.hours(request.data?.fromTime, request.data?.toTime) || 0))} giờ`
          : ['cong-tac', 'dang-ky-ca'].includes(request.type) ? `${u.workingDays(startDate(request), endDate(request))} ngày`
            : request.type === 'tam-ung' ? `${canSeeRequestMoney(request) ? u.money(request.data?.amount) : PAY_MASK} · trừ lương ${String(request.data?.deductMonth || '').split('-').reverse().join('/')}`
              : '—';
  const durationHTML = request =>
    request.type === 'tam-ung'
      ? `${canSeeRequestMoney(request) ? esc(u.money(request.data?.amount)) : payMaskHTML()} · trừ lương ${esc(String(request.data?.deductMonth || '').split('-').reverse().join('/'))}`
      : esc(duration(request));
  const dateLabel = r => u.date(startDate(r)) + (endDate(r) !== startDate(r) ? ` – ${u.date(endDate(r))}` : '');
  const person = id => store.get('employees', id);
  const visible = () => store.list('requests').filter(r => session.canSee(r));
  function canProxy() {
    const allowed = arr(other().nguoi_duoc_phep_tao_ho);
    return allowed.length ? allowed.includes('all') || allowed.includes('Tất cả nhân sự') || allowed.includes(session.employeeId) : session.isHR || session.isManager;
  }
  function proxyTargets() { return store.list('employees').filter(e => e.status !== 'nghi-viec'); }

  function $(selector, root = document) { return root.querySelector(selector); }
  function $$(selector, root = document) { return Array.from(root.querySelectorAll(selector)); }

  /* ========== APPROVAL WORKFLOW ENGINE ========== */
  function defaultWorkflow() {
    return {
      skipIfSameAsCreator: true,
      steps: [{ id: 's1', name: 'Quản lý trực tiếp', approverType: 'manager', employeeId: '', conditionField: '', conditionMin: 0 }]
    };
  }

  function workflowFor(type) {
    const saved = store.setting(`donTu.workflows.${type}`);
    if (!saved || !Array.isArray(saved.steps) || !saved.steps.length) return defaultWorkflow();
    return {
      skipIfSameAsCreator: saved.skipIfSameAsCreator !== false,
      steps: clone(saved.steps).map((s, i) => ({
        id: s.id || `s${i + 1}`,
        name: s.name || approverTypeLabels[s.approverType] || `Bước ${i + 1}`,
        approverType: approverTypeLabels[s.approverType] ? s.approverType : 'manager',
        employeeId: s.employeeId || '',
        conditionField: s.conditionField || '',
        conditionMin: Number(s.conditionMin || 0)
      }))
    };
  }

  function isDefaultSingleManagerWorkflow(wf) {
    return wf.steps.length === 1 && wf.steps[0].approverType === 'manager' && !wf.steps[0].conditionField;
  }

  function titleLevel(emp) {
    const t = store.catalog('chuc_vu').find(c => c.id === emp?.titleId);
    return Number(t?.level ?? 99);
  }

  function findPrimaryHR() {
    const activeEmps = store.list('employees').filter(e => e.status !== 'nghi-viec');
    const hrDepts = store.catalog('phong_ban').filter(d => /nhan su|hr|hcns/.test(u.fold(d.name))).map(d => d.id);
    const hrEmps = activeEmps.filter(e => hrDepts.includes(e.departmentId)).sort((a, b) => titleLevel(a) - titleLevel(b));
    return hrEmps[0] || activeEmps[0] || null;
  }

  function findDepartmentHead(emp) {
    if (!emp) return null;
    const activeEmps = store.list('employees').filter(e => e.status !== 'nghi-viec' && e.departmentId === emp.departmentId);
    const sorted = activeEmps.slice().sort((a, b) => titleLevel(a) - titleLevel(b));
    const head = sorted.find(e => e.id !== emp.id) || sorted[0];
    return head || person(emp.managerId) || null;
  }

  function resolveStepApprover(step, emp, fallbackApproverId = '') {
    if (step.approverType === 'specific') {
      return { approverId: step.employeeId || fallbackApproverId || '', approverRole: null };
    }
    if (step.approverType === 'hr') {
      const hr = findPrimaryHR();
      return { approverId: hr?.id || fallbackApproverId || '', approverRole: 'hr' };
    }
    if (step.approverType === 'dept_head') {
      const head = findDepartmentHead(emp);
      return { approverId: head?.id || emp?.managerId || fallbackApproverId || '', approverRole: null };
    }
    return { approverId: emp?.managerId || fallbackApproverId || '', approverRole: null };
  }

  function stepApplies(step, req) {
    if (!step.conditionField) return true;
    const min = Number(step.conditionMin || 0);
    if (step.conditionField === 'days') {
      const days = ['xin-nghi', 'che-do'].includes(req.type)
        ? Number(req.data?.days || 0)
        : u.workingDays(startDate(req), endDate(req));
      return days > min;
    }
    if (step.conditionField === 'hours') {
      const hrs = ['lam-them', 'tang-ca'].includes(req.type)
        ? Number(req.data?.hours || 0)
        : Math.max(0, u.hours(req.data?.fromTime, req.data?.toTime) || 0);
      return hrs > min;
    }
    return true;
  }

  function buildApprovalSteps(req, creatorId = session.employeeId) {
    const wf = workflowFor(req.type);
    const emp = person(req.employeeId);
    const defaultSingle = isDefaultSingleManagerWorkflow(wf);
    const built = [];

    wf.steps.forEach(step => {
      if (!stepApplies(step, req)) return;
      let resolved = resolveStepApprover(step, emp, req.approverId);
      if (defaultSingle && req.approverId) {
        resolved = { approverId: req.approverId, approverRole: null };
      }
      if (!resolved.approverId) return;
      if (wf.skipIfSameAsCreator && (resolved.approverId === req.employeeId || resolved.approverId === creatorId)) {
        if (!defaultSingle) return;
      }
      built.push({
        label: step.name || approverTypeLabels[step.approverType] || 'Người duyệt',
        approverType: step.approverType,
        approverId: resolved.approverId,
        ...(resolved.approverRole ? { approverRole: resolved.approverRole } : {}),
        status: 'cho-duyet',
        at: null,
        by: null,
        note: ''
      });
    });

    if (!built.length) {
      const fb = req.approverId || emp?.managerId || findPrimaryHR()?.id || '';
      if (fb) {
        built.push({
          label: wf.steps[0]?.name || 'Người duyệt',
          approverType: wf.steps[0]?.approverType || 'manager',
          approverId: fb,
          status: 'cho-duyet',
          at: null,
          by: null,
          note: ''
        });
      }
    }
    return built;
  }

  function saveWorkflow(type, workflow) {
    if (!types[type]) return;
    const prev = workflowFor(type);
    const next = {
      skipIfSameAsCreator: workflow.skipIfSameAsCreator !== false,
      steps: arr(workflow.steps).map((s, i) => ({
        id: s.id || `s${i + 1}`,
        name: String(s.name || '').trim() || approverTypeLabels[s.approverType] || `Bước ${i + 1}`,
        approverType: approverTypeLabels[s.approverType] ? s.approverType : 'manager',
        employeeId: s.approverType === 'specific' ? (s.employeeId || '') : '',
        conditionField: s.conditionField || '',
        conditionMin: s.conditionField ? Math.max(0, Number(s.conditionMin || 0)) : 0
      }))
    };
    const describe = w => w.steps.map((s, i) => `B${i + 1}: ${s.name} (${approverTypeLabels[s.approverType]})`).join(' → ');
    store.transaction(() => {
      store.saveSetting(`donTu.workflows.${type}`, next);
      store.logActivity({
        module: 'don-tu',
        section: `Quy trình duyệt · ${types[type].label}`,
        action: 'Cập nhật quy trình duyệt',
        changes: [
          { field: 'Chuỗi bước duyệt', from: describe(prev), to: describe(next) },
          ...(prev.skipIfSameAsCreator !== next.skipIfSameAsCreator ? [{ field: 'Bỏ qua nếu trùng người tạo', from: prev.skipIfSameAsCreator, to: next.skipIfSameAsCreator }] : [])
        ]
      });
    });
  }

  /* ========== CORE BUSINESS LOGIC (PRESERVED) ========== */
  function shiftFor(employeeId, date) {
    if (H.chamCong?.shiftFor) return H.chamCong.shiftFor(employeeId, date);
    const employee = person(employeeId) || {};
    const changes = store.list('requests').filter(r => r.employeeId === employeeId && r.status === 'da-duyet');
    const changed = changes.filter(r => r.type === 'doi-ca' && r.data?.date === date).slice(-1)[0];
    if (changed) return store.catalog('ca_lam_viec').find(x => x.id === changed.data.toShiftId);
    const registered = changes.filter(r => r.type === 'dang-ky-ca' && r.data?.from <= date && r.data?.to >= date && arr(r.data.weekdays).map(Number).includes(u.day(date).getDay())).slice(-1)[0];
    if (registered) return store.catalog('ca_lam_viec').find(x => x.id === registered.data.shiftId);
    const assignment = arr(employee.shiftAssignments).find(x => x.date === date);
    const shiftId = assignment?.shiftId || employee.shiftId;
    return shiftId && u.isWorkingDay(date) ? store.catalog('ca_lam_viec').find(x => x.id === shiftId) : null;
  }

  function normalizeData(request) {
    const r = clone(request), d = r.data || (r.data = {}), s = settings(r.type);
    if (['lam-them', 'tang-ca'].includes(r.type)) {
      d.hours = Math.max(0, u.hours(d.fromTime, d.toTime) || 0);
      const mode = s.che_do_chot;
      if (mode === 'Chốt bắt buộc phải có') d.requireCheck = true;
      if (mode === 'Chốt không bắt buộc có') d.requireCheck = false;
      if (mode === 'Chốt vân tay theo lý do làm thêm') d.requireCheck = store.catalog('ly_do_lam_them').find(x => x.id === d.reasonId)?.requireCheck === 'co';
    }
    if (r.type === 'xin-nghi') {
      const actual = s.tinh_cong_theo_ngay_thuc_te && !s.chan_ngay_chua_phan_ca && !s.chan_ngay_nghi_tuan_le;
      const count = actual ? u.dates(d.from, d.to).length : u.workingDays(d.from, d.to);
      d.days = Math.round(count * (d.part === 'theo-gio' ? Math.max(0, u.hours(d.fromTime, d.toTime) || 0) / 8 : ['nua-dau', 'nua-sau'].includes(d.part) ? 0.5 : 1) * 100) / 100;
    }
    if (r.type === 'che-do') d.days = u.workingDays(d.from, d.to);
    if (r.type === 'dang-ky-ca') d.weekdays = arr(d.weekdays).map(Number);
    if (r.type === 'cong-tac') d.costs = arr(d.costs).map(c => ({ costId: c.costId, qty: Number(c.qty), amount: Number(c.amount) }));
    return r;
  }

  function checkTimeWindow(r, reference, errors) {
    const d = startDate(r), s = settings(r.type), key = r.data?.from ? 'from' : r.data?.date ? 'date' : 'lastDay';
    if (!d) return;
    const delta = u.diffDays(d, reference);
    if (Number(s.so_ngay_toi_thieu) > 0 && delta < Number(s.so_ngay_toi_thieu)) errors[key] = `Phải báo trước ít nhất ${s.so_ngay_toi_thieu} ngày so với ngày ${u.date(reference)}.`;
    if (-delta > Number(s.so_ngay_toi_da ?? 0)) errors[key] = `Chỉ được tạo muộn tối đa ${s.so_ngay_toi_da ?? 0} ngày tính từ ngày bắt đầu.`;
    if (r.type === 'checkin-out' && delta > 0) errors[key] = 'Không thể bổ sung chấm công cho ngày trong tương lai.';
  }

  function periodKey(date, kind) {
    if (kind === 'ngay') return date;
    if (kind === 'thang') return String(date).slice(0, 7);
    if (kind === 'nam') return String(date).slice(0, 4);
    const dow = u.day(date).getDay();
    return u.addDays(date, -(dow === 0 ? 6 : dow - 1));
  }

  function otErrors(r, errors) {
    if (r.type !== 'lam-them') return;
    const s = settings('lam-them'), emp = person(r.employeeId), department = store.catalog('phong_ban').find(d => d.id === emp?.departmentId);
    const existing = store.list('requests').filter(x => x.id !== r.id && x.employeeId === r.employeeId && active(x) && (x.type === 'lam-them' || (s.cong_don_gio_tang_ca && x.type === 'tang-ca')));
    arr(s.gio_lam_them_toi_da)
      .filter(limit => ['Toàn hệ thống', 'Toàn công ty', 'all', ''].includes(limit.pham_vi) || limit.pham_vi === emp?.departmentId || limit.pham_vi === department?.name)
      .forEach(limit => {
        for (const kind of ['ngay', 'tuan', 'thang', 'nam']) {
          const cap = Number(limit[kind]);
          if (!(cap > 0)) continue;
          const total = existing.filter(x => periodKey(x.data?.date, kind) === periodKey(r.data.date, kind)).reduce((sum, x) => sum + Number(x.data?.hours ?? Math.max(0, u.hours(x.data?.fromTime, x.data?.toTime) || 0)), 0) + r.data.hours;
          if (total > cap + 0.00001) {
            const label = { ngay: 'ngày', tuan: 'tuần', thang: 'tháng', nam: 'năm' }[kind];
            errors.toTime = `Vượt giới hạn ${cap} giờ/${label} (${department?.id === limit.pham_vi ? department.name : limit.pham_vi}): tổng ${u.number(total)} giờ gồm đơn chờ duyệt, đã duyệt và đơn này.`;
          }
        }
      });
  }

  function closures() { return arr(store.setting('donTu.cai-dat-khac.closedPeriods', [])); }
  const isClosed = r => closures().some(c => c.month === startDate(r).slice(0, 7));
  function canEdit(r) {
    if (r.status !== 'cho-duyet' || isClosed(r)) return false;
    const anyApproved = arr(r.approvalSteps).some(s => s.status === 'da-duyet');
    if (anyApproved && !session.isHR) return false;
    if ((r.type === 'tam-ung' || (r.type === 'cong-tac' && arr(r.data?.costs).length)) && !canSeeRequestMoney(r)) return false;
    return session.isHR || r.createdBy === session.employeeId || r.employeeId === session.employeeId;
  }

  function validate(input, context = {}) {
    const r = normalizeData(input), d = r.data, s = settings(r.type), errors = {}, reference = context.today || u.today(), existing = context.existing;
    if (!types[r.type]) return { _form: 'Loại đơn không hợp lệ.' };
    if (context.checkPermission !== false) {
      if (!person(r.employeeId)) errors.employeeId = 'Vui lòng chọn nhân viên.';
      if (r.employeeId !== session.employeeId && r.employeeId !== existing?.employeeId && !canProxy()) errors.employeeId = 'Bạn chưa có quyền tạo hộ đơn từ.';
      if (existing && !canEdit(existing)) errors._form = 'Bạn không có quyền sửa đơn này hoặc đơn đã chốt.';
    }
    if (!enabled(r.type)) errors._form = 'Loại đơn này đã tắt trong cài đặt. Không thể tạo hoặc sửa đơn.';
    if (!person(r.employeeId)) errors.employeeId = 'Nhân viên không tồn tại.';
    if (!person(r.approverId)) errors.approverId = 'Vui lòng chọn người duyệt. Nhân viên chưa có quản lý trực tiếp.';
    if (s.bat_buoc_mo_ta && !String(r.description || '').trim()) errors.description = 'Cài đặt yêu cầu nhập mô tả đơn.';
    const required = {
      'xin-nghi': ['leaveTypeId', 'reasonId', 'from', 'to', 'part'],
      'vang-mat': ['reasonId', 'date', 'fromTime', 'toTime'],
      'lam-them': ['date', 'fromTime', 'toTime'],
      'tang-ca': ['date', 'fromTime', 'toTime'],
      'checkin-out': ['reasonId', 'date', 'kind'],
      'doi-ca': ['date', 'fromShiftId', 'toShiftId'],
      'dang-ky-ca': ['from', 'to', 'shiftId', 'weekdays'],
      'cong-tac': ['reasonId', 'from', 'to', 'place', 'vehicleId'],
      'che-do': ['reasonId', 'from', 'to'],
      'thoi-viec': ['reasonId', 'lastDay'],
      'tam-ung': ['amount', 'date', 'deductMonth']
    }[r.type] || [];
    required.forEach(k => { if (d[k] === undefined || d[k] === null || d[k] === '' || (Array.isArray(d[k]) && !d[k].length)) errors[k] = 'Vui lòng điền trường này.'; });
    ['from', 'to', 'date', 'lastDay'].forEach(k => { if (d[k] && (Number.isNaN(+u.day(d[k])) || u.iso(u.day(d[k])) !== d[k])) errors[k] = 'Ngày không hợp lệ.'; });
    ['fromTime', 'toTime', 'checkinTime', 'checkoutTime'].forEach(k => { if (d[k] && !Number.isFinite(u.hours('00:00', d[k]))) errors[k] = 'Giờ phải hợp lệ trong khoảng 00:00–23:59.'; });
    if (d.from && d.to && d.to < d.from) errors.to = 'Ngày kết thúc phải từ ngày bắt đầu trở đi.';
    if (d.from && d.to && u.diffDays(d.to, d.from) > 366) errors.to = 'Khoảng thời gian tối đa của một đơn là 366 ngày.';
    if (!existing || other().chan_sua_qua_han_tao) {
      checkTimeWindow(r, reference, errors);
      if (existing) {
        const oldErrors = {};
        checkTimeWindow(existing, reference, oldErrors);
        if (Object.keys(oldErrors).length) errors._form = 'Đơn gốc đã quá hạn tạo. Cài đặt không cho sửa sau thời hạn.';
      }
    }
    if (isClosed(r)) errors._form = 'Tháng của đơn đã chốt. Không thể thêm hoặc chỉnh sửa nội dung.';
    if (['vang-mat', 'lam-them', 'tang-ca'].includes(r.type) || (r.type === 'xin-nghi' && d.part === 'theo-gio')) {
      if (!(u.hours(d.fromTime, d.toTime) > 0)) errors.toTime = 'Giờ kết thúc phải sau giờ bắt đầu trong cùng ngày.';
    }
    if (r.type === 'xin-nghi') {
      if (!['ca-ngay', 'nua-dau', 'nua-sau', 'theo-gio'].includes(d.part)) errors.part = 'Hình thức nghỉ không hợp lệ.';
      if (d.part === 'theo-gio' && !s.cho_phep_nghi_theo_gio) errors.part = 'Cài đặt hiện không cho phép nghỉ theo giờ.';
      if (d.part === 'theo-gio' && u.hours(d.fromTime, d.toTime) > 8) errors.toTime = 'Nghỉ theo giờ không được quá 8 giờ/ngày.';
      const selectedDates = u.dates(d.from, d.to);
      if (s.chan_ngay_nghi_tuan_le) { const off = selectedDates.find(date => !u.isWorkingDay(date)); if (off) errors.from = `Ngày ${u.date(off)} là ngày nghỉ tuần hoặc ngày lễ.`; }
      if (s.chan_ngay_chua_phan_ca) { const unassigned = selectedDates.find(date => !shiftFor(r.employeeId, date)); if (unassigned) errors.from = `Nhân viên chưa được phân ca ngày ${u.date(unassigned)}. Cần có đơn đăng ký ca đã duyệt hoặc ca trong hồ sơ.`; }
      if (!(d.days > 0)) errors.to = 'Khoảng nghỉ không có ngày làm việc hợp lệ.';
      const leave = store.catalog('loai_nghi').find(x => x.id === d.leaveTypeId);
      if (leave?.useLeaveQuota && d.days > Number(person(r.employeeId)?.leaveQuota || 0)) errors.leaveTypeId = `Quỹ phép chỉ còn ${u.number(person(r.employeeId)?.leaveQuota)} ngày; đơn cần ${u.number(d.days)} ngày.`;
      if ((leave?.symbol === 'NB' || leave?.code === 'NGHI_BU') && d.days * 8 > Number(person(r.employeeId)?.compLeaveHours || 0) + 0.001) errors.leaveTypeId = `Quỹ nghỉ bù còn ${u.number(person(r.employeeId)?.compLeaveHours || 0)} giờ; đơn cần ${u.number(d.days * 8)} giờ.`;
    }
    if (r.type === 'doi-ca' && d.fromShiftId && d.fromShiftId === d.toShiftId) errors.toShiftId = 'Ca mới phải khác ca hiện tại.';
    if (r.type === 'tam-ung') {
      const amount = Number(d.amount || 0), contract = store.list('contracts').filter(c => c.employeeId === r.employeeId && c.status === 'hieu-luc').sort((a, b) => String(b.startDate).localeCompare(String(a.startDate)))[0];
      const salary = Number(contract?.salaryFormId === 'HTL05' ? Number(contract.dailyRate || contract.baseSalary) * 26 : contract?.baseSalary || 0), cap = salary * Number(s.ty_le_toi_da || 0) / 100;
      if (!(amount > 0)) errors.amount = 'Nhập số tiền tạm ứng.';
      else if (cap > 0 && amount > cap) errors.amount = canSeePay(r.employeeId) ? `Tối đa ${s.ty_le_toi_da}% lương cơ bản: ${u.money(cap)}.` : `Vượt hạn mức tạm ứng (${s.ty_le_toi_da}% lương cơ bản).`;
      if (!/^\d{4}-\d{2}$/.test(d.deductMonth || '')) errors.deductMonth = 'Chọn tháng khấu trừ.';
      const count = store.list('requests').filter(x => x.id !== r.id && x.type === 'tam-ung' && x.employeeId === r.employeeId && active(x) && x.data?.deductMonth === d.deductMonth).length;
      if (Number(s.so_lan_toi_da_moi_thang) > 0 && count >= Number(s.so_lan_toi_da_moi_thang)) errors.deductMonth = `Đã có ${count} đơn tạm ứng trừ vào tháng này (tối đa ${s.so_lan_toi_da_moi_thang}).`;
      if (H.bangLuong?.lockedMonths?.().includes(d.deductMonth)) errors.deductMonth = 'Bảng lương tháng này đã duyệt, chọn tháng sau.';
    }
    if (r.type === 'dang-ky-ca' && arr(d.weekdays).some(n => !Number.isInteger(n) || n < 0 || n > 6)) errors.weekdays = 'Ngày trong tuần không hợp lệ.';
    if (r.type === 'che-do' && !(d.days > 0)) errors.to = 'Khoảng chế độ không có ngày làm việc.';
    if (['lam-them', 'tang-ca'].includes(r.type)) {
      if ((s.bat_buoc_ly_do_tung_khoang || s.che_do_chot === 'Chốt vân tay theo lý do làm thêm') && !d.reasonId) errors.reasonId = 'Cài đặt yêu cầu chọn lý do làm thêm.';
      otErrors(r, errors);
    }
    if (r.type === 'checkin-out') {
      if (!['checkin', 'checkout', 'ca-hai'].includes(d.kind)) errors.kind = 'Loại bổ sung chấm công không hợp lệ.';
      if (['checkin', 'ca-hai'].includes(d.kind) && !d.checkinTime) errors.checkinTime = 'Vui lòng nhập giờ checkin.';
      if (['checkout', 'ca-hai'].includes(d.kind) && !d.checkoutTime) errors.checkoutTime = 'Vui lòng nhập giờ checkout.';
      if (d.kind === 'ca-hai' && d.checkinTime && d.checkoutTime && u.hours(d.checkinTime, d.checkoutTime) <= 0) errors.checkoutTime = 'Checkout phải sau checkin.';
      const cap = Number(s.so_lan_toi_da_moi_thang ?? 3);
      const count = store.list('requests').filter(x => x.id !== r.id && x.type === 'checkin-out' && x.employeeId === r.employeeId && active(x) && String(x.data?.date).slice(0, 7) === String(d.date).slice(0, 7)).length;
      if (s.gioi_han_theo_thang_tu_nhien && cap > 0 && count >= cap) errors.date = `Đã đạt ${count}/${cap} lần bổ sung checkin/out trong tháng ${String(d.date).slice(0, 7)} (tháng tự nhiên).`;
    }
    const referenceCatalogs = { reasonId: types[r.type].reason, leaveTypeId: 'loai_nghi', fromShiftId: 'ca_lam_viec', toShiftId: 'ca_lam_viec', shiftId: 'ca_lam_viec', vehicleId: 'phuong_tien_cong_tac' };
    Object.entries(referenceCatalogs).forEach(([field, key]) => {
      if (key && d[field]) {
        const record = store.catalog(key).find(x => x.id === d[field]);
        if (!record || (record.active === false && d[field] !== existing?.data?.[field])) errors[field] = 'Danh mục không tồn tại hoặc đã ngừng sử dụng.';
      }
    });
    if (r.type === 'cong-tac' && arr(d.costs).some(c => !store.catalog('cong_tac_phi').some(x => x.id === c.costId && x.active !== false) || !(c.qty > 0) || !(c.amount >= 0))) errors.costs = 'Công tác phí phải có loại đang sử dụng, số lượng > 0 và đơn giá không âm.';
    return errors;
  }

  function saveRequest(input, context = {}) {
    const existing = input.id ? store.get('requests', input.id) : null;
    const request = normalizeData(input);
    const approvalSteps = buildApprovalSteps(request, existing?.createdBy || session.employeeId);
    if (approvalSteps.length) request.approverId = approvalSteps[0].approverId;
    const errors = validate(request, { ...context, existing });
    if (Object.keys(errors).length) return { errors };
    const now = new Date().toISOString(), files = arr(context.files);
    const stepSummary = approvalSteps.length > 1 ? ` · Quy trình ${approvalSteps.length} bước (${approvalSteps.map(s => s.label).join(' → ')})` : '';
    const noteBase = !existing && request.employeeId !== session.employeeId ? `Tạo hộ cho ${person(request.employeeId)?.name}` : '';
    const history = [...arr(existing?.history), { at: now, by: session.employeeId, action: existing ? 'Sửa đơn' : 'Tạo đơn', note: `${noteBase}${stepSummary}`.replace(/^\s*·\s*/, '') }];
    if (files.length) history.push({ at: now, by: session.employeeId, action: 'Đính kèm tệp (mô phỏng)', note: files.map(file => file.name).join(', ') });
    const payload = {
      type: request.type,
      employeeId: request.employeeId,
      approverId: request.approverId,
      approvalSteps,
      currentStep: 0,
      followerIds: arr(request.followerIds),
      description: request.description || '',
      data: request.data,
      attachments: [...requestAttachments(existing), ...files.map((file, i) => ({ id: `attachment-${Date.now()}-${i}`, name: file.name, date: now, size: file.size || '128 KB (mô phỏng)' }))],
      status: 'cho-duyet',
      history
    };
    let saved;
    store.transaction(() => {
      saved = existing ? store.update('requests', existing.id, payload) : store.insert('requests', { ...payload, createdBy: session.employeeId, createdAt: now });
    });
    return { request: saved };
  }

  function compDeltaOf(r) {
    const d = r?.data || {};
    if (['lam-them', 'tang-ca'].includes(r?.type) && d.compensation === 'nghi-bu') return Number(d.hours ?? Math.max(0, u.hours(d.fromTime, d.toTime) || 0)) || 0;
    if (r?.type === 'xin-nghi') { const lt = store.catalog('loai_nghi').find(x => x.id === d.leaveTypeId); if (lt?.symbol === 'NB' || lt?.code === 'NGHI_BU') return -Math.round(Number(d.days || 0) * 8 * 100) / 100; }
    return 0;
  }
  function quotaDebitOf(request) {
    const entry = arr(request.history).filter(h => h.action === 'Ghi nhận quỹ phép').slice(-1)[0];
    if (entry) return Math.max(0, Number.parseFloat(entry.note) || 0);
    return request.type === 'xin-nghi' && store.catalog('loai_nghi').find(x => x.id === request.data?.leaveTypeId)?.useLeaveQuota ? Number(request.data?.days || 0) : 0;
  }

  function transition(id, status, note = '', opts = {}) {
    processClosures();
    const r = store.get('requests', id);
    if (!r) return { error: 'Không tìm thấy đơn.' };
    const approved = r.status === 'da-duyet', pending = r.status === 'cho-duyet';
    const { steps: rawSteps, index } = session.currentRequestStep(r);
    const steps = clone(rawSteps);
    const cleanNote = String(note || '').trim();
    const isStepApp = session.isCurrentApprover(r);
    const hrOverride = Boolean(opts.hrOverride && session.isHR && pending && !isStepApp);

    let permitted = false;
    if (status === 'da-duyet') permitted = pending && (isStepApp || hrOverride);
    if (status === 'khong-duyet') permitted = (pending && (isStepApp || hrOverride)) || (approved && session.isHR);
    if (status === 'huy') permitted = (pending && (session.isHR || r.createdBy === session.employeeId || r.employeeId === session.employeeId)) || (approved && session.isHR);
    if (!permitted) return { error: 'Bạn không có quyền thực hiện ở bước hiện tại hoặc trạng thái đơn đã thay đổi.' };
    if (status === 'khong-duyet' && !cleanNote) return { error: 'Không duyệt phải có ghi chú.' };

    const now = new Date().toISOString();
    const multi = steps.length > 1;
    const curStep = steps[index];

    if (status === 'da-duyet') {
      const isLast = index >= steps.length - 1;
      curStep.status = 'da-duyet';
      curStep.at = now;
      curStep.by = session.employeeId;
      curStep.note = cleanNote;

      if (!isLast) {
        const nextIdx = index + 1;
        const nextApproverId = steps[nextIdx].approverId || r.approverId;
        const history = [...arr(r.history), {
          at: now,
          by: session.employeeId,
          action: `Duyệt bước ${index + 1}/${steps.length} – ${curStep.label}${hrOverride ? ' (HR duyệt thay)' : ''}`,
          note: cleanNote
        }];
        store.transaction(() => {
          store.update('requests', id, { status: 'cho-duyet', approvalSteps: steps, currentStep: nextIdx, approverId: nextApproverId, history });
        });
        return { request: store.get('requests', id), advanced: true, nextStep: steps[nextIdx] };
      }

      // Final step approval: verify leave quota and OT limits before finalizing
      const leave = store.catalog('loai_nghi').find(x => x.id === r.data?.leaveTypeId);
      const employee = person(r.employeeId);
      const usesQuota = r.type === 'xin-nghi' && leave?.useLeaveQuota;
      const days = Number(r.data?.days || 0);
      if (usesQuota && !employee) return { error: 'Không tìm thấy nhân viên để cập nhật quỹ phép.' };
      if (usesQuota && days > Number(employee?.leaveQuota || 0)) return { error: `Quỹ phép không đủ: còn ${u.number(employee?.leaveQuota)} ngày, cần ${u.number(days)} ngày.` };
      if (usesQuota && (!Number.isFinite(days) || days <= 0)) return { error: 'Số ngày nghỉ không hợp lệ.' };
      const comp = compDeltaOf(r);
      if (comp < 0 && Number(employee?.compLeaveHours || 0) + comp < -0.001) return { error: `Quỹ nghỉ bù không đủ: còn ${u.number(employee?.compLeaveHours || 0)} giờ, cần ${u.number(-comp)} giờ.` };
      if (r.type === 'lam-them') {
        const errors = {};
        otErrors(normalizeData(r), errors);
        if (Object.keys(errors).length) return { error: Object.values(errors)[0] };
      }
      const history = [...arr(r.history), {
        at: now,
        by: session.employeeId,
        action: multi ? `Duyệt bước ${steps.length}/${steps.length} – ${curStep.label}${hrOverride ? ' (HR duyệt thay)' : ''}` : (hrOverride ? 'Duyệt đơn (HR duyệt thay)' : 'Duyệt đơn'),
        note: cleanNote
      }];
      if (r.type === 'xin-nghi') history.push({ at: now, by: session.employeeId, action: 'Ghi nhận quỹ phép', note: `${usesQuota ? days : 0} ngày đã trừ.` });
      if (comp) history.push({ at: now, by: session.employeeId, action: 'Ghi nhận quỹ nghỉ bù', note: comp > 0 ? `Cộng ${u.number(comp)} giờ.` : `Trừ ${u.number(-comp)} giờ.` });
      store.transaction(() => {
        if (usesQuota) store.update('employees', employee.id, { leaveQuota: Math.round((Number(employee.leaveQuota || 0) - days) * 100) / 100 });
        if (comp && employee) store.update('employees', employee.id, { compLeaveHours: Math.round((Number(employee.compLeaveHours || 0) + comp) * 100) / 100 });
        store.update('requests', id, { status: 'da-duyet', approvalSteps: steps, currentStep: index, history });
      });
      return { request: store.get('requests', id), advanced: false };
    }

    // khong-duyet or huy
    const employee = person(r.employeeId);
    const refund = approved ? quotaDebitOf(r) : 0;
    if (refund && !employee) return { error: 'Không tìm thấy nhân viên để hoàn quỹ phép.' };
    if (pending && status === 'khong-duyet' && curStep) {
      curStep.status = 'khong-duyet';
      curStep.at = now;
      curStep.by = session.employeeId;
      curStep.note = cleanNote;
    }
    const actionLabel = status === 'huy'
      ? 'Huỷ đơn'
      : approved
        ? 'Thu hồi phê duyệt'
        : multi
          ? `Không duyệt (Bước ${index + 1}/${steps.length} – ${curStep.label})`
          : 'Không duyệt';
    const history = [...arr(r.history), { at: now, by: session.employeeId, action: actionLabel, note: cleanNote }];
    if (refund) history.push({ at: now, by: session.employeeId, action: 'Hoàn quỹ phép', note: `${refund} ngày đã hoàn.` });
    const compBack = approved ? -compDeltaOf(r) : 0;
    if (compBack) history.push({ at: now, by: session.employeeId, action: 'Điều chỉnh quỹ nghỉ bù', note: compBack > 0 ? `Hoàn ${u.number(compBack)} giờ.` : `Thu hồi ${u.number(-compBack)} giờ.` });
    store.transaction(() => {
      if (refund) store.update('employees', employee.id, { leaveQuota: Math.round((Number(employee.leaveQuota || 0) + refund) * 100) / 100 });
      if (compBack && employee) store.update('employees', employee.id, { compLeaveHours: Math.round((Number(employee.compLeaveHours || 0) + compBack) * 100) / 100 });
      store.update('requests', id, { status, ...(pending && status === 'khong-duyet' ? { approvalSteps: steps } : {}), history });
    });
    return { request: store.get('requests', id) };
  }

  function processClosures(now = new Date()) {
    let changed = 0;
    store.transaction(() => {
      closures().filter(c => new Date(c.dueAt) <= now).forEach(c => {
        store.list('requests').filter(r => r.status === 'cho-duyet' && startDate(r).slice(0, 7) === c.month).forEach(r => {
          store.update('requests', r.id, {
            status: 'khong-duyet',
            history: [...arr(r.history), { at: now.toISOString(), by: c.by, action: 'Tự động không duyệt sau chốt', note: `Kỳ ${c.month} chốt lúc ${u.date(c.at)}; hết ${c.days ?? other().so_ngay_tu_dong_khong_duyet} ngày chờ xử lý.` }]
          });
          changed++;
        });
      });
    });
    return changed;
  }

  /* ========== FORM & DETAIL DRAWER ========== */
  function fieldsFor(type, employeeId) {
    const s = settings(type), date = u.today();
    const dateField = (name, label) => ({ name, label, type: 'date', required: true, default: date });
    const select = (name, label, key, required = true) => ({ name, label, type: 'select', options: options(key), required });
    const timeField = (name, label, initial) => ({ name, label, type: 'time', required: true, default: initial });
    let fields = [];
    if (type === 'xin-nghi') fields = [select('leaveTypeId', 'Loại nghỉ', 'loai_nghi'), select('reasonId', 'Lý do xin nghỉ', 'ly_do_xin_nghi'), dateField('from', 'Từ ngày'), dateField('to', 'Đến ngày'), { name: 'part', label: 'Hình thức nghỉ', type: 'radio', full: true, default: 'ca-ngay', required: true, options: [{ value: 'ca-ngay', label: 'Cả ngày' }, { value: 'nua-dau', label: 'Nửa đầu ca' }, { value: 'nua-sau', label: 'Nửa sau ca' }, ...(s.cho_phep_nghi_theo_gio ? [{ value: 'theo-gio', label: 'Theo giờ' }] : [])] }, timeField('fromTime', 'Từ giờ', '08:00'), timeField('toTime', 'Đến giờ', '12:00')];
    if (type === 'vang-mat') fields = [select('reasonId', 'Lý do vắng mặt', 'ly_do_vang_mat'), dateField('date', 'Ngày vắng mặt'), timeField('fromTime', 'Từ giờ', '09:00'), timeField('toTime', 'Đến giờ', '10:00'), { name: 'requireCheck', label: 'Yêu cầu chốt', type: 'toggle', default: false, hint: s.tinh_muon_som_theo_cham_cong_that ? 'Khi tính công, đối soát giờ chấm thực tế; bản chạy thử chưa kết nối máy chấm công.' : '' }];
    if (['lam-them', 'tang-ca'].includes(type)) fields = [dateField('date', type === 'lam-them' ? 'Ngày làm thêm' : 'Ngày tăng ca'), select('reasonId', 'Lý do làm thêm', 'ly_do_lam_them', !!s.bat_buoc_ly_do_tung_khoang || s.che_do_chot === 'Chốt vân tay theo lý do làm thêm'), timeField('fromTime', 'Từ giờ', '18:00'), timeField('toTime', 'Đến giờ', '20:00'), { name: 'requireCheck', label: 'Chốt vân tay', type: 'toggle', default: s.che_do_chot === 'Có chốt vân tay' || s.che_do_chot === 'Chốt bắt buộc phải có', disabled: ['Chốt bắt buộc phải có', 'Chốt không bắt buộc có', 'Chốt vân tay theo lý do làm thêm'].includes(s.che_do_chot), hint: s.che_do_chot }];
    if (['lam-them', 'tang-ca'].includes(type) && H.chamCong?.policyFor(employeeId, date)?.compLeave !== false) fields.push({ name: 'compensation', label: 'Hình thức hưởng', type: 'radio', full: true, required: true, default: 'tra-tien', options: [{ value: 'tra-tien', label: 'Trả tiền làm thêm' }, { value: 'nghi-bu', label: 'Đổi nghỉ bù (cộng vào quỹ nghỉ bù)' }], hint: 'Đổi nghỉ bù: số giờ được duyệt cộng vào quỹ nghỉ bù, dùng bằng đơn xin nghỉ loại Nghỉ bù.' });
    if (type === 'checkin-out') fields = [select('reasonId', 'Lý do bổ sung', 'ly_do_checkin_out'), dateField('date', 'Ngày cần bổ sung'), { name: 'kind', label: 'Loại bổ sung', type: 'radio', full: true, required: true, default: 'ca-hai', options: [{ value: 'checkin', label: 'Checkin' }, { value: 'checkout', label: 'Checkout' }, { value: 'ca-hai', label: 'Cả hai' }] }, timeField('checkinTime', 'Giờ checkin', '08:00'), timeField('checkoutTime', 'Giờ checkout', '17:30')];
    if (type === 'doi-ca') fields = [dateField('date', 'Ngày đổi ca'), select('fromShiftId', 'Ca hiện tại', 'ca_lam_viec'), select('toShiftId', 'Ca muốn đổi', 'ca_lam_viec'), { name: 'swapWithEmployeeId', label: 'Đổi ca với nhân viên', type: 'employee', employeeFilter: e => e.id !== employeeId }];
    if (type === 'dang-ky-ca') fields = [dateField('from', 'Từ ngày'), dateField('to', 'Đến ngày'), select('shiftId', 'Ca đăng ký', 'ca_lam_viec'), { name: 'weekdays', label: 'Ngày trong tuần', type: 'multiselect', required: true, default: ['1', '2', '3', '4', '5', '6'], options: [1, 2, 3, 4, 5, 6].map(n => ({ value: String(n), label: `Thứ ${n + 1}` })), hint: 'Bấm vào các ngày áp dụng.' }];
    if (type === 'cong-tac') fields = [select('reasonId', 'Lý do công tác', 'ly_do_cong_tac'), select('vehicleId', 'Phương tiện', 'phuong_tien_cong_tac'), dateField('from', 'Từ ngày'), dateField('to', 'Đến ngày'), { name: 'place', label: 'Địa điểm công tác', required: true, full: true }];
    if (type === 'che-do') fields = [select('reasonId', 'Lý do đơn theo chế độ', 'ly_do_che_do'), dateField('from', 'Từ ngày'), dateField('to', 'Đến ngày')];
    if (type === 'tam-ung') fields = [{ name: 'amount', label: 'Số tiền tạm ứng (VNĐ)', type: 'money', min: 0, required: true }, dateField('date', 'Ngày nhận tiền'), { name: 'deductMonth', label: 'Khấu trừ vào lương tháng', type: 'month', required: true, default: date.slice(0, 7), hint: 'Đơn đã duyệt tự vào cột Tạm ứng của bảng lương tháng này.' }];
    if (type === 'thoi-viec') fields = [select('reasonId', 'Lý do thôi việc', 'ly_do_thoi_viec'), dateField('lastDay', 'Ngày làm việc cuối cùng'), { name: 'handoverTo', label: 'Người nhận bàn giao', type: 'employee', employeeFilter: e => e.id !== employeeId }];
    return fields;
  }

  function requestForm(type, { record = null, popup = null, onBack = null } = {}) {
    if (!types[type]) { ui.toast('Loại đơn không tồn tại.', 'error'); return; }
    if (!enabled(type)) { ui.toast('Loại đơn này đã ngừng sử dụng trong cài đặt.', 'error'); return; }
    if (record && !canEdit(record)) { ui.toast('Đơn này không được phép chỉnh sửa.', 'error'); return; }
    if (record && !popup) return detailDrawer(record.id, false, null, true);
    const employeeId = record?.employeeId || session.employeeId;
    const employee = person(employeeId), source = record ? clone(record) : {};
    const wf = workflowFor(type);
    const defaultSingle = isDefaultSingleManagerWorkflow(wf);

    const view = popup || ui.recordPopup({ size: 'lg' });
    view.el.querySelector('.record-popup').classList.remove('rp-request-detail');
    view.setSize('lg'); view.setNav(null); view.setShortcuts({});
    view.setTitle(`${record ? 'Sửa' : 'Tạo'} ${types[type].label.toLocaleLowerCase('vi-VN')}`, record ? record.code : 'Đơn từ / Tạo đơn');
    view.setBack(onBack ? { label: 'Quay lại chi tiết', onClick: onBack } : null);
    view.setFooter('', `<button type="button" class="button" data-cancel>Huỷ</button><button type="button" class="button primary" data-submit>${ui.icon('check')}${record ? 'Lưu thay đổi' : 'Gửi đơn'}</button>`);
    const chatButton = $('[data-rp-chat]', view.el); if (chatButton) chatButton.hidden = true;
    view.body.innerHTML = `<div class="info-banner">${ui.icon('info')}<div>Đơn được chuyển duyệt theo quy trình cấu hình. Quỹ phép chỉ bị trừ sau khi duyệt bước cuối.${type === 'checkin-out' ? ' Bổ sung chấm công được tính theo ngày cần bổ sung.' : ''}</div></div><div data-form-workflow></div><div data-form-summary></div><div data-request-form></div><div data-costs></div><div class="field-error" data-general-error role="alert" style="margin-top:12px"></div>`;

    const common = [
      ...(canProxy() ? [{ name: 'employeeId', label: 'Tạo hộ cho', type: 'employee', required: true, default: employeeId, disabled: !!record, employeeFilter: e => proxyTargets().some(p => p.id === e.id) }] : []),
      { name: 'approverId', label: defaultSingle ? 'Người duyệt' : 'Người duyệt dự phòng (khi quy trình rỗng)', type: 'employee', required: defaultSingle, default: source.approverId || employee?.managerId || '' },
      { name: 'followerIds', label: 'Người theo dõi', type: 'multiselect', options: proxyTargets().map(e => ({ value: e.id, label: e.name })), hint: 'Bấm vào tên để chọn hoặc bỏ chọn.' },
      { type: 'section', label: 'Thông tin đơn' }
    ];
    const fields = [...common, ...fieldsFor(type, employeeId), { name: 'description', label: 'Mô tả', type: 'textarea', full: true, required: !!settings(type).bat_buoc_mo_ta, placeholder: 'Nội dung cần gửi đến người duyệt…' }, { name: 'attachments', label: 'Đính kèm', type: 'file', full: true }];
    const values = { ...source.data, employeeId, approverId: source.approverId || employee?.managerId || '', followerIds: source.followerIds || [], description: source.description || '' };
    const form = ui.formBuilder($('[data-request-form]', view.el), fields, values);

    let costs = clone(arr(source.data?.costs));
    const costContainer = $('[data-costs]', view.el);
    function renderCosts() {
      if (type !== 'cong-tac') return;
      costContainer.innerHTML = `<h3 style="margin:20px 0 10px">Công tác phí</h3><p class="small muted">Thành tiền = số lượng × đơn giá.</p>${costs.map((cost, i) => `<div class="cost-line" data-cost="${i}"><label class="field-label">Loại chi phí<select data-cost-type aria-label="Loại chi phí"><option value="">Chọn chi phí</option>${options('cong_tac_phi').map(o => `<option value="${esc(o.value)}" ${o.value === cost.costId ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select></label><label class="field-label">Số lượng<input type="number" min="0.01" step="0.5" value="${Number(cost.qty || 1)}" data-cost-qty aria-label="Số lượng"></label><label class="field-label">Đơn giá<input type="number" min="0" step="1000" value="${Number(cost.amount || 0)}" data-cost-amount aria-label="Đơn giá"></label><button class="icon-button" type="button" data-cost-remove aria-label="Xoá chi phí">${ui.icon('close')}</button></div>`).join('')}<button class="button small" type="button" data-cost-add>${ui.icon('plus')}Thêm chi phí</button><strong class="small" style="float:right" data-cost-total>${u.money(costs.reduce((sum, c) => sum + Number(c.qty) * Number(c.amount), 0))}</strong><div class="field-error" data-cost-error></div>`;
      $$('[data-cost]', costContainer).forEach(line => {
        const i = Number(line.dataset.cost);
        $('[data-cost-type]', line).onchange = e => { costs[i].costId = e.target.value; costs[i].amount = store.catalog('cong_tac_phi').find(x => x.id === e.target.value)?.amount || 0; renderCosts(); };
        $('[data-cost-qty]', line).oninput = e => { costs[i].qty = Number(e.target.value); updateCostTotal(); };
        $('[data-cost-amount]', line).oninput = e => { costs[i].amount = Number(e.target.value); updateCostTotal(); };
        $('[data-cost-remove]', line).onclick = () => { costs.splice(i, 1); renderCosts(); };
      });
      $('[data-cost-add]', costContainer).onclick = () => { costs.push({ costId: '', qty: 1, amount: 0 }); renderCosts(); };
    }
    function updateCostTotal() { $('[data-cost-total]', costContainer).textContent = u.money(costs.reduce((sum, c) => sum + c.qty * c.amount, 0)); }
    renderCosts();

    let selectedEmployee = employeeId;
    function gather() {
      const vals = form.values(), data = {};
      fieldsFor(type, vals.employeeId || employeeId).forEach(f => { data[f.name] = vals[f.name]; });
      if (type === 'cong-tac') data.costs = costs;
      return normalizeData({ ...(record ? source : {}), type, employeeId: vals.employeeId || employeeId, approverId: vals.approverId, followerIds: vals.followerIds || [], description: vals.description, data });
    }

    function conditional() {
      const vals = form.values(), s = settings(type), r = gather(), e = person(r.employeeId);
      if (vals.employeeId && vals.employeeId !== selectedEmployee) {
        selectedEmployee = vals.employeeId;
        form.set('approverId', person(selectedEmployee)?.managerId || '');
        const wrapper = form.field('approverId');
        if (wrapper) {
          const button = $('[data-picker-open]', wrapper);
          button.innerHTML = person(selectedEmployee)?.managerId ? `${ui.avatar(person(selectedEmployee).managerId)}<span>${esc(person(person(selectedEmployee).managerId)?.name)}</span>${ui.icon('down')}` : `<span>Chọn người duyệt</span>${ui.icon('down')}`;
        }
      }
      const hide = (name, hidden) => { const field = form.field(name); if (field) { field.hidden = hidden; $$('input,select', field).forEach(input => { input.disabled = hidden; }); } };
      if (type === 'xin-nghi') {
        hide('fromTime', vals.part !== 'theo-gio');
        hide('toTime', vals.part !== 'theo-gio');
        $('[data-form-summary]', view.el).innerHTML = `<div class="quota-summary"><span>Quỹ phép còn lại của ${esc(e?.name)}<br><small class="muted">Thời lượng đơn: ${u.number(r.data.days)} ngày</small></span><strong>${u.number(e?.leaveQuota)} ngày</strong></div>`;
      }
      if (['lam-them', 'tang-ca'].includes(type)) {
        if (['Chốt bắt buộc phải có', 'Chốt không bắt buộc có', 'Chốt vân tay theo lý do làm thêm'].includes(s.che_do_chot)) form.set('requireCheck', r.data.requireCheck);
        $('[data-form-summary]', view.el).innerHTML = `<div class="quota-summary"><span>Tổng thời gian ${type === 'lam-them' ? 'làm thêm' : 'tăng ca'}<br><small class="muted">Hạn mức tính trên đơn chờ duyệt và đã duyệt.</small></span><strong>${u.number(r.data.hours)} giờ</strong></div>`;
      }
      if (type === 'checkin-out') {
        hide('checkinTime', vals.kind === 'checkout');
        hide('checkoutTime', vals.kind === 'checkin');
        const count = store.list('requests').filter(x => x.id !== record?.id && x.employeeId === r.employeeId && x.type === type && active(x) && String(x.data?.date).slice(0, 7) === String(vals.date).slice(0, 7)).length;
        $('[data-form-summary]', view.el).innerHTML = `<div class="quota-summary"><span>Bổ sung chấm công trong tháng ${esc(String(vals.date || '').slice(0, 7))}<br><small class="muted">${s.gioi_han_theo_thang_tu_nhien ? 'Đang áp dụng giới hạn tháng tự nhiên' : 'Giới hạn tháng tự nhiên đang tắt'}</small></span><strong>${count} / ${s.so_lan_toi_da_moi_thang ?? 3} lần</strong></div>`;
      }
      if (type === 'che-do') $('[data-form-summary]', view.el).innerHTML = `<div class="quota-summary"><span>Số ngày làm theo chế độ</span><strong>${u.number(r.data.days)} ngày</strong></div>`;

      // Live workflow preview
      const previewSteps = buildApprovalSteps(r, session.employeeId);
      const wfBox = $('[data-form-workflow]', view.el);
      if (previewSteps.length && (!defaultSingle || previewSteps.length > 1)) {
        wfBox.innerHTML = `<div class="approval-stepper"><div class="approval-stepper-title">Chuỗi phê duyệt tự động (${previewSteps.length} bước)</div>${previewSteps.map((st, idx) => `<div class="step-row${idx === 0 ? ' is-current' : ''}"><span class="step-index">${idx + 1}</span><div class="step-info"><strong>${esc(st.label)}</strong><small>${esc(person(st.approverId)?.name || 'Chưa xác định')}${st.approverRole === 'hr' ? ' · Nhóm HR' : ''}</small></div></div>`).join('')}</div>`;
      } else {
        wfBox.innerHTML = '';
      }
    }
    form.el.addEventListener('change', conditional);
    form.el.addEventListener('input', event => { if (event.target.type !== 'search') conditional(); });
    conditional();

    $('[data-cancel]', view.el).onclick = onBack || view.close;
    $('[data-submit]', view.el).onclick = () => {
      const request = gather(), errors = form.validate();
      if (type === 'xin-nghi' && request.data.part !== 'theo-gio') { delete errors.fromTime; delete errors.toTime; }
      if (type === 'checkin-out') {
        if (request.data.kind === 'checkin') delete errors.checkoutTime;
        if (request.data.kind === 'checkout') delete errors.checkinTime;
      }
      const steps = buildApprovalSteps(request, session.employeeId);
      if (steps.length) {
        request.approverId = steps[0].approverId;
        delete errors.approverId;
      }
      Object.assign(errors, validate(request, { existing: record }));
      form.errors(errors);
      $('[data-general-error]', view.el).textContent = errors._form || (errors.employeeId && !form.field('employeeId') ? errors.employeeId : '');
      if ($('[data-cost-error]', view.el)) $('[data-cost-error]', view.el).textContent = errors.costs || '';
      if (Object.keys(errors).length) {
        $('.invalid', form.el)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        return;
      }
      const result = saveRequest(request, { files: form.values().attachments });
      if (result.errors) {
        form.errors(result.errors);
        $('[data-general-error]', view.el).textContent = Object.values(result.errors).join(' ');
        return;
      }
      ui.toast(record ? 'Đã lưu thay đổi đơn.' : 'Đã gửi đơn theo quy trình phê duyệt.');
      refreshPage();
      detailDrawer(result.request.id, false, view);
    };
    return view;
  }

  function detailDrawer(id, openChat = false, existingView = null, edit = false, navigationIds = null) {
    const request = store.get('requests', id);
    if (!request || !session.canSee(request)) { ui.toast('Không tìm thấy đơn hoặc bạn không có quyền xem.', 'error'); return; }
    const ids = navigationIds || [...new Set((currentPage === 'list' && listWs && window.location.hash.startsWith('#/don-tu/') ? listWs.rows : [request]).map(row => row.rootId || row.id))];
    if (!ids.includes(id)) ids.push(id);
    const r = request, d = r.data || {}, type = types[r.type] || { label: r.type };
    const { steps, index, step } = session.currentRequestStep(r);
    const canAct = session.isCurrentApprover(r) && r.status === 'cho-duyet';
    const canHrOverride = !canAct && session.isHR && r.status === 'cho-duyet';
    let chatOpen = openChat, chatApi = null;
    const view = existingView || ui.recordPopup({ size: openChat ? 'xl' : 'lg', headerActions: '<button type="button" class="button small rp-chat-toggle" data-rp-chat></button>' });
    const rerender = (next = id) => { chatApi?.destroy(); return detailDrawer(next, chatOpen, view, false, ids); };
    const position = ids.indexOf(id);
    view.setTitle(`${r.code} · ${type.label}`, `${person(r.employeeId)?.name || ''} · ${catalogName('phong_ban', person(r.employeeId)?.departmentId)}`, ui.badge(r.status));
    const detailSize = () => (chatOpen ? 'xl' : 'lg');
    view.setBack(null); view.setSize(detailSize());
    view.el.querySelector('.record-popup').classList.add('rp-request-detail');
    view.el.querySelector('.record-popup').classList.remove('rp-chat-full');
    view.setNav({ index: position, total: ids.length, onPrev: () => rerender(ids[position - 1]), onNext: () => rerender(ids[position + 1]) });
    let chatButton = $('[data-rp-chat]', view.el);
    if (!chatButton) { chatButton = document.createElement('button'); chatButton.type = 'button'; chatButton.className = 'button small rp-chat-toggle'; chatButton.dataset.rpChat = ''; $('[data-rp-nav]', view.el).before(chatButton); }
    chatButton.hidden = false;
    function updateChatButton() { const count = ui.chatUnread(store.get('requests', id)); chatButton.innerHTML = `${ui.icon('chat')}Chat ACEO${count ? `<span class="action-count">${count}</span>` : ''}`; chatButton.setAttribute('aria-expanded', String(chatOpen)); }
    const nextPending = () => ids.slice(position + 1).find(eid => { const row = store.get('requests', eid); return row && session.canSee(row) && row.status === 'cho-duyet' && (session.isCurrentApprover(row) || session.isHR); });
    view.setFooter(`${canEdit(r) ? '<button type="button" class="button" data-edit>Sửa (E)</button>' : ''}${canCancel(r) ? '<button type="button" class="button" data-cancel-request>Huỷ đơn</button>' : ''}<button type="button" class="button" data-print>${ui.icon('print')}In</button><button type="button" class="icon-button rp-shortcuts" aria-label="Phím tắt" title="← → chuyển đơn · A duyệt · R không duyệt · E sửa · F phóng to/thu nhỏ · Esc đóng">${ui.icon('keyboard')}</button>`,
      `${canAct || canHrOverride ? `<div class="rp-approval-note"><input type="text" data-approval-note placeholder="Ghi chú duyệt (bắt buộc khi không duyệt)" aria-label="Ghi chú duyệt (bắt buộc khi không duyệt)" aria-describedby="approval-error-${esc(id)}"><div class="field-error" id="approval-error-${esc(id)}" data-approval-error role="alert"></div></div><button type="button" class="button danger" data-reject>Không duyệt (R)</button><button type="button" class="button success" data-approve>${canHrOverride ? 'Duyệt thay HR (A)' : 'Duyệt (A)'}</button>${nextPending() ? '<button type="button" class="button primary" data-approve-next>Duyệt & sang đơn tiếp ›</button>' : ''}` : r.status === 'da-duyet' && session.isHR ? '<button type="button" class="button danger" data-revoke>Thu hồi phê duyệt</button>' : ''}`);
    const warnings = [], timeErrors = {};
    checkTimeWindow(r, String(r.createdAt || '').slice(0, 10), timeErrors);
    warnings.push(...Object.values(timeErrors));
    const leave = store.catalog('loai_nghi').find(row => row.id === d.leaveTypeId);
    if (r.type === 'xin-nghi' && r.status === 'cho-duyet' && leave?.useLeaveQuota && Number(d.days) > Number(person(r.employeeId)?.leaveQuota || 0)) warnings.push(`Vượt quỹ phép: cần ${u.number(d.days)} ngày, còn ${u.number(person(r.employeeId)?.leaveQuota)} ngày.`);
    const overlaps = store.list('requests').filter(row => row.id !== id && row.employeeId === r.employeeId && row.type === r.type && active(row) && startDate(row) && startDate(row) <= endDate(r) && endDate(row) >= startDate(r));
    if (overlaps.length) warnings.push(`Trùng thời gian với đơn: ${overlaps.map(row => row.code).join(', ')}. Kiểm tra trước khi duyệt.`);
    const warningsHTML = warnings.length ? `<div class="info-banner warning">${ui.icon('alert')}<div>${[...new Set(warnings)].map(esc).join('<br>')}</div></div>` : '';
    const field = (label, value, full = false) => `<div class="detail-field${full ? ' full' : ''}"><label>${esc(label)}</label><div>${value}</div></div>`;
    const canMoney = canSeeRequestMoney(r);
    let extra = '';
    const schema = fieldsFor(r.type, r.employeeId);
    schema.forEach(f => {
      if (d[f.name] === undefined || d[f.name] === '' || (r.type === 'xin-nghi' && ['fromTime', 'toTime'].includes(f.name) && d.part !== 'theo-gio')) return;
      let value = d[f.name], htmlVal = null;
      if (f.type === 'select') { const opts = arr(f.options); value = opts.find(o => String(o.value) === String(value))?.label || Object.values(store.data.catalogs).flat().find(x => x.id === value)?.name || value; }
      if (f.type === 'radio') value = arr(f.options).find(o => o.value === value)?.label || value;
      if (f.type === 'employee') value = person(value)?.name || '—';
      if (f.type === 'date') value = u.date(value);
      if (f.type === 'money' && value !== '' && value != null) {
        if (canMoney) value = u.money(value);
        else { value = PAY_MASK; htmlVal = payMaskHTML(); }
      }
      if (f.type === 'month' && /^\d{4}-\d{2}$/.test(value || '')) value = `Tháng ${value.slice(5)}/${value.slice(0, 4)}`;
      if (f.type === 'toggle') value = value ? 'Có' : 'Không';
      if (f.type === 'multiselect') value = arr(value).map(v => arr(f.options).find(o => String(o.value) === String(v))?.label || v).join(', ');
      extra += field(f.label, htmlVal ?? esc(value));
    });

    const stepperHtml = `<div class="approval-stepper rp-horizontal-steps">
      <div class="approval-stepper-title">Tiến trình phê duyệt (${steps.length} bước)</div>
      <div class="approval-step-track" role="list">${steps.map((st, idx) => {
        const isCurrent = r.status === 'cho-duyet' && idx === index;
        const stCls = st.status === 'da-duyet' ? 'is-done' : st.status === 'khong-duyet' ? 'is-rejected' : isCurrent ? 'is-current' : '';
        const approverName = person(st.approverId)?.name || 'Chưa xác định';
        const statusText = st.status === 'da-duyet' ? `Đã duyệt${st.at ? ` · ${u.dateTime(st.at)}` : ''}` : st.status === 'khong-duyet' ? `Không duyệt${st.at ? ` · ${u.dateTime(st.at)}` : ''}` : isCurrent ? 'Đang chờ duyệt' : 'Chờ đến lượt';
        return `<div class="step-row ${stCls}" role="listitem"${isCurrent ? ' aria-current="step"' : ''}>
          <span class="step-index">${idx + 1}</span>
          <div class="step-info">
            <strong>${esc(st.label)}</strong><small>${esc(approverName)}${st.approverRole === 'hr' ? ' (HR)' : ''}</small>
            <small>${esc(statusText)}${st.note ? ` · “${esc(st.note)}”` : ''}</small>
          </div>
        </div>`;
      }).join('') || '<p class="muted small">Chưa có bước phê duyệt.</p>'}</div>
    </div>`;

    const mainHTML = `
      <div class="detail-summary">
        <div class="cell-person">${ui.avatar(r.employeeId, true)}<div><strong>${esc(person(r.employeeId)?.name || 'Nhân viên')}</strong><p class="small muted" style="margin:4px 0 0">${esc(person(r.employeeId)?.code)} · ${esc(catalogName('phong_ban', person(r.employeeId)?.departmentId))} · ${esc(catalogName('chuc_vu', person(r.employeeId)?.titleId))}${r.type === 'xin-nghi' ? `<br>Quỹ phép còn lại: ${u.number(person(r.employeeId)?.leaveQuota)} ngày` : ''}</p></div></div>
        <div>${ui.badge(r.status)}${r.status === 'cho-duyet' && steps.length > 1 ? `<span class="step-sub-badge">Bước ${index + 1}/${steps.length} – ${esc(step.label)}</span>` : ''}</div>
      </div>
      ${warningsHTML}${isClosed(r) ? '<div class="info-banner warning">Kỳ đơn đã chốt; các đơn chờ duyệt sẽ tự động chuyển Không duyệt khi hết thời gian chờ.</div>' : ''}
      ${canHrOverride ? `<div class="info-banner">Đang chờ <strong>${esc(person(step.approverId)?.name || step.label)}</strong> duyệt (Bước ${index + 1}/${steps.length}). Đổi tài khoản góc trên phải để duyệt đúng vai trò, hoặc dùng quyền HR duyệt thay bước này.</div>` : ''}

      <div data-detail-info>
        <div class="detail-grid">
          ${field('Thời gian', esc(dateLabel(r)))}
          ${field('Thời lượng', durationHTML(r))}
          ${field('Người duyệt hiện tại', esc(person(step?.approverId || r.approverId)?.name || 'Chưa có'))}
          ${field('Người tạo', esc(person(r.createdBy)?.name || '—'))}
          ${extra}
          ${field('Người theo dõi', esc(arr(r.followerIds).map(x => person(x)?.name || x).join(', ') || 'Không có'))}
          ${field('Ngày tạo', `${u.date(r.createdAt)} ${esc(String(r.createdAt || '').slice(11, 16))}`)}
          ${field('Mô tả', esc(r.description || 'Không có mô tả').replace(/\n/g, '<br>'), true)}
          ${requestAttachments(r).length ? field('Đính kèm', requestAttachments(r).map((file, i) => `<button type="button" class="chip request-file-chip" data-request-file="${i}">📎 ${esc(file.name)}</button>`).join(' '), true) : ''}
        </div>
        ${r.type === 'cong-tac' && arr(d.costs).length ? `<hr class="section-divider"><h3>Công tác phí</h3><div class="table-scroll"><table><thead><tr><th>Chi phí</th><th>SL</th>${canMoney ? '<th>Đơn giá</th><th>Thành tiền</th>' : ''}</tr></thead><tbody>${d.costs.map(c => `<tr><td>${esc(catalogName('cong_tac_phi', c.costId))}</td><td>${u.number(c.qty)}</td>${canMoney ? `<td>${u.money(c.amount)}</td><td>${u.money(c.qty * c.amount)}</td>` : ''}</tr>`).join('')}</tbody></table></div><p style="text-align:right"><strong>Tổng: ${canMoney ? u.money(d.costs.reduce((sum, c) => sum + c.qty * c.amount, 0)) : payMaskHTML()}</strong></p>` : ''}
      </div>
      ${stepperHtml}<h3>Lịch sử xử lý</h3><div data-detail-history>${ui.timeline(r.history)}</div>
    `;
    view.setContent(`<div data-request-layout><div class="rp-main">${mainHTML}</div><aside class="rp-side" data-chat-side hidden></aside></div>`);
    $$('[data-request-file]', view.el).forEach(button => button.onclick = () => requestFiles(id, requestAttachments(r)[Number(button.dataset.requestFile)]?.id));
    function toggleChat(force) {
      chatApi?.destroy(); chatApi = null; chatOpen = force ?? !chatOpen;
      const layout = $('[data-request-layout]', view.el), side = $('[data-chat-side]', view.el);
      layout.classList.toggle('rp-split', chatOpen); side.hidden = !chatOpen;
      view.setSize(detailSize());
      if (chatOpen) chatApi = ui.chatPanel(side, { entity: 'requests', id, title: `${type.label} ${r.code} · ${person(r.employeeId)?.name || ''}` });
      updateChatButton(); if (currentPage === 'list' && window.location.hash.startsWith('#/don-tu/')) listWs?.refresh();
    }
    chatButton.onclick = () => toggleChat();
    $('[data-chat-side]', view.el).addEventListener('chat:close', () => toggleChat(false));
    toggleChat(chatOpen);
    const noteInput = $('[data-approval-note]', view.el);
    if (noteInput) noteInput.oninput = () => { $('[data-approval-error]', view.el).textContent = ''; noteInput.setAttribute('aria-invalid', 'false'); };
    const signature = JSON.stringify([r.status, r.currentStep, r.approvalSteps, r.approverId]);
    async function approve(target, advance = false) {
      const noteInput = $('[data-approval-note]', view.el), note = noteInput?.value.trim() || '';
      if (target === 'khong-duyet' && !note) { $('[data-approval-error]', view.el).textContent = 'Vui lòng nhập ghi chú không duyệt.'; noteInput.setAttribute('aria-invalid', 'true'); noteInput.focus(); return; }
      if (canHrOverride && !(await ui.confirmDialog({ title: 'HR duyệt thay bước hiện tại', message: `${r.code} đang chờ ${person(step?.approverId)?.name || step?.label}. Xác nhận xử lý thay bằng quyền HR.`, confirmLabel: target === 'da-duyet' ? 'Duyệt thay (HR)' : 'Không duyệt thay (HR)', danger: target !== 'da-duyet' }))) return;
      const latest = store.get('requests', id);
      if (!latest || signature !== JSON.stringify([latest.status, latest.currentStep, latest.approvalSteps, latest.approverId])) { ui.toast('Đơn đã chuyển bước hoặc trạng thái. Vui lòng kiểm tra lại.', 'error'); rerender(); return; }
      const next = advance ? nextPending() : null;
      const result = transition(id, target, note, { hrOverride: canHrOverride });
      if (result.error) { ui.toast(result.error, 'error'); return; }
      ui.toast(result.advanced ? `Đã duyệt bước ${index + 1}/${steps.length}. Đơn đã chuyển tới bước tiếp theo.` : target === 'da-duyet' ? 'Đã duyệt đơn.' : 'Đã không duyệt đơn.');
      refreshPage(); rerender(next || id);
    }
    const editRecord = () => { if (!canEdit(store.get('requests', id))) return; chatApi?.destroy(); requestForm(r.type, { record: store.get('requests', id), popup: view, onBack: () => rerender() }); };
    const bind = (selector, handler) => { const button = $(selector, view.el); if (button) button.onclick = handler; };
    bind('[data-edit]', editRecord);
    bind('[data-print]', () => window.print());
    bind('[data-cancel-request]', async () => { await quickTransition(store.get('requests', id), 'huy'); rerender(); });
    bind('[data-revoke]', async () => { await quickTransition(store.get('requests', id), 'khong-duyet'); rerender(); });
    bind('[data-approve]', () => approve('da-duyet')); bind('[data-reject]', () => approve('khong-duyet')); bind('[data-approve-next]', () => approve('da-duyet', true));
    view.setShortcuts({ a: () => $('[data-approve]', view.el)?.click(), r: () => $('[data-reject]', view.el)?.click(), e: editRecord });
    if (edit) editRecord();
    return view;
  }

  function splitRows(requests) {
    return requests.flatMap(r => {
      const d = r.data || {}, leave = store.catalog('loai_nghi').find(x => x.id === d.leaveTypeId), s = settings('xin-nghi');
      if (r.type !== 'xin-nghi' || !s.tach_nghi_phep_nghi_bu || !(leave?.useLeaveQuota || /nghi bu|nghi phep/.test(u.fold(leave?.name))) || d.from === d.to) return [r];
      const all = u.dates(d.from, d.to), actual = s.tinh_cong_theo_ngay_thuc_te && !s.chan_ngay_chua_phan_ca && !s.chan_ngay_nghi_tuan_le;
      const days = actual ? all : all.filter(date => u.isWorkingDay(date));
      return days.length ? days.map((date, i) => ({ ...r, id: `${r.id}::${date}`, rootId: r.id, displayDay: date, lineNumber: i + 1, lineCount: days.length, data: { ...d, from: date, to: date, days: i === days.length - 1 ? Math.round((Number(d.days || 0) - Math.round(Number(d.days || 0) / days.length * 10000) / 10000 * (days.length - 1)) * 10000) / 10000 : Math.round(Number(d.days || 0) / days.length * 10000) / 10000 } })) : [r];
    });
  }

  const originalRequest = r => store.get('requests', r.rootId || r.id);
  const canCancel = r => !!r && ((r.status === 'cho-duyet' && (session.isHR || r.createdBy === session.employeeId || r.employeeId === session.employeeId)) || (r.status === 'da-duyet' && session.isHR));
  async function quickTransition(row, target) {
    const r = originalRequest(row);
    if (!r || !session.canSee(r)) return;
    const { steps, index } = session.currentRequestStep(r);
    const signature = JSON.stringify([r.status, r.currentStep, r.approvalSteps, r.approverId]);
    const hrOverride = r.status === 'cho-duyet' && !session.isCurrentApprover(r) && session.isHR;
    const approved = r.status === 'da-duyet';
    let note = '';
    if (target !== 'da-duyet' || hrOverride) {
      const result = await ui.confirmDialog({
        title: target === 'da-duyet' ? 'HR duyệt thay bước hiện tại' : target === 'huy' ? 'Huỷ đơn' : approved ? 'Thu hồi phê duyệt' : 'Không duyệt đơn',
        message: `${r.code} · ${person(r.employeeId)?.name} · Bước ${index + 1}/${steps.length}${approved ? ' · Hoàn quỹ phép nếu đã trừ.' : ''}`,
        requireNote: target === 'khong-duyet' || approved,
        confirmLabel: target === 'da-duyet' ? 'Duyệt thay (HR)' : target === 'huy' ? 'Huỷ đơn' : 'Không duyệt', danger: target !== 'da-duyet'
      });
      if (!result) return;
      note = typeof result === 'string' ? result : '';
    }
    const latest = originalRequest(row);
    if (!latest || signature !== JSON.stringify([latest.status, latest.currentStep, latest.approvalSteps, latest.approverId])) {
      ui.toast('Đơn đã chuyển bước hoặc trạng thái. Vui lòng kiểm tra lại.', 'error'); refreshPage(); return;
    }
    const result = transition(r.id, target, note, { hrOverride });
    if (result.error) { ui.toast(result.error, 'error'); refreshPage(); return; }
    refreshPage();
    ui.toast(result.advanced ? `Đã duyệt bước ${index + 1}/${steps.length}. Chờ ${person(result.nextStep?.approverId)?.name || result.nextStep?.label}.` : 'Đã cập nhật trạng thái đơn.');
  }
  function requestAttachments(r) {
    if (!r) return [];
    const explicit = [...arr(r.attachments), ...arr(r.files), ...arr(r.data?.attachments), ...arr(r.data?.files)];
    const source = [...explicit, ...arr(r.history).filter(h => String(h.action).includes('Đính kèm tệp')).flatMap(h => String(h.note || '').split(/[,;\n]+/).map(name => ({ name: name.trim(), date: h.at })))];
    const names = new Set();
    return source.flatMap((entry, i) => {
      const file = typeof entry === 'string' ? { name: entry } : entry;
      const name = file?.name || file?.fileName;
      if (!name || names.has(name)) return [];
      names.add(name);
      const kind = /\.(png|jpe?g|gif|webp)$/i.test(name) ? 'img' : /\.docx?$/i.test(name) ? 'doc' : /\.html?$/i.test(name) ? 'html' : 'pdf';
      return [{ id: file.id || `${r.id}-file-${i}`, name, kind, date: file.date || file.at || r.createdAt, size: typeof file.size === 'number' ? `${Math.max(1, Math.round(file.size / 1024))} KB (mô phỏng)` : file.size || '128 KB (mô phỏng)' }];
    });
  }

  function requestFiles(id, initialFileId) {
    const r = store.get('requests', id);
    if (!r || !session.canSee(r)) return ui.toast('Không có quyền xem file đính kèm.', 'error');
    return ui.fileViewer({ title: `FILE ĐÍNH KÈM · ${r.code}`, subtitle: person(r.employeeId)?.name || '', groups: [{ label: 'Đính kèm', files: requestAttachments(r) }], initialFileId });
  }

  function ensureDemoAttachments() {
    if (store.setting('donTu._demoAttachments', false)) return;
    store.transaction(() => {
      const requests = store.list('requests');
      const missing = Math.max(0, 5 - requests.filter(r => requestAttachments(r).length).length);
      requests.filter(r => !requestAttachments(r).length).slice(0, missing).forEach((r, i) => {
        store.update('requests', r.id, { attachments: [{ id: `${r.id}-demo-file`, name: `${['Ban-giao', 'Giay-xac-nhan', 'Chung-tu', 'Lich-cong-tac', 'De-nghi'][i]}-${r.code}.${i === 1 ? 'docx' : i === 2 ? 'jpg' : 'pdf'}`, date: r.createdAt, size: `${96 + i * 24} KB (mô phỏng)` }] });
      });
      store.saveSetting('donTu._demoAttachments', true);
    });
  }

  function requestActions() {
    const applicable = (row, test) => { const r = originalRequest(row); return !!r && session.canSee(r) && test(r); };
    return [
      { id: 'view', icon: 'eye', label: 'Xem', tone: 'blue', group: 'view', onClick: row => detailDrawer(row.rootId || row.id) },
      { id: 'files', icon: 'file', label: 'Xem file đính kèm', tone: 'blue', group: 'view', visible: row => applicable(row, r => requestAttachments(r).length > 0), badge: row => requestAttachments(originalRequest(row)).length, onClick: row => requestFiles(row.rootId || row.id) },
      { id: 'chat', icon: 'chat', label: 'Trao đổi (Chat ACEO)', tone: 'blue', group: 'view', visible: row => applicable(row, () => true), badge: row => ui.chatUnread(originalRequest(row)), onClick: row => detailDrawer(row.rootId || row.id, true) },
      { id: 'approve', icon: 'approve', label: row => {
        const r = originalRequest(row), { index, steps } = session.currentRequestStep(r);
        return `${session.isCurrentApprover(r) ? 'Duyệt' : 'Duyệt thay (HR)'} · Bước ${index + 1}/${steps.length}`;
      }, tone: 'green', group: 'approval', visible: row => applicable(row, r => r.status === 'cho-duyet' && (session.isCurrentApprover(r) || session.isHR)), onClick: row => quickTransition(row, 'da-duyet') },
      { id: 'reject', icon: 'reject', label: row => originalRequest(row)?.status === 'da-duyet' ? 'Không duyệt (thu hồi phê duyệt)' : 'Không duyệt', tone: 'red', group: 'approval', visible: row => applicable(row, r => (r.status === 'cho-duyet' && (session.isCurrentApprover(r) || session.isHR)) || (r.status === 'da-duyet' && session.isHR)), onClick: row => quickTransition(row, 'khong-duyet') },
      { id: 'edit', icon: 'edit', label: 'Sửa', tone: 'blue', group: 'edit', visible: row => applicable(row, r => enabled(r.type) && canEdit(r)), onClick: row => { const r = originalRequest(row); requestForm(r.type, { record: r }); } },
      { id: 'cancel', icon: 'close', label: 'Huỷ', tone: 'orange', group: 'edit', visible: row => applicable(row, canCancel), onClick: row => quickTransition(row, 'huy') }
    ];
  }

  function requestColumns() {
    return [
      { key: 'code', label: 'Mã đơn', render: r => `<span style="color:var(--aceo-brand);font-weight:500">${esc(r.code)}</span>${r.lineCount ? `<small class="muted" style="display:block;margin-top:2px">Dòng ${r.lineNumber}/${r.lineCount}</small>` : ''}` },
      { key: 'type', label: 'Loại đơn', value: r => types[r.type]?.label || r.type, render: r => `<span class="cell-type">${typeMarker(r.type)}${esc(types[r.type]?.short || r.type)}</span>` },
      { key: 'employeeId', label: 'Nhân viên', value: r => person(r.employeeId)?.name || r.employeeId, render: r => `<div class="cell-person">${ui.avatar(r.employeeId)}<span>${esc(person(r.employeeId)?.name || r.employeeId)}<small>${esc(catalogName('phong_ban', person(r.employeeId)?.departmentId))}</small></span></div>` },
      { key: 'date', label: 'Thời gian', value: r => startDate(r), render: r => `<span style="font-size:12.5px">${esc(dateLabel(r))}</span>` },
      { key: 'duration', label: 'Ngày / giờ', value: duration, render: durationHTML },
      { key: 'reason', label: 'Lý do', value: r => catalogName(types[r.type]?.reason || 'ly_do_xin_nghi', r.data?.reasonId), render: r => `<div class="cell-ellipsis" title="${esc(catalogName(types[r.type]?.reason || 'ly_do_xin_nghi', r.data?.reasonId))}">${esc(catalogName(types[r.type]?.reason || 'ly_do_xin_nghi', r.data?.reasonId))}</div>` },
      {
        key: 'approverId', label: 'Người duyệt',
        value: r => { const { step } = session.currentRequestStep(r); return person(step?.approverId || r.approverId)?.name || 'Chưa có'; },
        render: r => {
          const { steps, index, step } = session.currentRequestStep(r);
          return `<span>${esc(person(step?.approverId || r.approverId)?.name || 'Chưa có')}</span>${steps.length > 1 ? `<small class="muted" style="display:block;font-size:11px">Bước ${index + 1}/${steps.length}</small>` : ''}`;
        }
      },
      {
        key: 'status', label: 'Trạng thái',
        value: r => ({ 'cho-duyet': 'Chờ duyệt', 'da-duyet': 'Đã duyệt', 'khong-duyet': 'Không duyệt', huy: 'Đã huỷ' })[r.status] || r.status,
        render: r => {
          const { steps, index, step } = session.currentRequestStep(r);
          return `${ui.badge(r.status)}${r.status === 'cho-duyet' && steps.length > 1 ? `<span class="step-sub-badge">Bước ${index + 1}/${steps.length} – ${esc(step.label)}</span>` : ''}`;
        }
      },
      { key: 'createdAt', label: 'Ngày tạo', value: r => r.createdAt, render: r => `<span class="muted small">${u.date(r.createdAt)}</span>` }
    ];
  }

  function enabledAddMenu() {
    return Object.entries(types).filter(([key]) => enabled(key)).map(([key, t]) => ({
      label: t.label,
      marker: typeMarker(key),
      onClick: () => requestForm(key)
    }));
  }

  function requestImportSpec() {
    return {
      title: 'Đơn từ',
      templateFilename: 'aceo-mau-don-tu.csv',
      columns: [
        { key: 'type', label: 'Loại đơn (xin-nghi/lam-them/...)' },
        { key: 'employeeCode', label: 'Mã nhân viên' },
        { key: 'from', label: 'Từ ngày (yyyy-mm-dd)' },
        { key: 'to', label: 'Đến ngày (yyyy-mm-dd)' },
        { key: 'leaveTypeCode', label: 'Mã loại nghỉ' },
        { key: 'reasonCode', label: 'Mã lý do' },
        { key: 'description', label: 'Mô tả' }
      ],
      sampleRows: () => {
        const firstEmp = store.list('employees').find(e => e.status !== 'nghi-viec');
        const firstReason = store.catalog('ly_do_xin_nghi')[0];
        const firstLeave = store.catalog('loai_nghi')[0];
        return [
          { type: 'xin-nghi', employeeCode: firstEmp?.code || 'NV004', from: u.addDays(u.today(), 3), to: u.addDays(u.today(), 3), leaveTypeCode: firstLeave?.code || 'PHEP_NAM', reasonCode: firstReason?.code || 'VIEC_GD', description: 'Đơn xin nghỉ nhập từ CSV' }
        ];
      },
      validateRow(raw) {
        const type = String(raw.type || '').trim();
        if (!types[type]) return { error: `Loại đơn "${type}" không hợp lệ` };
        const emp = store.list('employees').find(e => u.fold(e.code) === u.fold(raw.employeeCode));
        if (!emp) return { error: `Không tìm thấy nhân viên mã ${raw.employeeCode}` };
        const from = raw.from || u.today(), to = raw.to || from;
        const data = { from, to, date: from, lastDay: from, part: 'ca-ngay', fromTime: '18:00', toTime: '20:00', kind: 'ca-hai', checkinTime: '08:00', checkoutTime: '17:30' };
        if (type === 'xin-nghi') {
          const lt = store.catalog('loai_nghi').find(x => u.fold(x.code) === u.fold(raw.leaveTypeCode) || u.fold(x.name) === u.fold(raw.leaveTypeCode)) || store.catalog('loai_nghi')[0];
          data.leaveTypeId = lt?.id || '';
        }
        if (types[type].reason) {
          const rs = store.catalog(types[type].reason).find(x => u.fold(x.code) === u.fold(raw.reasonCode) || u.fold(x.name) === u.fold(raw.reasonCode)) || store.catalog(types[type].reason)[0];
          data.reasonId = rs?.id || '';
        }
        const req = normalizeData({ type, employeeId: emp.id, approverId: emp.managerId || findPrimaryHR()?.id || '', description: raw.description || 'Nhập từ CSV', data });
        const errs = validate(req, { checkPermission: false });
        if (Object.keys(errs).length) return { error: Object.values(errs)[0] };
        return { record: req };
      },
      commit(records) {
        store.transaction(() => {
          records.forEach(req => saveRequest(req, { checkPermission: false }));
          store.logActivity({ module: 'don-tu', section: 'Danh sách đơn từ', action: `Import CSV (${records.length} đơn)` });
        });
        return records.length;
      }
    };
  }

  function closePeriodDialog() {
    if (!session.isHR) return;
    const view = ui.modal({
      size: 'sm',
      rememberMax: false,
      title: 'Chốt đơn từ theo tháng',
      content: `<div class="info-banner warning">Sau khi chốt, đơn chờ duyệt thuộc tháng này sẽ chuyển sang Không duyệt sau ${other().so_ngay_tu_dong_khong_duyet} ngày.</div><div class="field"><label class="field-label" for="close-month">Tháng cần chốt</label><input id="close-month" type="month" value="${u.today().slice(0, 7)}"><span class="field-error" data-close-error></span></div>`,
      footer: '<button class="button" data-cancel>Đóng</button><button class="button primary" data-confirm>Chốt tháng</button>'
    });
    $('[data-cancel]', view.el).onclick = view.close;
    $('[data-confirm]', view.el).onclick = () => {
      const month = $('#close-month', view.el).value;
      if (!/^\d{4}-\d{2}$/.test(month)) { $('[data-close-error]', view.el).textContent = 'Vui lòng chọn tháng cần chốt.'; return; }
      if (closures().some(c => c.month === month)) { $('[data-close-error]', view.el).textContent = 'Tháng này đã được chốt.'; return; }
      const days = Number(other().so_ngay_tu_dong_khong_duyet || 0), now = new Date(), due = new Date(now);
      due.setDate(due.getDate() + days);
      store.transaction(() => {
        store.saveSetting('donTu.cai-dat-khac.closedPeriods', [...closures(), { month, at: now.toISOString(), dueAt: due.toISOString(), by: session.employeeId, days }]);
        store.list('requests').filter(r => startDate(r).slice(0, 7) === month).forEach(r => store.update('requests', r.id, { history: [...arr(r.history), { at: now.toISOString(), by: session.employeeId, action: 'Chốt đơn từ', note: `Kỳ ${month}; tự động xử lý đơn chờ duyệt sau ${days} ngày.` }] }));
        store.logActivity({ module: 'don-tu', section: 'Chốt kỳ đơn từ', action: `Chốt kỳ tháng ${month}`, detail: `Tự động không duyệt sau ${days} ngày.` });
      });
      const processed = processClosures();
      view.close();
      refreshPage();
      ui.toast(`Đã chốt tháng ${month}.${processed ? ` ${processed} đơn đã chuyển sang Không duyệt.` : ''}`);
    };
  }

  /* ========== VIEWS ========== */
  let listWs = null, currentPage = '';

  function listPage(initialTab = 'can-duyet') {
    currentPage = 'list';
    const allowedTab = initialTab === 'tat-ca' && session.role === 'employee' ? 'cua-ban' : initialTab;
    listWs = ui.listWorkspace(ui.main(), {
      id: 'don-tu-requests',
      entity: 'requests',
      title: ({ year }) => (year === 'all' ? 'Danh sách đơn từ' : `Danh sách đơn từ năm ${year}`),
      addTitle: 'Tạo đơn mới',
      addMenu: enabledAddMenu,
      searchPlaceholder: 'Tìm kiếm',
      searchText: r => [r.code, types[r.type]?.label, person(r.employeeId)?.name, person(r.employeeId)?.code, r.description, catalogName(types[r.type]?.reason || '', r.data?.reasonId)].join(' '),
      rows: () => visible().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
      transformRows: splitRows,
      activeTab: allowedTab,
      tabIconPosition: 'top',
      dateOf: r => startDate(r) || String(r.createdAt || '').slice(0, 10),
      yearFilter: {
        defaultYear: u.today().slice(0, 4),
        years: rows => {
          const set = new Set([u.today().slice(0, 4)]);
          rows.forEach(r => { const y = String(startDate(r) || r.createdAt || '').slice(0, 4); if (/^\d{4}$/.test(y)) set.add(y); });
          return [...set].sort((a, b) => b.localeCompare(a));
        },
        test: (r, year) => String(startDate(r) || r.createdAt || '').slice(0, 4) === year
      },
      tabs: [
        { id: 'can-duyet', icon: 'approve', label: 'Chờ bạn duyệt', test: r => session.canApprove(r) },
        { id: 'cho-duyet', icon: 'clock', label: 'Chờ duyệt', test: r => r.status === 'cho-duyet' },
        { id: 'da-duyet', icon: 'check', label: 'Đã duyệt', test: r => r.status === 'da-duyet' },
        { id: 'cua-ban', icon: 'user', label: 'Đơn của bạn', test: r => r.employeeId === session.employeeId || r.createdBy === session.employeeId },
        { id: 'phong-ban', icon: 'users', label: 'Phòng ban bạn', test: r => person(r.employeeId)?.departmentId === session.employee.departmentId },
        { id: 'tat-ca', icon: 'menu', label: 'Tất cả', visible: () => session.role !== 'employee', test: () => true }
      ],
      sideFilters: [
        {
          title: 'Loại đơn', key: 'type',
          items: rows => Object.entries(types).map(([val, t]) => ({ value: val, label: t.label, count: rows.filter(r => r.type === val).length })),
          test: (r, val) => r.type === val
        },
        {
          title: 'Phòng ban', key: 'dept',
          items: rows => store.catalog('phong_ban').filter(d => d.active !== false).map(d => ({ value: d.id, label: d.name, count: rows.filter(r => person(r.employeeId)?.departmentId === d.id).length })),
          test: (r, val) => person(r.employeeId)?.departmentId === val
        }
      ],
      filters: [
        { key: 'type', label: 'Loại đơn', options: Object.entries(types).map(([value, t]) => ({ value, label: t.short })) },
        { key: 'status', label: 'Trạng thái', options: [{ value: 'cho-duyet', label: 'Chờ duyệt' }, { value: 'da-duyet', label: 'Đã duyệt' }, { value: 'khong-duyet', label: 'Không duyệt' }, { value: 'huy', label: 'Đã huỷ' }] },
        { key: 'department', label: 'Phòng ban', options: () => options('phong_ban'), test: (r, v) => person(r.employeeId)?.departmentId === v },
        { key: 'from', label: 'Từ ngày', type: 'date', test: (r, v) => endDate(r) >= v },
        { key: 'to', label: 'Đến ngày', type: 'date', test: (r, v) => startDate(r) <= v }
      ],
      columns: requestColumns(),
      rowActions: requestActions(),
      toolbarExtra: session.isHR ? `<button type="button" class="ws-tool-btn text" data-close-period>${ui.icon('calendar')}<span>Chốt kỳ tháng</span></button>` : '',
      bindToolbarExtra: el => { if ($('[data-close-period]', el)) $('[data-close-period]', el).onclick = closePeriodDialog; },
      banner: () => closures().length ? `<div style="padding:10px 16px 0"><div class="info-banner" style="margin:0">${ui.icon('info')}<span>Kỳ đã chốt: ${closures().map(c => `${esc(c.month)} (tự động xử lý từ ${u.date(c.dueAt)})`).join(' · ')}</span></div></div>` : '',
      importSpec: requestImportSpec(),
      filename: 'aceo-don-tu.csv',
      settingsPath: 'don-tu/cai-dat/cai-dat-chung',
      onRow: r => detailDrawer(r.rootId || r.id)
    });
  }

  function computeAlerts() {
    const todayStr = u.today();
    const rows = visible();
    const overduePending = rows.filter(r => r.status === 'cho-duyet' && u.diffDays(todayStr, String(r.createdAt || '').slice(0, 10)) >= 2)
      .map(r => ({ request: r, days: u.diffDays(todayStr, String(r.createdAt || '').slice(0, 10)) }))
      .sort((a, b) => b.days - a.days);

    const closedList = closures();
    const autoRejectSoon = rows.filter(r => r.status === 'cho-duyet' && closedList.some(c => c.month === startDate(r).slice(0, 7)))
      .map(r => {
        const c = closedList.find(x => x.month === startDate(r).slice(0, 7));
        const left = u.diffDays(String(c.dueAt).slice(0, 10), todayStr);
        return { request: r, closure: c, daysLeft: left };
      });

    const otSetting = settings('lam-them');
    const otAlerts = [];
    const seenEmp = new Set();
    const emps = session.isHR ? store.list('employees').filter(e => e.status !== 'nghi-viec') : store.list('employees').filter(e => e.status !== 'nghi-viec' && (e.id === session.employeeId || e.managerId === session.employeeId));
    emps.forEach(emp => {
      const dept = store.catalog('phong_ban').find(d => d.id === emp.departmentId);
      const empOt = store.list('requests').filter(x => x.employeeId === emp.id && active(x) && (x.type === 'lam-them' || (otSetting.cong_don_gio_tang_ca && x.type === 'tang-ca')));
      arr(otSetting.gio_lam_them_toi_da)
        .filter(lim => ['Toàn hệ thống', 'Toàn công ty', 'all', ''].includes(lim.pham_vi) || lim.pham_vi === emp.departmentId || lim.pham_vi === dept?.name)
        .forEach(lim => {
          for (const kind of ['ngay', 'tuan', 'thang', 'nam']) {
            const cap = Number(lim[kind]);
            if (!(cap > 0)) continue;
            const curKey = periodKey(todayStr, kind);
            const total = empOt.filter(x => periodKey(x.data?.date, kind) === curKey).reduce((s, x) => s + Number(x.data?.hours || 0), 0);
            if (total >= cap * 0.8 && !seenEmp.has(`${emp.id}:${kind}`)) {
              seenEmp.add(`${emp.id}:${kind}`);
              otAlerts.push({ employee: emp, kind, total, cap, exceeded: total > cap });
            }
          }
        });
    });

    const quotaAlerts = emps.map(emp => {
      const pendingLeave = store.list('requests').filter(r => r.employeeId === emp.id && r.type === 'xin-nghi' && r.status === 'cho-duyet' && store.catalog('loai_nghi').find(x => x.id === r.data?.leaveTypeId)?.useLeaveQuota).reduce((s, r) => s + Number(r.data?.days || 0), 0);
      const projected = Number(emp.leaveQuota || 0) - pendingLeave;
      if (Number(emp.leaveQuota || 0) < 0 || projected < 0) return { employee: emp, quota: Number(emp.leaveQuota || 0), pendingLeave, projected, negative: true };
      if (emp.status === 'chinh-thuc' && Number(emp.leaveQuota || 0) <= 1) return { employee: emp, quota: Number(emp.leaveQuota || 0), pendingLeave, projected, negative: false };
      return null;
    }).filter(Boolean);

    return { overduePending, autoRejectSoon, otAlerts, quotaAlerts, total: overduePending.length + autoRejectSoon.length + otAlerts.length + quotaAlerts.length };
  }

  function alertsPage() {
    currentPage = 'alerts';
    listWs = null;
    ui.setHeader({ title: 'Cảnh báo đơn từ', addTitle: 'Tạo đơn mới', addMenu: enabledAddMenu(), searchPlaceholder: 'Tìm kiếm nhanh…' });
    const data = computeAlerts();
    const kindNames = { ngay: 'ngày', tuan: 'tuần', thang: 'tháng', nam: 'năm' };
    ui.main().innerHTML = `<div class="ws-content-pad">
      <div class="stats-grid">
        <div class="panel stat-card"><span class="stat-icon" style="--tone:var(--aceo-warning);--tint:var(--aceo-warning-soft)">${ui.icon('clock')}</span><div><div class="stat-label">Chờ duyệt quá 2 ngày</div><div class="stat-value">${data.overduePending.length}</div><div class="stat-note">Cần nhắc người duyệt</div></div></div>
        <div class="panel stat-card"><span class="stat-icon" style="--tone:var(--aceo-danger);--tint:var(--aceo-danger-soft)">${ui.icon('alert')}</span><div><div class="stat-label">Sắp tự động không duyệt</div><div class="stat-value">${data.autoRejectSoon.length}</div><div class="stat-note">Thuộc kỳ đã chốt</div></div></div>
        <div class="panel stat-card"><span class="stat-icon" style="--tone:var(--aceo-purple);--tint:var(--aceo-surface-muted)">${ui.icon('briefcase')}</span><div><div class="stat-label">Vượt / tiệm cận giới hạn OT</div><div class="stat-value">${data.otAlerts.length}</div><div class="stat-note">Từ 80% hạn mức trở lên</div></div></div>
        <div class="panel stat-card"><span class="stat-icon" style="--tone:var(--aceo-brand);--tint:var(--aceo-brand-soft)">${ui.icon('users')}</span><div><div class="stat-label">Quỹ phép âm / sắp hết</div><div class="stat-value">${data.quotaAlerts.length}</div><div class="stat-note">Âm hoặc còn ≤ 1 ngày</div></div></div>
      </div>
      <div class="alert-groups">
        <section class="alert-card">
          <div class="alert-card-head"><h2>${ui.icon('clock')} Đơn chờ duyệt quá 2 ngày</h2><span class="badge cho-duyet">${data.overduePending.length}</span></div>
          ${data.overduePending.map(({ request: r, days }) => {
            const { steps, index, step } = session.currentRequestStep(r);
            return `<div class="alert-row"><button type="button" class="alert-row-link" data-open-req="${esc(r.id)}"><div class="alert-row-main">${typeMarker(r.type)}<div><strong>${esc(r.code)} · ${esc(person(r.employeeId)?.name)} (${esc(types[r.type]?.short)})</strong><small>Tạo ngày ${u.date(r.createdAt)} · Đang chờ: ${esc(person(step?.approverId || r.approverId)?.name || '—')}${steps.length > 1 ? ` (Bước ${index + 1}/${steps.length} – ${esc(step.label)})` : ''}</small></div></div><span class="alert-pill warn">Chờ ${days} ngày</span></button><div data-request-actions="${esc(r.id)}">${ui.rowActionsHTML(requestActions(), r)}</div></div>`;
          }).join('') || ui.emptyInline('Không có đơn chờ duyệt quá 2 ngày')}
        </section>

        <section class="alert-card">
          <div class="alert-card-head"><h2>${ui.icon('alert')} Đơn sắp bị tự động không duyệt</h2><span class="badge khong-duyet">${data.autoRejectSoon.length}</span></div>
          ${data.autoRejectSoon.map(({ request: r, closure, daysLeft }) => `<div class="alert-row"><button type="button" class="alert-row-link" data-open-req="${esc(r.id)}"><div class="alert-row-main">${typeMarker(r.type)}<div><strong>${esc(r.code)} · ${esc(person(r.employeeId)?.name)}</strong><small>Kỳ ${esc(closure.month)} đã chốt · Hạn xử lý ${u.date(closure.dueAt)}</small></div></div><span class="alert-pill danger">${daysLeft <= 0 ? 'Đến hạn hôm nay' : `Còn ${daysLeft} ngày`}</span></button><div data-request-actions="${esc(r.id)}">${ui.rowActionsHTML(requestActions(), r)}</div></div>`).join('') || ui.emptyInline('Không có đơn chờ thuộc kỳ đã chốt')}
        </section>

        <section class="alert-card">
          <div class="alert-card-head"><h2>${ui.icon('briefcase')} Nhân viên vượt / tiệm cận giới hạn OT</h2><span class="badge cho-duyet">${data.otAlerts.length}</span></div>
          ${data.otAlerts.map(item => `<a class="alert-row" href="#/ho-so/chi-tiet/${esc(item.employee.id)}"><div class="alert-row-main">${ui.avatar(item.employee)}<div><strong>${esc(item.employee.name)} · ${esc(item.employee.code)}</strong><small>${esc(catalogName('phong_ban', item.employee.departmentId))} · Hạn mức theo ${kindNames[item.kind]}</small></div></div><span class="alert-pill ${item.exceeded ? 'danger' : 'warn'}">${u.number(item.total)} / ${u.number(item.cap)} giờ</span></a>`).join('') || ui.emptyInline('Chưa có nhân viên vượt hoặc tiệm cận giới hạn OT')}
        </section>

        <section class="alert-card">
          <div class="alert-card-head"><h2>${ui.icon('info')} Quỹ phép âm hoặc sắp hết</h2><span class="badge cho-duyet">${data.quotaAlerts.length}</span></div>
          ${data.quotaAlerts.map(item => `<a class="alert-row" href="#/ho-so/chi-tiet/${esc(item.employee.id)}"><div class="alert-row-main">${ui.avatar(item.employee)}<div><strong>${esc(item.employee.name)} · ${esc(item.employee.code)}</strong><small>Quỹ phép hiện tại: ${u.number(item.quota)} ngày${item.pendingLeave ? ` · Đang chờ duyệt: ${u.number(item.pendingLeave)} ngày` : ''}</small></div></div><span class="alert-pill ${item.negative ? 'danger' : 'warn'}">${item.negative ? `Dự kiến ${u.number(item.projected)} ngày` : `Còn ${u.number(item.quota)} ngày`}</span></a>`).join('') || ui.emptyInline('Tất cả nhân sự có quỹ phép ổn định')}
        </section>
      </div>
    </div>`;
    $$('[data-request-actions]', ui.main()).forEach(el => ui.bindRowActions(el, requestActions(), [store.get('requests', el.dataset.requestActions)]));
    $$('[data-open-req]', ui.main()).forEach(btn => { btn.onclick = () => detailDrawer(btn.dataset.openReq); });
  }

  function overview() {
    currentPage = 'overview';
    listWs = null;
    ui.setHeader({ title: 'Dashboard đơn từ', addTitle: 'Tạo đơn mới', addMenu: enabledAddMenu(), searchPlaceholder: 'Tìm kiếm nhanh…' });
    const rows = visible(), month = u.today().slice(0, 7);
    const pending = rows.filter(r => r.status === 'cho-duyet');
    const approved = rows.filter(r => (r.status === 'da-duyet' && arr(r.history).some(h => /Duyệt/.test(h.action) && String(h.at).slice(0, 7) === month)) || (r.status === 'da-duyet' && !arr(r.history).some(h => /Duyệt/.test(h.action)) && String(r.createdAt).slice(0, 7) === month));
    const rejected = rows.filter(r => r.status === 'khong-duyet');
    const ot = rows.filter(r => ['lam-them', 'tang-ca'].includes(r.type) && r.status === 'da-duyet' && String(r.data?.date).slice(0, 7) === month).reduce((sum, r) => sum + Number(r.data?.hours || 0), 0);
    const mine = rows.filter(r => session.canApprove(r));
    const stats = [
      { label: 'Đơn đang chờ duyệt', value: pending.length, note: 'Cần được xử lý', icon: 'clock', tone: 'var(--aceo-warning)', tint: 'var(--aceo-warning-soft)' },
      { label: 'Đã duyệt tháng này', value: approved.length, note: `Tháng ${month.split('-').reverse().join('/')}`, icon: 'check', tone: 'var(--aceo-success)', tint: 'var(--aceo-success-soft)' },
      { label: 'Đơn không được duyệt', value: rejected.length, note: 'Trong phạm vi bạn được xem', icon: 'file', tone: 'var(--aceo-danger)', tint: 'var(--aceo-danger-soft)' },
      { label: 'Giờ OT đã duyệt tháng', value: u.number(ot), note: 'Gồm làm thêm và tăng ca', icon: 'briefcase', tone: 'var(--aceo-purple)', tint: 'var(--aceo-surface-muted)' }
    ];
    const counts = Object.keys(types).map(type => ({ type, count: rows.filter(r => r.type === type && String(r.createdAt).slice(0, 7) === month).length }));
    const max = Math.max(1, ...counts.map(x => x.count));

    ui.main().innerHTML = `<div class="ws-content-pad">
      <div class="stats-grid">${stats.map(s => `<div class="panel stat-card"><span class="stat-icon" style="--tone:${s.tone};--tint:${s.tint}">${ui.icon(s.icon)}</span><div><div class="stat-label">${s.label}</div><div class="stat-value">${s.value}</div><div class="stat-note">${s.note}</div></div></div>`).join('')}</div>
      <div class="overview-grid">
        <section class="panel panel-pad">
          <div class="panel-title"><h2>Đơn từ theo loại</h2><small>Tháng ${month.split('-').reverse().join('/')}</small></div>
          <div class="chart">${counts.map(c => `<div class="chart-column"><div class="bar" style="height:${Math.max(2, c.count / max * 135)}px" title="${esc(types[c.type].label)}: ${c.count} đơn"><span>${c.count}</span></div><div class="chart-label">${esc(types[c.type].short)}</div></div>`).join('')}</div>
          <div class="small muted" style="margin-top:12px">${rows.filter(r => String(r.createdAt).slice(0, 7) === month).length} đơn được tạo trong tháng · tất cả trạng thái</div>
        </section>
        <section class="panel panel-pad">
          <div class="panel-title"><h2>Tạo đơn nhanh</h2>${ui.icon('plus')}</div>
          <div class="quick-create">${Object.entries(types).filter(([key]) => enabled(key)).slice(0, 6).map(([key, t]) => `<a href="#/don-tu/tao-don/${key}">${typeMarker(key)}${esc(t.short)}</a>`).join('')}</div>
          <p class="small muted" style="margin:14px 0 0">Gửi yêu cầu, theo dõi và nhận phê duyệt trong cùng một không gian.</p>
        </section>
      </div>
      <div class="panel-title" style="margin:20px 0 12px"><h2>Đơn chờ bạn duyệt <span class="badge cho-duyet">${mine.length}</span></h2><a class="small" href="#/don-tu/danh-sach?tab=can-duyet">Xem tất cả</a></div>
      <div data-overview-requests></div>
    </div>`;

    ui.dataTable($('[data-overview-requests]', ui.main()), {
      rows: () => visible().filter(r => session.canApprove(r)),
      rowActions: requestActions(),
      columns: requestColumns().filter(c => !['reason', 'createdAt'].includes(c.key)),
      filters: [],
      pageSize: 10,
      onRow: r => detailDrawer(r.id)
    });
  }

  /* ========== SETTINGS PAGES ========== */
  function generalSettingsPage(focusId = '') {
    currentPage = 'settings-general';
    listWs = null;
    const sections = [
      ...Object.entries(types).map(([key, t]) => ({ id: key, title: t.label, path: `donTu.${key}`, items: definitions[key] })),
      { id: 'cai-dat-khac', title: 'Cài đặt khác', path: 'donTu.cai-dat-khac', items: definitions['cai-dat-khac'] }
    ];
    ui.settingsCardsPage({ moduleId: 'don-tu', sections, showToc: true, focusId });
  }

  const catalogFields = {
    loai_nghi: [{ name: 'paid', label: 'Nghỉ có lương', type: 'toggle', default: true }, { name: 'useLeaveQuota', label: 'Sử dụng quỹ phép năm', type: 'toggle', default: false }],
    ca_lam_viec: [{ name: 'start', label: 'Giờ vào ca', type: 'time', required: true, default: '08:00' }, { name: 'end', label: 'Giờ kết thúc', type: 'time', required: true, default: '17:30' }, { name: 'breakStart', label: 'Nghỉ giữa ca từ', type: 'time', default: '12:00' }, { name: 'breakEnd', label: 'Nghỉ giữa ca đến', type: 'time', default: '13:30' }, { name: 'workDays', label: 'Số công', type: 'number', min: 0, max: 2, default: 1 }],
    ly_do_lam_them: [{ name: 'requireCheck', label: 'Yêu cầu chốt vân tay', type: 'select', required: true, default: 'khong', options: [{ value: 'co', label: 'Có' }, { value: 'khong', label: 'Không' }] }],
    cong_tac_phi: [{ name: 'amount', label: 'Đơn giá (VNĐ)', type: 'money', min: 0, required: true, default: 0 }, { name: 'unit', label: 'Đơn vị tính', type: 'select', required: true, default: 'ngày', options: ['ngày', 'chuyến', 'km'] }]
  };
  const catalogColumns = {
    loai_nghi: [{ key: 'paid', label: 'Có lương', value: r => (r.paid ? 'Có' : 'Không') }, { key: 'useLeaveQuota', label: 'Trừ quỹ phép', value: r => (r.useLeaveQuota ? 'Có' : 'Không') }],
    ca_lam_viec: [{ key: 'start', label: 'Giờ vào' }, { key: 'end', label: 'Giờ ra' }, { key: 'breakStart', label: 'Nghỉ từ' }, { key: 'breakEnd', label: 'Nghỉ đến' }, { key: 'workDays', label: 'Số công' }],
    ly_do_lam_them: [{ key: 'requireCheck', label: 'Yêu cầu chốt', value: r => (r.requireCheck === 'co' ? 'Có' : 'Không') }],
    cong_tac_phi: [{ key: 'amount', label: 'Đơn giá', value: r => u.money(r.amount) }, { key: 'unit', label: 'Đơn vị tính' }]
  };

  function catalogsSettingsPage(rawKey) {
    currentPage = 'settings-catalogs';
    listWs = null;
    if (!session.isHR) { ui.main().innerHTML = ui.empty('Cần quyền HR / Quản trị'); return; }
    const keys = Object.keys(catalogs);
    const activeKey = rawKey && catalogs[rawKey.replace(/-/g, '_')] ? rawKey.replace(/-/g, '_') : keys[0];

    ui.main().innerHTML = `
      <div class="settings-split">
        <aside class="split-nav" aria-label="Danh sách danh mục">
          <div class="split-nav-title">Danh mục đơn từ</div>
          <div data-cat-list></div>
        </aside>
        <div class="split-body panel panel-pad" data-cat-body></div>
      </div>
    `;
    function renderCatNav() {
      $('[data-cat-list]', ui.main()).innerHTML = keys.map(k => `<a class="split-nav-item${k === activeKey ? ' active' : ''}" href="#/don-tu/cai-dat/danh-muc/${k.replace(/_/g, '-')}"><span>${esc(catalogs[k])}</span><span class="split-nav-badge">${store.catalog(k).length}</span></a>`).join('');
    }
    renderCatNav();
    ui.catalogPage(activeKey, catalogColumns[activeKey] || [], catalogFields[activeKey] || [], {
      container: $('[data-cat-body]', ui.main()),
      moduleId: 'don-tu',
      onChange: renderCatNav
    });
  }

  function workflowSettingsPage(initialType) {
    currentPage = 'settings-workflow';
    listWs = null;
    if (!session.isHR) { ui.main().innerHTML = ui.empty('Cần quyền HR / Quản trị'); return; }
    const typeKeys = Object.keys(types);
    let selectedType = types[initialType] ? initialType : typeKeys[0];
    let draft = clone(workflowFor(selectedType));

    ui.main().innerHTML = `
      <div class="settings-split">
        <aside class="split-nav" aria-label="Loại đơn áp dụng">
          <div class="split-nav-title">Loại đơn từ</div>
          <div data-wf-types></div>
        </aside>
        <div class="split-body" data-wf-editor></div>
      </div>
    `;

    function renderTypeList() {
      $('[data-wf-types]', ui.main()).innerHTML = typeKeys.map(k => {
        const wf = workflowFor(k);
        return `<button type="button" class="split-nav-item${k === selectedType ? ' active' : ''}" data-wf-type="${esc(k)}"><span>${esc(types[k].short)}</span><span class="split-nav-badge">${wf.steps.length} bước</span></button>`;
      }).join('');
      $$('[data-wf-type]', ui.main()).forEach(btn => {
        btn.onclick = () => {
          selectedType = btn.dataset.wfType;
          draft = clone(workflowFor(selectedType));
          renderTypeList();
          renderEditor();
        };
      });
    }

    function conditionOptionsFor(type) {
      const base = [{ value: '', label: 'Luôn áp dụng' }];
      if (['xin-nghi', 'che-do', 'cong-tac', 'dang-ky-ca'].includes(type)) base.push({ value: 'days', label: 'Khi số ngày > N' });
      if (['lam-them', 'tang-ca', 'vang-mat'].includes(type)) base.push({ value: 'hours', label: 'Khi số giờ > N' });
      return base;
    }

    function renderEditor() {
      const activeEmps = store.list('employees').filter(e => e.status !== 'nghi-viec');
      const condOpts = conditionOptionsFor(selectedType);
      const wrap = $('[data-wf-editor]', ui.main());
      wrap.innerHTML = `
        <section class="settings-card">
          <header class="settings-card-head">
            <div>
              <h2>Quy trình duyệt · ${esc(types[selectedType].label)}</h2>
              <p class="setting-desc">Cấu hình 1 hoặc nhiều bước duyệt tuần tự. Khi tạo đơn, hệ thống tự sinh chuỗi người duyệt tương ứng.</p>
            </div>
            <button type="button" class="button small" data-wf-add>${ui.icon('plus')}Thêm bước duyệt</button>
          </header>
          <div class="setting-row">
            <div class="setting-copy">
              <div class="setting-title">Bỏ qua bước nếu người duyệt trùng người tạo đơn</div>
              <p class="setting-desc">Khi bật, nếu người duyệt ở bước nào trùng với nhân viên tạo đơn, bước đó sẽ tự động bỏ qua để chuyển tiếp bước kế tiếp.</p>
            </div>
            <div class="setting-control">
              <label class="switch"><input type="checkbox" data-wf-skip ${draft.skipIfSameAsCreator ? 'checked' : ''}><span class="switch-track"></span></label>
            </div>
          </div>
          <div style="padding:18px 24px">
            <div data-wf-steps>
              ${draft.steps.map((st, i) => `
                <div class="wf-step-card" data-step-idx="${i}">
                  <div class="wf-step-head">
                    <div class="wf-step-num"><span>${i + 1}</span>Bước ${i + 1}</div>
                    <div class="actions">
                      <button type="button" class="icon-button tiny" data-step-up="${i}" ${i === 0 ? 'disabled' : ''} title="Đưa lên">${ui.icon('arrowUp', 'xs')}</button>
                      <button type="button" class="icon-button tiny" data-step-down="${i}" ${i === draft.steps.length - 1 ? 'disabled' : ''} title="Đưa xuống">${ui.icon('arrowDown', 'xs')}</button>
                      <button type="button" class="icon-button tiny" data-step-del="${i}" ${draft.steps.length <= 1 ? 'disabled' : ''} title="Xoá bước">${ui.icon('trash', 'xs')}</button>
                    </div>
                  </div>
                  <div class="wf-step-grid">
                    <div class="field">
                      <label class="field-label">Tên bước duyệt</label>
                      <input type="text" data-sf="name" value="${esc(st.name)}" placeholder="VD: Trưởng phòng, HR duyệt…">
                    </div>
                    <div class="field">
                      <label class="field-label">Người duyệt</label>
                      <select data-sf="approverType">
                        ${Object.entries(approverTypeLabels).map(([val, lbl]) => `<option value="${val}" ${st.approverType === val ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}
                      </select>
                    </div>
                    ${st.approverType === 'specific' ? `
                      <div class="field full">
                        <label class="field-label">Chọn người duyệt cụ thể <span class="required">*</span></label>
                        <select data-sf="employeeId">
                          <option value="">Chọn nhân viên…</option>
                          ${activeEmps.map(e => `<option value="${esc(e.id)}" ${st.employeeId === e.id ? 'selected' : ''}>${esc(e.code)} · ${esc(e.name)} (${esc(catalogName('phong_ban', e.departmentId))})</option>`).join('')}
                        </select>
                      </div>
                    ` : ''}
                    <div class="wf-cond-row">
                      <span class="small muted">Điều kiện áp dụng:</span>
                      <select data-sf="conditionField">
                        ${condOpts.map(o => `<option value="${esc(o.value)}" ${st.conditionField === o.value ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}
                      </select>
                      ${st.conditionField ? `<input type="number" min="0" step="0.5" style="width:90px" data-sf="conditionMin" value="${Number(st.conditionMin || 0)}" placeholder="N"><span class="small muted">${st.conditionField === 'days' ? 'ngày' : 'giờ'}</span>` : ''}
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>

            <div class="wf-preview">
              <strong class="small">Sơ đồ duyệt:</strong>
              ${draft.steps.map((st, i) => `${i > 0 ? '<span class="wf-arrow">→</span>' : ''}<span class="wf-chip"><strong>B${i + 1}:</strong> ${esc(st.name || approverTypeLabels[st.approverType])}${st.approverType === 'specific' && st.employeeId ? ` (${esc(person(st.employeeId)?.name || '')})` : ''}${st.conditionField ? ` · <em>${st.conditionField === 'days' ? '>' + st.conditionMin + ' ngày' : '>' + st.conditionMin + ' giờ'}</em>` : ''}</span>`).join('')}
            </div>
            <div class="field-error" data-wf-err role="alert" style="margin-top:8px"></div>
          </div>
          <footer class="settings-card-foot">
            <button type="button" class="button primary btn-cap-nhat" data-wf-save>CẬP NHẬT</button>
            <button type="button" class="button small" data-wf-reset>Mặc định 1 bước</button>
          </footer>
        </section>
      `;

      $('[data-wf-skip]', wrap).onchange = e => { draft.skipIfSameAsCreator = e.target.checked; };
      $('[data-wf-add]', wrap).onclick = () => {
        draft.steps.push({ id: `s${Date.now()}`, name: draft.steps.length === 1 ? 'Nhân sự (HR)' : `Bước duyệt ${draft.steps.length + 1}`, approverType: draft.steps.length === 1 ? 'hr' : 'dept_head', employeeId: '', conditionField: '', conditionMin: 0 });
        renderEditor();
      };
      $$('[data-step-idx]', wrap).forEach(card => {
        const i = Number(card.dataset.stepIdx);
        $$('[data-sf]', card).forEach(inp => {
          const field = inp.dataset.sf;
          const handler = () => {
            if (field === 'conditionMin') draft.steps[i][field] = Number(inp.value || 0);
            else draft.steps[i][field] = inp.value;
            if (field === 'approverType') {
              if (!draft.steps[i].name || Object.values(approverTypeLabels).includes(draft.steps[i].name)) draft.steps[i].name = approverTypeLabels[inp.value];
              renderEditor();
            } else if (field === 'conditionField') {
              renderEditor();
            } else {
              // Update preview cleanly without losing focus
              const prevBox = $('.wf-preview', wrap);
              if (prevBox) prevBox.innerHTML = `<strong class="small">Sơ đồ duyệt:</strong>${draft.steps.map((st, idx) => `${idx > 0 ? '<span class="wf-arrow">→</span>' : ''}<span class="wf-chip"><strong>B${idx + 1}:</strong> ${esc(st.name || approverTypeLabels[st.approverType])}${st.approverType === 'specific' && st.employeeId ? ` (${esc(person(st.employeeId)?.name || '')})` : ''}${st.conditionField ? ` · <em>${st.conditionField === 'days' ? '>' + st.conditionMin + ' ngày' : '>' + st.conditionMin + ' giờ'}</em>` : ''}</span>`).join('')}`;
            }
          };
          inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', handler);
        });
      });
      $$('[data-step-up]', wrap).forEach(btn => { btn.onclick = () => { const i = Number(btn.dataset.stepUp); if (i > 0) { [draft.steps[i - 1], draft.steps[i]] = [draft.steps[i], draft.steps[i - 1]]; renderEditor(); } }; });
      $$('[data-step-down]', wrap).forEach(btn => { btn.onclick = () => { const i = Number(btn.dataset.stepDown); if (i < draft.steps.length - 1) { [draft.steps[i + 1], draft.steps[i]] = [draft.steps[i], draft.steps[i + 1]]; renderEditor(); } }; });
      $$('[data-step-del]', wrap).forEach(btn => { btn.onclick = () => { const i = Number(btn.dataset.stepDel); if (draft.steps.length > 1) { draft.steps.splice(i, 1); renderEditor(); } }; });

      $('[data-wf-reset]', wrap).onclick = () => { draft = defaultWorkflow(); renderEditor(); };
      $('[data-wf-save]', wrap).onclick = () => {
        const errEl = $('[data-wf-err]', wrap);
        if (!draft.steps.length) { errEl.textContent = 'Cần ít nhất 1 bước duyệt.'; return; }
        const missingSpecific = draft.steps.findIndex(s => s.approverType === 'specific' && !s.employeeId);
        if (missingSpecific >= 0) { errEl.textContent = `Bước ${missingSpecific + 1}: vui lòng chọn người duyệt cụ thể.`; return; }
        errEl.textContent = '';
        saveWorkflow(selectedType, draft);
        renderTypeList();
        ui.toast(`Đã cập nhật quy trình duyệt cho ${types[selectedType].label}.`);
      };
    }

    renderTypeList();
    renderEditor();
  }

  function refreshPage() {
    if (!window.location.hash.startsWith('#/don-tu/')) {
      document.dispatchEvent(new CustomEvent('hrm:requests-changed')); H.refresh(); return;
    }
    if (currentPage === 'overview') overview();
    else if (currentPage === 'alerts') alertsPage();
    else if (currentPage === 'list' && listWs) listWs.refresh();
    H.refresh();
  }

  H.donTu = { requestActions, quickTransition, canEdit, canSeeRequestMoney, types, definitions, settings, normalizeData, validate, saveRequest, transition, processClosures, canProxy, shiftFor, splitRows, requestForm, detailDrawer, periodKey, workflowFor, buildApprovalSteps, saveWorkflow };

  H.registerModule({
    id: 'don-tu',
    label: 'Đơn từ',
    icon: 'doc',
    color: 'var(--aceo-brand)',
    defaultRoute: 'don-tu/danh-sach',
    rail: () => [
      { id: 'tong-quan', label: 'Dashboard', icon: 'dashboard', path: 'don-tu/tong-quan' },
      { id: 'danh-sach', label: 'Đơn từ', icon: 'doc', path: 'don-tu/danh-sach', match: ['don-tu/danh-sach', 'don-tu/cua-toi', 'don-tu/can-duyet', 'don-tu/tat-ca', 'don-tu/chi-tiet', 'don-tu/tao-don'], count: () => store.list('requests').filter(r => session.canApprove(r)).length || '' },
      { id: 'canh-bao', label: 'Cảnh báo', icon: 'alert', path: 'don-tu/canh-bao', count: () => computeAlerts().total || '' }
    ],
    settings: {
      backPath: 'don-tu/danh-sach',
      defaultPath: 'don-tu/cai-dat/cai-dat-chung',
      tree: () => [
        {
          id: 'cai-dat-chung-group', label: 'Cài đặt chung', icon: 'settings', hrOnly: true, expanded: true,
          children: [
            { label: 'Cài đặt chung', path: 'don-tu/cai-dat/cai-dat-chung' },
            { label: 'Danh mục', path: 'don-tu/cai-dat/danh-muc', matchPrefix: 'don-tu/cai-dat/danh-muc' },
            { label: 'Quy trình duyệt', path: 'don-tu/cai-dat/quy-trinh-duyet' }
          ]
        }
      ]
    },
    routes: {
      'tong-quan': overview,
      'danh-sach': ({ query }) => listPage(query.get('tab') || 'can-duyet'),
      'canh-bao': alertsPage,
      // Legacy workspace routes
      'cua-toi': () => H.replace('don-tu/danh-sach?tab=cua-ban'),
      'don-cua-toi': () => H.replace('don-tu/danh-sach?tab=cua-ban'),
      'can-duyet': () => H.replace('don-tu/danh-sach?tab=can-duyet'),
      'don-can-duyet': () => H.replace('don-tu/danh-sach?tab=can-duyet'),
      'tat-ca': () => H.replace('don-tu/danh-sach?tab=tat-ca'),
      'tao-don/:type': ({ params }) => { listPage('cua-ban'); requestForm(params.type.replace(/^don-/, '')); },
      'chi-tiet/:id': ({ params }) => { listPage('tat-ca'); detailDrawer(params.id); },
      'danh-muc/:key': ({ params }) => H.replace(`don-tu/cai-dat/danh-muc/${params.key}`),
      // Settings routes
      'cai-dat': () => H.replace('don-tu/cai-dat/cai-dat-chung'),
      'cai-dat/cai-dat-chung': ({ query }) => generalSettingsPage(query.get('focus') || ''),
      'cai-dat/danh-muc': () => catalogsSettingsPage(),
      'cai-dat/danh-muc/:key': ({ params }) => catalogsSettingsPage(params.key),
      'cai-dat/quy-trinh-duyet': ({ query }) => workflowSettingsPage(query.get('type') || ''),
      // Legacy settings routes -> redirect to Cài đặt chung and scroll smoothly to that card
      'cai-dat/:legacy': ({ params }) => {
        const clean = params.legacy.replace(/^don-/, '');
        if (definitions[clean]) H.replace(`don-tu/cai-dat/cai-dat-chung?focus=${clean}`);
        else H.replace('don-tu/cai-dat/cai-dat-chung');
      }
    }
  });

  ensureDemoAttachments();
  processClosures();
  if (typeof document !== 'undefined') setInterval(() => { if (processClosures()) refreshPage(); }, 60000);
})(window);
