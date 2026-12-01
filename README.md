# Hệ thống quản lý lưu trữ và hủy dữ liệu

Đồ án môn Phân tích và thiết kế hệ thống thông tin. Hệ thống web giúp doanh nghiệp quản lý vòng đời hồ sơ: gắn **nhãn thời hạn lưu trữ**, theo dõi hạn, gia hạn, **phong tỏa**, lập **đợt hủy duyệt 2 cấp**, **hủy bằng mật mã** (xóa khóa giải mã) và lập **biên bản hủy**; mọi thao tác ghi vào **nhật ký chuỗi băm không sửa được**.

## Cấu trúc repo

```
backend/     API Node.js 22 + Express 5 + MySQL (mysql2, không ORM)       → backend/README.md
frontend/    Giao diện React (đang xây dựng)                              → frontend/README.md
database/    records_retention.sql – nguồn chuẩn của CSDL (bảng, trigger, thủ tục, tài khoản)
docs/        Kế hoạch, danh sách hàm, ví dụ gọi API, OpenAPI; docs/frontend/ cho bạn frontend
compose.yaml Chạy MySQL (và backend) bằng Docker
```

Thứ gì chỉ một bên dùng nằm trong thư mục của bên đó (ví dụ test backend ở `backend/tests`); thứ gì dùng chung (CSDL, tài liệu, compose) nằm ở thư mục gốc.

## Chạy nhanh trên máy dev

Yêu cầu: Node.js ≥ 22, Docker (hoặc MySQL 8.4 cài sẵn, xem `backend/README.md`).

```bash
# 1. MySQL bằng Docker (thư mục gốc)
cp .env.example .env                  # đặt MYSQL_ROOT_PASSWORD
docker compose up -d                  # lần đầu tự nạp database/records_retention.sql

# 2. Backend
cd backend
npm install
cp .env.example .env                  # điền JWT_SECRET, MASTER_KEY_BASE64, BACKUP_KEY_BASE64 (xem backend/README.md)
npm run init-admin -- --email admin@congty.vn --name "Quản trị hệ thống" --dept-code CNTT --dept-name "Phòng Công nghệ thông tin"
npm run dev                           # http://localhost:3000/api/health, Swagger: http://localhost:3000/api/docs
npm test

# 3. Frontend: xem frontend/README.md
```

Chạy cả MySQL và backend bằng Docker (chế độ production): `docker compose --profile app up -d --build` ở thư mục gốc.

## Tài liệu

| Tài liệu | Nội dung |
|---|---|
| [`docs/ke-hoach.md`](docs/ke-hoach.md) | Kế hoạch, quyết định kỹ thuật, nhật ký thay đổi, **việc cần cập nhật lại trong báo cáo** |
| [`docs/quy-uoc-code.md`](docs/quy-uoc-code.md) | Quy ước code chung, công nghệ và phong cách giao diện frontend |
| [`docs/frontend/ke-hoach-frontend.md`](docs/frontend/ke-hoach-frontend.md) | Kế hoạch frontend: phần việc FE-01…FE-08, đặc tả, trạng thái |
| [`docs/frontend/huong-dan-frontend.md`](docs/frontend/huong-dan-frontend.md) | Hướng dẫn làm frontend: chạy backend, gọi API, quyền, quy ước dữ liệu, mã lỗi, tải file |
| [`docs/frontend/man-hinh-theo-vai-tro.md`](docs/frontend/man-hinh-theo-vai-tro.md) | Mỗi vai trò thấy màn hình nào, làm được gì, gọi API nào |
| [`docs/frontend/danh-sach-api.md`](docs/frontend/danh-sach-api.md) | Danh sách 102 API: tham số, dữ liệu gửi lên, quyền, ví dụ trả về |
| [`docs/openapi.json`](docs/openapi.json) | Đặc tả OpenAPI 3.1 (mở bằng Swagger Editor / Postman); sinh lại: `npm run docs:openapi` trong `backend/` |
| [`docs/api.http`](docs/api.http) | Ví dụ gọi API (REST Client của VS Code) |
| [`docs/danh-sach-ham.md`](docs/danh-sach-ham.md) | Danh sách hàm backend và frontend: tên, file, làm gì, người viết, ngày |

## Quy ước chung

- Nhánh: `feature/be-...` (backend), `feature/fe-...` (frontend), `docs/...`; merge vào `main` qua Pull Request, `main` luôn chạy được.
- Không commit `.env`, khóa (`MASTER_KEY_BASE64`, `BACKUP_KEY_BASE64`), `node_modules/`, kho file, bản sao lưu.
- Mất khóa chủ là mất toàn bộ file trong kho: cất riêng, tách khỏi máy chủ.
- Chi tiết: [`docs/quy-uoc-code.md`](docs/quy-uoc-code.md).
