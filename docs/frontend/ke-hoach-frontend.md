# Kế hoạch frontend

Tài liệu gốc của phần giao diện React: chia việc, đặc tả từng phần việc, trạng thái và các quyết định. Làm phần việc nào thì đọc đặc tả phần đó cùng ba tài liệu sau:

| Tài liệu | Dùng để |
|---|---|
| [`../quy-uoc-code.md`](../quy-uoc-code.md) | Quy ước code, công nghệ được dùng, phong cách giao diện (token màu, phông, thành phần) |
| [`danh-sach-api.md`](danh-sach-api.md) | Đường dẫn, tham số, trường gửi lên và ví dụ trả về của **102 API**. Không dùng API nào ngoài danh sách |
| [`man-hinh-theo-vai-tro.md`](man-hinh-theo-vai-tro.md) | Ma trận quyền, màn hình của từng vai trò |
| [`huong-dan-frontend.md`](huong-dan-frontend.md) | Chạy backend trên máy, tạo tài khoản thử, quy ước dữ liệu, bảng mã lỗi, tên tiếng Việt của mã trạng thái |

## 1. Cách làm mỗi phần việc

Nhánh tích hợp **`frontend`**: mọi phần việc FE merge vào đây trước. Khi xong cả FE-01…FE-08 và nghiệm thu toàn bộ, mở một Pull Request duy nhất `frontend` → `main`. Backend có sửa gì trên `main` thì merge `main` vào `frontend` để cập nhật.

1. Đặc tả của phần việc được viết ở mục 4 trước khi bắt đầu. Trong đặc tả ghi trạng thái **Sẵn sàng**.
2. Làm trên nhánh `feature/fe-<số>-<tên>`, tạo từ `frontend` mới nhất. Chỉ sửa trong `frontend/` và phần Frontend của `docs/danh-sach-ham.md`.
3. Xong thì tự kiểm theo mục 2, rồi commit và push nhánh.
4. Review: tải nhánh về, build và lint, chạy giao diện với backend thật theo từng vai trò, đối chiếu API, quyền và quy ước. Kết quả là danh sách lỗi ghi `file:dòng – lý do – cách sửa`.
5. Sửa hết lỗi rồi review lại. Đạt thì mở Pull Request vào `frontend`, merge, cập nhật trạng thái ở mục 3.

Gặp chỗ đặc tả không rõ hoặc thiếu API: **dừng lại và hỏi**, không tự đoán, không tự thêm API hay thư viện.

## 2. Điều kiện "xong" (áp dụng mọi phần việc)

- [ ] `npm run build` và `npm run lint` (trong `frontend/`) không lỗi, không cảnh báo mới.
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
| FE-03 | Hàng chờ duyệt và duyệt / từ chối lưu trữ | `feature/fe-03-hang-cho` | FE-02 | Sẵn sàng | [ ] |
| FE-04 | Danh mục (nhóm, loại tài liệu) và nhãn lưu trữ (đề xuất, duyệt, so sánh phiên bản) | `feature/fe-04-nhan` | FE-01 | Phác thảo | [ ] |
| FE-05 | Cảnh báo hạn, đánh dấu hết hiệu lực, rà soát hết hạn, gia hạn, phong tỏa | `feature/fe-05-han` | FE-02 | Phác thảo | [ ] |
| FE-06 | Đợt hủy: lập, duyệt cấp 1 / cấp 2, thu hồi, biên bản, xuất BM05 | `feature/fe-06-dot-huy` | FE-05 | Phác thảo | [ ] |
| FE-07 | Nhật ký, kiểm tra toàn vẹn, điểm neo | `feature/fe-07-nhat-ky` | FE-01 | Phác thảo | [ ] |
| FE-08 | Quản trị (phòng ban, tài khoản, vai trò, tham số, tác vụ, sao lưu) và thống kê | `feature/fe-08-quan-tri` | FE-01 | Phác thảo | [ ] |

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

### FE-04 → FE-08 (phác thảo)

| # | Phạm vi | API chính |
|---|---|---|
| FE-04 | `/catalog` (2 tab nhóm, loại tài liệu: thêm, sửa, ngừng, mở lại); `/labels` (danh sách, chi tiết, lịch sử phiên bản, so sánh); đề xuất nhãn BM02 dạng 3 bước; Giám đốc duyệt / từ chối, có cảnh báo rút ngắn thời hạn | `/catalog/*`, `/labels/*` |
| FE-05 | `/alerts` (3 tab, đánh dấu hết hiệu lực BM11); `/expired` (rà soát, chọn nhiều để đánh dấu đủ điều kiện hủy); `/extensions` (danh sách, chi tiết, lập BM03, duyệt / từ chối); `/holds` (đặt BM04 kèm tệp căn cứ trường `evidence`, gỡ, chi tiết) | `/retention/*`, `/extensions/*`, `/holds/*`, `POST /records/{code}/mark-ended` |
| FE-06 | `/disposals` (danh sách, lập đợt BM05, sửa đợt Nháp); chi tiết đợt có thanh tiến trình 5 bước; đề nghị loại, duyệt cấp 1, cấp 2, trả lại, thu hồi BM17 (đếm ngược `minutesLeft`); tải biên bản BM16, xuất BM05 | `/disposals/*` |
| FE-07 | `/audit`: bảng nhật ký (lọc theo BM18, 50 dòng); kiểm tra toàn vẹn BM19 với kết quả trong `TerminalPanel`; lịch sử kiểm tra; tab **Điểm neo** (danh sách, nút Đối chiếu, nút Tải tệp neo) | `/audit/logs`, `/audit/verify`, `/audit/checks`, `/audit/anchors`, `/audit/anchors/verify`, `/audit/anchors/file` |
| FE-08 | `/admin` (phòng ban, tài khoản kèm mật khẩu tạm hiện một lần, vai trò, tham số BM22, lịch sử tác vụ và nút chạy tay, sao lưu); `/reports` (BM13, thẻ số liệu và bảng theo phòng, đợt hủy theo trạng thái `batchesByStatus`) | `/admin/*`, `/reports/summary` |

## 5. Nhật ký quyết định

| Ngày | Quyết định | Lý do |
|---|---|---|
| 01/12/2026 | Giao diện React 19 + Vite 8, JavaScript, Ant Design 6, React Router 8 (gói `react-router`), Axios, TanStack Query 5 | Khớp bảng 1.3 của báo cáo; phiên bản ổn định mới nhất lúc bắt đầu |
| 01/12/2026 | Phong cách tối giản đen trắng, nhấn tím, khung terminal cho nhật ký; token cố định trong `styles/theme.js` | Nhóm chọn; token đã dựng thử và build qua |
| 01/12/2026 | Phông Inter và JetBrains Mono tự host qua `@fontsource` | Không phụ thuộc CDN bên ngoài, hợp với chính sách bảo mật nội dung |
| 01/12/2026 | Dùng nhánh tích hợp `frontend`: phần việc FE merge vào `frontend`, xong hết mới merge vào `main` | `main` chỉ nhận giao diện đã hoàn chỉnh |
| 01/12/2026 | Nút Duyệt / Từ chối ở chi tiết hồ sơ chỉ hiện khi hồ sơ có trong `items` của `GET /records/approvals` | Quy tắc ai duyệt (Trưởng phòng hay Cán bộ lưu trữ, khác người tạo) do máy chủ tính; giao diện không có đủ dữ liệu để tự đoán |
| 01/12/2026 | Bỏ bản HTML thuần (`feature/fe-giao-dien`), chỉ giữ làm tham khảo; không merge | Báo cáo ghi React |
