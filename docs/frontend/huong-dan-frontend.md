# Hướng dẫn làm frontend

Tài liệu cho người làm giao diện React. Backend (Node + Express + MySQL) đã chạy xong, frontend chỉ việc gọi API. Nên đọc theo thứ tự sau:

1. **File này**: cách chạy backend trên máy, cách gọi API, các quy ước chung.
2. [`man-hinh-theo-vai-tro.md`](man-hinh-theo-vai-tro.md): mỗi vai trò có màn hình nào, làm được gì.
3. [`danh-sach-api.md`](danh-sach-api.md): 98 API, mỗi API ghi tham số, dữ liệu gửi lên và ví dụ trả về.
4. [`ke-hoach-frontend.md`](ke-hoach-frontend.md) và [`../quy-uoc-code.md`](../quy-uoc-code.md): chia việc FE-01…FE-08, đặc tả từng phần việc, công nghệ và phong cách giao diện.
5. Khi cần thử API: Swagger `http://localhost:3000/api/docs` hoặc [`../api.http`](../api.http) (REST Client trong VS Code).

## 1. Chạy backend trên máy

Cần Docker và Node 22. Chạy các lệnh từ thư mục gốc của repo:

```bash
cp .env.example .env                       # đặt MYSQL_ROOT_PASSWORD
cp backend/.env.example backend/.env       # điền khóa theo hướng dẫn trong file (hỏi bạn backend nếu cần)
docker compose up -d                       # chỉ bật MySQL, nạp sẵn CSDL
cd backend && npm ci
npm run init-admin -- --email admin@congty.vn --name "Quản trị hệ thống" --dept-code CNTT --dept-name "Phòng Công nghệ thông tin"
npm run dev                                # API ở http://localhost:3000
```

`init-admin` in ra mật khẩu tạm của Quản trị viên. Lần đầu đăng nhập, hệ thống bắt đổi mật khẩu.

### Tạo tài khoản thử cho 4 vai trò

Đăng nhập bằng Quản trị viên, rồi gọi:

1. `POST /api/admin/departments`: tạo phòng, ví dụ `{ "code": "KT", "name": "Phòng Kế toán" }`.
2. `POST /api/admin/users`: tạo tài khoản, response có `tempPassword` (chỉ trả về một lần). Gợi ý:
   - `nv@congty.vn`: `EMPLOYEE`, phòng KT
   - `tp@congty.vn`: `DEPARTMENT_HEAD`, phòng KT
   - `gd@congty.vn`: `DIRECTOR`, không gửi `departmentCode` (máy chủ tự xếp vào Ban Giám đốc `BGD`)
3. Đăng nhập từng tài khoản bằng mật khẩu tạm rồi đổi mật khẩu.

Quy tắc khi gán vai trò (vi phạm thì backend trả 409 hoặc 422):

- Mỗi tài khoản có **đúng một vai trò**.
- Doanh nghiệp chỉ có **1 Giám đốc** đang hoạt động. Vai trò Giám đốc chỉ gán khi tạo tài khoản; thay Giám đốc thì khóa tài khoản cũ rồi tạo tài khoản mới.
- Giám đốc thuộc **Ban Giám đốc** (`BGD`, hệ thống tự tạo), không chọn và không chuyển phòng. Tài khoản khác không được vào Ban Giám đốc.
- Mỗi phòng chỉ có **1 Trưởng phòng** đang hoạt động.

### Dữ liệu mẫu để thử đủ các màn hình

Làm lần lượt theo các bước sau:

| Bước | Ai làm | API |
|---|---|---|
| Tạo nhóm hồ sơ, loại tài liệu của phòng | Trưởng phòng | `POST /api/catalog/groups`, `POST /api/catalog/document-types` |
| Lập đề xuất nhãn (gắn loại tài liệu của phòng), gửi | Trưởng phòng | `POST /api/labels/proposals`, `POST .../{id}/submit` |
| Duyệt nhãn: loại tài liệu bắt đầu dùng được | Giám đốc | `POST /api/labels/proposals/{id}/approve` |
| Tạo hồ sơ, tải file, gửi lưu trữ | Nhân viên | `POST /api/records`, `POST .../files`, `POST .../submit` |
| Duyệt lưu trữ | Trưởng phòng | `POST /api/records/{code}/approve` |
| Cho hồ sơ hết hạn ngay | Quản trị viên | `POST /api/admin/jobs/expiry-scan/run` |
| Đánh dấu đủ điều kiện hủy, lập đợt hủy, gửi | Trưởng phòng | `POST /api/retention/eligibility`, `POST /api/disposals`, `POST .../submit` |
| Phê duyệt đợt hủy | Giám đốc | `POST /api/disposals/{code}/approve` |

Bước "cho hồ sơ hết hạn ngay" chỉ có tác dụng với hồ sơ cũ: chọn `documentDate` cũ (ví dụ `2019-03-01`) và nhãn ngắn (1 năm, mốc `FISCAL_YEAR_END`). Sau khi duyệt lưu trữ và chạy job quét hạn, hồ sơ chuyển sang **Hết hạn**.

Sau khi Giám đốc phê duyệt, đợt hủy phải chờ `DISPOSAL_WAIT_DAYS` (ít nhất 1 ngày). Sau đó job mới thực hiện hủy và sinh biên bản.

## 2. Khởi tạo dự án React (trong `frontend/`)

Lệnh khởi tạo, danh sách gói được dùng, cấu trúc thư mục và token giao diện nằm ở hai chỗ:
- [`ke-hoach-frontend.md`](ke-hoach-frontend.md), phần việc **FE-01**.
- [`../quy-uoc-code.md`](../quy-uoc-code.md), mục 3.

`vite.config.js` dùng proxy để trình duyệt coi frontend và API là cùng một nguồn. Nhờ vậy cookie phiên được gửi tự động, không phải cấu hình CORS:

```js
server: { port: 5173, proxy: { '/api': 'http://localhost:3000' } }
```

Backend chặn request ghi (POST/PATCH/PUT) đến từ nguồn lạ bằng lỗi 403 `BAD_ORIGIN`. Nếu đổi cổng frontend khác 5173, thêm địa chỉ mới vào `CORS_ORIGINS` trong `backend/.env`.

## 3. Gọi API

Mọi trang chỉ gọi API qua một instance axios dùng chung (`src/api/client.js`: `baseURL: '/api'`, `withCredentials: true`). Interceptor của instance này chuẩn hóa lỗi thành `{ status, code, message, details, requestId }`, lấy từ `error.response.data.error`. Đặc tả chi tiết ở FE-01 trong [`ke-hoach-frontend.md`](ke-hoach-frontend.md).

### Đăng nhập và phiên

- `POST /api/auth/login` với `{ email, password }`. Backend đặt cookie `rr_session` (httpOnly), JavaScript không đọc được cookie này. **Không lưu token hay mật khẩu vào localStorage.**
- Khi mở ứng dụng, gọi `GET /api/auth/me`:
  - Trả **200**: lưu kết quả vào context.
  - Trả **401**: về trang đăng nhập.
- `mustChangePassword: true` → chỉ cho vào màn hình đổi mật khẩu. Mọi API khác sẽ trả 403 `PASSWORD_CHANGE_REQUIRED` cho tới khi đổi xong. Đổi thành công thì backend cấp cookie mới, chỉ cần gọi lại `/auth/me`.
- Phiên có hạn ở `sessionExpiresAt` (mặc định 8 giờ, tham số `SESSION_HOURS`). Hết hạn, API trả 401 → về trang đăng nhập.
- Khóa đăng nhập: sai mật khẩu 5 lần thì tài khoản bị khóa 15 phút (đổi được trong tham số hệ thống). Gọi đăng nhập quá 10 lần/phút từ một IP thì bị 429.

### Hiện menu theo quyền

```js
const can = (code) => me.permissions.some((p) => p.code === code);
const scopeOf = (code) => me.permissions.find((p) => p.code === code)?.scope; // OWN | DEPARTMENT | ALL
```

- Ẩn hay hiện menu và nút theo `can(...)`, **không theo tên vai trò**: quyền mới là thứ máy chủ kiểm tra, và tên vai trò có thể đổi.
- Ẩn nút chỉ để giao diện gọn. Backend vẫn tự kiểm tra lại và trả 403/404.
- Nút hành động còn phụ thuộc trạng thái đối tượng và người tạo. Ví dụ: chỉ người tạo mới thấy "Gửi lưu trữ", và chỉ khi hồ sơ ở `IN_USE`. Điều kiện cụ thể của từng nút có trong `man-hinh-theo-vai-tro.md`.

## 4. Quy ước dữ liệu

| Nội dung | Quy ước |
|---|---|
| Ngày (`documentDate`, `expiryDate`, …) | Chuỗi `YYYY-MM-DD` theo lịch Việt Nam. Gửi lên cùng dạng này, hiển thị `dd/mm/yyyy`. **Không** đưa vào `new Date()`, vì sẽ lệch múi giờ. |
| Thời điểm (`createdAt`, `approvedAt`, …) | ISO 8601 UTC (`…Z`). Hiển thị theo giờ Việt Nam: `new Date(s).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })` |
| `id` | Luôn là **chuỗi** (`"27"`), không đổi sang số |
| Mã nghiệp vụ | Hồ sơ `HS-<PB>-<Năm>-<6 số>`, đợt hủy `DH-<PB>-<Năm>-<3 số>`, gia hạn `GH-<Năm>-<4 số>`, phong tỏa `PT-<Năm>-<4 số>`, biên bản `BB-<Năm>-<4 số>`. Đường dẫn trang chi tiết dùng mã, ví dụ `/records/HS-KT-2026-000001` |
| Danh sách có phân trang | `{ page, pageSize, total, items }`, mỗi trang 20 dòng (nhật ký 50). Gửi `?page=2`. Số trang = `Math.ceil(total / pageSize)` |
| Danh sách không phân trang | `{ items }` (phòng ban, nhóm, nhãn, tham số…) |
| Lọc nhiều giá trị | `status=ARCHIVED,EXPIRED` |
| Hạn lưu trữ `expiry` | `null` (chưa gắn nhãn), `{ kind: 'PERMANENT' }` (vĩnh viễn), `{ kind: 'UNDETERMINED' }` (chờ sự kiện kết thúc), `{ kind: 'DATE', expiryDate, official }`. `official: false` là hạn dự kiến, chưa duyệt lưu trữ |
| Gửi lên | Chỉ gửi đúng các trường ghi trong `danh-sach-api.md`. **Trường lạ bị từ chối (422).** Với PATCH thì chỉ gửi trường cần sửa |

## 5. Nhãn tiếng Việt cho mã trạng thái

| Đối tượng | Mã → hiển thị |
|---|---|
| Hồ sơ `status` | `IN_USE` Đang sử dụng · `PENDING_ARCHIVE` Chờ duyệt lưu trữ · `ARCHIVED` Lưu trữ · `EXPIRED` Hết hạn · `PENDING_DISPOSAL` Chờ duyệt hủy · `DISPOSED` Đã hủy · `CANCELLED` Đã hủy bỏ |
| Hồ sơ `validity` | `VALID` Còn hiệu lực · `ENDED` Hết hiệu lực |
| Đợt hủy `status` | `DRAFT` Nháp · `PENDING_APPROVAL` Chờ phê duyệt · `APPROVED` Đã phê duyệt · `COMPLETED` Hoàn tất · `CANCELLED` Đã hủy bỏ |
| Hồ sơ trong đợt | `INCLUDED` Trong đợt · `WITHDRAWN` Đã rút · `DISPOSED` Đã hủy |
| Đề xuất nhãn | `DRAFT` Nháp · `PENDING` Chờ duyệt · `ACTIVE` Đang hiệu lực · `RETIRED` Đã thay thế/ngừng · `REJECTED` Bị từ chối. Loại đề xuất: `CREATE` Tạo mới · `UPDATE` Sửa · `DEACTIVATE` Ngừng áp dụng |
| Nhãn | `retentionType`: `FIXED` Có thời hạn · `PERMANENT` Vĩnh viễn. `startTrigger`: `ARCHIVED_DATE` Ngày lưu trữ · `FISCAL_YEAR_END` Hết năm tài chính · `EVENT_END` Kết thúc sự kiện |
| Gia hạn | `PENDING` Chờ duyệt · `APPROVED` Đã duyệt · `REJECTED` Bị từ chối |
| Phong tỏa | `ACTIVE` Đang phong tỏa · `RELEASED` Đã gỡ |
| Tài khoản | `ACTIVE` Hoạt động · `LOCKED` Bị khóa. Vai trò: `EMPLOYEE` Nhân viên · `DEPARTMENT_HEAD` Trưởng phòng · `DIRECTOR` Giám đốc · `SYSTEM_ADMIN` Quản trị hệ thống |
| Phòng ban, nhóm, loại tài liệu | `ACTIVE` Đang dùng · `INACTIVE` Ngừng sử dụng |
| Thông báo `type` | `ACTION_REQUIRED` Cần xử lý · `REVIEW_RESULT` Kết quả duyệt · `EXPIRY_WARNING` Cảnh báo hạn · `WITHDRAWN` Đã rút · `SYSTEM_CHANGE` Thay đổi hệ thống · `SECURITY_ALERT` Cảnh báo an ninh |
| Nhật ký | `SUCCESS` Thành công · `FAILURE` Thất bại. Kiểm tra toàn vẹn: `INTACT` Nguyên vẹn · `TAMPERED` Bị sửa |
| Tác vụ định kỳ | `EXPIRY_SCAN` Quét hạn · `DISPOSAL_EXECUTION` Thực hiện hủy · `BACKUP` Sao lưu · `AUDIT_ANCHOR` Neo nhật ký. Kết quả: `RUNNING` · `SUCCESS` · `PARTIAL` · `SKIPPED` · `FAILED` |

## 6. Xử lý lỗi

Mọi lỗi đều có dạng:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Dữ liệu gửi lên không hợp lệ",
             "details": [{ "field": "title", "message": "Bắt buộc" }], "requestId": "4451…" } }
```

`message` đã là tiếng Việt, hiện thẳng cho người dùng được. `requestId` nên hiện nhỏ bên dưới thông báo để báo lỗi cho bạn backend tra log.

| HTTP | `code` | Frontend làm gì |
|---|---|---|
| 400 | `BAD_REQUEST` | Hiện `message` (thường do gửi file sai cách) |
| 401 | `UNAUTHORIZED` | Về trang đăng nhập |
| 401 | `INVALID_CREDENTIALS` | Ở trang đăng nhập: "Tên đăng nhập hoặc mật khẩu không đúng" |
| 403 | `PASSWORD_CHANGE_REQUIRED` | Chuyển sang màn hình đổi mật khẩu |
| 403 | `FORBIDDEN`, `NOT_RECORD_OWNER`, `NOT_APPROVER`, `NOT_DEPARTMENT_HEAD`, `NOT_BATCH_OWNER`, `NOT_PROPOSAL_OWNER`, `SEPARATION_OF_DUTIES`, `SELF_ACTION_FORBIDDEN` | Hiện `message`. Thường là lỗi giao diện hiện nút cho người không được dùng, nên kiểm tra lại điều kiện hiện nút |
| 403 | `BAD_ORIGIN` | Sai cấu hình proxy hoặc `CORS_ORIGINS` (mục 2) |
| 404 | `NOT_FOUND` | Trang "Không tìm thấy". Đối tượng **ngoài phạm vi được xem** cũng trả 404, không phải 403 |
| 409 | `CONFLICT`, `BUSINESS_RULE_VIOLATION`, `DUPLICATE` | Hiện `message`, rồi tải lại dữ liệu, vì có thể người khác vừa đổi trạng thái |
| 409 | `FILE_INTEGRITY_FAILED` | File hoặc biên bản bị sửa trong kho. Hiện cảnh báo đỏ, không cho tải |
| 410 | `CONTENT_DESTROYED` | Hồ sơ đã hủy, nội dung file không còn |
| 413 | `FILE_TOO_LARGE`, `PAYLOAD_TOO_LARGE` | Hiện `message` (giới hạn theo tham số `MAX_FILE_SIZE_MB`) |
| 422 | `VALIDATION_ERROR`, `CONSTRAINT_VIOLATION`, `INVALID_REFERENCE` | Tô đỏ ô nhập theo `details[].field`. `field` rỗng là lỗi chung của cả form. Thao tác chọn nhiều hồ sơ thì `field` là mã hồ sơ bị lỗi |
| 429 | `TOO_MANY_REQUESTS` | "Thử lại sau ít phút" |
| 500 / 503 | `INTERNAL_ERROR`, `BUSY` | "Hệ thống đang bận, thử lại", kèm `requestId` |

`details` thường là mảng `{ field, message }`. Riêng một số lỗi 409 trả `details` dạng object, gặp trường hợp này thì chỉ hiện `message`.

## 7. Tải file lên và tải file về

**Tải lên** dùng `multipart/form-data`, file đặt trong trường `file`. Không tự đặt `Content-Type`, để trình duyệt tự thêm:

```js
const form = new FormData();
form.append('file', file);
await client.post(`/records/${code}/files`, form);
```

- Chỉ nhận **PDF, DOCX, XLSX, JPG, PNG**. Backend kiểm tra nội dung thật của file, đổi đuôi cũng không qua được. Ô chọn file nên đặt `accept=".pdf,.docx,.xlsx,.jpg,.jpeg,.png"`.
- Dung lượng tối đa theo tham số `MAX_FILE_SIZE_MB` (Quản trị viên xem được trong `GET /api/admin/settings`).
- Ngoại lệ: đặt phong tỏa (`POST /api/holds`) để tệp căn cứ (tùy chọn) trong trường **`evidence`**. Các trường còn lại gửi dạng text trong cùng FormData; `recordCodes` ghi các mã cách nhau dấu phẩy. Không có tệp thì gửi JSON như bình thường.

**Tải về / xem** các API trả file: file hồ sơ, tệp căn cứ, biên bản PDF, xuất XLSX/PDF.

- Xem trực tiếp PDF hoặc ảnh: `<iframe src={`/api/records/${code}/files/${fileId}/content?download=0`}>` hoặc `<img>`. Cùng nguồn nên cookie được gửi kèm.
- Tải về có xử lý lỗi: dùng `downloadFile` trong `src/api/download.js` (axios `responseType: 'blob'`). Hàm này lấy tên file từ header `Content-Disposition`. Tên file tiếng Việt nằm trong `filename*=UTF-8''…`, nên đọc phần này trước; nếu không có thì mới dùng `filename=`. Lỗi trả về dạng blob thì đọc ra JSON để lấy `message`.

## 8. Lưu ý bảo mật phía giao diện

- Không lưu thông tin phiên hay dữ liệu hồ sơ vào `localStorage` hoặc `sessionStorage`.
- Không dùng `dangerouslySetInnerHTML` với dữ liệu từ API (tiêu đề, lý do, ghi chú đều do người dùng nhập).
- Mật khẩu tạm (`tempPassword` khi Quản trị viên tạo tài khoản hoặc đặt lại mật khẩu) chỉ hiện một lần, có nút sao chép. Đóng hộp thoại là mất.
- Các thao tác không hoàn tác được phải có hộp thoại xác nhận nhắc rõ hậu quả: hủy bỏ hồ sơ, phê duyệt đợt hủy, thu hồi quyết định hủy, khóa tài khoản, gán hoặc thu hồi vai trò.
- Các ô lý do đều có giới hạn độ dài: phần lớn 10–500 ký tự; lý do đề xuất hủy, đặt phong tỏa, đề xuất nhãn 10–1.000 ký tự. Giới hạn từng ô xem trong `danh-sach-api.md`. Nên kiểm tra ngay ở form và hiện bộ đếm ký tự.

## 9. Thứ tự làm

Theo danh sách phần việc FE-01 → FE-08 trong [`ke-hoach-frontend.md`](ke-hoach-frontend.md), mục 3.

## 10. Làm việc chung trên repo

- Chỉ sửa trong `frontend/`. Cần đổi hoặc thêm API thì báo bạn backend, không tự sửa `backend/` hay `database/`.
- Nhánh đặt tên `feature/fe-<số>-<tên>` theo phần việc, ví dụ `feature/fe-01-khung`, tạo từ nhánh `frontend`. Làm xong mở Pull Request vào `frontend`; xong hết frontend mới merge `frontend` vào `main`.
- Không commit `.env`, `node_modules`, `dist`. `.gitignore` ở gốc đã chặn sẵn.
- Khi hoàn thiện: thêm `frontend/Dockerfile` (build Vite, dùng Nginx phục vụ `dist/`, chuyển `/api` sang `api:3000`) và bỏ chú thích service `frontend` trong `compose.yaml`.
