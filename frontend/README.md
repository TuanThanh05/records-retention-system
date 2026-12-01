# Frontend – Hệ thống quản lý lưu trữ và hủy dữ liệu

Thư mục dành cho giao diện React. Backend đã xong, tài liệu để làm giao diện nằm trong [`../docs/frontend/`](../docs/frontend/):

| Tài liệu | Nội dung |
|---|---|
| [`huong-dan-frontend.md`](../docs/frontend/huong-dan-frontend.md) | **Đọc trước**: chạy backend trên máy, tạo tài khoản thử, khởi tạo Vite + proxy, gọi API, quyền, quy ước dữ liệu, mã lỗi, tải file, thứ tự làm |
| [`man-hinh-theo-vai-tro.md`](../docs/frontend/man-hinh-theo-vai-tro.md) | Mỗi vai trò có màn hình nào, làm được gì, gọi API nào |
| [`danh-sach-api.md`](../docs/frontend/danh-sach-api.md) | 99 API: tham số, dữ liệu gửi lên, quyền, ví dụ trả về |

## Khởi tạo (làm một lần, trong thư mục `frontend/`)

```bash
npm create vite@latest . -- --template react    # chọn giữ README này nếu được hỏi
npm install
```

Cấu hình proxy `/api` sang `http://localhost:3000` trong `vite.config.js`: xem mục 2 của hướng dẫn.
