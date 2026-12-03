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
