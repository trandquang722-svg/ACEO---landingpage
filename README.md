# ACEO Landing Page — Nền tảng Quản trị Doanh nghiệp Số

Website giới thiệu chính thức của **Công ty Cổ phần Công nghệ ACEO** (`ACEO.,JSC` · MST: `0109927346`).

## Nội dung và giao diện hiện tại

- **Tiêu đề đầu trang:** “ACEO với sự kết hợp 15 phân hệ và kết nối mở / giúp doanh nghiệp vận hành ‘đồng bộ bên trong, kết nối bên ngoài’”, trình bày hai dòng trên desktop, kèm một nút dùng thử chính và hai liên kết khám phá phân hệ, bảng giá.
- **Cầu nối doanh nghiệp mở:** hai cánh Doanh nghiệp A ⇄ lõi ACEO ⇄ Doanh nghiệp B với luồng văn bản, báo giá, đơn hàng và công việc hai chiều. Đủ 15 phân hệ chuyển động trên hai quỹ đạo; trên điện thoại chuyển thành lưới nút có thể chọn để xem chi tiết.
- **Ba điểm nghẽn và giải pháp:** phần chữ và khung minh họa chia đều hai cột, khớp chiều cao trên desktop; xếp dọc trên màn hình nhỏ và giữ nguyên tỷ lệ hình ảnh.
- **Nền Ocean Contrast và hình minh họa riêng**, font Plus Jakarta Sans kết hợp Inter hỗ trợ tiếng Việt; hỗ trợ tùy chọn giảm chuyển động của thiết bị.
- **Định vị, Tầm nhìn và Sứ mệnh** theo *Hồ sơ năng lực ACEO 2026*, cùng hệ sinh thái 15 phân hệ và sơ đồ quản trị 360°.
- **Bảng giá 3 gói:** Gói Khởi đầu miễn phí 01 tháng (10 GB/user), Gói Tiêu chuẩn `70.000 đồng/user/tháng` (10 GB/user, trọn bộ 15 phân hệ), và Gói Tùy chỉnh.

## Xem trên máy

Chạy trong thư mục chứa `index.html`:

```sh
python3 -m http.server 5173 --bind 127.0.0.1
```

Mở `http://127.0.0.1:5173`. Website dùng HTML/CSS/JavaScript thuần, không cần cài thư viện hoặc build.

## Triển khai trên Render (Static Site)

- **Root Directory / Publish Directory:** `.` (thư mục gốc repo chứa `index.html`)
- **Build Command:** để trống (website tĩnh thuần HTML/CSS/JS, tải nhanh, không cần build step).

## Triển khai vào website ASP.NET qua SVN

Trang chủ ASP.NET dùng `Views/Home/Index.cshtml`. Helper `deploy/prepare_svn.py` tạo view độc lập với `Layout = null`, kèm 7 trang HTML và tài nguyên. Helper chỉ chuẩn bị working copy trên máy, không đăng nhập hoặc commit SVN. Cấu hình `Web.config`, layout dùng chung, bộ điều khiển và các trang cũ được giữ nguyên.

```sh
python3 deploy/prepare_svn.py --working-copy /path/to/svn-working-copy --backup /path/to/deployment-backup
```

Thư mục backup cần có `deployment.json`, `root-listing.json` và bản gốc `Views/Home/Index.cshtml`. Helper lưu danh sách tệp và SHA-256 trong `manifest.json` để kiểm tra trước commit. Bản triển khai thêm cấu hình kết nối biểu mẫu tới `/Home/SendLienHe`, dùng mã xác nhận từ `/Captcha/generateCaptchaLienHe`. Chỉ báo gửi thành công khi máy chủ xác nhận đã nhận thông tin.

Sau khi ghi revision triển khai vào `deployment.json`, có thể xem trước thao tác khôi phục:

```sh
python3 deploy/rollback_svn.py --deployment /path/to/deployment-backup/deployment.json
```

Thêm `--commit` để thực hiện khôi phục bằng một commit SVN mới. Script đảo riêng revision triển khai và dừng khi có thay đổi chưa commit hoặc xung đột. Sau commit triển khai hoặc khôi phục, cần kiểm tra website thực tế để xác nhận máy chủ đã cập nhật.
