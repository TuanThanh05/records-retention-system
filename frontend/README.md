# Frontend – Hệ thống quản lý lưu trữ và hủy dữ liệu

Thư mục dành cho giao diện React. Backend đã xong; đặc tả API ở [`../docs/openapi.json`](../docs/openapi.json), màn hình theo vai trò ở [`../docs/frontend/man-hinh-theo-vai-tro.md`](../docs/frontend/man-hinh-theo-vai-tro.md).

## Khởi tạo (làm một lần, trong thư mục `frontend/`)

```bash
npm create vite@latest . -- --template react    # chọn giữ README này nếu được hỏi
npm install
```

## Gọi API backend

Chạy backend ở cổng 3000 (xem `../backend/README.md`). Nên dùng **proxy của Vite** để trình duyệt coi frontend và API là cùng một nguồn, cookie phiên gửi đi tự động:

```js
// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': 'http://localhost:3000' } },
});
```

Rồi gọi API bằng đường dẫn tương đối:

```js
const res = await fetch('/api/records?status=ARCHIVED', { credentials: 'include' });
```

- **Đăng nhập**: `POST /api/auth/login` → backend đặt cookie `rr_session` (httpOnly, frontend không đọc được và không cần lưu token). Mọi lần gọi để `credentials: 'include'` (axios: `withCredentials: true`).
- **Phân quyền giao diện**: sau đăng nhập gọi `GET /api/auth/me` → `roles` và `permissions` (mảng `{ code, scope }`, scope = OWN / DEPARTMENT / ALL). Hiện menu theo quyền, không theo tên vai trò (một người có thể có nhiều vai trò). Backend vẫn tự chặn (403).
- `mustChangePassword: true` (trong kết quả đăng nhập và `/auth/me`) → đưa sang màn hình đổi mật khẩu trước; các API khác trả 403 `PASSWORD_CHANGE_REQUIRED` cho đến khi đổi.
- **Lỗi**: `{ error: { code, message, details: [{ field, message }], requestId } }`. 401 → về trang đăng nhập; 422 → tô đỏ theo `details[].field` (thao tác chọn nhiều thì `field` là mã hồ sơ lỗi); 409 → hiện `message`.
- **Ngày**: gửi `YYYY-MM-DD`, hiển thị dd/mm/yyyy; thời điểm backend trả là UTC (ISO 8601), hiển thị theo giờ Việt Nam.
- **Tải file / PDF / XLSX**: các API trả file nhị phân (`/content`, `/certificate`, `/export`) – dùng `fetch` + `blob()` hoặc mở bằng thẻ `<a href>` cùng nguồn.
- Đổi cổng frontend khác 5173 thì thêm địa chỉ đó vào `CORS_ORIGINS` trong `backend/.env`.

## Docker (khi hoàn thiện)

Thêm `frontend/Dockerfile` (build Vite → Nginx phục vụ `dist/`, chuyển `/api` sang `api:3000`) và bỏ chú thích service `frontend` trong `../compose.yaml`.
