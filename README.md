# Quản lý Thư viện

Ứng dụng web quản lý thư viện đơn giản với Node.js, Express, SQLite/MySQL (hoặc DB khác tuỳ thiết lập) và giao diện HTML.

## Cấu trúc thư mục

- `server.js`: File khởi động server Express.
- `package.json`: Khai báo dependencies và script.
- `database/library.sql`: Cấu trúc và dữ liệu mẫu cho cơ sở dữ liệu.
- `routes/`: Chứa route logic cho các loại người dùng.
  - `admin.js`
  - `auth.js`
  - `user.js`
- `views/`: Giao diện HTML.
  - `admin.html`
  - `login.html`
  - `register.html`
  - `user.html`
- `public/`: Tài nguyên tĩnh.
  - `css/style.css`
  - `js/admin.js`
  - `js/user.js`

## Cài đặt

1. Cài Node.js
2. Vào thư mục dự án:
   ```bash
   cd c:\Quanlythuvien
   ```
3. Cài dependencies:
   ```bash
   npm install
   ```
4. Khởi tạo database (nếu cần):
   - Chạy `database/library.sql` trên MySQL hoặc SQLite.

## Chạy dự án

```bash
npm start
```

Mở trình duyệt truy cập `http://localhost:3004` hoặc cổng thiết lập trong `server.js`.

## Chức năng chính

- Đăng ký/Đăng nhập người dùng
- Quản lý sách, mượn trả (Admin)
- Xem danh sách sách, mượn trả (User)

## Ghi chú

- Điều chỉnh cấu hình cơ sở dữ liệu trong `server.js` hoặc file cấu hình nếu có.
- Nếu chưa có, bạn cần một server SQL phù hợp và tạo bảng bằng file SQL đi kèm.

## Liên hệ

- Author: Bạn (tuỳ chỉnh theo dự án)
