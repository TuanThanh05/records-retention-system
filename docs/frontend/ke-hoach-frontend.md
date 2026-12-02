# Kế hoạch frontend

Tài liệu gốc của phần giao diện React: chia việc, đặc tả từng phần việc, trạng thái và các quyết định. Làm phần việc nào thì đọc đặc tả phần đó cùng ba tài liệu sau:

| Tài liệu | Dùng để |
|---|---|
| [`../quy-uoc-code.md`](../quy-uoc-code.md) | Quy ước code, công nghệ được dùng, phong cách giao diện (token màu, phông, thành phần) |
| [`danh-sach-api.md`](danh-sach-api.md) | Đường dẫn, tham số, trường gửi lên và ví dụ trả về của **98 API**. Không dùng API nào ngoài danh sách |
| [`man-hinh-theo-vai-tro.md`](man-hinh-theo-vai-tro.md) | Ma trận quyền, màn hình của từng vai trò |
| [`huong-dan-frontend.md`](huong-dan-frontend.md) | Chạy backend trên máy, tạo tài khoản thử, quy ước dữ liệu, bảng mã lỗi, tên tiếng Việt của mã trạng thái |

## 1. Cách làm mỗi phần việc

Nhánh tích hợp **`frontend`** (dùng cho FE-01…FE-08, đã merge vào `main` 02/12): mọi phần việc FE merge vào đây trước. Khi xong cả FE-01…FE-08 và nghiệm thu toàn bộ, mở một Pull Request duy nhất `frontend` → `main`. Backend có sửa gì trên `main` thì merge `main` vào `frontend` để cập nhật.

1. Đặc tả của phần việc được viết ở mục 4 trước khi bắt đầu. Trong đặc tả ghi trạng thái **Sẵn sàng**.
2. Làm trên nhánh `feature/fe-<số>-<tên>`, tạo từ `frontend` mới nhất. Chỉ sửa trong `frontend/` và phần Frontend của `docs/danh-sach-ham.md`.
3. Xong thì tự kiểm theo mục 2, rồi commit và push nhánh.
4. Review: tải nhánh về, build và lint, chạy giao diện với backend thật theo từng vai trò, đối chiếu API, quyền và quy ước. Kết quả là danh sách lỗi ghi `file:dòng – lý do – cách sửa`.
5. Sửa hết lỗi rồi review lại. Đạt thì mở Pull Request vào `frontend`, merge, cập nhật trạng thái ở mục 3.

Gặp chỗ đặc tả không rõ hoặc thiếu API: **dừng lại và hỏi**, không tự đoán, không tự thêm API hay thư viện.

## 2. Điều kiện "xong" (áp dụng mọi phần việc)

- [ ] `npm run build` và `npm run lint` (trong `frontend/`) không lỗi, không cảnh báo mới.
- [ ] Bản build chạy được: `npx vite preview` (cổng 4173; thêm `http://localhost:4173` vào `CORS_ORIGINS` trong `backend/.env` để đăng nhập được), mở các trang vừa làm không bị trắng trang, không có lỗi JavaScript trong Console.
- [ ] Mọi lời gọi API đúng đường dẫn và tên trường trong `danh-sach-api.md`; chỉ gọi qua `api/client.js`.
- [ ] Menu, route và nút hiện đúng theo quyền và điều kiện trong đặc tả; đăng nhập thử bằng mỗi vai trò liên quan.
- [ ] Lỗi API hiện `message` tiếng Việt; lỗi 422 tô đỏ đúng ô; trạng thái đang tải và danh sách rỗng đều có hiển thị.
- [ ] Giao diện đúng mục 3.5 của quy ước (token, `StatusTag`, `MonoText`, `PageHeader`); không màu, gói hay phông ngoài quy ước.
- [ ] Mỗi hàm và component có một dòng chú thích; đã thêm vào `docs/danh-sach-ham.md`, phần Frontend.
- [ ] Không `console.log`, không code thừa, không dấu vết công cụ viết code; không lưu gì vào `localStorage` hoặc `sessionStorage`.

## 3. Danh sách phần việc

| # | Phần việc | Nhánh | Phụ thuộc | Đặc tả | Trạng thái |
|---|---|---|---|---|---|
| FE-01 | Khung ứng dụng: khởi tạo dự án, theme, gọi API, đăng nhập, đổi mật khẩu, layout, menu theo quyền, thông báo | `feature/fe-01-khung` | – | Sẵn sàng | [x] 01/12 |
| FE-02 | Hồ sơ: tra cứu, tạo, chi tiết, sửa, file và phiên bản, gửi / rút, hủy bỏ, xuất danh sách | `feature/fe-02-ho-so` | FE-01 | Sẵn sàng | [x] 01/12 |
| FE-03 | Hàng chờ duyệt và duyệt / từ chối lưu trữ | `feature/fe-03-hang-cho` | FE-02 | Sẵn sàng | [x] 01/12 |
| FE-04 | Danh mục (nhóm, loại tài liệu) và nhãn lưu trữ (đề xuất, duyệt, so sánh phiên bản) | `feature/fe-04-nhan` | FE-03 | Sẵn sàng | [x] 01/12 |
| FE-05 | Cảnh báo hạn, đánh dấu hết hiệu lực, rà soát hết hạn, gia hạn, phong tỏa | `feature/fe-05-han` | FE-04 | Sẵn sàng | [x] 02/12 |
| FE-06 | Đợt hủy: lập, duyệt cấp 1 / cấp 2, thu hồi, biên bản, xuất BM05 | `feature/fe-06-dot-huy` | FE-05 | Sẵn sàng | [x] 02/12 |
| FE-07 | Nhật ký, kiểm tra toàn vẹn, điểm neo | `feature/fe-07-nhat-ky` | FE-01 | Sẵn sàng | [x] 02/12 |
| FE-08 | Quản trị (phòng ban, tài khoản, vai trò, tham số, tác vụ, sao lưu) và thống kê | `feature/fe-08-quan-tri` | FE-01 | Sẵn sàng | [x] 02/12 |
| FE-09 | Bỏ vai trò Cán bộ lưu trữ: đợt hủy một cấp, hàng chờ của Giám đốc, danh mục và nhãn theo phòng, 4 vai trò | `feature/fe-09-bo-cblt` | FE-08, `feature/be-bo-cblt` | Sẵn sàng | [x] 02/12 |
| FE-10 | Một vai trò mỗi tài khoản, Giám đốc không chọn phòng (Ban Giám đốc), trang rộng hết màn hình, Đổi mật khẩu nằm giữa | `feature/fe-10-mot-vai-tro` | FE-09, `feature/be-mot-vai-tro` | Sẵn sàng | [ ] |

"Phác thảo" nghĩa là mới có phạm vi. Đặc tả chi tiết sẽ được viết trước khi giao làm.

## 4. Đặc tả

### FE-01 – Khung ứng dụng

**Mục tiêu:** đăng nhập được bằng 5 vai trò, mỗi vai trò thấy đúng menu của mình, có chuông thông báo; các màn hình chưa làm hiện trang chờ.

**1. Khởi tạo dự án** trong `frontend/`, giữ lại `frontend/README.md`:
```bash
npm create vite@latest . -- --template react
npm install
npm install antd @ant-design/icons react-router axios @tanstack/react-query dayjs @fontsource-variable/inter @fontsource/jetbrains-mono
```
- Xóa `src/App.css`, `src/index.css`, `src/assets/` và logo mẫu.
- `vite.config.js`: `server: { port: 5173, proxy: { '/api': 'http://localhost:3000' } }`.
- `index.html`: `lang="vi"`, tiêu đề "Quản lý lưu trữ và hủy dữ liệu".

**2. Nền tảng:**

| File | Nội dung |
|---|---|
| `styles/theme.js` | Đúng như mục 3.5 của quy ước |
| `styles/global.css` | Import 2 phông; `body { margin: 0; color: #0B0B0F; }`; lớp `.mono` (phông mono, 13px, `font-variant-ligatures: none`) |
| `main.jsx` | `ConfigProvider` (theme, `locale` tiếng Việt của antd: `antd/locale/vi_VN`), `App` của antd, `QueryClientProvider`, `AuthProvider`, `RouterProvider`; `dayjs.locale('vi')` |
| `app/queryClient.js` | `staleTime: 30s`, `refetchOnWindowFocus: false`; không thử lại khi lỗi 4xx, thử lại 1 lần với lỗi mạng hoặc 5xx |
| `api/client.js` | `axios.create({ baseURL: '/api', withCredentials: true })`. Interceptor lỗi chuẩn hóa thành `ApiError { status, code, message, details, requestId }` (lấy từ `error.response.data.error`; mất mạng thì `message: 'Không kết nối được máy chủ'`). Lỗi 401 (trừ chính `/auth/me` và `/auth/login`) thì phát sự kiện hết phiên; lỗi 403 có mã `PASSWORD_CHANGE_REQUIRED` thì phát sự kiện bắt đổi mật khẩu |
| `api/download.js` | `downloadFile(url, params)`: axios `responseType: 'blob'`; lấy tên file từ `filename*=UTF-8''…` (decodeURIComponent), không có thì từ `filename="…"`; tạo link tạm để tải. Lỗi trả về dạng blob thì đọc ra JSON để có `message` |
| `api/auth.js` | `login({ email, password })`, `logout()`, `getMe()`, `changePassword({ currentPassword, newPassword, confirmPassword })` |
| `api/notifications.js` | `listNotifications({ page, unread })`, `getUnreadCount()`, `markRead(id)`, `markAllRead()` |
| `utils/format.js` | `formatDate('YYYY-MM-DD')` → `dd/mm/yyyy` bằng cắt chuỗi (không qua `new Date`); `formatDateTime(iso)` → `HH:mm dd/mm/yyyy` giờ Việt Nam; `formatBytes(n)`; `fromNow(iso)` (dayjs relativeTime) |
| `utils/labels.js` | Tên tiếng Việt và **tông màu** (`success`/`accent`/`warning`/`danger`/`neutral`) cho mọi mã ở mục 5 của `huong-dan-frontend.md`; tên tiếng Việt của vai trò; `HISTORY_ACTION_VN` (bảng ở FE-02) |

Tông màu trạng thái hồ sơ:

| Tông | Trạng thái |
|---|---|
| accent | `PENDING_ARCHIVE`, `PENDING_DISPOSAL` |
| success | `ARCHIVED` |
| neutral | `IN_USE`, `CANCELLED` |
| warning | `EXPIRED` |
| danger | `DISPOSED` |

Các mã khác theo cùng nguyên tắc:
- **accent**: đang chờ ai đó xử lý (`PENDING`, `PENDING_LEVEL_1`, `PENDING_LEVEL_2`).
- **success**: kết thúc tốt (`ACTIVE`, `APPROVED`, `COMPLETED`, `INTACT`, `SUCCESS`).
- **warning**: cần chú ý (`REJECTED`, `PARTIAL`, `LOCKED`).
- **danger**: hỏng hoặc đã hủy (`TAMPERED`, `FAILED`, `DISPOSED`).
- **neutral**: còn lại.

**3. Thành phần dùng chung** (`components/`): `PageHeader` (tiêu đề, mô tả, vùng nút bên phải), `StatusTag` (nhận `tone` và `children`; tông success có dấu ✓), `MonoText` (rút gọn chuỗi dài, bấm để sao chép), `TerminalPanel`, `EmptyState`, `ComingSoon` (trang chờ, ghi "Chức năng thuộc phần việc FE-0x").

**4. Xác thực** (`auth/`):
- `AuthProvider`: `useQuery(['me'], getMe)`. Lỗi 401 là chưa đăng nhập. Cung cấp `me`, `can(code)`, `canAny(...codes)`, `scopeOf(code)`, `logout()`. Đăng xuất thì gọi API rồi `queryClient.clear()` và về `/login`.
- Nghe sự kiện hết phiên: xóa cache, về `/login?from=<trang hiện tại>`, hiện thông báo "Phiên đăng nhập đã hết hạn".
- `RequirePermission({ anyOf })`: chưa đăng nhập thì về `/login`; `me.mustChangePassword` thì về `/change-password`; không có quyền thì hiện trang 403 "Bạn không có quyền xem trang này".

**5. Route và menu.** Cấu hình một mảng duy nhất trong `app/menu.js`, gồm `path`, `label`, `icon`, `anyOf`, `element`. Router và menu cùng sinh từ mảng này. Menu chỉ hiện mục mà `canAny(...anyOf)` đúng.

| Đường dẫn | Menu | Biểu tượng | `anyOf` (quyền) | Phần việc |
|---|---|---|---|---|
| `/approvals` | Hàng chờ duyệt | `InboxOutlined` | `RECORD.APPROVE_ARCHIVE`, `DISPOSAL.APPROVE_LEVEL_2` | FE-03 |
| `/records` | Hồ sơ | `FileTextOutlined` | `RECORD.VIEW` | FE-02 |
| `/alerts` | Cảnh báo hạn | `BellOutlined` | `RECORD.VIEW_EXPIRY_ALERTS` | FE-05 |
| `/expired` | Rà soát hết hạn | `FieldTimeOutlined` | `RECORD.REVIEW_EXPIRED` | FE-05 |
| `/extensions` | Gia hạn | `HistoryOutlined` | `EXTENSION.VIEW` | FE-05 |
| `/holds` | Phong tỏa | `LockOutlined` | `HOLD.MANAGE` | FE-05 |
| `/disposals` | Đợt hủy | `DeleteOutlined` | `DISPOSAL.VIEW` | FE-06 |
| `/catalog` | Danh mục | `AppstoreOutlined` | `CATALOG.MANAGE` | FE-04 |
| `/labels` | Nhãn lưu trữ | `TagsOutlined` | `LABEL.VIEW` | FE-04 |
| `/audit` | Nhật ký | `AuditOutlined` | `AUDIT.VIEW` | FE-07 |
| `/reports` | Thống kê | `BarChartOutlined` | `REPORT.VIEW` | FE-08 |
| `/admin` | Quản trị | `SettingOutlined` | `ADMIN.DEPARTMENTS`, `ADMIN.USERS`, `ADMIN.ROLES`, `ADMIN.SETTINGS`, `ADMIN.JOBS`, `ADMIN.BACKUP` | FE-08 |

- `/` chuyển tới mục menu đầu tiên người dùng có quyền.
- Ngoài menu còn các route `/login`, `/change-password`, và 404 "Không tìm thấy trang".
- Các route của phần việc chưa làm dùng `ComingSoon`.

Menu mong đợi theo vai trò (dùng để nghiệm thu):

| Vai trò | Menu hiện |
|---|---|
| Nhân viên | Hồ sơ, Gia hạn |
| Trưởng phòng | Hàng chờ duyệt, Hồ sơ, Cảnh báo hạn, Gia hạn, Đợt hủy, Thống kê |
| Cán bộ lưu trữ | Hàng chờ duyệt, Hồ sơ, Rà soát hết hạn, Gia hạn, Đợt hủy, Danh mục, Nhãn lưu trữ, Thống kê |
| Giám đốc | Hàng chờ duyệt, Hồ sơ, Phong tỏa, Đợt hủy, Nhãn lưu trữ, Nhật ký, Thống kê |
| Quản trị hệ thống | Nhật ký, Quản trị |

**6. Layout** (`layouts/AppLayout.jsx`), theo quy ước 3.5:
- **Header** cao 56px, viền dưới 1px. Bên trái là chữ "Lưu trữ" đậm 700, 18px. Bên phải có:
  - Chuông thông báo: `Badge` số chưa đọc, gọi `GET /notifications/unread-count` mỗi 60 giây.
  - Menu người dùng: họ tên, phòng ban, các vai trò; mục "Đổi mật khẩu" và "Đăng xuất".
- **Sidebar** rộng 232px, viền phải 1px.
- **Vùng nội dung** `padding: 32px 40px`, rộng tối đa 1200px.

**7. Thông báo:** bấm chuông mở `Drawer` bên phải, rộng 420px.
- Danh sách lấy từ `GET /notifications`, 20 dòng mỗi trang, có nút "Xem thêm".
- Mỗi dòng gồm `StatusTag` loại thông báo, `message`, `fromNow(createdAt)`. Thông báo chưa đọc thì chữ đậm, có chấm tím bên trái.
- Nút "Đánh dấu tất cả đã đọc" gọi `POST /notifications/read-all`.
- Bấm một thông báo thì gọi `POST /notifications/{id}/read`, đóng drawer, rồi chuyển trang theo `objectType`:
  - `RECORD` → `/records/{objectCode}`
  - `DISPOSAL_BATCH` → `/disposals/{objectCode}`
  - `EXTENSION` → `/extensions/{objectCode}`
  - `LEGAL_HOLD` → `/holds/{objectCode}`
  - `LABEL` → `/labels/{objectCode}`
  - `DOCUMENT_TYPE` → `/catalog`
  - `AUDIT_LOG` → `/audit`
  - `USER`, `DEPARTMENT`, `SETTING` → `/admin`
  - Loại khác: không chuyển trang.
- Sau thao tác thì làm mới số chưa đọc.

**8. Đăng nhập** (`/login`, BM08), giao diện theo quy ước 3.5 (hai cột, nền lưới):
- Form có Email (kiểu email, bắt buộc) và Mật khẩu (bắt buộc, có nút hiện/ẩn).
- Gọi `POST /auth/login`. Thành công thì làm mới `me`:
  - `mustChangePassword` đúng → về `/change-password`.
  - Ngược lại → về `from` (nếu có), không thì `/`.
- Lỗi `INVALID_CREDENTIALS` hoặc 429: hiện `message` ngay dưới form, không xóa ô email.
- Đã đăng nhập mà vào `/login` thì chuyển về `/`.

**9. Đổi mật khẩu** (`/change-password`, BM09):
- Form có 3 ô: mật khẩu hiện tại, mật khẩu mới, xác nhận.
- Kiểm tra ngay trên form:
  - Mật khẩu mới dài 12–64 ký tự.
  - Khác mật khẩu hiện tại.
  - Không chứa phần trước `@` của email.
  - Ô xác nhận trùng mật khẩu mới.
- Gọi `POST /auth/change-password`. Thành công thì làm mới `me`, báo "Đã đổi mật khẩu", rồi về `/`.
- Khi `mustChangePassword` thì đây là trang duy nhất vào được: không hiện sidebar, chỉ có nút Đăng xuất.

**Nghiệm thu FE-01:**
1. Đăng nhập lần đầu bằng tài khoản mới tạo (mật khẩu tạm) thì bị chuyển sang đổi mật khẩu. Đổi xong thì vào được ứng dụng.
2. Đăng nhập bằng mỗi vai trò thì menu đúng bảng "Menu mong đợi".
3. Gõ thẳng URL của trang không có quyền thì hiện trang 403. URL lạ thì hiện trang 404.
4. Chuông hiện đúng số chưa đọc. Bấm một thông báo hồ sơ thì chuyển tới `/records/{mã}` và số chưa đọc giảm.
5. Xóa cookie `rr_session` trong DevTools rồi bấm bất kỳ đâu thì về trang đăng nhập, kèm thông báo hết phiên.
6. Sai mật khẩu thì hiện "Tên đăng nhập hoặc mật khẩu không đúng".

---

### FE-02 – Hồ sơ

**Mục tiêu:** nhân viên tạo hồ sơ, tải file, gửi lưu trữ; mọi vai trò có `RECORD.VIEW` tra cứu và xem chi tiết hồ sơ trong phạm vi của mình.

**API dùng** (chi tiết trong `danh-sach-api.md`):
- Tra cứu, xem, xuất: `GET /records`, `GET /records/{code}`, `GET /records/export`
- Tạo và sửa: `GET /records/expiry-preview`, `POST /records`, `PATCH /records/{code}`
- Gửi, rút, hủy bỏ: `POST /records/{code}/submit`, `…/withdraw`, `…/cancel`
- File: `POST /records/{code}/files`, `POST …/files/{fileId}/versions`, `POST …/files/{fileId}/remove`, `GET …/files/{fileId}/content`
- Danh mục cho ô chọn: `GET /catalog/groups`, `GET /catalog/document-types`

File `api/records.js` và `api/catalog.js` (chỉ phần đọc).

**Route:** thay route chờ `/records/:objectCode?` của FE-01 bằng 3 route `/records` (tra cứu), `/records/new` (tạo, khai báo **trước** route chi tiết), `/records/:code` (chi tiết). Mục menu "Hồ sơ" vẫn sáng khi đang ở trang con.

**1. Tra cứu** (`/records`, BM07), quyền `RECORD.VIEW`:
- **PageHeader** "Hồ sơ", mô tả theo phạm vi `scopeOf('RECORD.VIEW')`:
  - `DEPARTMENT`: "Hồ sơ của phòng {tên phòng}"
  - `ALL`: "Hồ sơ toàn doanh nghiệp"
- **Nút** bên phải PageHeader:
  - "Tạo hồ sơ" (primary), khi có `RECORD.CREATE`.
  - "Xuất danh sách" (Dropdown: Excel / PDF), khi có `RECORD.EXPORT`. Gọi `GET /records/export` với bộ lọc và sắp xếp hiện tại (bỏ `page`) cộng `format=xlsx` hoặc `format=pdf`, dùng `downloadFile`.
- **Khung lọc** nền `surface`:
  - Hàng chính: ô tìm `q` ("Mã hoặc tiêu đề"), `status` (chọn nhiều), nút "Lọc thêm" mở các ô còn lại.
  - Ô trong "Lọc thêm":
    - `groupCode` lấy từ `GET /catalog/groups`.
    - `documentTypeCode` lấy từ `GET /catalog/document-types?groupCode=…`, đổi nhóm thì xóa loại.
    - `validity`, `onHold`.
    - Khoảng ngày tài liệu (`documentDateFrom`, `documentDateTo`) và khoảng ngày hết hạn (`expiryDateFrom`, `expiryDateTo`), dùng `RangePicker`. Gửi lên dạng `YYYY-MM-DD`; "từ" không được lớn hơn "đến".
    - "Chỉ hồ sơ do tôi tạo" (`mine=true`).
  - Sắp xếp: `sortBy` (Ngày tạo / Ngày hết hạn / Mã) và `sortDir`.
  - **Bộ lọc, sắp xếp và `page` đồng bộ với query string** của URL: tải lại trang hoặc bấm Back vẫn giữ nguyên.
- **Bảng** phân trang phía máy chủ (`page`, `pageSize`, `total`, 20 dòng):

| Cột | Hiển thị |
|---|---|
| Mã hồ sơ | `MonoText`, là link tới `/records/{code}` |
| Tiêu đề | chữ thường; có `isOnHold` thì thêm biểu tượng `LockOutlined` màu tím, tooltip "Đang phong tỏa" |
| Loại tài liệu | `documentType.name` |
| Nhóm | `group.name` |
| Trạng thái | `StatusTag` theo `status` |
| Hiệu lực | `VALID` "Còn hiệu lực" / `ENDED` "Hết hiệu lực", chữ `textMuted` |
| Ngày tài liệu | `formatDate` |
| Ngày hết hạn | hàm `renderExpiry(expiry)` dùng chung: `null` → "—", `PERMANENT` → "Vĩnh viễn", `UNDETERMINED` → "Chưa xác định", `DATE` → `formatDate(expiryDate)`, thêm "(dự kiến)" khi `official === false` |
| Phòng ban | chỉ hiện khi `scopeOf('RECORD.VIEW') === 'ALL'`; giá trị `department` (mã phòng) |
| Người tạo | `createdBy` (email) |

- Không có kết quả thì hiện `EmptyState` "Không có hồ sơ phù hợp".

**2. Tạo hồ sơ** (`/records/new`, BM01), quyền `RECORD.CREATE`:
- **Loại tài liệu** (bắt buộc):
  - `Select` có tìm kiếm, lấy từ `GET /catalog/document-types?usable=true`, gom nhóm theo `group.name`.
  - Mỗi lựa chọn ghi "Tên (mã)".
  - Không có loại nào thì hiện "Chưa có loại tài liệu nào được gắn nhãn – liên hệ Cán bộ lưu trữ".
- **Khối thông tin chỉ đọc** (nền `surface`), cập nhật theo loại đã chọn:
  - Nhóm.
  - Nhãn: `label.code`, `label.name`, "phiên bản {versionNo}".
  - Thời hạn: `FIXED` → "{retentionYears} năm – tính từ {mốc}", trong đó mốc là `ARCHIVED_DATE` "ngày đưa vào lưu trữ", `FISCAL_YEAR_END` "cuối năm tài chính", `EVENT_END` "kết thúc sự kiện ({eventName})". `PERMANENT` → "Vĩnh viễn".
  - **Hạn dự kiến**: gọi `GET /records/expiry-preview` (debounce 400ms) mỗi khi loại, ngày tài liệu hoặc ngày kết thúc sự kiện thay đổi và đã có đủ loại cùng ngày tài liệu. Hiện `renderExpiry(expected)`, kèm ghi chú "Hạn chính thức được tính lại khi duyệt lưu trữ".
- **Tiêu đề** (bắt buộc, tối đa 255 ký tự, không được chỉ có khoảng trắng).
- **Ngày tài liệu** (bắt buộc, `DatePicker` `dd/mm/yyyy`, không chọn được ngày sau hôm nay).
- **Ngày kết thúc sự kiện**: chỉ hiện khi `label.startTrigger === 'EVENT_END'`. Không bắt buộc; nếu nhập thì không nhỏ hơn ngày tài liệu và không lớn hơn hôm nay. Ghi chú dưới ô: "Để trống nếu sự kiện chưa xảy ra".
- **Mô tả** (`TextArea`, tối đa 2.000 ký tự, có bộ đếm).
- Nút "Tạo hồ sơ" (primary) và "Hủy" (về `/records`).
- Gọi `POST /records`. Thành công thì báo "Đã tạo hồ sơ {code}" và chuyển tới `/records/{code}` để tải file. Lỗi 422 thì tô đỏ ô theo `details[].field`.

**3. Chi tiết hồ sơ** (`/records/:code`), quyền `RECORD.VIEW`, dữ liệu từ `GET /records/{code}`:
- Lỗi 404: hiện "Không tìm thấy hồ sơ hoặc bạn không có quyền xem", nút "Về danh sách".
- **Đầu trang:** tiêu đề hồ sơ (32px); dòng dưới gồm `MonoText` mã, `StatusTag` trạng thái, thẻ hiệu lực, thẻ "Đang phong tỏa" (tím) nếu `isOnHold`, thẻ "Đủ điều kiện hủy" nếu `isDisposalEligible`.
- **Biến điều kiện** dùng cho các nút:
  - `isOwner` = `record.createdBy.email === me.email`
  - `everSubmitted` = `record.history.some(h => h.action === 'RECORD_SUBMIT')`
  - `hasActiveFile` = `record.files.some(f => f.isActive)`

| Nút | Hiện khi | Hành động |
|---|---|---|
| Sửa | `status === 'IN_USE'` và `isOwner` và `can('RECORD.UPDATE')` | `Drawer` sửa, cùng các ô như form tạo (đổi loại thì xem lại hạn dự kiến); `PATCH` **chỉ các trường đã đổi** |
| Gửi lưu trữ (primary) | `status === 'IN_USE'` và `isOwner` và `can('RECORD.SUBMIT')` | Bị vô hiệu kèm tooltip "Cần ít nhất 1 file" khi `!hasActiveFile`. Xác nhận: "Sau khi gửi, hồ sơ bị khóa sửa cho đến khi được duyệt hoặc trả lại." Gọi `POST …/submit` |
| Rút yêu cầu | `status === 'PENDING_ARCHIVE'` và `isOwner` và `can('RECORD.SUBMIT')` | Xác nhận, rồi gọi `POST …/withdraw` |
| Hủy bỏ hồ sơ (danger) | `status === 'IN_USE'` và `isOwner` và `can('RECORD.CANCEL')` và `!everSubmitted` | Modal BM06: lý do 10–500 ký tự có bộ đếm; ô tick bắt buộc "Tôi hiểu thao tác này không thể hoàn tác"; gọi `POST …/cancel` với `{ reason, confirm: true }` |

Các nút duyệt và từ chối được thêm vào trang này ở FE-03; đánh dấu hết hiệu lực và gia hạn ở FE-05.

- **Thẻ "Thông tin"** (lưới 2 cột nhãn–giá trị): Loại tài liệu, Nhóm, Phòng ban (`department.name`), Người tạo (`createdBy.fullName` kèm email), Ngày tạo, Ngày tài liệu, Ngày kết thúc sự kiện, Nội dung sự kiện, Mô tả.
  - Có `lastRejectionReason` và `status === 'IN_USE'` thì hiện `Alert` vàng "Lần duyệt trước bị từ chối: {lý do}".
  - `CANCELLED` thì hiện "Lý do hủy bỏ: {cancelReason}" và thời điểm hủy bỏ `formatDateTime(cancelledAt)`.
- **Thẻ "Thời hạn lưu trữ":**
  - Nhãn (`label.code` – `label.name`, phiên bản), thời hạn và mốc (như form tạo).
  - "Mốc tính" là `expiry.startDate` nếu có.
  - "Ngày hết hạn" là `renderExpiry(expiry)`.
  - Khi `label.applied === false`, ghi "(theo nhãn hiện hành, chưa gắn chính thức)".
- **Thẻ "Tệp"** (dùng `canEditFiles = status === 'IN_USE' && isOwner && can('RECORD.UPDATE')`):
  - Mỗi file một dòng: tên gốc, phiên bản hiện tại (`v{versionNo}`), định dạng, `formatBytes(sizeBytes)`, `MonoText` sha256, người tải, thời điểm.
  - File `isActive === false` ghi mờ, có thẻ "Đã gỡ", xếp cuối.
  - **Xem** và **Tải về** chỉ hiện khi `can('RECORD.DOWNLOAD')`.
  - **Xem**: chỉ với PDF, JPG, PNG và `contentAvailable`. Mở `Modal` rộng 960px chứa `<iframe>` (PDF) hoặc `<img>`, `src = /api/records/{code}/files/{id}/content?download=0&version={n}`.
  - **Tải về**: `downloadFile` với `?version={n}`.
  - **Các phiên bản**: mở rộng xem danh sách phiên bản cũ, mỗi phiên bản có nút Tải về.
  - **Thay file**: khi `canEditFiles`, tải lên bản mới qua `POST …/files/{id}/versions`.
  - **Gỡ**: khi `canEditFiles`, xác nhận rồi gọi `POST …/files/{id}/remove`.
  - **Tải file lên**: khi `canEditFiles`, dùng `Upload` của antd với `customRequest`, gửi `FormData` trường `file`, có thanh tiến trình. `accept=".pdf,.docx,.xlsx,.jpg,.jpeg,.png"`. Không tự chặn theo dung lượng ở giao diện (giới hạn là tham số `MAX_FILE_SIZE_MB` do Quản trị viên đổi được); lỗi 413 hoặc 409 từ máy chủ thì hiện `message`.
  - `contentAvailable === false` thì thay nút Xem và Tải bằng chữ "Nội dung đã hủy".
  - Lỗi khi xem hoặc tải:
    - `FILE_INTEGRITY_FAILED` (409): `Alert` đỏ "File không khớp mã băm – đã cảnh báo Quản trị hệ thống và Giám đốc".
    - `CONTENT_DESTROYED` (410): "Nội dung file đã bị hủy".
- **Thẻ "Lịch sử xử lý":** antd `Timeline` theo `history`, mới nhất ở dưới. Mỗi mục gồm `formatDateTime(at)`, tên thao tác theo `HISTORY_ACTION_VN`, `by`, `reason` (nếu có). `result === 'FAILURE'` thì chấm đỏ.

`HISTORY_ACTION_VN` (đặt trong `utils/labels.js`; mã không có trong bảng thì hiện nguyên mã):

| Mã | Tên |
|---|---|
| `RECORD_CREATE` | Tạo hồ sơ |
| `RECORD_UPDATE` | Sửa thông tin |
| `FILE_UPLOAD` | Tải file lên |
| `FILE_REMOVE` | Gỡ file |
| `FILE_INTEGRITY_FAILED` | File sai mã băm |
| `RECORD_SUBMIT` | Gửi yêu cầu lưu trữ |
| `RECORD_WITHDRAW` | Rút yêu cầu lưu trữ |
| `RECORD_ARCHIVE_APPROVE` | Duyệt lưu trữ |
| `RECORD_ARCHIVE_REJECT` | Từ chối lưu trữ |
| `RECORD_CANCEL` | Hủy bỏ hồ sơ |
| `RECORD_MARK_ENDED` | Đánh dấu hết hiệu lực |
| `RECORD_EXPIRY_WARNING` | Cảnh báo sắp hết hạn |
| `RECORD_EXPIRE` | Chuyển Hết hạn |
| `RECORD_EXTENSION_REQUEST` | Đề xuất gia hạn |
| `RECORD_EXTEND` | Duyệt gia hạn |
| `RECORD_EXTENSION_REJECT` | Từ chối gia hạn |
| `RECORD_MARK_ELIGIBLE` | Đổi dấu đủ điều kiện hủy |
| `RECORD_HOLD` | Đặt phong tỏa |
| `RECORD_HOLD_RELEASE` | Gỡ phong tỏa |
| `RECORD_DISPOSAL_SUBMIT` | Đưa vào đợt hủy |
| `RECORD_DISPOSAL_EXCLUDE` | Bị loại khỏi đợt hủy |
| `RECORD_DISPOSAL_RETURN` | Đợt hủy bị trả lại |
| `RECORD_DISPOSAL_WITHDRAW` | Rút khỏi đợt hủy |
| `RECORD_DISPOSE` | Đã hủy |

**Nghiệm thu FE-02** (theo các bước tạo dữ liệu mẫu ở mục 1 của `huong-dan-frontend.md`):
1. **Nhân viên** tạo hồ sơ:
   - Chọn loại tài liệu thì thấy nhãn và hạn dự kiến. Đổi ngày tài liệu thì hạn dự kiến đổi theo.
   - Tải file PDF lên, xem ngay trên trang, thay file thành v2, tải về được v1, gỡ một file.
   - Gửi lưu trữ, rồi rút yêu cầu.
   - Sau khi đã gửi một lần, nút "Hủy bỏ hồ sơ" không còn hiện.
2. **Nhân viên khác cùng phòng** xem được hồ sơ trên, nhưng không thấy nút Sửa, Gửi, Hủy bỏ, Tải lên.
3. **Cán bộ lưu trữ** thấy cột Phòng ban và hồ sơ của mọi phòng. **Trưởng phòng** chỉ thấy hồ sơ phòng mình. Mở URL hồ sơ của phòng khác thì ra trang "Không tìm thấy".
4. **Bộ lọc** kết hợp với nhau được và giữ nguyên khi tải lại trang. Xuất Excel và PDF ra đúng tên file tiếng Việt.
5. Hồ sơ **Đã hủy bỏ** (tạo một hồ sơ mới rồi hủy bỏ ngay) hiện lý do hủy bỏ và "Nội dung đã hủy" ở các file.

---

### FE-03 – Hàng chờ duyệt và duyệt lưu trữ

**Mục tiêu:** Trưởng phòng, Cán bộ lưu trữ, Giám đốc mở ứng dụng là thấy ngay việc đang chờ mình; Trưởng phòng và Cán bộ lưu trữ duyệt hoặc từ chối yêu cầu lưu trữ (BM10) ngay ở trang chi tiết hồ sơ.

**API dùng:**
- `GET /records/approvals`: hàng chờ của người đang đăng nhập.
- `POST /records/{code}/approve`: duyệt lưu trữ, **không gửi body**.
- `POST /records/{code}/reject`: từ chối, body `{ reason }` (10–500 ký tự).

Thêm vào `api/records.js` hàm `getApprovals()`. Duyệt và từ chối dùng lại `transitionRecord(code, 'approve')`, `transitionRecord(code, 'reject', { reason })`. Mọi màn hình dùng chung query key `['approvals']`.

**1. Trang Hàng chờ duyệt** (`/approvals`, BM10), quyền như menu (`RECORD.APPROVE_ARCHIVE` hoặc `DISPOSAL.APPROVE_LEVEL_2`):
- **PageHeader** "Hàng chờ duyệt", mô tả "Việc đang chờ bạn xử lý, chờ lâu nhất ở trên", nút "Làm mới" (nút thường, gọi `refetch`).
- `useQuery(['approvals'])` với `refetchInterval: 60000`.
- Dữ liệu trả về có thể có các mảng dưới đây. Mỗi mảng là một `Card`, **chỉ hiện khi mảng có trong dữ liệu trả về và người dùng có quyền ở cột "Hiện khi"**. Tiêu đề thẻ kèm số mục, ví dụ "Yêu cầu lưu trữ (3)". Mảng rỗng thì hiện `EmptyState` "Không có mục nào chờ xử lý".

| Thẻ | Mảng | Hiện khi | Cột |
|---|---|---|---|
| Yêu cầu lưu trữ | `items` | `can('RECORD.APPROVE_ARCHIVE')` | Mã hồ sơ (`MonoText` link `/records/{code}`), Tiêu đề, Loại tài liệu (`documentType.name`), Phòng ban (`department`), Người gửi (`createdBy.fullName`), Ngày gửi (`formatDateTime(submittedAt)`), Chờ |
| Đề xuất gia hạn | `extensions` | `can('EXTENSION.APPROVE')` | Mã đề xuất (`MonoText` link `/extensions/{code}`), Hồ sơ (`MonoText` link `/records/{recordCode}`), Hạn cũ → hạn mới (`formatDate`), Người đề xuất (`requestedBy.fullName`), Ngày đề xuất (`formatDateTime(requestedAt)`), Chờ |
| Đợt hủy chờ duyệt cấp 1 | `disposals` | `can('DISPOSAL.APPROVE_LEVEL_1')` | Mã đợt (`MonoText` link `/disposals/{code}`), Lý do, Số hồ sơ (`recordCount`), Người lập (`createdBy`), Ngày gửi (`formatDateTime(submittedAt)`), Chờ |
| Đề xuất nhãn chờ duyệt | `labelProposals` | `can('LABEL.APPROVE')` | Nhãn (`labelCode` + " v" + `versionNo`, link `/labels/proposals/{id}`), Loại đề xuất (`PROPOSAL_VN[proposalType]`), Ngày gửi (`formatDateTime(submittedAt)`), Chờ |
| Đợt hủy chờ duyệt cấp 2 | `disposalsLevel2` | `can('DISPOSAL.APPROVE_LEVEL_2')` | Mã đợt (link `/disposals/{code}`), Phòng ban (`department`), Số hồ sơ, Ngày duyệt cấp 1 (`formatDateTime(level1ApprovedAt)`), Chờ |
| Đợt đã duyệt, đang chờ hủy | `disposalsScheduled` | `can('DISPOSAL.REVOKE')` | Mã đợt (link `/disposals/{code}`), Phòng ban, Số hồ sơ, Giờ hủy (`formatDateTime(scheduledAt)`), Còn lại (`formatDuration(minutesLeft)`); dưới bảng ghi "Thu hồi quyết định hủy ở trang chi tiết đợt" |

- Cột **Chờ** lấy từ `waitingDays`: `0` → "Hôm nay"; còn lại "{n} ngày". Từ 3 ngày trở lên dùng `StatusTag tone="warning"`, dưới 3 ngày `StatusTag` neutral.
- Bảng `size="middle"`, không phân trang, giữ thứ tự máy chủ trả về.
- Thêm vào `utils/format.js` hàm `formatDuration(minutes)`: "{d} ngày {h} giờ" khi từ 1 ngày trở lên, "{h} giờ {m} phút" khi từ 1 giờ, "{m} phút" khi dưới 1 giờ; 0 → "Sắp đến giờ".
- Thêm route chờ `/labels/proposals/:id` dùng `ComingSoon` (thuộc FE-04), khai báo **trước** route `/labels/:objectCode?`, quyền `LABEL.VIEW`.

**2. Duyệt và từ chối ở chi tiết hồ sơ** (`/records/:code`): tạo component `pages/records/RecordApproval.jsx`, đặt cạnh `RecordActions` ở vùng nút của `PageHeader`.
- Chỉ hiện khi đủ cả 3 điều kiện:
  - `record.status === 'PENDING_ARCHIVE'`;
  - `can('RECORD.APPROVE_ARCHIVE')`;
  - mã hồ sơ nằm trong `approvals.items` (dùng chung query `['approvals']`, chỉ gọi khi có quyền `RECORD.APPROVE_ARCHIVE`). Giao diện không tự đoán ai là người duyệt; danh sách này do máy chủ tính đúng quy tắc (Trưởng phòng duyệt hồ sơ của nhân viên phòng mình, Cán bộ lưu trữ duyệt hồ sơ do Trưởng phòng tạo, người duyệt khác người tạo).
- **Duyệt lưu trữ** (`type="primary"`): `Modal.confirm` tiêu đề "Duyệt lưu trữ?", nội dung:
  - "Hồ sơ sẽ được gắn nhãn {label.code} – {label.name} (phiên bản {label.versionNo}) và tính hạn lưu trữ chính thức."
  - "Hạn dự kiến hiện tại: {renderExpiry(record.expiry)}". Không có nhãn thì "Loại tài liệu chưa có nhãn hiệu lực" và vẫn cho bấm, để máy chủ trả lỗi 409.
  - Gọi `POST /records/{code}/approve`. Thành công: báo "Đã duyệt lưu trữ".
- **Từ chối** (nút thường, `danger`): `Modal` BM10, ô "Lý do từ chối" (`TextArea`, 10–500 ký tự, bỏ khoảng trắng hai đầu, có bộ đếm), nút "Từ chối" (danger). Gọi `POST /records/{code}/reject` với `{ reason }`. Thành công: báo "Đã từ chối, hồ sơ trả về người tạo". Lỗi 422 tô đỏ ô lý do.
- Sau duyệt hoặc từ chối thành công:
  - Ghi kết quả trả về vào cache `['records', 'detail', code]` (máy chủ trả về chi tiết hồ sơ đầy đủ);
  - `invalidateQueries` cho `['approvals']`, `['records', 'list']`, `['notifications']`.
- Lỗi 409 (người khác vừa xử lý, hoặc loại tài liệu mất nhãn) hoặc 403 (`NOT_APPROVER`, `SEPARATION_OF_DUTIES`): hiện `message`, rồi làm mới `['records', 'detail', code]` và `['approvals']`.

**Nghiệm thu FE-03** (dữ liệu: phòng KT có Nhân viên, Nhân viên thứ hai và Trưởng phòng; một loại tài liệu đã có nhãn):
1. Nhân viên gửi một hồ sơ. **Trưởng phòng** đăng nhập thì vào thẳng Hàng chờ duyệt, thấy hồ sơ trong "Yêu cầu lưu trữ", cột Chờ ghi "Hôm nay". **Cán bộ lưu trữ** không thấy hồ sơ này.
2. Trưởng phòng mở chi tiết, bấm Duyệt lưu trữ. Hồ sơ chuyển "Lưu trữ", ngày hết hạn không còn chữ "(dự kiến)", dòng "(theo nhãn hiện hành…)" biến mất. Hồ sơ không còn trong hàng chờ. Nhân viên có thông báo kết quả.
3. Từ chối một hồ sơ khác: lý do dưới 10 ký tự bị chặn. Lý do hợp lệ thì hồ sơ về "Đang sử dụng", Nhân viên mở ra thấy Alert "Lần duyệt trước bị từ chối: …".
4. **Trưởng phòng tạo và gửi hồ sơ**: hồ sơ hiện trong hàng chờ của Cán bộ lưu trữ, không có trong hàng chờ của Trưởng phòng. Cán bộ lưu trữ duyệt được.
5. **Giám đốc** thấy đúng 3 thẻ: Đề xuất nhãn chờ duyệt, Đợt hủy chờ duyệt cấp 2, Đợt đã duyệt đang chờ hủy (thẻ rỗng hiện EmptyState). Không có thẻ Yêu cầu lưu trữ.
6. Nhân viên thứ hai xem hồ sơ đang chờ duyệt: không thấy nút Duyệt hay Từ chối.
7. Mở cùng một hồ sơ chờ duyệt ở hai tab bằng tài khoản Trưởng phòng. Duyệt ở tab 1, sang tab 2 bấm Từ chối và nhập lý do: hiện thông báo lỗi của máy chủ, trang tải lại thành "Lưu trữ" và các nút duyệt biến mất.

---

### FE-04 – Danh mục và nhãn lưu trữ

**Mục tiêu:** Cán bộ lưu trữ quản lý nhóm hồ sơ, loại tài liệu và lập đề xuất nhãn (BM02, BM14, BM15); Giám đốc xem so sánh, cảnh báo rút ngắn thời hạn rồi phê duyệt hoặc từ chối; mọi người có `LABEL.VIEW` xem nhãn, lịch sử phiên bản và so sánh hai phiên bản.

**API dùng** (chi tiết trong `danh-sach-api.md`, nhóm 3 và 4):
- Danh mục: `GET/POST /catalog/groups`, `PATCH /catalog/groups/{code}`, `POST …/deactivate`, `POST …/activate`; `GET/POST /catalog/document-types`, `PATCH /catalog/document-types/{code}`, `POST …/deactivate`, `POST …/activate`.
- Nhãn: `GET /labels`, `GET /labels/{code}`, `GET /labels/{code}/compare?from=&to=`.
- Đề xuất: `GET/POST /labels/proposals`, `GET/PATCH /labels/proposals/{id}`, `POST …/submit`, `…/withdraw`, `…/approve` (không body), `…/reject` (`{ comment }`, 10–500 ký tự).

**Chuẩn bị:**
- `api/catalog.js` thêm các hàm ghi của danh mục; tạo `api/labels.js`.
- Chuyển `retentionText` từ `pages/records/recordValues.js` sang `utils/format.js` và `showFieldErrors` sang `utils/form.js` (file mới), sửa import ở `pages/records/`. Cập nhật cột File trong `danh-sach-ham.md`.
- Query key: `['catalog', 'groups']`, `['catalog', 'types', params]`, `['labels', 'list']`, `['labels', 'detail', code]`, `['labels', 'proposals', params]`, `['labels', 'proposal', id]`. Sau mỗi thao tác ghi thì `invalidateQueries` cho `['catalog']` và `['labels']`; thao tác gửi, rút, duyệt, từ chối đề xuất thì thêm `['approvals']` và `['notifications']`.
- `retentionText` dùng được cho cả nhãn hồ sơ lẫn `active` của danh sách nhãn và từng phiên bản (các trường `retentionType`, `retentionYears`, `startTrigger`, `eventName` trùng tên).
- Trạng thái nhóm và loại tài liệu dùng `CATALOG_VN`; trạng thái và loại đề xuất dùng `PROPOSAL_VN`; tông màu theo `toneOf`.

**Route** (khai báo đúng thứ tự, thay route chờ `/labels/proposals/:id` của FE-03 và route `/labels/:objectCode?`):

| Đường dẫn | Màn hình | Quyền |
|---|---|---|
| `/catalog` | Danh mục (2 tab) | `CATALOG.MANAGE` |
| `/labels` | Nhãn lưu trữ (2 tab) | `LABEL.VIEW` |
| `/labels/proposals/new` | Lập đề xuất | `LABEL.PROPOSE` |
| `/labels/proposals/:id` | Chi tiết đề xuất | `LABEL.VIEW` |
| `/labels/:code` | Chi tiết nhãn | `LABEL.VIEW` |

Tab đang mở ghi vào query string `?tab=`, tải lại trang vẫn giữ.

**1. Danh mục** (`/catalog`), PageHeader "Danh mục", mô tả "Nhóm hồ sơ và loại tài liệu dùng để gắn nhãn lưu trữ".

*Tab "Nhóm hồ sơ"* (`?tab=groups`, mặc định):
- Nút "Thêm nhóm" (primary) mở `Modal` BM14:
  - Mã: bắt buộc, tự đổi chữ in hoa khi gõ, mẫu `^[A-Z0-9_-]{1,20}$`, ghi chú "Chữ in hoa, số, `_` hoặc `-`, tối đa 20 ký tự".
  - Tên: bắt buộc, tối đa 150. Mô tả: tối đa 500, có bộ đếm.
  - Gọi `POST /catalog/groups`. Mô tả để trống thì không gửi trường này.
- Bảng: Mã (`MonoText`), Tên, Mô tả, Số loại tài liệu (`typeCount`), Nhãn hiệu lực (`activeLabels`), Trạng thái (`StatusTag`), Thao tác.
- Thao tác:
  - **Sửa**: cùng Modal, ô Mã chỉ đọc; `PATCH` chỉ gửi trường đã đổi.
  - **Ngừng sử dụng** (khi `ACTIVE`) hoặc **Mở lại** (khi `INACTIVE`): `Modal.confirm` rồi gọi API tương ứng.

*Tab "Loại tài liệu"* (`?tab=types`):
- Lọc: nhóm (Select lấy từ `GET /catalog/groups`), trạng thái (`ACTIVE` / `INACTIVE`). Bộ lọc ghi vào query string cùng `tab`.
- Nút "Thêm loại tài liệu" (primary) mở `Modal` BM15: Mã (như nhóm), Tên, Nhóm (bắt buộc, chỉ nhóm `ACTIVE`), Mô tả. Gọi `POST /catalog/document-types`.
- Bảng:

| Cột | Hiển thị |
|---|---|
| Mã | `MonoText` |
| Tên | |
| Nhóm | `group.name` |
| Nhãn | có `label`: `MonoText` link `/labels/{label.code}` ghi "{code} v{versionNo}" và `retentionText(label)` ở dòng dưới; `null`: `StatusTag tone="warning"` "Chưa có nhãn" |
| Tạo hồ sơ | `usable` đúng: `StatusTag tone="success"` "Dùng được"; sai: chữ `textMuted` "Chưa dùng được" |
| Trạng thái | `StatusTag` |
| Thao tác | Sửa (Tên, Mô tả; ô Mã và Nhóm chỉ đọc), Ngừng sử dụng / Mở lại |

- Lỗi 409 (ví dụ ngừng nhóm còn nhãn đang hiệu lực, mở lại loại tài liệu khi nhóm đã ngừng, mã trùng) hiện `message`; lỗi 422 tô đỏ ô.

**2. Nhãn lưu trữ** (`/labels`), PageHeader "Nhãn lưu trữ"; nút "Lập đề xuất" (primary, khi `can('LABEL.PROPOSE')`) tới `/labels/proposals/new`.

*Tab "Nhãn"* (`?tab=labels`, mặc định), dữ liệu `GET /labels`:

| Cột | Hiển thị |
|---|---|
| Mã nhãn | `MonoText` link `/labels/{code}` |
| Tên | `name` |
| Nhóm | `group.name` |
| Phiên bản hiệu lực | `active` có: "v{active.versionNo}"; `null`: `StatusTag` neutral "Đã ngừng áp dụng" |
| Thời hạn | `retentionText(active)`; `active` null thì "—" |
| Cảnh báo trước | `active.warningDays` có: "{n} ngày"; không thì "—" |
| Dữ liệu cá nhân | `active.containsPersonalData`: "Có" / "Không" |
| Loại tài liệu | số phần tử `documentTypes`; `Tooltip` liệt kê các mã |
| Hiệu lực từ | `formatDateTime(active.effectiveAt)` |
| Đề xuất đang mở | `openProposal` có: link `/labels/proposals/{openProposal.id}` ghi "v{versionNo} – {PROPOSAL_VN[proposalType]} – {PROPOSAL_VN[status]}"; không thì "—" |

*Tab "Đề xuất"* (`?tab=proposals`), dữ liệu `GET /labels/proposals?status=`, lọc trạng thái ghi vào query string:

| Cột | Hiển thị |
|---|---|
| Đề xuất | link `/labels/proposals/{id}` ghi "{labelCode} v{versionNo}" (dạng `MonoText`) |
| Loại | `PROPOSAL_VN[proposalType]` |
| Tên nhãn | `labelName` |
| Trạng thái | `StatusTag` |
| Người lập | `createdBy` |
| Ngày gửi | `formatDateTime(submittedAt)`, chưa gửi thì "—" |
| Người duyệt | `reviewedBy` hoặc "—" |

**3. Chi tiết nhãn** (`/labels/:code`), dữ liệu `GET /labels/{code}`; 404 thì hiện "Không tìm thấy nhãn" và nút "Về danh sách".
- PageHeader: tiêu đề `name`, mô tả `MonoText` mã nhãn.
- Nút (khi `can('LABEL.PROPOSE')`, nhãn có phiên bản `ACTIVE` và không có phiên bản `DRAFT`/`PENDING`/`REJECTED` nào trong `versions`):
  - "Đề xuất sửa" tới `/labels/proposals/new?type=UPDATE&label={code}`.
  - "Đề xuất ngừng áp dụng" tới `/labels/proposals/new?type=DEACTIVATE&label={code}`.
- Thẻ "Lịch sử phiên bản": bảng mỗi phiên bản một dòng, mới nhất trên cùng:
  - Phiên bản (link `/labels/proposals/{id}`), Loại đề xuất, Trạng thái, Thời hạn (`retentionText`), Loại tài liệu (số lượng, Tooltip mã), Hiệu lực từ (`effectiveAt`), Hết hiệu lực (`retiredAt`), Số hồ sơ đang gắn (`recordCount`), Người lập, Người duyệt.
- Thẻ "So sánh phiên bản" (khi có từ 2 phiên bản trở lên):
  - Hai `Select` "Từ phiên bản" và "Đến phiên bản" (mặc định hai phiên bản mới nhất), nút "So sánh".
  - Gọi `GET /labels/{code}/compare?from=&to=`. Kết quả hiện bằng component dùng chung `pages/labels/ChangeTable.jsx`: bảng Trường (`label`) | Cũ | Mới. Giá trị `true`/`false` → "Có"/"Không", `null` → "—", mảng → nối bằng dấu phẩy, mã trong `LABEL_VN` → tên tiếng Việt. Không có thay đổi thì "Hai phiên bản giống nhau".

**4. Lập đề xuất** (`/labels/proposals/new`, BM02), `Steps` 3 bước, nút "Tiếp" / "Quay lại" kiểm tra các ô của bước hiện tại trước khi sang bước sau:
- **Bước 1 – Loại đề xuất:**
  - `Radio` "Tạo nhãn mới" (`CREATE`), "Sửa nhãn" (`UPDATE`), "Ngừng áp dụng nhãn" (`DEACTIVATE`). Lấy giá trị ban đầu từ `?type=`.
  - `CREATE`: Mã nhãn (bắt buộc, tự in hoa, mẫu `^[A-Z0-9-]{1,20}$`, ghi chú "ví dụ KT-10N") và Nhóm hồ sơ (bắt buộc, chỉ nhóm `ACTIVE`).
  - `UPDATE`, `DEACTIVATE`: chọn Nhãn (Select từ `GET /labels`, chỉ nhãn có `active` và `openProposal` rỗng; lấy giá trị ban đầu từ `?label=`). Chọn xong thì gọi `GET /labels/{code}` và điền sẵn các ô bước 2, 3 từ phiên bản `ACTIVE` (kể cả `documentTypes`). Nhóm của nhãn lấy từ `groupCode` của phiên bản đó.
- **Bước 2 – Luật lưu trữ** (bỏ qua với `DEACTIVATE`):
  - Tên nhãn (bắt buộc, tối đa 150).
  - Kiểu thời hạn: `Radio` "Có thời hạn" (`FIXED`) / "Vĩnh viễn" (`PERMANENT`).
  - Khi `FIXED`: Thời hạn T (năm, `InputNumber` 1–100, bắt buộc); Mốc tính (`Select` theo `LABEL_VN`, bắt buộc); Tên sự kiện (bắt buộc khi mốc là `EVENT_END`, tối đa 100, ẩn với mốc khác); Số ngày cảnh báo trước N (`InputNumber` 1–365, mặc định 30, bắt buộc).
  - Có dữ liệu cá nhân (`Switch`, mặc định tắt), ghi chú "Bật thì khi hủy, tiêu đề hồ sơ sẽ được che".
  - Loại tài liệu áp dụng: `Select mode="multiple"` từ `GET /catalog/document-types?groupCode={nhóm}&status=ACTIVE`, bắt buộc ít nhất 1. Mỗi lựa chọn ghi "Tên (mã)", kèm "đang có nhãn {code}" nếu loại đó đã có nhãn khác.
- **Bước 3 – Căn cứ và lý do:**
  - Căn cứ pháp lý (`TextArea`, bắt buộc trừ `DEACTIVATE`, tối đa 1.000, có bộ đếm).
  - Lý do đề xuất (`TextArea`, 10–1.000 ký tự, bắt buộc, có bộ đếm).
  - Khối tóm tắt chỉ đọc (`Descriptions`) toàn bộ nội dung sẽ gửi.
  - Nút "Lưu nháp" (primary).
- **Dữ liệu gửi** `POST /labels/proposals`. Máy chủ từ chối mọi trường thừa, nên chỉ gửi đúng các trường sau:
  - `CREATE`: `proposalType, labelCode, groupCode, labelName, legalBasis, retentionType, retentionYears, startTrigger, eventName, warningDays, containsPersonalData, documentTypeCodes, proposalReason`.
  - `UPDATE`: như `CREATE` nhưng **không có** `groupCode`.
  - `DEACTIVATE`: `proposalType, labelCode, proposalReason`, thêm `legalBasis` nếu có nhập.
  - Khi `PERMANENT`: gửi `retentionYears`, `startTrigger`, `eventName`, `warningDays` là `null`. Khi mốc khác `EVENT_END`: `eventName` là `null`.
- Thành công: báo "Đã lưu nháp đề xuất", chuyển tới `/labels/proposals/{id}`.
- Lỗi 422: tô đỏ ô theo `details[].field` và nhảy về bước có ô lỗi đầu tiên. Lỗi 409 (mã nhãn trùng, nhãn đang có đề xuất mở, loại tài liệu nằm trong đề xuất khác): hiện `message`; nếu `details` là mảng `{ documentType, label }` thì liệt kê "Loại {documentType} đang trong đề xuất của nhãn {label}".

**5. Chi tiết đề xuất** (`/labels/proposals/:id`), dữ liệu `GET /labels/proposals/{id}`:
- PageHeader: tiêu đề "{labelName}"; mô tả gồm `MonoText` "{labelCode} v{versionNo}", `StatusTag` trạng thái, `StatusTag` loại đề xuất.
- `status === 'REJECTED'`: `Alert` vàng "Bị từ chối: {reviewComment}" kèm "Sửa đề xuất để chuyển về Nháp rồi gửi lại".
- `warnings` có phần tử: mỗi cảnh báo một `Alert` đỏ: `message`, dòng "{old} → {new}", và "Đang có {affectedRecords} hồ sơ gắn phiên bản hiện hành" nếu có trường này.
- Thẻ "Nội dung đề xuất" (`Descriptions` 2 cột): Nhóm (`groupCode`), Kiểu thời hạn, Thời hạn (`retentionText`), Cảnh báo trước, Dữ liệu cá nhân, Loại tài liệu áp dụng (danh sách mã), Căn cứ pháp lý, Lý do đề xuất, Người lập, Ngày lập, Ngày gửi, Người duyệt, Ngày duyệt, Ý kiến duyệt, Hiệu lực từ.
- Thẻ "So sánh với phiên bản {comparison.againstVersionNo}" khi `comparison` có, dùng `ChangeTable`.
- **Nút của người lập** (`createdBy === me.email` và `can('LABEL.PROPOSE')`):

| Nút | Hiện khi | Hành động |
|---|---|---|
| Sửa | `DRAFT` hoặc `REJECTED` | `Drawer` rộng 640 với các ô của bước 2 và 3 (đề xuất `DEACTIVATE` chỉ có Căn cứ và Lý do), điền sẵn từ đề xuất. `PATCH` **chỉ các trường đã đổi**; đổi danh sách loại tài liệu thì gửi cả mảng `documentTypeCodes` mới |
| Gửi duyệt (primary) | `DRAFT` | Xác nhận "Gửi đề xuất cho Giám đốc phê duyệt?", gọi `…/submit` |
| Rút về nháp | `PENDING` | Xác nhận, gọi `…/withdraw` |

- **Nút của Giám đốc** (`can('LABEL.APPROVE')`, `status === 'PENDING'`, người xem khác người lập):
  - **Phê duyệt** (primary): `Modal` xác nhận "Phê duyệt đề xuất {labelCode} v{versionNo}? Phiên bản đang hiệu lực (nếu có) sẽ chuyển sang Đã thay thế." Khi `warnings` có phần tử: nhắc lại các cảnh báo, và nút Phê duyệt bị khóa cho đến khi tick "Tôi đã xem cảnh báo rút ngắn thời hạn". Gọi `…/approve`.
  - Sau khi phê duyệt, nếu kết quả có `typesWithoutLabel` khác rỗng: `Modal.warning` "Các loại tài liệu sau không còn nhãn và sẽ không tạo hồ sơ mới được cho đến khi được gắn nhãn khác: {danh sách}".
  - **Từ chối** (danger): `Modal` ô "Lý do từ chối" 10–500 ký tự, có bộ đếm; gọi `…/reject` với `{ comment }`.
- Sau mọi thao tác thành công: báo kết quả rồi `invalidateQueries` (không ghi thẳng kết quả vào cache, vì kết quả phê duyệt không có `comparison` và `warnings`). Lỗi 409, 403 (`SEPARATION_OF_DUTIES`, `NOT_PROPOSAL_OWNER`): hiện `message` và làm mới chi tiết.

**Nghiệm thu FE-04:**
1. **Cán bộ lưu trữ** thêm nhóm "Nhân sự" (mã `NS`), thêm hai loại tài liệu "Hợp đồng lao động" (`HDLD`) và "Quyết định nghỉ việc" (`QDNV`) vào nhóm này. Hai loại hiện "Chưa có nhãn" và "Chưa dùng được". Thêm trùng mã thì hiện lỗi của máy chủ. Sửa tên nhóm được. Ngừng rồi mở lại một loại được. Tải lại trang vẫn giữ tab và bộ lọc.
2. Lập đề xuất **tạo nhãn** `NS-5N`: 5 năm, mốc "Kết thúc sự kiện"; để trống tên sự kiện thì không sang được bước 3; chọn `HDLD`. Lưu nháp thì chuyển tới chi tiết. Sửa trong Drawer, thêm `QDNV`: PATCH chỉ có `documentTypeCodes`. Gửi duyệt, rồi rút về nháp, rồi gửi lại.
3. **Giám đốc** thấy đề xuất trong Hàng chờ duyệt, mở chi tiết từ link, phê duyệt. Danh mục hiện cả hai loại "Dùng được" kèm nhãn `NS-5N v1`. Nhân viên tạo được hồ sơ loại `HDLD`.
4. Lập đề xuất **sửa** `NS-5N` (từ nút "Đề xuất sửa" ở chi tiết nhãn): các ô được điền sẵn; đổi thành 3 năm, bỏ `QDNV`. Giám đốc mở chi tiết thấy Alert rút ngắn "5 năm → 3 năm" và bảng so sánh; nút Phê duyệt khóa đến khi tick xác nhận. Phê duyệt xong hiện cảnh báo `QDNV` không còn nhãn. Chi tiết nhãn có 2 phiên bản (v1 Đã thay thế/ngừng, v2 Đang hiệu lực); so sánh v1 với v2 ra đúng các trường đã đổi.
5. Giám đốc **từ chối** một đề xuất khác với lý do dưới 10 ký tự bị chặn; lý do hợp lệ thì Cán bộ lưu trữ thấy Alert "Bị từ chối: …", sửa được, và sau khi sửa trạng thái về Nháp.
6. **Giám đốc** không thấy nút Lập đề xuất và không vào được `/catalog` (trang 403). Cán bộ lưu trữ không thấy nút Phê duyệt ở đề xuất của chính mình.

---

### FE-05 – Hạn lưu trữ, gia hạn, phong tỏa

**Mục tiêu:** Trưởng phòng theo dõi hạn và đánh dấu hết hiệu lực (BM11); Cán bộ lưu trữ rà soát hồ sơ hết hạn và đánh dấu đủ điều kiện hủy; Nhân viên đề xuất gia hạn (BM03), Trưởng phòng duyệt; Giám đốc đặt và gỡ phong tỏa (BM04).

**API dùng** (chi tiết trong `danh-sach-api.md`, nhóm 5–8):
- Hạn: `GET /retention/alerts`, `GET /retention/expired`, `POST /retention/eligibility` (`{ recordCodes, eligible }`, tối đa 100 mã), `POST /records/{code}/mark-ended` (`{ eventEndDate, eventNote }`, trả về chi tiết hồ sơ).
- Gia hạn: `GET/POST /extensions`, `GET /extensions/{code}`, `POST …/approve` (`{ comment }` tùy chọn, tối đa 500), `POST …/reject` (`{ comment }` 10–500).
- Phong tỏa: `GET/POST /holds`, `GET /holds/{code}`, `GET /holds/{code}/evidence`, `POST /holds/{code}/release` (`{ reason, recordCodes? }`; bỏ `recordCodes` là gỡ cả lệnh).

**Chuẩn bị:**
- Tạo `api/retention.js`, `api/extensions.js`, `api/holds.js`.
- Query key: `['retention', 'alerts']`, `['retention', 'expired', params]`, `['extensions', 'list', params]`, `['extensions', 'detail', code]`, `['holds', 'list', params]`, `['holds', 'detail', code]`. Sau thao tác ghi thì `invalidateQueries` cho nhóm của màn hình đó, cộng `['records']`, `['approvals']`, `['notifications']`.
- Tên trạng thái: gia hạn `EXTENSION_VN`, phong tỏa `HOLD_VN`; tông theo `toneOf`.
- Thêm `formatPeriod({ years, months, days })` vào `utils/format.js`: "{y} năm {m} tháng {d} ngày", bỏ phần bằng 0 ("5 năm 11 tháng"); cả ba bằng 0 thì "0 ngày".
- Không có API danh sách phòng ban cho vai trò nghiệp vụ, nên ô lọc phòng ban là ô nhập mã (tự in hoa).

**Route** (thay các route chờ `/extensions/:objectCode?`, `/holds/:objectCode?`; giữ `/disposals` cho FE-06):

| Đường dẫn | Màn hình | Quyền |
|---|---|---|
| `/alerts` | Cảnh báo hạn | `RECORD.VIEW_EXPIRY_ALERTS` |
| `/expired` | Rà soát hết hạn | `RECORD.REVIEW_EXPIRED` |
| `/extensions` | Gia hạn | `EXTENSION.VIEW` |
| `/extensions/:code` | Chi tiết đề xuất gia hạn | `EXTENSION.VIEW` |
| `/holds` | Phong tỏa | `HOLD.MANAGE` |
| `/holds/new` | Đặt phong tỏa (khai báo trước `/holds/:code`) | `HOLD.MANAGE` |
| `/holds/:code` | Chi tiết lệnh phong tỏa | `HOLD.MANAGE` |

**1. Hai hộp thoại dùng chung** (`pages/retention/`):
- `MarkEndedModal({ code })` (BM11). Khi mở thì gọi `GET /records/{code}` để lấy `label`, `documentDate`, `eventNote`.
  - Ngày kết thúc sự kiện (`DatePicker`): **bắt buộc** khi `label.startTrigger === 'EVENT_END'`, không thì tùy chọn. Không nhỏ hơn `documentDate`, không lớn hơn hôm nay. Ghi chú dưới ô: nhãn theo sự kiện thì "Hạn lưu trữ được tính từ ngày này"; nhãn khác thì "Ngày hết hạn giữ nguyên".
  - Nội dung sự kiện (tối đa 255): nếu hồ sơ đã có `eventNote` thì hiện chỉ đọc kèm "Giữ nguyên nội dung đã khai báo" và không gửi trường này.
  - Xác nhận: "Đánh dấu hết hiệu lực chỉ làm một lần, không sửa lại được."
  - Gửi `POST /records/{code}/mark-ended`, chỉ kèm các trường có nhập. Thành công: báo "Đã đánh dấu hết hiệu lực", ghi kết quả vào `['records', 'detail', code]`, làm mới `['retention']`.
- `ExtensionRequestModal({ recordCode? })` (BM03):
  - Hồ sơ: nếu có `recordCode` thì hiện chỉ đọc; không thì `Select` tìm kiếm từ xa (gõ thì gọi `GET /records?q=…&status=EXPIRED`, debounce 400ms, mỗi lựa chọn ghi "Mã – Tiêu đề").
  - Hạn hiện tại: `formatDate(expiry.expiryDate)` của hồ sơ đã chọn (lấy từ `GET /records/{code}`).
  - Ngày hết hạn mới (bắt buộc, phải sau hôm nay; giới hạn trên do máy chủ kiểm, lỗi 422 tô đỏ ô). Hiện "Gia hạn thêm khoảng {formatPeriod}" tính từ hạn hiện tại khi đã chọn ngày.
  - Lý do (10–500 ký tự, bộ đếm).
  - Gửi `POST /extensions`. Thành công: báo "Đã gửi đề xuất gia hạn {code}", chuyển tới `/extensions/{code}`. Lỗi 409 (hồ sơ đang trong đợt hủy, đã có đề xuất chờ duyệt, không còn Hết hạn): hiện `message`.

**2. Nút mới ở chi tiết hồ sơ:** component `pages/records/RecordRetentionActions.jsx`, đặt cạnh `RecordActions` và `RecordApproval`.

| Nút | Hiện khi | Hành động |
|---|---|---|
| Đánh dấu hết hiệu lực | `can('RECORD.MARK_ENDED')`, `status === 'ARCHIVED'`, `validity === 'VALID'` | `MarkEndedModal` |
| Đề xuất gia hạn | `can('EXTENSION.REQUEST')`, `status === 'EXPIRED'`, `!isOnHold` | `ExtensionRequestModal` có sẵn mã hồ sơ |
| Phong tỏa | `can('HOLD.MANAGE')`, `status` thuộc `ARCHIVED`/`EXPIRED`/`PENDING_DISPOSAL`, `!isOnHold` | chuyển tới `/holds/new?records={code}` |

**3. Cảnh báo hạn** (`/alerts`, Trưởng phòng), dữ liệu `GET /retention/alerts`:
- PageHeader "Cảnh báo hạn", mô tả "Hồ sơ của phòng {tên phòng} · hôm nay {formatDate(today)}".
- 3 tab ghi vào `?tab=` (`upcoming` mặc định, `expired`, `undetermined`), nhãn tab kèm số lượng: "Sắp hết hạn (3)".
- Cột chung: Mã (`MonoText` link), Tiêu đề (có `isOnHold` thì thêm biểu tượng khóa tím như FE-02), Loại tài liệu, Nhãn (`label`), Ngày hết hạn.
- Cột riêng:
  - Sắp hết hạn: "Còn lại" = "{daysLeft} ngày", dùng `StatusTag tone="warning"` khi `daysLeft <= 7`; cột "Cảnh báo trước" = "{warningDays} ngày".
  - Đã hết hạn: "Quá hạn" = "{overdueDays} ngày"; nút "Đề xuất gia hạn" nếu `can('EXTENSION.REQUEST')` (Trưởng phòng không có quyền này nên thường không hiện).
  - Chưa xác định: "Hiệu lực" (`VALIDITY_VN`); nút "Đánh dấu hết hiệu lực" khi `validity === 'VALID'`, mở `MarkEndedModal`.
- Bảng không phân trang, giữ thứ tự máy chủ trả về; tab rỗng thì `EmptyState`.

**4. Rà soát hết hạn** (`/expired`, Cán bộ lưu trữ), dữ liệu `GET /retention/expired`:
- PageHeader "Rà soát hết hạn", mô tả "Hồ sơ Hết hạn của mọi phòng ban".
- Khung lọc (ghi vào query string, cùng `page`): Mã phòng ban (ô nhập, tự in hoa), Nhóm (`GET /catalog/groups`), Loại tài liệu (theo nhóm), Nhãn (`GET /labels`), khoảng ngày hết hạn (`expiryDateFrom`, `expiryDateTo`), "Chỉ hồ sơ đủ điều kiện hủy" (`eligibleOnly=true`).
- Bảng phân trang phía máy chủ, có cột chọn (`rowSelection`); dòng có `canMark === false` không chọn được, kèm tooltip "Đang phong tỏa" hoặc "Đang có đề xuất gia hạn".

| Cột | Hiển thị |
|---|---|
| Mã hồ sơ | `MonoText` link `/records/{code}` |
| Tiêu đề | như FE-02 (khóa tím nếu `isOnHold`) |
| Phòng ban | `department` |
| Loại tài liệu | `documentType.name` |
| Nhãn | "{label.code} v{label.versionNo}" |
| Ngày hết hạn | `formatDate` |
| Quá hạn | "{overdueDays} ngày" |
| Gia hạn chờ duyệt | `pendingExtension` có: `MonoText` link `/extensions/{pendingExtension}`; không thì "—" |
| Lần loại trước | `lastExclusionReason` có: chữ `textMuted`, cắt ngắn, Tooltip đầy đủ; không thì "—" |
| Đủ điều kiện hủy | `isDisposalEligible`: `StatusTag tone="success"` "Đủ điều kiện"; không thì "—" |
| Trong đợt hủy | `inBatch`: `StatusTag tone="accent"` "Trong đợt"; không thì "—" |

- Khi có dòng được chọn, hiện thanh thao tác phía trên bảng: "Đã chọn {n} hồ sơ", nút "Đánh dấu đủ điều kiện hủy" (primary) và "Bỏ dấu". Chọn quá 100 thì khóa hai nút kèm "Tối đa 100 hồ sơ mỗi lần".
- Gửi `POST /retention/eligibility`. Thành công: báo "Đã cập nhật {updated.length} hồ sơ" (thêm ", {unchanged.length} hồ sơ không đổi" nếu có), bỏ chọn, làm mới bảng. Lỗi 422: `Alert` liệt kê từng `details[]` dạng "{field}: {message}" (`field` là mã hồ sơ).

**5. Gia hạn** (`/extensions`), dữ liệu `GET /extensions`:
- PageHeader "Gia hạn"; nút "Lập đề xuất" (primary) khi `can('EXTENSION.REQUEST')`, mở `ExtensionRequestModal` không có sẵn hồ sơ.
- Lọc (query string): trạng thái, mã hồ sơ (ô nhập), khoảng ngày đề xuất (`from`, `to`); mã phòng ban chỉ hiện khi `scopeOf('EXTENSION.VIEW') === 'ALL'`.
- Bảng phân trang phía máy chủ: Mã đề xuất (link `/extensions/{code}`), Hồ sơ (`MonoText` link + `recordTitle` dòng dưới), Phòng ban (chỉ khi phạm vi `ALL`), Hạn cũ → hạn mới, Gia hạn thêm (`formatPeriod(extendBy)`), Người đề xuất (`requestedBy.fullName`), Ngày đề xuất, Trạng thái (`StatusTag`), Chờ (`waitingDays` theo cách hiển thị của FE-03; `null` thì "—").
- **Chi tiết** (`/extensions/:code`): 404 thì "Không tìm thấy đề xuất gia hạn" và nút về danh sách.
  - PageHeader: tiêu đề "Đề xuất gia hạn {code}", mô tả `StatusTag` trạng thái.
  - `Descriptions`: Hồ sơ (link + tiêu đề), Phòng ban, Hạn cũ, Hạn mới, Gia hạn thêm, Lý do, Người đề xuất, Ngày đề xuất, Người duyệt, Ngày duyệt, Ý kiến duyệt.
  - `REJECTED`: `Alert` vàng "Bị từ chối: {reviewComment}".
  - Nút Trưởng phòng (`can('EXTENSION.APPROVE')`, `PENDING`, `requestedBy.email !== me.email`):
    - **Duyệt gia hạn** (primary): Modal "Hồ sơ sẽ về trạng thái Lưu trữ với hạn mới {formatDate(newExpiryDate)}", ô Ý kiến (tùy chọn, tối đa 500). Gửi `{ comment }` khi có nhập, không thì gửi `{}`.
    - **Từ chối** (danger): Modal ô Lý do từ chối 10–500 ký tự; gửi `{ comment }`.
  - Lỗi 409 (đề xuất đã xét, hồ sơ không còn Hết hạn, hạn mới đã qua) và 403 `SEPARATION_OF_DUTIES`: hiện `message`, làm mới chi tiết.

**6. Phong tỏa** (`/holds`, Giám đốc), dữ liệu `GET /holds`:
- PageHeader "Phong tỏa"; nút "Đặt phong tỏa" (primary) tới `/holds/new`.
- Lọc (query string): trạng thái (`HOLD_VN`), "Chỉ lệnh quá ngày dự kiến gỡ" (`overdue=true`).
- Bảng phân trang phía máy chủ: Mã lệnh (link), Lý do (cắt ngắn, Tooltip), Căn cứ, Hồ sơ đang phong tỏa ("{activeCount}/{recordCount}"), Ngày đặt, Người đặt, Dự kiến gỡ (`formatDate`, kèm `StatusTag tone="warning"` "Quá hạn" khi `overdue`), Tệp căn cứ (`hasEvidence` thì "Có"), Trạng thái.
- **Đặt phong tỏa** (`/holds/new`, BM04):
  - Hồ sơ (bắt buộc, `Select mode="multiple"` tìm kiếm từ xa): gõ thì gọi `GET /records?q=…&status=ARCHIVED,EXPIRED,PENDING_DISPOSAL&onHold=false` (debounce 400ms), lựa chọn ghi "Mã – Tiêu đề – Trạng thái". Lấy giá trị ban đầu từ `?records=` (các mã cách nhau dấu phẩy).
  - Lý do (10–1.000, bộ đếm), Căn cứ pháp lý (bắt buộc, tối đa 255), Ngày dự kiến gỡ (tùy chọn, không trước hôm nay).
  - Tệp căn cứ (tùy chọn, một tệp, `accept=".pdf,.jpg,.jpeg,.png"`).
  - Trước khi gửi: `Modal.confirm` "Đặt phong tỏa {n} hồ sơ? Hồ sơ đang trong đợt hủy chưa hoàn tất sẽ bị rút khỏi đợt."
  - Có tệp: gửi `FormData` gồm `recordCodes` (các mã nối bằng dấu phẩy), `reason`, `legalBasis`, `expectedReleaseDate` (nếu có), `evidence`. Không có tệp: gửi JSON với `recordCodes` là mảng.
  - Thành công: báo "Đã đặt phong tỏa {code}", chuyển tới `/holds/{code}`. Lỗi 422 có `field` là mã hồ sơ: `Alert` liệt kê dưới ô Hồ sơ.
- **Chi tiết** (`/holds/:code`): 404 thì "Không tìm thấy lệnh phong tỏa".
  - PageHeader: tiêu đề "Lệnh phong tỏa {code}", mô tả `StatusTag` trạng thái và thẻ "Quá hạn" nếu `overdue`.
  - `Descriptions`: Lý do, Căn cứ, Người đặt (`placedBy.fullName`), Ngày đặt, Ngày dự kiến gỡ, Tệp căn cứ: có `evidence` thì tên tệp, `MonoText` sha256 và nút "Tải tệp căn cứ" (`downloadFile('/holds/{code}/evidence')`; lỗi `FILE_INTEGRITY_FAILED` hiện Alert đỏ như FE-02).
  - Bảng hồ sơ: Mã (link), Tiêu đề, Phòng ban, Trạng thái hồ sơ (`RECORD_VN`), Phong tỏa (`ACTIVE` "Đang phong tỏa" tông accent / `RELEASED` "Đã gỡ" neutral), Người gỡ, Ngày gỡ, Lý do gỡ. Chỉ dòng `holdStatus === 'ACTIVE'` chọn được.
  - Nút: "Gỡ hồ sơ đã chọn" (khi có dòng chọn) và "Gỡ cả lệnh" (danger, khi `activeCount > 0`). Cả hai mở Modal ô Lý do gỡ 10–500 ký tự. Gỡ từng hồ sơ gửi `{ reason, recordCodes }`; gỡ cả lệnh chỉ gửi `{ reason }`. Kết quả trả về là chi tiết lệnh, ghi thẳng vào cache.

**Nghiệm thu FE-05** (dữ liệu: nhãn `FISCAL_YEAR_END` 1 năm và nhãn `EVENT_END`; hồ sơ ngày tài liệu cũ đã duyệt lưu trữ; chạy tay quét hạn bằng tài khoản Quản trị viên để có hồ sơ Hết hạn):
1. **Trưởng phòng** mở Cảnh báo hạn: 3 tab có số lượng. Ở tab Chưa xác định, mở Đánh dấu hết hiệu lực cho hồ sơ nhãn theo sự kiện: để trống ngày thì bị chặn, nhập ngày sau hôm nay bị chặn. Nhập ngày hợp lệ thì hồ sơ rời tab này và có ngày hết hạn. Hồ sơ đã đánh dấu không còn nút ở trang chi tiết.
2. **Cán bộ lưu trữ** mở Rà soát hết hạn: lọc theo mã phòng, giữ khi tải lại. Hồ sơ đang phong tỏa hoặc có gia hạn chờ không chọn được. Chọn 2 hồ sơ, đánh dấu đủ điều kiện hủy: hiện "Đã cập nhật 2 hồ sơ", cột "Đủ điều kiện" có thẻ. Bỏ dấu một hồ sơ được.
3. **Nhân viên** mở hồ sơ Hết hạn, bấm Đề xuất gia hạn: ngày mới không sau hôm nay bị chặn; quá giới hạn thì hiện lỗi của máy chủ ở ô ngày. Gửi thành công thì chuyển tới chi tiết đề xuất. Gửi lần thứ hai cho cùng hồ sơ thì hiện lỗi "đã có đề xuất gia hạn đang chờ duyệt".
4. **Trưởng phòng** mở đề xuất từ Hàng chờ duyệt, duyệt không nhập ý kiến: hồ sơ về "Lưu trữ" với hạn mới. Từ chối một đề xuất khác: lý do ngắn bị chặn; lý do hợp lệ thì Nhân viên thấy "Bị từ chối: …".
5. **Giám đốc** từ chi tiết một hồ sơ Hết hạn bấm Phong tỏa: ô Hồ sơ có sẵn mã đó, tìm và thêm một hồ sơ Lưu trữ khác, kèm tệp PDF. Đặt xong thì chi tiết lệnh có 2 hồ sơ và tải tệp căn cứ ra đúng tên. Ở danh sách hồ sơ, hai hồ sơ có biểu tượng khóa; ở chi tiết, nút Đề xuất gia hạn của Nhân viên không còn hiện. Gỡ một hồ sơ kèm lý do, rồi gỡ cả lệnh: lệnh chuyển "Đã gỡ".
6. Hồ sơ Đang sử dụng không xuất hiện trong ô tìm hồ sơ để phong tỏa. Nhân viên vào `/alerts` ra trang 403. Cán bộ lưu trữ xem được `/extensions` nhưng không có nút Lập đề xuất, Duyệt, Từ chối.

---

### FE-06 – Đợt hủy và biên bản

**Mục tiêu:** Cán bộ lưu trữ lập đợt hủy (BM05) từ hồ sơ đủ điều kiện của một phòng, sửa và gửi; Trưởng phòng duyệt cấp 1 (đề nghị loại từng hồ sơ, BM12); Giám đốc duyệt cấp 2 hoặc thu hồi trước giờ hủy (BM17); khi đợt hoàn tất thì tải biên bản hủy (BM16) và xuất danh mục BM05.

**API dùng** (chi tiết trong `danh-sach-api.md`, nhóm 10). Mọi thao tác ghi trả về **chi tiết đợt đầy đủ**:
- `GET /disposals` (lọc `status`, `departmentCode`, `from`, `to`, `page`), `GET /disposals/{code}`.
- `POST /disposals` (`{ departmentCode, reason, recordCodes }`), `PATCH /disposals/{code}` (`reason`, `addRecordCodes`, `removeRecordCodes`, `removeReason`; bỏ hồ sơ thì bắt buộc `removeReason`), `POST …/cancel` (`{ reason }`), `POST …/submit` (không body).
- Cấp 1: `POST …/exclusions` (`{ recordCode, reason }`), `POST …/exclusions/remove` (`{ recordCode }`), `POST …/approve-level-1` (`{ comment }` tùy chọn), `POST …/return-level-1` (`{ reason }`).
- Cấp 2: `POST …/approve-level-2` (`{ comment }` tùy chọn), `POST …/return-level-2` (`{ reason }`), `POST …/revoke` (`{ reason, confirm: true }`).
- Tệp: `GET …/certificate` (biên bản PDF), `GET …/export?format=xlsx|pdf` (BM05).
- Lấy hồ sơ để đưa vào đợt: `GET /retention/expired?departmentCode=…&eligibleOnly=true` (của FE-05).

**Chuẩn bị:**
- Tạo `api/disposals.js`. Query key `['disposals', 'list', params]`, `['disposals', 'detail', code]`. Sau mỗi thao tác ghi: ghi kết quả vào `['disposals', 'detail', code]`, rồi `invalidateQueries` cho `['disposals', 'list']`, `['approvals']`, `['notifications']`, `['retention']`, `['records']`.
- Lý do: lập đợt 10–1.000 ký tự; bỏ hồ sơ, hủy bỏ đợt, đề nghị loại, trả lại, thu hồi 10–500 ký tự; ý kiến duyệt tối đa 500. Mọi ô lý do có bộ đếm.
- Tên trạng thái: đợt `BATCH_VN`, hồ sơ trong đợt `BATCH_ITEM_VN`. Thêm `DISPOSAL_ACTION_VN` vào `utils/labels.js`:

| Mã | Tên |
|---|---|
| `DISPOSAL_BATCH_CREATE` | Lập đợt |
| `DISPOSAL_BATCH_UPDATE` | Sửa đợt |
| `DISPOSAL_BATCH_SUBMIT` | Gửi duyệt |
| `DISPOSAL_BATCH_CANCEL` | Hủy bỏ đợt |
| `DISPOSAL_EXCLUSION_REQUEST` | Đề nghị loại hồ sơ |
| `DISPOSAL_EXCLUSION_CANCEL` | Bỏ đề nghị loại |
| `DISPOSAL_BATCH_APPROVE_L1` | Đồng ý cấp 1 |
| `DISPOSAL_BATCH_RETURN_L1` | Trả lại ở cấp 1 |
| `DISPOSAL_BATCH_APPROVE_L2` | Phê duyệt cấp 2 |
| `DISPOSAL_BATCH_RETURN_L2` | Trả lại ở cấp 2 |
| `DISPOSAL_BATCH_REVOKE` | Thu hồi quyết định hủy |
| `DISPOSAL_BATCH_WITHDRAW` | Rút hồ sơ khỏi đợt |
| `DISPOSAL_BATCH_RETURN_SYSTEM` | Hệ thống trả về Nháp |
| `DISPOSAL_BATCH_START` | Bắt đầu hủy |
| `DISPOSAL_BATCH_COMPLETE` | Hoàn tất, lập biên bản |
| `DISPOSAL_BATCH_EXPORT` | Xuất danh mục |

- Component dùng chung `pages/disposals/EligiblePicker.jsx`: bảng `GET /retention/expired?departmentCode={mã}&eligibleOnly=true` phân trang phía máy chủ (giữ lựa chọn khi chuyển trang), cột Mã (link), Tiêu đề, Loại tài liệu, Nhãn, Ngày hết hạn, Quá hạn, Trong đợt hủy. Dòng có `inBatch` hoặc `canMark === false` không chọn được (tooltip "Đang nằm trong đợt khác", "Đang phong tỏa", "Đang có đề xuất gia hạn"). Nhận `value` / `onChange` là mảng mã hồ sơ, và `exclude` là các mã đã có trong đợt (ẩn khỏi bảng).
- Xóa hẳn tập `detailPaths` và các route chờ còn lại trong `app/router.jsx` (FE-06 là phần việc cuối dùng route chờ dạng `/:objectCode?`).

**Route:**

| Đường dẫn | Màn hình | Quyền |
|---|---|---|
| `/disposals` | Danh sách đợt hủy | `DISPOSAL.VIEW` |
| `/disposals/new` | Lập đợt (khai báo trước `/disposals/:code`) | `DISPOSAL.MANAGE` |
| `/disposals/:code` | Chi tiết đợt | `DISPOSAL.VIEW` |

**1. Danh sách** (`/disposals`), PageHeader "Đợt hủy"; nút "Lập đợt hủy" (primary) khi `can('DISPOSAL.MANAGE')`.
- Lọc (query string, dùng `useListParams`): trạng thái, khoảng ngày lập (`from`, `to`), mã phòng ban (chỉ khi `scopeOf('DISPOSAL.VIEW') === 'ALL'`, ô nhập tự in hoa).
- Bảng phân trang phía máy chủ: Mã đợt (`MonoText` link), Phòng ban (`department`), Lý do (cắt ngắn, Tooltip), Số hồ sơ (`recordCount`), Người lập (`createdBy`), Ngày lập, Ngày gửi (`submittedAt`), Giờ hủy dự kiến (`scheduledAt`), Trạng thái (`StatusTag`), Lần trả lại gần nhất (`lastReturnReason`, chữ `textMuted`, cắt ngắn; không có thì "—").

**2. Lập đợt** (`/disposals/new`, BM05):
- Mã phòng ban (bắt buộc, tự in hoa, mẫu `^[A-Z0-9]{1,10}$`) và nút "Tải hồ sơ". Bấm nút thì hiện `EligiblePicker` của phòng đó; đổi mã phòng thì xóa lựa chọn.
- Lý do đề xuất hủy (10–1.000, bộ đếm).
- Hồ sơ: bắt buộc chọn ít nhất 1, tối đa 500; hiện "Đã chọn {n} hồ sơ".
- Nút "Lưu nháp" (primary): `POST /disposals`. Thành công: báo "Đã lập đợt {code}", chuyển tới `/disposals/{code}`. Lỗi 422 có `field` là mã hồ sơ: `FieldErrorAlert`; `field` là `departmentCode`: tô đỏ ô mã phòng.

**3. Chi tiết đợt** (`/disposals/:code`); 404 thì "Không tìm thấy đợt hủy" và nút về danh sách.
- **PageHeader:** tiêu đề "Đợt hủy {code}"; mô tả `StatusTag` trạng thái và `departmentName`.
- **Tiến trình:** antd `Steps` 5 bước "Nháp", "Chờ duyệt cấp 1", "Chờ duyệt cấp 2", "Đã phê duyệt", "Hoàn tất"; bước hiện tại theo `status`. `CANCELLED` thì không hiện Steps mà hiện `Alert` "Đợt đã hủy bỏ: {cancelReason}".
- **Thông báo theo trạng thái:**
  - `DRAFT` có `lastReturnReason`: `Alert` vàng "Đợt bị trả lại: {lastReturnReason}".
  - `APPROVED` chưa `startedAt`: `Alert` tím (`type="info"`) "Hệ thống sẽ hủy lúc {formatDateTime(scheduledAt)} · còn {formatDuration(phút còn lại)}". Phút còn lại tính từ `scheduledAt` và giờ hiện tại, cập nhật mỗi 60 giây.
  - `APPROVED` đã có `startedAt`: `Alert` "Hệ thống đang thực hiện hủy từ {formatDateTime(startedAt)}".
  - `COMPLETED`: thẻ "Biên bản hủy": số biên bản (`certificate.no`), ngày lập (`issuedAt`), `MonoText` `certificate.sha256`, nút "Tải biên bản" khi `can('CERTIFICATE.DOWNLOAD')` (`downloadFile`; lỗi `FILE_INTEGRITY_FAILED` hiện Alert đỏ bằng `fileError`).
- **Thông tin** (`RecordFields`): Phòng ban, Lý do, Người lập, Ngày lập, Ngày gửi, Duyệt cấp 1 ("{approver} lúc {approvedAt}" + ý kiến), Duyệt cấp 2 (tương tự), Giờ hủy dự kiến, Bắt đầu hủy, Hoàn tất.
- **Thẻ "Hồ sơ trong đợt"** (`records`, không phân trang):

| Cột | Hiển thị |
|---|---|
| Mã hồ sơ | `codeColumn` |
| Tiêu đề | `recordTitleColumn` (khóa tím nếu `isOnHold`) |
| Loại tài liệu | `documentType.name` |
| Nhãn | "{label.code} v{label.versionNo}" |
| Ngày tài liệu | `formatDate(documentDate)` |
| Ngày hết hạn | `formatDate(expiryDate)` |
| Trong đợt | `StatusTag` theo `BATCH_ITEM_VN[itemStatus]` (`DISPOSED` tông danger) |
| Đề nghị loại | `exclusionRequested`: `StatusTag tone="warning"` "Đề nghị loại", Tooltip là `reason`; không thì "—" |
| Kết quả hủy | `disposedAt` có: `formatDateTime`; `attemptCount > 0` chưa hủy: chữ màu danger "Lỗi {attemptCount} lần: {lastError}"; còn lại "—" |
| Thao tác | chỉ hiện cho Trưởng phòng ở cấp 1 (xem dưới) |

- **Thẻ "Hồ sơ đã loại hoặc rút"** (chỉ khi `removed` có phần tử): Mã, Tiêu đề, Trong đợt (`BATCH_ITEM_VN`), Lý do (`reason`).
- **Thẻ "Lịch sử":** `Timeline` theo `history`: `formatDateTime(at)`, `DISPOSAL_ACTION_VN[action]` (không có thì hiện mã), `by`; nếu `details.reason` có thì thêm dòng lý do. `result === 'FAILURE'` chấm đỏ.
- **Nút "Xuất danh mục"** (Dropdown Excel / PDF) khi `can('DISPOSAL.EXPORT')`.

**4. Thao tác theo vai trò** (đặt ở vùng nút của PageHeader; người xem là người lập khi `createdBy === me.email`):

| Ai | Khi | Nút | Hành động |
|---|---|---|---|
| Người lập (`DISPOSAL.MANAGE`) | `DRAFT` | Sửa | `Drawer` rộng 960: ô Lý do; bảng hồ sơ đang có, chọn để bớt; khi có hồ sơ bị bớt thì hiện ô "Lý do bớt hồ sơ" (bắt buộc); `EligiblePicker` (`exclude` là các mã đang có) để thêm. Gửi `PATCH` **chỉ các trường có thay đổi**; không đổi gì thì không gửi |
| Người lập | `DRAFT` | Gửi duyệt (primary) | Xác nhận "Gửi đợt cho Trưởng phòng phòng {department} duyệt cấp 1?", gọi `…/submit` |
| Người lập | `DRAFT` | Hủy bỏ đợt (danger) | Modal ô lý do; gọi `…/cancel`. Ghi chú: "Hồ sơ vẫn giữ dấu Đủ điều kiện hủy và đưa được vào đợt khác" |
| Trưởng phòng (`DISPOSAL.APPROVE_LEVEL_1`), khác người lập | `PENDING_LEVEL_1` | Đề nghị loại / Bỏ đề nghị loại (ở cột Thao tác từng dòng `INCLUDED`) | Đề nghị loại: Modal ô lý do, gọi `…/exclusions`. Bỏ đề nghị: xác nhận, gọi `…/exclusions/remove` |
| Trưởng phòng | `PENDING_LEVEL_1` | Đồng ý đợt (primary) | Modal: "{n} hồ sơ đề nghị loại sẽ bị loại khỏi đợt" (khi n > 0), ô Ý kiến tùy chọn; gọi `…/approve-level-1` với `{ comment }` hoặc `{}` |
| Trưởng phòng | `PENDING_LEVEL_1` | Trả lại | Modal ô lý do; gọi `…/return-level-1` |
| Giám đốc (`DISPOSAL.APPROVE_LEVEL_2`) | `PENDING_LEVEL_2` | Phê duyệt hủy (primary) | Modal: "Sau số ngày chờ theo tham số hệ thống, {recordCount} hồ sơ sẽ bị hủy bằng mật mã và không khôi phục được"; ô Ý kiến tùy chọn; ô tick bắt buộc "Tôi hiểu hồ sơ sẽ bị hủy vĩnh viễn" (chưa tick thì khóa nút); gọi `…/approve-level-2` |
| Giám đốc | `PENDING_LEVEL_2` | Trả lại | Modal ô lý do; gọi `…/return-level-2` |
| Giám đốc (`DISPOSAL.REVOKE`) | `APPROVED`, chưa `startedAt` | Thu hồi quyết định hủy (danger) | Modal BM17: ô lý do, ô tick bắt buộc "Tôi xác nhận thu hồi; đợt về Nháp và phải duyệt lại từ cấp 1"; gọi `…/revoke` với `{ reason, confirm: true }` |

- Lỗi 409 (sai trạng thái, đã bắt đầu hủy, loại toàn bộ hồ sơ, đợt chưa có hồ sơ) và 403 (`NOT_BATCH_OWNER`, `NOT_DEPARTMENT_HEAD`, `SEPARATION_OF_DUTIES`): hiện `message`, rồi làm mới chi tiết. Lỗi 422 có `field` là mã hồ sơ: `FieldErrorAlert` trong Drawer hoặc Modal.

**Nghiệm thu FE-06** (dữ liệu: phòng KT có ít nhất 4 hồ sơ Hết hạn đã đánh dấu đủ điều kiện hủy):
1. **Cán bộ lưu trữ** lập đợt: nhập `kt`, bấm Tải hồ sơ thì thấy các hồ sơ đủ điều kiện của phòng KT; chọn 3, nhập lý do, lưu nháp và chuyển tới chi tiết. Sửa: bớt 1 hồ sơ mà không nhập lý do bớt thì bị chặn; nhập lý do thì PATCH chỉ gồm `removeRecordCodes` và `removeReason`; hồ sơ bị bớt hiện trong "Hồ sơ đã loại hoặc rút". Thêm lại 1 hồ sơ khác được. Gửi duyệt.
2. **Trưởng phòng** mở đợt từ Hàng chờ duyệt (thẻ "Đợt hủy chờ duyệt cấp 1"). Đề nghị loại 1 hồ sơ (lý do ngắn bị chặn), bỏ đề nghị, đề nghị lại. Đề nghị loại toàn bộ rồi bấm Đồng ý: hiện lỗi của máy chủ. Bỏ bớt đề nghị, bấm **Trả lại** kèm lý do: Cán bộ lưu trữ thấy "Đợt bị trả lại: …" và đợt về Nháp.
3. Cán bộ lưu trữ gửi lại; Trưởng phòng đề nghị loại 1 hồ sơ rồi Đồng ý: hồ sơ đó sang "Hồ sơ đã loại hoặc rút" với trạng thái Bị loại và lý do.
4. **Giám đốc** mở đợt từ Hàng chờ duyệt: nút Phê duyệt khóa đến khi tick. Phê duyệt xong hiện giờ hủy và thời gian còn lại; Steps ở "Đã phê duyệt". **Thu hồi**: thiếu tick hoặc lý do bị chặn; thu hồi xong đợt về Nháp, lịch sử có "Thu hồi quyết định hủy". Gửi, duyệt cấp 1, cấp 2 lại.
5. Người review chỉnh giờ hủy về quá khứ và chạy tay tác vụ thực hiện hủy. Đợt chuyển "Hoàn tất", các hồ sơ "Đã hủy" có thời điểm hủy; thẻ Biên bản hủy tải được tệp `BB-….pdf`. Xuất danh mục Excel và PDF ra đúng tên tệp.
6. Nhân viên không có menu Đợt hủy. Trưởng phòng không thấy Sửa, Gửi duyệt, Hủy bỏ đợt. Cán bộ lưu trữ không thấy Đồng ý, Phê duyệt, Thu hồi. Hủy bỏ một đợt Nháp khác: Steps biến mất, hiện "Đợt đã hủy bỏ: …".

---

### FE-07 – Nhật ký, kiểm tra toàn vẹn, điểm neo

**Mục tiêu:** Giám đốc và Quản trị hệ thống tra cứu nhật ký (BM18, chỉ đọc), kiểm tra toàn vẹn chuỗi băm (BM19) và xem kết quả trên khung terminal, xem lịch sử các lần kiểm tra, đối chiếu điểm neo và tải tệp neo.

**API dùng** (chi tiết trong `danh-sach-api.md`, nhóm 11, API 95–100):
- `GET /audit/logs` (`from`, `to`, `userEmail`, `actions`, `objectCode`, `result`, `ip`, `page`). 50 dòng mỗi trang, mới nhất trước. Bỏ trống `from`/`to` thì máy chủ lấy **7 ngày gần nhất** và trả lại `from`, `to` đã dùng. Nhiều thao tác gửi dạng `actions=A,B`.
- `POST /audit/verify` (`{ fromSeq?, toSeq? }`; bỏ trống là toàn bộ chuỗi; `toSeq` lớn hơn bản ghi mới nhất thì máy chủ tự hạ xuống). Trả `{ id, fromSeq, toSeq, checkedCount, result, firstBad: { seq, occurredAt, issue } | null, lastHash, checkedBy, checkedAt }`.
- `GET /audit/checks?page=` (20 dòng mỗi trang).
- `GET /audit/anchors` → `{ total, items }` (tối đa 50 điểm neo mới nhất; mỗi phần tử `{ line, seq, hash, at, source }` hoặc `{ line, invalid: true }`).
- `POST /audit/anchors/verify` (không body) → `{ total, matched, result, firstMismatch: { line, seq, at, expected, actual, issue } | null, headSeq, checkedAt }`. Chưa có điểm neo: 404.
- `GET /audit/anchors/file`: tệp `audit-anchors.log` (dùng `downloadFile`). Chưa có điểm neo: 404.

**Lưu ý của máy chủ (giao diện phải tôn trọng):**
- **Mỗi lần gọi `GET /audit/logs` sinh thêm một dòng nhật ký `AUDIT_VIEW`.** Không tự gọi lại theo chu kỳ, không làm mới khi đổi tab trình duyệt (giữ mặc định của `queryClient`). Sau các thao tác ghi ở FE-07 **không** invalidate `['audit', 'logs']`.
- Kiểm tra toàn vẹn **toàn vẹn và tới bản ghi mới nhất** thì máy chủ ghi thêm một điểm neo (nguồn `AFTER_VERIFY`).
- Kết quả `TAMPERED` (kiểm tra hoặc đối chiếu) thì máy chủ gửi thông báo `SECURITY_ALERT` cho Giám đốc và Quản trị hệ thống.

**Chuẩn bị:**
- Tạo `api/audit.js`: `listLogs(params, signal)`, `verifyChain(body)`, `listChecks(params, signal)`, `listAnchors(signal)`, `verifyAnchors()`, `downloadAnchors()`. Query key `['audit', 'logs', params]`, `['audit', 'checks', params]`, `['audit', 'anchors']`.
- Sau `verifyChain`: invalidate `['audit', 'checks']`, `['audit', 'anchors']`, `['notifications']`. Sau `verifyAnchors`: invalidate `['notifications']`.
- `components/QueryTable.jsx`: thêm prop `expandable` truyền thẳng xuống `Table` (không đổi hành vi cũ).
- Thêm vào `utils/labels.js`:
  - `INTEGRITY_ISSUE_VN`: `HASH_MISMATCH` Mã băm không khớp · `MISSING_RECORD` Thiếu bản ghi · `INVALID_LINE` Dòng tệp neo không đọc được.
  - `ANCHOR_SOURCE_VN`: `SCHEDULED` Theo lịch · `AFTER_VERIFY` Sau kiểm tra toàn vẹn · `MANUAL` Chạy tay.
  - Trong `TONES`: thêm `FAILURE: 'danger'`.
  - `AUDIT_ACTION_VN` = `{ ...HISTORY_ACTION_VN, ...DISPOSAL_ACTION_VN, ...các mã dưới }` (mã không có tên thì hiện nguyên mã):

| Mã | Tên | Mã | Tên |
|---|---|---|---|
| `LOGIN_SUCCESS` | Đăng nhập thành công | `LOGIN_FAILED` | Đăng nhập thất bại |
| `LOGOUT` | Đăng xuất | `PASSWORD_CHANGE` | Đổi mật khẩu |
| `ACCESS_DENIED` | Truy cập bị từ chối | `RECORD_VIEW` | Xem hồ sơ |
| `RECORD_EXPORT` | Xuất danh sách hồ sơ | `FILE_VIEW` | Xem file |
| `FILE_DOWNLOAD` | Tải file | `RECORD_UNMARK_ELIGIBLE` | Bỏ dấu đủ điều kiện hủy |
| `EXTENSION_REQUEST` | Lập đề xuất gia hạn | `EXTENSION_APPROVE` | Duyệt đề xuất gia hạn |
| `EXTENSION_REJECT` | Từ chối đề xuất gia hạn | `LEGAL_HOLD_PLACE` | Lập lệnh phong tỏa |
| `LEGAL_HOLD_RELEASE` | Gỡ lệnh phong tỏa | `LEGAL_HOLD_EVIDENCE_DOWNLOAD` | Tải văn bản phong tỏa |
| `LABEL_PROPOSAL_CREATE` | Lập đề xuất nhãn | `LABEL_PROPOSAL_UPDATE` | Sửa đề xuất nhãn |
| `LABEL_PROPOSAL_SUBMIT` | Gửi đề xuất nhãn | `LABEL_PROPOSAL_WITHDRAW` | Rút đề xuất nhãn |
| `LABEL_APPROVE` | Duyệt nhãn | `LABEL_REJECT` | Từ chối nhãn |
| `GROUP_CREATE` | Tạo nhóm hồ sơ | `GROUP_UPDATE` | Sửa nhóm hồ sơ |
| `GROUP_ACTIVATE` | Mở lại nhóm hồ sơ | `GROUP_DEACTIVATE` | Ngừng nhóm hồ sơ |
| `DOCTYPE_CREATE` | Tạo loại tài liệu | `DOCTYPE_UPDATE` | Sửa loại tài liệu |
| `DOCTYPE_ACTIVATE` | Mở lại loại tài liệu | `DOCTYPE_DEACTIVATE` | Ngừng loại tài liệu |
| `CERTIFICATE_ISSUE` | Lập biên bản hủy | `CERTIFICATE_DOWNLOAD` | Tải biên bản hủy |
| `DEPARTMENT_CREATE` | Tạo phòng ban | `DEPARTMENT_UPDATE` | Sửa phòng ban |
| `DEPARTMENT_ACTIVATE` | Mở lại phòng ban | `DEPARTMENT_DEACTIVATE` | Ngừng phòng ban |
| `USER_CREATE` | Tạo tài khoản | `USER_UPDATE` | Sửa tài khoản |
| `USER_LOCK` | Khóa tài khoản | `USER_UNLOCK` | Mở khóa tài khoản |
| `USER_PASSWORD_RESET` | Cấp lại mật khẩu | `USER_ROLES_CHANGE` | Đổi vai trò |
| `SETTING_UPDATE` | Đổi tham số | `BACKUP_CREATE` | Sao lưu |
| `JOB_RUN_MANUAL` | Chạy tay tác vụ | `JOB_EXPIRY_SCAN` | Quét hạn |
| `AUDIT_VIEW` | Xem nhật ký | `AUDIT_VERIFY` | Kiểm tra toàn vẹn |
| `AUDIT_ANCHOR` | Neo nhật ký | `AUDIT_ANCHOR_VERIFY` | Đối chiếu điểm neo |
| `AUDIT_ANCHOR_DOWNLOAD` | Tải tệp neo | | |

- Bỏ `menuEntry('/audit', …)` (trang chờ) trong `app/menu.js`, thay bằng mục thật trỏ tới `AuditLogs`.

**Route** (ba màn là ba tab của cùng trang "Nhật ký"; mỗi tab một đường dẫn để bộ lọc và số trang của tab nào giữ riêng trên URL của tab đó):

| Đường dẫn | Tab | Quyền |
|---|---|---|
| `/audit` | Nhật ký | `AUDIT.VIEW` |
| `/audit/integrity` | Kiểm tra toàn vẹn | `AUDIT.VERIFY` |
| `/audit/anchors` | Điểm neo | `AUDIT.VERIFY` |

- Component `pages/audit/AuditTabs.jsx`: PageHeader "Nhật ký" và antd `Tabs` dùng làm điều hướng (`activeKey` theo `pathname`, bấm tab thì `navigate`). Người không có `AUDIT.VERIFY` chỉ thấy tab Nhật ký.

**1. Tab Nhật ký** (`/audit`, BM18):
- Dòng chữ `textMuted` ngay trên bảng: "Đang xem từ {formatDateTime(data.from)} đến {formatDateTime(data.to)}" (lấy từ phản hồi, để người dùng biết mặc định 7 ngày).
- Lọc (query string, dùng `useListParams` với các khóa `from`, `to`, `userEmail`, `actions`, `objectCode`, `result`, `ip`):
  - Khoảng thời gian: `RangePicker` có giờ (`showTime`, định dạng `HH:mm DD/MM/YYYY`), gửi `dayjs(...).format()` (ISO có múi giờ).
  - Thao tác: `Select mode="multiple"` tối đa 50, lựa chọn từ `AUDIT_ACTION_VN` sắp theo tên, có tìm kiếm; trên URL lưu dạng `A,B`.
  - Email người dùng, Mã đối tượng, IP: ô nhập (email tự chữ thường); Kết quả: Select `AUDIT_VN` chỉ hai giá trị `SUCCESS`, `FAILURE`.
- Bảng phân trang phía máy chủ, `rowKey="seq"`:

| Cột | Hiển thị |
|---|---|
| Số | `seq` (`MonoText`) |
| Thời điểm | `formatDateTime(occurredAt)` |
| Người dùng | `user.fullName` và dòng nhỏ `user.email`; `user === null` thì "Hệ thống" |
| Vai trò | `roles` |
| IP | `ip` hoặc "—" |
| Thao tác | `AUDIT_ACTION_VN[action]` và dòng nhỏ `MonoText` mã |
| Đối tượng | `objectType` và `MonoText` `objectCode` (không có thì "—") |
| Kết quả | `StatusTag` theo `AUDIT_VN[result]` (`FAILURE` tông danger) |

- Mở rộng dòng (`expandable`): `TerminalPanel` gồm `prev_hash: {prevHash}`, `hash: {hash}` và `details` in bằng `JSON.stringify(details, null, 2)` (`details` rỗng thì "{}").
- Lỗi 422 của bộ lọc: hiện `message` (Alert) phía trên bảng.

**2. Tab Kiểm tra toàn vẹn** (`/audit/integrity`, BM19):
- Form một hàng: "Từ bản ghi số", "Đến bản ghi số" (`InputNumber`, số nguyên ≥ 1, có thể bỏ trống); chữ gợi ý "Bỏ trống cả hai để kiểm tra toàn bộ chuỗi". Cả hai có giá trị mà từ > đến thì chặn: "Bản ghi \"từ\" không được lớn hơn \"đến\"". Nút "Kiểm tra" (primary, có loading); chỉ gửi trường có giá trị (`{}` khi bỏ trống cả hai). Lỗi 422 gắn vào ô bằng `showFieldErrors`.
- Kết quả lần vừa kiểm tra (chỉ giữ trong state của trang) hiện trong `TerminalPanel`:

```
$ kiem-tra-toan-ven --tu 1 --den 481
Đã kiểm tra 481 bản ghi (1 → 481)
Kết quả: NGUYÊN VẸN                       ← class success
Mã băm cuối: 52cdbb7a…
Người kiểm tra: gd@congty.vn · 08:20 02/12/2026
```

  `TAMPERED`: dòng kết quả class `danger`: "Kết quả: BỊ SỬA tại bản ghi số {firstBad.seq} – {INTEGRITY_ISSUE_VN[issue]}" và thêm dòng "Thời điểm bản ghi: {formatDateTime(firstBad.occurredAt)}" (không có thì bỏ dòng). Số trong dòng lệnh lấy từ `fromSeq`, `toSeq` **trong phản hồi** (máy chủ có thể hạ `toSeq`).
- Thẻ "Lịch sử kiểm tra": bảng `GET /audit/checks`, phân trang phía máy chủ (`useListParams` khóa `page`), `rowKey="id"`: Lần (`id`), Thời điểm (`checkedAt`), Người kiểm tra, Phạm vi ("{fromSeq} → {toSeq}"), Số bản ghi (`checkedCount`), Kết quả (`StatusTag` `AUDIT_VN`), Bản ghi lỗi đầu tiên ("#{firstBadSeq} · {INTEGRITY_ISSUE_VN[issue]}" hoặc "—"), Mã băm cuối (`MonoText` 12 ký tự đầu + "…", Tooltip đủ chuỗi).

**3. Tab Điểm neo** (`/audit/anchors`):
- Mô tả ngắn `textMuted`: "Điểm neo là mã băm của một bản ghi nhật ký được chép ra tệp bên ngoài CSDL. Đối chiếu để phát hiện chuỗi bị viết lại toàn bộ."
- Nút ở hàng trên: "Đối chiếu điểm neo" (primary, loading) và "Tải tệp neo" (`downloadFile('/audit/anchors/file')`). Lỗi 404 của cả hai: `message.info(error.message)`.
- Kết quả đối chiếu hiện trong `TerminalPanel`:

```
$ doi-chieu-diem-neo
Đã đối chiếu 12 điểm neo, khớp 12
Bản ghi mới nhất của chuỗi: #523
Kết quả: NGUYÊN VẸN                       ← class success
```

  `TAMPERED` (class `danger`): "Kết quả: BỊ SỬA tại dòng {line} của tệp neo – {INTEGRITY_ISSUE_VN[issue]}", rồi các dòng "Bản ghi số: {seq}", "Thời điểm neo: {formatDateTime(at)}", "Mã băm trong tệp neo: {expected}", "Mã băm hiện tại: {actual ?? 'không còn bản ghi'}" (trường nào `null` thì bỏ dòng đó, trừ dòng mã băm hiện tại).
- Bảng điểm neo (`GET /audit/anchors`, không phân trang, `rowKey="line"`); tiêu đề thẻ "Điểm neo ({total})", nếu `total > 50` thêm "· hiện 50 điểm mới nhất":

| Cột | Hiển thị |
|---|---|
| Dòng | `line` |
| Bản ghi số | `seq`; `seq === 0` thì "0 (khởi tạo)" |
| Mã băm | `MonoText` 16 ký tự đầu + "…", Tooltip đủ chuỗi |
| Thời điểm neo | `formatDateTime(at)` |
| Nguồn | `ANCHOR_SOURCE_VN[source]` (không có thì hiện mã hoặc "—") |

  Dòng `invalid` gộp cột từ "Bản ghi số" trở đi thành chữ màu danger "Dòng không đọc được".
- Chưa có điểm neo (`total === 0`): `EmptyState` "Chưa có điểm neo nào. Điểm neo được tạo theo lịch, khi chạy tay tác vụ Neo nhật ký, hoặc sau một lần kiểm tra toàn vẹn tới bản ghi mới nhất."

**Nghiệm thu FE-07:**
1. **Giám đốc** mở Nhật ký: thấy "Đang xem từ … đến …" cách nhau 7 ngày; dòng mới nhất ở đầu, 50 dòng một trang. Lọc thao tác "Đăng nhập thành công" + "Duyệt lưu trữ": URL có `actions=LOGIN_SUCCESS,RECORD_ARCHIVE_APPROVE` và chỉ còn hai loại đó. Lọc theo email, mã đối tượng, Kết quả Thất bại, IP, khoảng thời gian có giờ đều đúng; tải lại trang vẫn giữ bộ lọc. Mở rộng một dòng thấy hai mã băm và `details`. Không có yêu cầu `GET /audit/logs` nào tự phát khi đứng yên trên trang.
2. Tab **Kiểm tra toàn vẹn**: nhập từ 5 đến 3 bị chặn. Bỏ trống, bấm Kiểm tra: khung terminal xanh "NGUYÊN VẸN", số bản ghi đúng bằng chuỗi; lịch sử có thêm 1 dòng; tab Điểm neo có thêm điểm neo nguồn "Sau kiểm tra toàn vẹn". Kiểm tra 2 → 5: "Đã kiểm tra 4 bản ghi", không thêm điểm neo. Nhập "đến" lớn hơn bản ghi mới nhất: dòng lệnh hiện số đã được máy chủ hạ.
3. Người review làm sai lệch một bản ghi nhật ký trong CSDL: Kiểm tra cho khung đỏ "BỊ SỬA tại bản ghi số …"; lịch sử có dòng "Bị sửa"; chuông thông báo có "Cảnh báo an ninh". Đối chiếu điểm neo (khi điểm neo trỏ tới bản ghi bị sửa) cho khung đỏ có dòng, mã băm trong tệp neo và mã băm hiện tại.
4. Tải tệp neo ra đúng tên `audit-anchors.log`. Khi chưa có điểm neo, Đối chiếu và Tải tệp báo "Chưa có điểm neo nào…".
5. **Quản trị hệ thống** thấy đủ 3 tab. Nhân viên, Trưởng phòng, Cán bộ lưu trữ không có menu Nhật ký; gõ thẳng `/audit` hoặc `/audit/anchors` thấy trang 403.
6. Bản build (`vite preview`) không trang trắng, không lỗi console trên cả 3 tab.

---

### FE-08 – Quản trị và thống kê

**Mục tiêu:** Quản trị hệ thống quản lý phòng ban (BM20), tài khoản và vai trò (BM21), tham số hệ thống (BM22), theo dõi và chạy tay tác vụ định kỳ, sao lưu. Trưởng phòng, Cán bộ lưu trữ, Giám đốc xem thống kê hồ sơ (BM13).

**API dùng** (chi tiết trong `danh-sach-api.md`, nhóm 2 API 5–23 và nhóm 12 API 101):
- Phòng ban: `GET /admin/departments` → `{ items }` (mỗi phòng `{ code, name, status, parentCode, head: { id, fullName, email } | null, activeUsers, createdAt }`); `POST /admin/departments` (`{ code, name, parentCode? }`); `PATCH /admin/departments/{code}` (`name`, `parentCode`; chỉ trường đổi; `parentCode: null` là bỏ phòng cha); `POST …/{code}/deactivate`, `POST …/{code}/activate`.
- Tài khoản: `GET /admin/users` (`q`, `departmentCode`, `status`, `role`, `page`); `POST /admin/users` (`{ email, fullName, departmentCode, roles }`) → `{ user, tempPassword }`; `PATCH /admin/users/{id}` (`fullName`, `departmentCode`; chỉ trường đổi); `POST …/{id}/lock`, `POST …/{id}/unlock`; `POST …/{id}/reset-password` → `{ tempPassword }`; `PUT /admin/users/{id}/roles` (`{ roles }`) → `{ userId, roles, changed }`.
- Tham số: `GET /admin/settings` → `{ items }` (mỗi tham số `{ key, value, type, min, max, description, updatedAt, updatedBy }`, `type` là `INTEGER` / `STRING` / `DAY_MONTH` / `TIME`); `PATCH /admin/settings/{key}` (`{ value }`).
- Tác vụ: `GET /admin/jobs/runs` (`jobName`, `page`; 20 dòng); `POST /admin/jobs/{job}/run` với `job` là `expiry-scan` / `disposal-execution` / `audit-anchor` → `{ runId, result, processedCount, errorCount, note }`.
- Sao lưu: `GET /admin/backups` → `{ lastRun: { startedAt, finishedAt, result, note } | null, items: [{ name, sizeBytes, createdAt }] }`; `POST /admin/backups/run` (cùng dạng kết quả chạy tay).
- Thống kê: `GET /reports/summary` (`from`, `to` dạng `YYYY-MM-DD`, chỉ ảnh hưởng chỉ tiêu gia hạn). Phạm vi do máy chủ quyết định: Trưởng phòng nhận `scope: 'DEPARTMENT'` (phòng mình); Cán bộ lưu trữ, Giám đốc nhận `scope: 'ALL'` kèm `byDepartment`, `batchesByStatus`, `disposedByYearAndDepartment`, `extensions`.

**Quy tắc máy chủ giao diện cần biết** (lỗi 409 hoặc 403, hiện đúng `message` của máy chủ):
- Không được khóa, đặt lại mật khẩu, đổi vai trò **của chính mình** (403 `SELF_ACTION_FORBIDDEN`). Giao diện ẩn ba nút này ở dòng của chính người đang đăng nhập (`user.email === me.email`).
- Mỗi phòng chỉ một Trưởng phòng đang hoạt động; doanh nghiệp chỉ một Giám đốc; Quản trị hệ thống không kiêm Trưởng phòng, Cán bộ lưu trữ, Giám đốc. Tài khoản đang là Trưởng phòng không chuyển phòng được. Phòng còn tài khoản hoạt động thì không ngừng được.
- **Trưởng phòng không gán ở màn phòng ban**: là tài khoản thuộc phòng đó có vai trò Trưởng phòng (gán ở tab Tài khoản). Cột Trưởng phòng ở bảng phòng ban chỉ để xem.
- Khóa tài khoản, đặt lại mật khẩu, đổi vai trò đều làm tài khoản đó bị đăng xuất mọi phiên.

**Chuẩn bị:**
- Tạo `api/admin.js` và `api/reports.js`. Query key: `['admin', 'departments']`, `['admin', 'users', params]`, `['admin', 'settings']`, `['admin', 'jobs', params]`, `['admin', 'backups']`, `['reports', params]`. Sau mỗi thao tác ghi: invalidate key của tab đó (phòng ban ghi xong thì invalidate cả `['admin', 'users']`; tài khoản ghi xong thì invalidate cả `['admin', 'departments']` vì cột Trưởng phòng và số tài khoản đổi).
- Thêm vào `utils/labels.js`: `DEPARTMENT_VN` (`ACTIVE` Hoạt động · `INACTIVE` Ngừng hoạt động), `RUN_TYPE_VN` (`SCHEDULED` Theo lịch · `MANUAL` Chạy tay).
- `app/menu.js`: thay hai `menuEntry` của `/reports` và `/admin` bằng mục thật; sau đó xóa hàm `menuEntry` và `components/ComingSoon.jsx` nếu không còn chỗ nào dùng.
- **Mật khẩu tạm** (tạo tài khoản, đặt lại mật khẩu): component `pages/admin/TempPasswordModal.jsx`. `Modal` không đóng khi bấm ra ngoài hoặc Esc (`maskClosable={false}`, `keyboard={false}`, không nút X); nội dung: email tài khoản, mật khẩu tạm bằng `MonoText` **hiện đủ** (không rút gọn) và nút "Sao chép"; `Alert` vàng "Mật khẩu chỉ hiện một lần. Giao trực tiếp cho người dùng; họ phải đổi mật khẩu ở lần đăng nhập đầu." Nút duy nhất "Tôi đã lưu mật khẩu" đóng modal và gọi `mutation.reset()` để xóa mật khẩu khỏi bộ nhớ của TanStack Query. **Không** đưa mật khẩu tạm vào query cache, URL, `console`, `localStorage`, thông báo `message`.

**Route** (giống FE-07: mỗi tab một đường dẫn, component `pages/admin/AdminTabs.jsx` với PageHeader "Quản trị" và `Tabs` điều hướng, chỉ hiện tab có quyền):

| Đường dẫn | Tab | Quyền |
|---|---|---|
| `/admin` | Chuyển (`Navigate replace`) tới tab đầu tiên có quyền | một trong `ADMIN.*` |
| `/admin/departments` | Phòng ban | `ADMIN.DEPARTMENTS` |
| `/admin/users` | Tài khoản | `ADMIN.USERS` |
| `/admin/settings` | Tham số | `ADMIN.SETTINGS` |
| `/admin/jobs` | Tác vụ định kỳ | `ADMIN.JOBS` |
| `/admin/backups` | Sao lưu | `ADMIN.BACKUP` |
| `/reports` | Thống kê | `REPORT.VIEW` |

**1. Phòng ban** (`/admin/departments`, BM20):
- Nút "Thêm phòng ban" (primary). Bảng (không phân trang, `rowKey="code"`): Mã (`MonoText`), Tên, Phòng cha (`parentCode` hoặc "—"), Trưởng phòng (`head.fullName` và dòng nhỏ `head.email`; `null` thì chữ `textMuted` "Chưa có"), Tài khoản hoạt động (`activeUsers`), Trạng thái (`StatusTag` `DEPARTMENT_VN`), Ngày tạo, Thao tác.
- Thêm (Modal): Mã (bắt buộc, tự in hoa, `^[A-Z0-9]{1,10}$`), Tên (1–150, bộ đếm), Phòng cha (Select tìm kiếm được, chỉ phòng `ACTIVE`, có `allowClear`). Gửi `parentCode` chỉ khi đã chọn. Lỗi 409 mã trùng hoặc 422 có `field`: gắn vào ô bằng `showFieldErrors`.
- Sửa (Modal): Mã chỉ đọc; Tên; Phòng cha (Select phòng `ACTIVE` trừ chính nó; xóa chọn nghĩa là bỏ phòng cha). Gửi **chỉ trường đổi** (`parentCode: null` khi bỏ chọn phòng cha đang có); không đổi gì thì đóng, không gọi API.
- Ngừng hoạt động (danger, khi `ACTIVE`): xác nhận "Ngừng phòng {name}? Không tạo được tài khoản mới vào phòng này."; Mở lại (khi `INACTIVE`): xác nhận. Lỗi 409 (còn tài khoản hoạt động, vòng lặp phòng cha) hiện `message`.
- Dòng chữ `textMuted` dưới tiêu đề bảng: "Trưởng phòng là tài khoản của phòng có vai trò Trưởng phòng; gán ở tab Tài khoản."

**2. Tài khoản** (`/admin/users`, BM21):
- Lọc (`useListParams` khóa `q`, `departmentCode`, `status`, `role`): ô tìm theo tên hoặc email (lọc khi Enter hoặc rời ô, như FE-07), Select phòng ban (từ `GET /admin/departments`, hiện "{code} – {name}"), Select trạng thái (`ACCOUNT_VN`), Select vai trò (`ROLE_VN`). Nút "Tạo tài khoản" (primary).
- Bảng phân trang phía máy chủ, `rowKey="id"`: Email, Họ tên, Phòng ban (`department.name`, dòng nhỏ mã), Vai trò (mỗi vai trò một `StatusTag` `ROLE_VN`), Trạng thái (`StatusTag` `ACCOUNT_VN`, `LOCKED` tông warning), Mật khẩu tạm (`mustChangePassword` thì `StatusTag tone="accent"` "Chưa đổi", không thì "—"), Đăng nhập gần nhất (`lastLoginAt` hoặc "Chưa đăng nhập"), Ngày tạo, Thao tác.
- Thao tác mỗi dòng (nhóm nút nhỏ hoặc `Dropdown` "Thao tác"):

| Nút | Điều kiện hiện | Hành động |
|---|---|---|
| Sửa | luôn | `Drawer` rộng 480: Email chỉ đọc; Họ tên (1–100); Phòng ban (Select phòng `ACTIVE`). Gửi `PATCH` chỉ trường đổi |
| Vai trò | `can('ADMIN.ROLES')`, không phải mình | Modal `Checkbox.Group` 5 vai trò (`ROLE_VN`), bắt buộc ≥ 1. Chọn Quản trị hệ thống thì khóa ba ô Trưởng phòng, Cán bộ lưu trữ, Giám đốc và ngược lại (máy chủ vẫn kiểm). Ghi chú "Tài khoản sẽ bị đăng xuất mọi phiên". Gọi `PUT …/roles`; `changed === false` thì báo "Vai trò không thay đổi" |
| Khóa | `ACTIVE`, không phải mình | Xác nhận "Khóa {email}? Tài khoản bị đăng xuất ngay và không đăng nhập được." |
| Mở khóa | `LOCKED` | Xác nhận; gọi `…/unlock` |
| Đặt lại mật khẩu | không phải mình | Xác nhận "Cấp mật khẩu tạm mới cho {email}? Mật khẩu cũ hết hiệu lực, mọi phiên bị đăng xuất."; thành công thì mở `TempPasswordModal` |

- Tạo tài khoản (`Drawer` rộng 480): Email (bắt buộc, đúng định dạng, tự chữ thường), Họ tên (1–100), Phòng ban (Select phòng `ACTIVE`), Vai trò (`Checkbox.Group` như trên, mặc định chọn Nhân viên). Thành công: đóng Drawer, mở `TempPasswordModal` với `user.email` và `tempPassword`. Lỗi 409 (email trùng, phòng đã có Trưởng phòng…) và 422: hiện trong Drawer (`showFieldErrors` + `Alert`).

**3. Tham số** (`/admin/settings`, BM22):
- Bảng (`rowKey="key"`): Tham số (`description`, dòng nhỏ `MonoText` `key`), Giá trị hiện tại (đậm), Giới hạn (`INTEGER` có `min`/`max`: "{min}–{max}"; `DAY_MONTH`: "dd/mm"; `TIME`: "hh:mm"; `STRING`: "1–255 ký tự"), Sửa lần cuối (`formatDateTime(updatedAt)` và `updatedBy` hoặc "Khởi tạo"), Thao tác "Sửa".
- Sửa (Modal "Sửa tham số {description}"): ô nhập theo `type`:
  - `INTEGER`: `InputNumber` nguyên, `min`/`max` theo tham số; gửi số.
  - `DAY_MONTH`: `Input` mẫu `^\d{2}/\d{2}$`, placeholder "31/12"; gửi chuỗi.
  - `TIME`: `Input` mẫu `^([01]\d|2[0-3]):[0-5]\d$`, placeholder "00:00"; gửi chuỗi.
  - `STRING`: `Input` 1–255, bộ đếm; gửi chuỗi đã trim.
  Giá trị không đổi thì đóng, không gọi API. Lỗi 422 `field: 'value'` gắn vào ô. Ghi chú dưới ô: "Thay đổi có hiệu lực ngay và được ghi nhật ký; Giám đốc nhận thông báo."

**4. Tác vụ định kỳ** (`/admin/jobs`):
- Hàng 3 thẻ nhỏ, mỗi thẻ: tên (`JOB_VN`), một dòng mô tả, nút "Chạy ngay":
  - Quét hạn (`expiry-scan`): "Chuyển hồ sơ quá hạn sang Hết hạn và gửi cảnh báo sắp hết hạn".
  - Thực hiện hủy (`disposal-execution`): "Hủy các đợt đã phê duyệt và đã đến giờ hủy". Bấm thì xác nhận danger "Hủy ngay mọi đợt đã đến giờ hủy? Không hoàn tác được."
  - Neo nhật ký (`audit-anchor`): "Chép mã băm bản ghi nhật ký mới nhất ra tệp neo".
- Kết quả chạy tay: `SUCCESS` → `message.success`, `PARTIAL` / `SKIPPED` → `message.warning`, `FAILED` → `message.error`; nội dung "{JOB_VN[job]}: {JOB_VN[result]} – {note}". Sau đó invalidate `['admin', 'jobs']`, và thêm: quét hạn → `['retention']`, `['records']`, `['notifications']`; thực hiện hủy → `['disposals']`, `['records']`, `['retention']`; neo nhật ký → `['audit', 'anchors']`.
- Bảng lịch sử (`useListParams` khóa `jobName`, phân trang máy chủ, `rowKey="id"`); Select lọc tác vụ gồm cả `BACKUP`: Lần (`id`), Tác vụ (`JOB_VN`), Kiểu chạy (`RUN_TYPE_VN`), Người chạy (`triggeredBy` hoặc "Hệ thống"), Bắt đầu, Thời gian chạy (giây từ `startedAt` tới `finishedAt`, 1 chữ số thập phân; chưa xong thì "Đang chạy"), Kết quả (`StatusTag` `JOB_VN`), Đã xử lý (`processedCount`), Lỗi (`errorCount`, > 0 thì chữ danger), Ghi chú (`note`, cắt ngắn, Tooltip).

**5. Sao lưu** (`/admin/backups`):
- Thẻ "Lần sao lưu gần nhất": Bắt đầu, Kết thúc, Kết quả (`StatusTag` `JOB_VN`), Ghi chú; `lastRun === null` thì "Chưa sao lưu lần nào". Nút "Sao lưu ngay" (primary, loading; xác nhận "Tạo bản sao lưu CSDL và kho file ngay bây giờ?"). Kết quả báo như tác vụ chạy tay; sau đó invalidate `['admin', 'backups']`, `['admin', 'jobs']`.
- Bảng bản sao lưu đang giữ (`rowKey="name"`): Tên tệp (`MonoText` không rút gọn), Dung lượng (`formatBytes`), Thời điểm tạo. Dòng chữ `textMuted`: "Bản cũ quá số ngày giữ (tham số BACKUP_RETENTION_DAYS) tự xóa. Khôi phục làm bằng công cụ dòng lệnh trên máy chủ, không làm trên giao diện."

**6. Thống kê** (`/reports`, BM13):
- PageHeader "Thống kê"; mô tả: `scope === 'DEPARTMENT'` → "Phòng {department} · số liệu tại {formatDate(asOf)}"; `ALL` → "Toàn doanh nghiệp · số liệu tại {formatDate(asOf)}".
- Hàng thẻ số (antd `Statistic` trong `Card`): Tổng hồ sơ (`total`), Đang phong tỏa (`onHold`), Hết hạn trong 30 ngày (`expiringIn30Days`), Hết hạn trong 90 ngày (`expiringIn90Days`), Chưa xác định hạn (`undetermined`).
- Thẻ "Theo trạng thái": bảng 7 dòng theo thứ tự `byStatus` (`RECORD_VN`), cột Số hồ sơ và cột Tỷ lệ là thanh ngang tự vẽ bằng `div` (rộng = count / total, màu `colors.accent`, không dùng thư viện biểu đồ) kèm phần trăm 1 chữ số. `total === 0` thì `EmptyState`.
- Thẻ "Theo nhóm hồ sơ" (`byGroup`: Mã, Tên, Số hồ sơ) và thẻ "Đã hủy theo năm" (`disposedByYear`: Năm, Số hồ sơ); rỗng thì `EmptyState`.
- Chỉ khi `scope === 'ALL'`:
  - Lọc kỳ `RangePicker` ngày (`useListParams` khóa `from`, `to`, dạng `YYYY-MM-DD`), nhãn "Kỳ tính gia hạn"; mặc định máy chủ lấy đầu năm đến hôm nay.
  - Thẻ "Theo phòng ban" (`byDepartment`, `rowKey="code"`): Phòng (tên, dòng nhỏ mã), Tổng, Đang sử dụng, Lưu trữ, Hết hạn, Chờ duyệt hủy, Đã hủy (lấy từ `byStatus` của từng phòng), Phong tỏa, Hết hạn trong 30 ngày.
  - Thẻ "Đợt hủy theo trạng thái" (`batchesByStatus`, tên `BATCH_VN`).
  - Thẻ "Gia hạn {formatDate(from)} – {formatDate(to)}" (`extensions.period`): Đã duyệt, Đã từ chối, Đang chờ duyệt (hiện tại).
  - Thẻ "Đã hủy theo năm và phòng ban": bảng chéo, hàng là năm, cột là mã phòng có dữ liệu, ô trống là 0 (dựng từ `disposedByYearAndDepartment`); rỗng thì `EmptyState`.
- Lỗi 422 của kỳ (`from` > `to`): `Alert` đỏ với `message`.

**Nghiệm thu FE-08:**
1. **Quản trị hệ thống** mở Quản trị: tự chuyển tới tab Phòng ban. Thêm phòng `pt` tên "Phòng thử" có phòng cha KT: lưu thành `PT`. Thêm trùng mã báo lỗi ở ô Mã. Sửa tên: PATCH chỉ có `name`; bỏ phòng cha: PATCH chỉ có `parentCode: null`. Ngừng phòng KT (còn tài khoản): hiện lỗi máy chủ "Phòng ban còn … tài khoản đang hoạt động". Ngừng rồi mở lại phòng PT được.
2. Tab Tài khoản: tạo tài khoản mới phòng PT vai trò Nhân viên → hộp mật khẩu tạm không đóng được bằng Esc hay bấm ra ngoài, sao chép được; đóng rồi không cách nào xem lại. Đăng nhập bằng tài khoản đó với mật khẩu tạm thì bị buộc đổi mật khẩu (FE-01). Gán thêm vai trò Trưởng phòng cho tài khoản này: tab Phòng ban cột Trưởng phòng của PT hiện tên. Gán Trưởng phòng cho tài khoản thứ hai cùng phòng: hiện lỗi "Phòng ban đã có Trưởng phòng đang hoạt động". Chọn Quản trị hệ thống thì ba ô vai trò kia bị khóa.
3. Khóa tài khoản vừa tạo: trạng thái "Bị khóa", tài khoản đó không đăng nhập được; mở khóa lại được. Đặt lại mật khẩu: hiện mật khẩu tạm mới một lần. Ở dòng của chính `admin@congty.vn` không có nút Vai trò, Khóa, Đặt lại mật khẩu. Lọc theo vai trò, phòng ban, trạng thái, từ khóa đúng và giữ trên URL.
4. Tab Tham số: sửa `DISPOSAL_WAIT_DAYS` thành 40 bị chặn ở ô (giới hạn 1–30); thành 5 lưu được, cột Sửa lần cuối hiện `admin@congty.vn`. `FISCAL_YEAR_END` nhập `31/13` báo lỗi của máy chủ ở ô; `JOB_RUN_TIME` nhập `25:00` bị chặn. Trả các giá trị về như cũ.
5. Tab Tác vụ: chạy Quét hạn và Neo nhật ký: có thông báo kết quả, lịch sử có dòng mới "Chạy tay" với người chạy `admin@congty.vn`; lọc theo tác vụ đúng. Thực hiện hủy phải qua xác nhận. Tab Sao lưu: Sao lưu ngay → lần gần nhất và danh sách cập nhật (kết quả thất bại do môi trường thì hiện đúng ghi chú của máy chủ).
6. **Thống kê:** Trưởng phòng KT thấy "Phòng KT", không có bộ lọc kỳ, không có bảng theo phòng. Giám đốc và Cán bộ lưu trữ thấy "Toàn doanh nghiệp", đủ các thẻ; tổng các dòng "Theo trạng thái" bằng Tổng hồ sơ; đổi kỳ thì thẻ Gia hạn đổi tiêu đề và số. Nhân viên không có menu Thống kê; mọi vai trò khác Quản trị không có menu Quản trị, gõ thẳng `/admin/users` thấy 403.
7. Bản build (`vite preview`) không trang trắng, không lỗi console ở mọi tab; không còn trang "Đang xây dựng" nào trong menu.

### FE-09 – Bỏ vai trò Cán bộ lưu trữ

**Mục tiêu:** Sửa giao diện theo backend đã bỏ Cán bộ lưu trữ (`docs/thay-doi-bo-cblt.md`, mục 5b và 6). Trưởng phòng quản lý danh mục, đề xuất nhãn, rà soát hết hạn và lập đợt hủy **của phòng mình**. Giám đốc là người duyệt duy nhất của đợt hủy (một cấp), duyệt yêu cầu lưu trữ của hồ sơ do Trưởng phòng tạo, và xem danh mục, nhãn của mọi phòng.

**Nhánh:** `feature/fe-09-bo-cblt`, tạo từ `main` **sau khi** `feature/be-bo-cblt` đã merge. Pull Request vào thẳng `main` (nhánh `frontend` đã xong việc). Khi đặc tả FE-03 → FE-08 nói khác FE-09 thì theo FE-09.

**Trước khi làm:** chạy lại CSDL (`docker compose down -v && docker compose up -d`, rồi `npm run init-admin`) vì cấu trúc bảng đã đổi. Dùng tài khoản Quản trị tạo các tài khoản thử: phòng KT (1 Trưởng phòng, 1 Nhân viên), phòng NS (1 Trưởng phòng), 1 Giám đốc. **Không** tạo dữ liệu bằng SQL hay sửa backend.

**API dùng:** chỉ những API có trong `danh-sach-api.md` (nay còn **98 API**). Không còn API nào sau đây; giao diện không được gọi:
`POST /disposals/{code}/approve-level-1`, `…/return-level-1`, `…/approve-level-2`, `…/return-level-2`, `…/exclusions`, `…/exclusions/remove`.

**1. `utils/labels.js`**
- `ROLE_VN`: xóa `RECORDS_OFFICER`.
- `BATCH_VN`: xóa `PENDING_LEVEL_1`, `PENDING_LEVEL_2`; thêm `PENDING_APPROVAL: 'Chờ phê duyệt'` (đặt sau `DRAFT`).
- `BATCH_ITEM_VN`: xóa `EXCLUDED`.
- `TONES`: xóa `PENDING_LEVEL_1`, `PENDING_LEVEL_2`; thêm `PENDING_APPROVAL: 'accent'`.
- `DISPOSAL_ACTION_VN`: xóa `DISPOSAL_EXCLUSION_REQUEST`, `DISPOSAL_EXCLUSION_CANCEL` và bốn mục `…_L1`, `…_L2`; thêm `DISPOSAL_BATCH_APPROVE: 'Phê duyệt hủy'`, `DISPOSAL_BATCH_RETURN: 'Trả lại'`.

**2. `app/menu.js`**
- Hàng chờ duyệt: `anyOf: ['RECORD.APPROVE_ARCHIVE', 'DISPOSAL.APPROVE']`.
- Danh mục: `anyOf: ['CATALOG.MANAGE', 'LABEL.VIEW']` (Giám đốc vào được để xem; `GET /catalog/*` cho phép `LABEL.VIEW`).
- Các mục khác giữ nguyên; menu tự đúng theo quyền mới (Trưởng phòng có thêm Rà soát hết hạn, Danh mục, Nhãn lưu trữ).

**3. Hàng chờ duyệt** (`pages/approvals/ApprovalQueue.jsx`)
- Xóa thẻ `disposals` (Đợt hủy chờ duyệt cấp 1).
- Thay thẻ `disposalsLevel2` bằng: trường `disposalsPending`, tiêu đề "Đợt hủy chờ phê duyệt", quyền `DISPOSAL.APPROVE`, cột Mã đợt, Phòng ban, Số hồ sơ, Ngày gửi (`submitted`), Chờ.
- Thẻ "Yêu cầu lưu trữ" giữ nguyên. Với Giám đốc, thẻ này chứa hồ sơ do Trưởng phòng tạo (máy chủ tính).

**4. Rà soát hết hạn** (`pages/retention/Expired.jsx`)
- Chỉ Trưởng phòng có quyền; máy chủ chỉ trả hồ sơ phòng mình. Xóa ô "Mã phòng ban", xóa `departmentCode` khỏi `useListParams`, xóa cột Phòng ban.
- Mô tả PageHeader: "Hồ sơ Hết hạn của phòng {me.department.name}". Chú thích hàm: bỏ chữ "mọi phòng ban".
- Cột "Lần loại trước" đổi thành "Lần rút khỏi đợt trước", `dataIndex: 'lastWithdrawReason'`.

**5. Đợt hủy**
- `EligiblePicker.jsx`: bỏ prop `departmentCode`; tham số gọi `GET /retention/expired` chỉ còn `{ eligibleOnly: true, page }`.
- `DisposalCreate.jsx`: xóa ô Mã phòng ban, nút "Tải hồ sơ", state `department`, `onValuesChange`, `loadDepartment`, `SelectionPlaceholder`. PageHeader mô tả "Phòng {me.department.name}". `EligiblePicker` hiện ngay. Gửi `{ reason, recordCodes }`.
- `DisposalActions.jsx` (`EditFields`): `EligiblePicker` không truyền `departmentCode`.
- `DisposalDetail.jsx`:
  - `steps = ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'COMPLETED']`.
  - Xóa cột "Đề nghị loại", biến `head`, cột Thao tác từng hồ sơ; `DisposalActions` không còn prop `head`.
  - Thẻ Thông tin: thay hai dòng "Duyệt cấp 1", "Duyệt cấp 2" bằng một dòng "Phê duyệt" = `approvalText(batch.approval)` ("{approver} lúc {approvedAt}" · ý kiến; `null` thì "—"). Sửa chú thích của `approvalText`.
  - Thẻ hồ sơ bị bớt: tiêu đề "Hồ sơ đã rút khỏi đợt" (máy chủ chỉ trả `WITHDRAWN`).
- `DisposalActions.jsx`:

| Ai | Điều kiện | Nút | Hành động |
|---|---|---|---|
| Người lập | `can('DISPOSAL.MANAGE')`, `createdBy === me.email`, `DRAFT` | Sửa · Gửi duyệt (primary) · Hủy bỏ đợt (danger) | Như cũ. Lời xác nhận gửi: "Gửi đợt cho Giám đốc phê duyệt?" |
| Giám đốc | `can('DISPOSAL.APPROVE')`, `PENDING_APPROVAL` | Phê duyệt hủy (primary) · Trả lại | `approve`: `Alert` cảnh báo số ngày chờ như cũ, ô Ý kiến tùy chọn, ô xác nhận "Tôi hiểu hồ sơ sẽ bị hủy vĩnh viễn"; gửi `{ comment? }`. `return`: lý do 10–500; gửi `{ reason }` |
| Giám đốc | `can('DISPOSAL.REVOKE')`, `APPROVED`, chưa `startedAt` | Thu hồi quyết định hủy (danger) | Như cũ; chữ ô xác nhận: "Tôi xác nhận thu hồi; đợt về Nháp và phải gửi duyệt lại" |

  Xóa mọi nhánh `exclusions`, `exclusions/remove`, `approve-level-*`, `return-level-*` trong `titles`, `ActionFields`, `actionBody`. Khóa `titles` mới: `approve: 'Phê duyệt hủy'`, `return: 'Trả lại'`. Điều kiện nút OK bị khóa đến khi tick xác nhận: `action === 'approve' || action === 'revoke'`.
- `DisposalList.jsx`: giữ nguyên (ô lọc phòng hiện khi `scopeOf('DISPOSAL.VIEW') === 'ALL'`, nay chỉ Giám đốc). Select trạng thái tự đổi theo `BATCH_VN`.

**6. Danh mục** (`pages/catalog/Catalog.jsx`)
- Quyền ghi: `const manage = can('CATALOG.MANAGE')`. Không có `manage` thì ẩn nút "Thêm nhóm" / "Thêm loại tài liệu" và cột Thao tác.
- Giám đốc (`scopeOf('LABEL.VIEW') === 'ALL'` và không có `manage`): thêm cột "Phòng ban" (`department.name`, dòng nhỏ `MonoText` `department.code`) ở cả hai tab, đặt sau cột Tên.
- PageHeader mô tả: có `manage` → "Nhóm hồ sơ và loại tài liệu của phòng {me.department.name}"; Giám đốc → "Nhóm hồ sơ và loại tài liệu của mọi phòng (chỉ xem)".
- Form thêm nhóm, thêm loại tài liệu: **không** có ô chọn phòng; máy chủ lấy phòng của người đăng nhập. Select Nhóm của loại tài liệu dùng `groups` máy chủ trả (đã lọc phòng mình).

**7. Nhãn lưu trữ** (`pages/labels/`)
- `LabelList.jsx`: khi `scopeOf('LABEL.VIEW') === 'ALL'` thêm cột "Phòng ban": tab Nhãn sau cột Nhóm (`department.name`, dòng nhỏ `MonoText` `department.code`; ở danh sách nhãn `department` là đối tượng `{ code, name }`); tab Đề xuất sau cột Tên nhãn (`MonoText` `department`; ở đề xuất `department` là **mã phòng**, chuỗi). Trưởng phòng không có cột này.
- `ProposalDetail.jsx`: thêm mục "Phòng ban" (`MonoText` `department`, mã phòng) vào `Descriptions` "Nội dung đề xuất".
- `ProposalCreate.jsx`, `LabelDetail.jsx`: không đổi. Danh sách nhóm do máy chủ lọc theo phòng; mở nhãn hoặc đề xuất của phòng khác máy chủ trả 404 và trang đã hiện "Không tìm thấy".

**8. Hồ sơ** (`pages/records/RecordForm.jsx`): chữ khi không có loại tài liệu đổi thành "Phòng chưa có loại tài liệu nào được gắn nhãn – liên hệ Trưởng phòng".

**9. Quản trị → Tài khoản** (`pages/admin/UserForm.jsx`): `professionalRoles = ['DEPARTMENT_HEAD', 'DIRECTOR']`. Checkbox vai trò còn 4 ô (lấy từ `ROLE_VN`). Sửa chú thích liên quan.

**10. Tài liệu**
- `docs/danh-sach-ham.md`, phần Frontend: cập nhật mô tả các hàm đã đổi, xóa hàm đã bỏ (`SelectionPlaceholder`, `loadDepartment`…).
- Không sửa tài liệu khác (Claude đã cập nhật `man-hinh-theo-vai-tro.md` và các mục trên).

**Tự kiểm bằng lệnh:** trong `frontend/src` lệnh sau không ra dòng nào:
```
grep -rnE "RECORDS_OFFICER|LEVEL_1|LEVEL_2|level1|level2|exclusion|Exclusion|disposalsLevel2|PENDING_LEVEL|lastExclusionReason|EXCLUDED|Cán bộ lưu trữ|cấp 1|cấp 2" .
```

**Nghiệm thu FE-09:**
1. **Trưởng phòng KT** đăng nhập: menu có Hàng chờ duyệt, Hồ sơ, Cảnh báo hạn, Rà soát hết hạn, Gia hạn, Đợt hủy, Danh mục, Nhãn lưu trữ, Thống kê. Danh mục: thêm nhóm `NS1`, loại tài liệu `HD1` vào nhóm đó; không có ô chọn phòng; mô tả ghi phòng KT.
2. Trưởng phòng KT lập đề xuất nhãn cho nhóm `NS1` và gửi. **Giám đốc** thấy đề xuất trong Hàng chờ duyệt, phê duyệt được; cột Phòng ban hiện "KT" ở Nhãn lưu trữ và Danh mục. Giám đốc vào Danh mục chỉ xem: không có nút Thêm, Sửa, Ngừng.
3. **Trưởng phòng NS** mở Danh mục, Nhãn: không thấy nhóm `NS1`, nhãn của KT. Gõ thẳng URL nhãn của KT: trang "Không tìm thấy". Nhân viên phòng NS tạo hồ sơ: không có loại `HD1`.
4. Nhân viên KT tạo hồ sơ loại `HD1` và gửi: Trưởng phòng KT duyệt. Trưởng phòng KT tự tạo hồ sơ và gửi: hồ sơ **không** có trong hàng chờ của Trưởng phòng KT mà có trong thẻ "Yêu cầu lưu trữ" của **Giám đốc**; Giám đốc duyệt được ở chi tiết hồ sơ.
5. Rà soát hết hạn (cần hồ sơ đã Hết hạn: đặt nhãn thời hạn ngắn, chạy tay Quét hạn ở Quản trị → Tác vụ): không có ô Mã phòng ban, không có cột Phòng ban; đánh dấu đủ điều kiện hủy được.
6. Trưởng phòng KT lập đợt: không có ô mã phòng, chọn hồ sơ ngay; Lưu nháp gửi đúng `{ reason, recordCodes }`. Gửi duyệt: lời xác nhận nói "Giám đốc". Steps có 4 bước, đang ở "Chờ phê duyệt". Trưởng phòng KT không thấy nút Phê duyệt.
7. **Giám đốc**: Hàng chờ duyệt có thẻ "Đợt hủy chờ phê duyệt" với đợt vừa gửi. Trả lại với lý do: đợt về Nháp, Trưởng phòng KT thấy Alert "Đợt bị trả lại: …". Gửi lại, Giám đốc phê duyệt (phải tick xác nhận): thẻ Thông tin có dòng "Phê duyệt" ghi email Giám đốc, đếm ngược giờ hủy hiện; Lịch sử ghi "Phê duyệt hủy". Thu hồi: đợt về Nháp.
8. Trưởng phòng NS mở URL đợt của KT: trang "Không tìm thấy đợt hủy". Giám đốc lọc danh sách đợt theo mã phòng được.
9. Quản trị → Tài khoản: ô vai trò còn 4; chọn Quản trị hệ thống thì khóa Trưởng phòng và Giám đốc. Bộ lọc vai trò còn 4 lựa chọn.
10. Lệnh `grep` ở trên không ra dòng nào; build, lint qua; bản build không trang trắng, không lỗi console ở mọi trang đã sửa, với cả 4 vai trò.

### FE-10 – Một vai trò mỗi tài khoản, Giám đốc không chọn phòng, chỉnh bố cục

**Mục tiêu:** Sửa giao diện theo các góp ý sau FE-09:
1. Mỗi tài khoản đúng một vai trò.
2. Giám đốc không chọn phòng: máy chủ tự xếp vào Ban Giám đốc (`BGD`).
3. Trang rộng hết màn hình, để bảng nhiều cột (như Nhật ký của Quản trị) không bị hẹp.
4. Trang Đổi mật khẩu nằm giữa màn hình.

**Nhánh:** `feature/fe-10-mot-vai-tro`, tạo từ `main` **sau khi** nhánh backend `feature/be-mot-vai-tro` đã merge. Pull Request vào `main`.

**Trước khi làm:** nạp lại CSDL (`docker compose down -v && docker compose up -d`, rồi `npm run init-admin`), vì cấu trúc bảng `user_roles` đã đổi. **Không** chạy `npm test` của backend trên CSDL đang dùng để kiểm giao diện: test sinh dữ liệu rác vào nhật ký, mà nhật ký thì không xóa được.

**API đã đổi** (chi tiết trong `danh-sach-api.md`, API 5, 6, 11, 17):

| API | Thay đổi |
|---|---|
| `POST /admin/users` | Gửi `role` (một chuỗi) thay `roles` (mảng). `departmentCode` bắt buộc khi `role` khác `DIRECTOR`; với `DIRECTOR` thì **không gửi** (gửi là 422 ở ô `departmentCode`) |
| `PUT /admin/users/{id}/roles` | Gửi `{ role }` thay `{ roles }`. Đổi sang hoặc đổi từ `DIRECTOR` bị 409 |
| `GET /admin/departments` | Mỗi phòng có thêm `board` (`true` là Ban Giám đốc) |
| `POST /admin/departments` | Mã `BGD` bị 409 |
| `PATCH /admin/users/{id}` | Giám đốc đổi phòng bị 409; tài khoản khác chọn `BGD` bị 422 |
| Phản hồi tài khoản, `GET /auth/me` | Vẫn là mảng `roles`, nay luôn có **đúng một** phần tử |

**1. `api/admin.js`**
- `createUser(body)` gửi đúng body (`{ email, fullName, role, departmentCode? }`).
- `setUserRoles(id, role)` gửi `{ role }`. Đổi tên hàm thành `setUserRole`; sửa chỗ gọi trong `Users.jsx` và chú thích.

**2. `pages/admin/UserForm.jsx`**
- Thay `RolePicker` (`Checkbox.Group`) bằng `Radio.Group` tên trường `role`, 4 lựa chọn lấy từ `ROLE_VN`. Xóa `professionalRoles` và logic khóa ô kiêm nhiệm.
- **Tạo tài khoản:** mặc định `role: 'EMPLOYEE'`.
  - Khi `role === 'DIRECTOR'`: ẩn ô Phòng ban, hiện dòng chữ `textMuted` "Giám đốc thuộc Ban Giám đốc, hệ thống tự xếp; không cần chọn phòng." Body không có `departmentCode`.
  - Vai trò khác: ô Phòng ban bắt buộc; Select chỉ có phòng `ACTIVE` và `board !== true`.
  - Đổi vai trò từ Giám đốc sang vai trò khác thì ô Phòng ban trống, phải chọn lại.
- **Sửa tài khoản** (Drawer): tài khoản có vai trò `DIRECTOR` thì ô Phòng ban chỉ đọc, hiện "Ban Giám đốc" và không gửi `departmentCode`. Tài khoản khác: Select phòng `ACTIVE`, `board !== true`.
- **Đổi vai trò** (Modal): `Radio.Group` 3 lựa chọn `EMPLOYEE`, `DEPARTMENT_HEAD`, `SYSTEM_ADMIN` (không có Giám đốc), giá trị ban đầu là vai trò hiện tại; gửi `{ role }`. Giữ ghi chú "Tài khoản sẽ bị đăng xuất mọi phiên". Thêm ghi chú: "Vai trò Giám đốc chỉ gán khi tạo tài khoản."

**3. `pages/admin/Users.jsx`**
- Nút **Vai trò** ẩn ở dòng có vai trò `DIRECTOR`, cùng với điều kiện đang có (có `ADMIN.ROLES`, không phải chính mình).
- Cột Vai trò giữ nguyên (vẫn render mảng `roles`, nay chỉ một thẻ).
- Bộ lọc Phòng ban giữ đủ các phòng, kể cả Ban Giám đốc, để lọc được tài khoản Giám đốc.
- Thao tác thành công `changed === false` vẫn báo "Vai trò không thay đổi".

**4. `pages/admin/Departments.jsx`**
- Dòng `board === true`: thêm `StatusTag tone="accent"` "Tự tạo" cạnh tên phòng; ẩn nút **Ngừng hoạt động**.
- Dưới bảng thêm dòng chữ `textMuted`: "Ban Giám đốc (BGD) do hệ thống tạo khi tạo tài khoản Giám đốc; chỉ Giám đốc thuộc phòng này."
- Form thêm phòng: mã `BGD` báo lỗi ở ô Mã (lấy `message` của máy chủ khi nhận 409).

**5. Bố cục rộng hết màn hình** (`styles/global.css`)
- `.content`: bỏ `max-width: 1200px`, thêm `flex: 1`. Giữ `min-width: 0` và `padding`.
- Biểu mẫu vẫn giữ độ rộng riêng như hiện tại (Drawer, Modal, `.password-form`); không kéo giãn ô nhập.
- Bảng Nhật ký (`pages/audit/AuditLogs.jsx`) hiện đủ các cột trên màn rộng 1440px trở lên mà không phải cuộn ngang. Màn hẹp hơn thì vẫn cuộn ngang trong bảng như cũ, không tràn ra ngoài trang.

**6. Trang Đổi mật khẩu nằm giữa** (`pages/auth/ChangePassword.jsx`, `styles/global.css`)
- Bọc biểu mẫu trong khung mới `.password-screen`: `display: grid; place-items: center; min-height: calc(100vh - 64px - 64px)` (trừ chiều cao đầu trang và padding của `.content`). Khung `.password-form` (rộng 480) nằm giữa theo cả chiều ngang và chiều dọc.
- Áp dụng cho cả hai trường hợp: bắt buộc đổi mật khẩu lần đầu (không có menu bên) và tự mở từ menu tài khoản (có menu bên; khi đó căn giữa trong phần nội dung).
- Tiêu đề, mô tả và nút giữ căn trái **bên trong** khung 480; không căn giữa từng dòng chữ.

**7. Tài liệu:** cập nhật phần Frontend của `docs/danh-sach-ham.md` (đổi tên `setUserRole`, mô tả `UserForm`, `ChangePassword`). Không sửa tài liệu khác.

**Tự kiểm bằng lệnh:** trong `frontend/src`, lệnh sau không ra dòng nào:
```
grep -rnE "professionalRoles|setUserRoles|roles: \[|Checkbox.Group" pages/admin api/admin.js
```

**Nghiệm thu FE-10:**
1. **Quản trị** → Tài khoản → Tạo tài khoản: ô Vai trò là 4 nút chọn một. Chọn Giám đốc thì ô Phòng ban biến mất, hiện ghi chú. Tạo `gd@…` thành công; trong danh sách, phòng là "Ban Giám đốc". Body gửi đi không có `departmentCode`.
2. Tab Phòng ban có dòng "Ban Giám đốc", có thẻ "Tự tạo", không có nút Ngừng hoạt động. Thêm phòng mã `BGD` thì báo lỗi ở ô Mã.
3. Tạo Nhân viên: ô Phòng ban bắt buộc, không có "Ban Giám đốc" trong danh sách chọn. Bỏ trống phòng thì bị chặn ở ô.
4. Dòng Giám đốc không có nút Vai trò; Sửa thì ô Phòng ban chỉ đọc "Ban Giám đốc". Tạo Giám đốc thứ hai thì hiện lỗi "Doanh nghiệp đã có Giám đốc đang hoạt động".
5. Đổi vai trò một Nhân viên thành Trưởng phòng: Modal chỉ có 3 lựa chọn, body gửi `{ "role": "DEPARTMENT_HEAD" }`, cột Vai trò còn đúng một thẻ. Chọn lại đúng vai trò cũ thì báo "Vai trò không thay đổi".
6. **Quản trị** mở Nhật ký trên cửa sổ 1440 × 900: thấy đủ cột Kết quả, không có thanh cuộn ngang; vùng nội dung kéo hết chiều rộng còn lại bên phải menu. Các trang khác (Hồ sơ, Đợt hủy, Danh mục) cũng rộng hết, biểu mẫu không bị kéo giãn.
7. Đăng nhập tài khoản mới (bắt buộc đổi mật khẩu): biểu mẫu nằm giữa màn hình theo chiều ngang và dọc. Mở Đổi mật khẩu từ menu tài khoản: biểu mẫu nằm giữa phần nội dung.
8. Đăng nhập Giám đốc: đầu trang và menu chạy bình thường, các màn của Giám đốc như FE-09.
9. Lệnh `grep` ở trên không ra dòng nào; build, lint qua; bản build không trang trắng, không lỗi console.

## 5. Nhật ký quyết định

| Ngày | Quyết định | Lý do |
|---|---|---|
| 01/12/2026 | Giao diện React 19 + Vite 8, JavaScript, Ant Design 6, React Router 8 (gói `react-router`), Axios, TanStack Query 5 | Khớp bảng 1.3 của báo cáo; phiên bản ổn định mới nhất lúc bắt đầu |
| 01/12/2026 | Phong cách tối giản đen trắng, nhấn tím, khung terminal cho nhật ký; token cố định trong `styles/theme.js` | Nhóm chọn; token đã dựng thử và build qua |
| 01/12/2026 | Phông Inter và JetBrains Mono tự host qua `@fontsource` | Không phụ thuộc CDN bên ngoài, hợp với chính sách bảo mật nội dung |
| 01/12/2026 | Dùng nhánh tích hợp `frontend`: phần việc FE merge vào `frontend`, xong hết mới merge vào `main` | `main` chỉ nhận giao diện đã hoàn chỉnh |
| 01/12/2026 | Nút Duyệt / Từ chối ở chi tiết hồ sơ chỉ hiện khi hồ sơ có trong `items` của `GET /records/approvals` | Quy tắc ai duyệt (Trưởng phòng hay Cán bộ lưu trữ, khác người tạo) do máy chủ tính; giao diện không có đủ dữ liệu để tự đoán |
| 01/12/2026 | Đề xuất nhãn lập theo 3 bước; chỉ gửi đúng trường theo loại đề xuất vì máy chủ từ chối trường thừa | Khớp BM02 phần A, B, C và lược đồ kiểm tra của API |
| 01/12/2026 | Thêm bước kiểm bản build bằng `vite preview` vào điều kiện "xong" | Lỗi trang trắng của bản build (cấu hình tách file) không lộ ra khi chạy `npm run dev` |
| 01/12/2026 | Ô lọc phòng ban ở Rà soát hết hạn và Gia hạn là ô nhập mã | API danh sách phòng ban chỉ dành cho Quản trị hệ thống |
| 01/12/2026 | Bỏ bản HTML thuần (`feature/fe-giao-dien`), chỉ giữ làm tham khảo; không merge | Báo cáo ghi React |
| 02/12/2026 | Nhật ký chia 3 tab, mỗi tab một đường dẫn (`/audit`, `/audit/integrity`, `/audit/anchors`) | Bộ lọc và số trang của từng tab giữ riêng trên URL, không lẫn nhau |
| 02/12/2026 | Tab Nhật ký không tự làm mới và không bị invalidate sau thao tác khác | Mỗi lần đọc nhật ký máy chủ ghi thêm một dòng `AUDIT_VIEW`; tự làm mới sẽ làm phình nhật ký |
| 02/12/2026 | Ô lọc dạng gõ chữ chỉ áp dụng khi nhấn Enter hoặc rời ô (Nhật ký, Tài khoản) | Mỗi lần đọc nhật ký sinh một dòng `AUDIT_VIEW`; lọc theo từng phím làm phình nhật ký (lỗi tìm thấy khi review FE-07) |
| 02/12/2026 | Mật khẩu tạm chỉ hiện trong một hộp thoại không tự đóng, xóa khỏi bộ nhớ khi đóng | Máy chủ chỉ trả mật khẩu tạm một lần; không để lộ qua cache, URL hay thông báo |
| 02/12/2026 | Biểu đồ ở Thống kê vẽ bằng thanh `div`, không thêm thư viện | Bảng 1.3 của báo cáo không có thư viện biểu đồ; số liệu ít, bảng kèm thanh tỷ lệ là đủ |
| 02/12/2026 | Xong FE-01 → FE-08; kiểm toàn bộ nhánh `frontend` trên bản build với backend thật (5 vai trò, mọi mục menu và tab, không lỗi console) rồi merge `frontend` vào `main` | Hết việc giao diện theo kế hoạch |
| 02/12/2026 | Bỏ vai trò Cán bộ lưu trữ; giao diện sửa ở FE-09, làm từ `main`, PR vào thẳng `main` | Backend đã đổi ở `feature/be-bo-cblt` (`docs/thay-doi-bo-cblt.md`); nhánh `frontend` đã xong việc |
| 02/12/2026 | Giám đốc vào Danh mục ở chế độ chỉ xem; Rà soát hết hạn và Lập đợt không còn ô mã phòng | Giám đốc có `LABEL.VIEW` (được đọc danh mục), không có `CATALOG.MANAGE`; Trưởng phòng chỉ làm việc với phòng mình nên máy chủ tự lọc |
| 02/12/2026 | Xong FE-09; kiểm trên bản build với backend thật, 4 vai trò, 2 phòng (43 bước kiểm tra đạt) | Hết việc bỏ vai trò Cán bộ lưu trữ ở giao diện |
| 02/12/2026 | Mỗi tài khoản đúng một vai trò; Giám đốc tự vào Ban Giám đốc, không chọn phòng (FE-10) | Góp ý khi kiểm thử FE-09; CSDL đã chặn hai vai trò cho một tài khoản |
| 02/12/2026 | Vùng nội dung rộng hết màn hình thay vì tối đa 1200px | Bảng nhiều cột (Nhật ký) bị hẹp, phải cuộn ngang trên màn rộng |
