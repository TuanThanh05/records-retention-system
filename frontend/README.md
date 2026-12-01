# Frontend – Hệ thống quản lý lưu trữ và hủy dữ liệu

Giao diện React 19 + Vite + Ant Design. Tài liệu để làm giao diện:

| Tài liệu | Nội dung |
|---|---|
| [`ke-hoach-frontend.md`](../docs/frontend/ke-hoach-frontend.md) | **Đọc trước**: chia việc FE-01…FE-08, đặc tả từng phần việc, điều kiện "xong", nhật ký quyết định |
| [`quy-uoc-code.md`](../docs/quy-uoc-code.md) | Quy ước code, gói được dùng, cấu trúc thư mục, phong cách giao diện (token màu, phông, thành phần) |
| [`huong-dan-frontend.md`](../docs/frontend/huong-dan-frontend.md) | Chạy backend trên máy, tạo tài khoản thử, quy ước dữ liệu, mã lỗi, tải file |
| [`man-hinh-theo-vai-tro.md`](../docs/frontend/man-hinh-theo-vai-tro.md) | Mỗi vai trò có màn hình nào, làm được gì, gọi API nào |
| [`danh-sach-api.md`](../docs/frontend/danh-sach-api.md) | 102 API: tham số, dữ liệu gửi lên, quyền, ví dụ trả về |

## Chạy (trong thư mục `frontend/`)

```bash
npm install
npm run dev      # http://localhost:5173, /api chuyển sang backend http://localhost:3000
npm run build    # bản build ở dist/
npm run lint
```

Dự án được khởi tạo ở phần việc FE-01. Lệnh khởi tạo xem trong `ke-hoach-frontend.md`.
