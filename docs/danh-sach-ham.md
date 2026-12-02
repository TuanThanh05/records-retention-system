# Danh sách hàm

Cập nhật mỗi khi thêm hoặc sửa hàm. Quy ước chú thích trong code: mỗi hàm/khối chỉ một dòng tóm tắt.
Cột **File**: tên file trơn tính từ thư mục ghi ở tiêu đề mục (ví dụ `repo.js` trong mục `backend/src/modules/records` là `backend/src/modules/records/repo.js`); tên có thư mục (`core/…`, `modules/…`, `jobs/…`, `docs/…`, `middlewares/…`, `crypto/…`) tính từ `backend/src/`.

## Cấu hình – `backend/src/config`

| Tên hàm | File | Làm gì | Người viết | Ngày |
|---|---|---|---|---|
| `env` | `env.js` | Đọc và kiểm tra biến môi trường bằng zod, sai thì dừng ứng dụng | TuanThanh05 | 26/11/2026 |
| `pool` | `database.js` | Pool kết nối MySQL: DATETIME theo UTC, cột DATE giữ chuỗi `YYYY-MM-DD` | TuanThanh05 | 26/11/2026 |
| `pingDb()` | `database.js` | Kiểm tra kết nối CSDL, đọc số thứ tự nhật ký cuối | TuanThanh05 | 26/11/2026 |
| `closeDb()` | `database.js` | Đóng pool khi dừng ứng dụng | TuanThanh05 | 26/11/2026 |

## Lõi – `backend/src/core`

| Tên hàm | File | Làm gì | Người viết | Ngày |
|---|---|---|---|---|
| `withTx(actor, fn)` | `tx.js` | Chạy nghiệp vụ trong transaction; lỗi thì rollback cả dữ liệu lẫn nhật ký; deadlock thì thử lại | TuanThanh05 | 26/11/2026 |
| `writeAudit(conn, actor, entry)` | `tx.js` | Ghi một dòng nhật ký qua `sp_write_audit_log` trong transaction đang mở | TuanThanh05 | 26/11/2026 |
| `auditFailure(actor, entry)` | `tx.js` | Ghi nhật ký FAILURE trong transaction riêng khi thao tác chính đã rollback | TuanThanh05 | 26/11/2026 |
| `actorFromReq(req)` | `tx.js` | Lấy người thực hiện `{ userId, roles, ip }` từ request | TuanThanh05 | 26/11/2026 |
| `SYSTEM_ACTOR` | `tx.js` | Người thực hiện cho tác vụ hệ thống | TuanThanh05 | 26/11/2026 |
| `AppError` | `errors.js` | Lỗi nghiệp vụ có HTTP status và mã lỗi | TuanThanh05 | 26/11/2026 |
| `toAppError(err)` | `errors.js` | Chuyển lỗi zod/MySQL/trigger 45000 về AppError | TuanThanh05 | 26/11/2026 |
| `isRetryableDbError(err)` | `errors.js` | Nhận biết deadlock/chờ khóa để thử lại transaction | TuanThanh05 | 26/11/2026 |
| `errorHandler` | `errors.js` | Middleware trả lỗi dạng `{ error: { code, message, details, requestId } }` | TuanThanh05 | 26/11/2026 |
| `notFoundHandler` | `errors.js` | Trả 404 cho API không tồn tại | TuanThanh05 | 26/11/2026 |
| `nextCode(conn, type, opts)` | `codes.js` | Sinh mã HS-, DH-, GH-, PT-, BB- qua `sp_next_code_number` | TuanThanh05 | 26/11/2026 |
| `todayVN()` | `time.js` | Ngày hôm nay theo lịch Việt Nam | TuanThanh05 | 26/11/2026 |
| `yearVN()` | `time.js` | Năm hiện tại theo lịch Việt Nam | TuanThanh05 | 26/11/2026 |
| `logger` | `logger.js` | Log ứng dụng, che cookie/token/mật khẩu | TuanThanh05 | 26/11/2026 |
| `getSettings(conn, keys)` | `settings.js` | Đọc tham số hệ thống (BM22) | TuanThanh05 | 26/11/2026 |
| `hashPassword(plain)` | `password.js` | Băm mật khẩu bcrypt cost 12 | TuanThanh05 | 26/11/2026 |
| `verifyPassword(plain, hash)` | `password.js` | So khớp mật khẩu với giá trị băm | TuanThanh05 | 26/11/2026 |
| `dummyVerify(plain)` | `password.js` | So khớp giả khi không có tài khoản để thời gian phản hồi như nhau | TuanThanh05 | 26/11/2026 |
| `generateTempPassword()` | `password.js` | Sinh mật khẩu tạm 24 ký tự ngẫu nhiên (BM21) | TuanThanh05 | 26/11/2026 |
| `checkNewPassword(input)` | `password.js` | Kiểm tra mật khẩu mới theo BM09: 12–64 ký tự, khác mật khẩu cũ, không chứa tên đăng nhập, xác nhận khớp | TuanThanh05 | 26/11/2026 |
| `signSessionToken(opts)` | `session.js` | Ký JWT chứa id người dùng và id phiên (`jti`) | TuanThanh05 | 26/11/2026 |
| `verifySessionToken(token)` | `session.js` | Kiểm tra chữ ký và hạn JWT | TuanThanh05 | 26/11/2026 |
| `setSessionCookie(res, token, maxAgeMs)` | `session.js` | Đặt cookie phiên httpOnly, Secure, SameSite=Strict (mục 7.1) | TuanThanh05 | 26/11/2026 |
| `clearSessionCookie(res)` | `session.js` | Xóa cookie phiên | TuanThanh05 | 26/11/2026 |
| `notifyUsers(conn, ids, payload)` | `notify.js` | Gửi thông báo cho danh sách người nhận | TuanThanh05 | 26/11/2026 |
| `notifyRole(conn, roleCode, payload)` | `notify.js` | Gửi thông báo cho mọi tài khoản đang giữ một vai trò | TuanThanh05 | 26/11/2026 |
| `translateDbMessage(msg)` | `dbMessages.js` | Dịch thông báo lỗi trigger sang tiếng Việt có dấu | TuanThanh05 | 26/11/2026 |
| `writeBlob`, `readBlob`, `deleteBlob` | `storage.js` | Ghi (file tạm rồi đổi tên, quyền 600), đọc, xóa bản mã trong kho theo tên UUID | TuanThanh05 | 26/11/2026 |
| `encryptFile(plain, aad)` | `crypto/envelope.js` | Mã hóa file AES-256-GCM bằng khóa riêng, bọc khóa bằng khóa chủ, tính SHA-256 | TuanThanh05 | 26/11/2026 |
| `decryptFile(input)` | `crypto/envelope.js` | Mở khóa, giải mã, kiểm tra thẻ GCM và SHA-256; sai thì ném `IntegrityError` | TuanThanh05 | 26/11/2026 |
| `sha256Hex(buf)` | `crypto/envelope.js` | Băm SHA-256 dạng hex | TuanThanh05 | 26/11/2026 |

## Middleware – `backend/src/middlewares`

| Tên hàm | File | Làm gì | Người viết | Ngày |
|---|---|---|---|---|
| `authenticate(opts)` | `authenticate.js` | Xác thực cookie phiên, nạp người dùng/vai trò/quyền vào `req.user`; chặn khi còn bắt buộc đổi mật khẩu | TuanThanh05 | 26/11/2026 |
| `authorize(permissionCode)` | `authorize.js` | Kiểm tra quyền theo ma trận `role_permissions`, gắn `req.scope`; từ chối thì ghi nhật ký `ACCESS_DENIED` | TuanThanh05 | 26/11/2026 |
| `authorizeAny(...codes)` | `authorize.js` | Cho qua nếu có một trong các quyền (API chỉ đọc danh mục dùng chung) | TuanThanh05 | 26/11/2026 |
| `scopeFilter(req, cols)` | `authorize.js` | Sinh điều kiện WHERE theo phạm vi OWN / DEPARTMENT / ALL | TuanThanh05 | 26/11/2026 |
| `validate(schemas)` | `validate.js` | Kiểm tra body/query/params bằng zod, kết quả đặt vào `req.input` | TuanThanh05 | 26/11/2026 |
| `originCheck` | `originCheck.js` | Chặn request ghi có header Origin lạ (CSRF lớp 2) | TuanThanh05 | 26/11/2026 |
| `uploadSingle(field)` | `upload.js` | Nhận 1 file vào bộ nhớ, giới hạn dung lượng theo `MAX_FILE_SIZE_MB` | TuanThanh05 | 26/11/2026 |
| `loginRateLimit` | `rateLimit.js` | Giới hạn số lần gọi đăng nhập mỗi IP trong 1 phút | TuanThanh05 | 26/11/2026 |

## Module Auth – `backend/src/modules/auth`

| Tên hàm | File | Làm gì | Người viết | Ngày |
|---|---|---|---|---|
| `login(input)` | `service.js` | Đăng nhập (5.1 mục 1): đếm sai, tạm khóa, thông báo lỗi chung, cấp phiên, ghi nhật ký | TuanThanh05 | 26/11/2026 |
| `logout(user, actor)` | `service.js` | Thu hồi phiên hiện tại | TuanThanh05 | 26/11/2026 |
| `changePassword(user, actor, body)` | `service.js` | Đổi mật khẩu (5.1 mục 2): hủy mọi phiên cũ, cấp phiên mới | TuanThanh05 | 26/11/2026 |
| `toMe(user)` | `service.js` | Dữ liệu trả về cho `GET /me` | TuanThanh05 | 26/11/2026 |
| `findUserForLogin(conn, email)` | `repo.js` | Lấy tài khoản theo email và khóa dòng | TuanThanh05 | 26/11/2026 |
| `findPasswordHashForUpdate(conn, userId)` | `repo.js` | Lấy mật khẩu băm và khóa dòng | TuanThanh05 | 26/11/2026 |
| `getRoleCodes(conn, userId)` | `repo.js` | Mã vai trò đang hiệu lực | TuanThanh05 | 26/11/2026 |
| `recordFailedLogin(conn, userId, opts)` | `repo.js` | Tăng số lần sai, đạt ngưỡng thì tạm khóa | TuanThanh05 | 26/11/2026 |
| `recordSuccessfulLogin(conn, userId)` | `repo.js` | Đặt lại bộ đếm sai, ghi thời điểm đăng nhập | TuanThanh05 | 26/11/2026 |
| `createSession(conn, opts)` | `repo.js` | Tạo phiên trong `login_sessions` | TuanThanh05 | 26/11/2026 |
| `revokeSession(conn, id, reason)` | `repo.js` | Thu hồi một phiên | TuanThanh05 | 26/11/2026 |
| `revokeAllSessions(conn, userId, reason)` | `repo.js` | Thu hồi mọi phiên của người dùng | TuanThanh05 | 26/11/2026 |
| `updatePassword(conn, userId, hash)` | `repo.js` | Lưu mật khẩu mới, bỏ cờ bắt buộc đổi | TuanThanh05 | 26/11/2026 |
| `loadAuthContext(userId, sessionId)` | `repo.js` | Nạp phiên + tài khoản + vai trò + quyền | TuanThanh05 | 26/11/2026 |
| `touchSession(sessionId)` | `repo.js` | Cập nhật thời điểm hoạt động cuối của phiên | TuanThanh05 | 26/11/2026 |
| `loginSchema`, `changePasswordSchema` | `schema.js` | Kiểm tra dữ liệu BM08, BM09 | TuanThanh05 | 26/11/2026 |

## Module Admin – `backend/src/modules/admin` (báo cáo 5.5, chức năng 2–6)

| Tên hàm | File | Làm gì | Người viết | Ngày |
|---|---|---|---|---|
| `listDepartments()` | `service.js` | Danh sách phòng ban kèm phòng cha, Trưởng phòng, số tài khoản hoạt động | TuanThanh05 | 26/11/2026 |
| `createDepartment(actor, body)` | `service.js` | Thêm phòng ban (BM20): mã duy nhất viết hoa, phòng cha đang hoạt động; mã `BGD` dành cho Ban Giám đốc | TuanThanh05 | 02/12/2026 |
| `requireMemberDepartment(conn, code)` | `service.js` | Phòng đang hoạt động cho tài khoản không phải Giám đốc; từ chối Ban Giám đốc | TuanThanh05 | 02/12/2026 |
| `boardDepartment(conn, audit)` | `service.js` | Lấy Ban Giám đốc, chưa có thì tạo và ghi nhật ký | TuanThanh05 | 02/12/2026 |
| `updateDepartment(actor, code, body)` | `service.js` | Sửa tên, phòng ban cha; chặn vòng lặp | TuanThanh05 | 26/11/2026 |
| `deactivateDepartment(actor, code)` | `service.js` | Ngừng hoạt động khi không còn tài khoản hoạt động | TuanThanh05 | 26/11/2026 |
| `activateDepartment(actor, code)` | `service.js` | Mở lại phòng ban đã ngừng hoạt động | TuanThanh05 | 26/11/2026 |
| `listUsers(query)` | `service.js` | Danh sách tài khoản có lọc, phân trang | TuanThanh05 | 26/11/2026 |
| `getUser(id)` | `service.js` | Chi tiết tài khoản | TuanThanh05 | 26/11/2026 |
| `createUser(actor, body)` | `service.js` | Tạo tài khoản với đúng một vai trò (BM21); Giám đốc tự vào Ban Giám đốc; trả mật khẩu tạm một lần, báo Giám đốc | TuanThanh05 | 02/12/2026 |
| `updateUser(actor, id, body)` | `service.js` | Sửa họ tên, phòng ban; Trưởng phòng phải đổi vai trò trước khi chuyển phòng; Giám đốc không chuyển phòng | TuanThanh05 | 02/12/2026 |
| `lockUser(actor, id)` | `service.js` | Khóa tài khoản, hủy mọi phiên; không khóa chính mình | TuanThanh05 | 26/11/2026 |
| `unlockUser(actor, id)` | `service.js` | Mở khóa; chặn nếu làm phòng có 2 Trưởng phòng hoặc có 2 Giám đốc | TuanThanh05 | 26/11/2026 |
| `resetUserPassword(actor, id)` | `service.js` | Đặt lại mật khẩu tạm, hủy phiên, thông báo cho người dùng | TuanThanh05 | 26/11/2026 |
| `setUserRoles(actor, id, body)` | `service.js` | Đổi sang vai trò mới (thu hồi vai trò cũ rồi gán), không đổi sang / từ Giám đốc; hủy phiên, nhật ký trước/sau, báo Giám đốc | TuanThanh05 | 02/12/2026 |
| `listSettings()` | `service.js` | Danh sách 11 tham số BM22 | TuanThanh05 | 26/11/2026 |
| `checkSettingValue(setting, value)` | `service.js` | Kiểm tra giá trị theo kiểu và khoảng cho phép (ngày tháng thật, hh:mm) | TuanThanh05 | 26/11/2026 |
| `updateSetting(actor, key, body)` | `service.js` | Sửa tham số, nhật ký giá trị cũ/mới, báo Giám đốc | TuanThanh05 | 26/11/2026 |
| `listDepartments`, `findDepartment`, `insertDepartment`, `updateDepartment`, `setDepartmentStatus`, `countActiveUsersInDepartment` | `repo.js` | Truy vấn bảng `departments` | TuanThanh05 | 26/11/2026 |
| `listUsers`, `getUser`, `lockUserRow`, `insertUser`, `updateUser`, `lockUser`, `unlockUser`, `resetPassword` | `repo.js` | Truy vấn bảng `users` | TuanThanh05 | 26/11/2026 |
| `getActiveRoleCodes`, `grantRole`, `revokeRole`, `otherActiveHolderExists` | `repo.js` | Truy vấn bảng `user_roles` (thu hồi bằng ghi dấu, không xóa) | TuanThanh05 | 26/11/2026 |
| `listSettings`, `findSettingForUpdate`, `updateSetting` | `repo.js` | Truy vấn bảng `system_settings` | TuanThanh05 | 26/11/2026 |
| Các schema | `schema.js` | Kiểm tra dữ liệu BM20, BM21, BM22 | TuanThanh05 | 26/11/2026 |

## Module Catalog – `backend/src/modules/catalog` (báo cáo 5.3, chức năng 4–5)

| Tên hàm | File | Làm gì | Người viết | Ngày |
|---|---|---|---|---|
| `listGroups(user, scope)` | `service.js` | Danh sách nhóm hồ sơ trong phạm vi kèm phòng, số loại, số nhãn hiệu lực | TuanThanh05 | 02/12/2026 |
| `createGroup(actor, user, body)` | `service.js` | Trưởng phòng thêm nhóm (BM14) cho phòng mình: mã duy nhất, không sửa được | TuanThanh05 | 02/12/2026 |
| `lockOwnGroup`, `lockOwnType`, `inScope`, `viewDepartment` | `service.js` | Khóa nhóm / loại của phòng mình (phòng khác coi như không có); tính phạm vi xem | TuanThanh05 | 02/12/2026 |
| `updateGroup(actor, code, body)` | `service.js` | Sửa tên, mô tả nhóm | TuanThanh05 | 26/11/2026 |
| `deactivateGroup(actor, code)` | `service.js` | Ngừng sử dụng nhóm khi không còn nhãn hiệu lực | TuanThanh05 | 26/11/2026 |
| `activateGroup(actor, code)` | `service.js` | Mở lại nhóm đã ngừng sử dụng | TuanThanh05 | 26/11/2026 |
| `listTypes(user, scope, query)` | `service.js` | Danh sách loại tài liệu trong phạm vi kèm nhãn đang áp dụng; lọc nhóm, trạng thái, dùng được | TuanThanh05 | 02/12/2026 |
| `getType(code)` | `service.js` | Chi tiết loại tài liệu | TuanThanh05 | 26/11/2026 |
| `createType(actor, body)` | `service.js` | Thêm loại (BM15) trong nhóm đang sử dụng; chưa có nhãn nên chưa dùng được | TuanThanh05 | 26/11/2026 |
| `updateType(actor, code, body)` | `service.js` | Sửa tên, mô tả loại; không đổi nhóm, không đổi nhãn trực tiếp | TuanThanh05 | 26/11/2026 |
| `deactivateType(actor, code)` | `service.js` | Ngừng sử dụng loại; hồ sơ cũ giữ nguyên | TuanThanh05 | 26/11/2026 |
| `activateType(actor, code)` | `service.js` | Mở lại loại (nhóm phải đang sử dụng) | TuanThanh05 | 26/11/2026 |
| `toType(row)` | `service.js` | Dữ liệu loại tài liệu trả về client, có cờ `usable` | TuanThanh05 | 26/11/2026 |
| `listGroups`, `findGroup`, `insertGroup`, `updateGroup`, `setGroupStatus`, `countActiveLabelsInGroup` | `repo.js` | Truy vấn bảng `record_groups` | TuanThanh05 | 26/11/2026 |
| `listTypes`, `getType`, `findType`, `insertType`, `updateType`, `setTypeStatus` | `repo.js` | Truy vấn bảng `document_types` | TuanThanh05 | 26/11/2026 |

## Module Labels – `backend/src/modules/labels` (báo cáo 5.3 chức năng 6–9, 5.4 chức năng 4–6, QT2)

| Tên hàm | File | Làm gì | Người viết | Ngày |
|---|---|---|---|---|
| `createProposal(actor, user, body)` | `service.js` | Trưởng phòng lập đề xuất Tạo mới / Sửa / Ngừng áp dụng (BM02) cho nhãn của phòng mình, lưu phiên bản Nháp | TuanThanh05 | 02/12/2026 |
| `updateProposal(actor, id, body)` | `service.js` | Sửa đề xuất Nháp/Bị từ chối, thay được danh sách loại tài liệu | TuanThanh05 | 26/11/2026 |
| `submitProposal(actor, id)` | `service.js` | Gửi Giám đốc: kiểm tra lại ràng buộc, Nháp → Chờ duyệt, báo Giám đốc | TuanThanh05 | 26/11/2026 |
| `withdrawProposal(actor, id)` | `service.js` | Rút đề xuất: Chờ duyệt → Nháp, báo Giám đốc | TuanThanh05 | 26/11/2026 |
| `approveProposal(actor, id)` | `service.js` | Phê duyệt: bản mới hiệu lực, bản cũ ngừng áp dụng, gắn loại theo bản mới, loại bị bỏ ra mất nhãn | TuanThanh05 | 26/11/2026 |
| `rejectProposal(actor, id, body)` | `service.js` | Từ chối có lý do 10–500 ký tự, báo người lập | TuanThanh05 | 26/11/2026 |
| `getVersion(user, scope, id)` | `service.js` | Chi tiết phiên bản trong phạm vi kèm so sánh với bản hiệu lực và cảnh báo rút ngắn | TuanThanh05 | 02/12/2026 |
| `listLabels(user, scope)` | `service.js` | Danh sách nhãn trong phạm vi, phiên bản hiệu lực, loại đang gắn, đề xuất đang mở | TuanThanh05 | 02/12/2026 |
| `getLabelHistory(user, scope, code)` | `service.js` | Mọi phiên bản của nhãn trong phạm vi kèm số hồ sơ đang gắn | TuanThanh05 | 02/12/2026 |
| `compareVersions(user, scope, code, query)` | `service.js` | So sánh hai phiên bản bất kỳ theo từng trường | TuanThanh05 | 02/12/2026 |
| `listProposals(user, scope, query)` | `service.js` | Danh sách đề xuất trong phạm vi theo trạng thái | TuanThanh05 | 02/12/2026 |
| `checkRules(data)` | `service.js` | Kiểm tra luật BM02 phần B: T 1–100, mốc tính, N 1–365, tên sự kiện | TuanThanh05 | 26/11/2026 |
| `diffVersions(old, oldTypes, new, newTypes)` | `service.js` | Liệt kê trường khác nhau giữa hai phiên bản | TuanThanh05 | 26/11/2026 |
| `shorteningWarnings(...)` | `service.js` | Cảnh báo rút ngắn: T ngắn hơn, đổi mốc tính, kéo loại từ nhãn dài hơn; kèm số hồ sơ ảnh hưởng | TuanThanh05 | 26/11/2026 |
| `checkTypes(...)`, `revalidate(...)` | `service.js` | Kiểm tra loại tài liệu áp dụng; kiểm tra lại toàn bộ ràng buộc trước khi gửi/duyệt | TuanThanh05 | 26/11/2026 |
| `findLabel`, `insertLabel`, `renameLabel` | `repo.js` | Truy vấn bảng `retention_labels` | TuanThanh05 | 26/11/2026 |
| `getActiveVersion`, `getOpenVersion`, `nextVersionNo`, `insertVersion`, `getVersion`, `getVersionByNo`, `updateVersionFields`, `setVersionStatus`, `listVersionsOfLabel`, `listVersionsByStatus`, `listLabels` | `repo.js` | Truy vấn bảng `label_versions` | TuanThanh05 | 26/11/2026 |
| `getVersionTypes`, `addVersionTypes`, `removeVersionTypes`, `typesInOtherOpenProposals` | `repo.js` | Truy vấn bảng `label_version_document_types` (chỉ bỏ loại khi Nháp) | TuanThanh05 | 26/11/2026 |
| `findTypesByCodes`, `countTypesInUse`, `pointTypesToVersion`, `detachTypesFromVersion`, `currentVersionsOfTypes`, `countStoredRecordsOfTypes` | `repo.js` | Gắn/bỏ nhãn của loại tài liệu, đếm hồ sơ bị ảnh hưởng | TuanThanh05 | 26/11/2026 |

## Module Records – `backend/src/modules/records` (báo cáo 5.1 chức năng 4–13, 5.2 chức năng 4–8, 5.3 chức năng 3; BM01, BM06, BM07, BM11)

| Tên hàm | File | Làm gì | Người viết | Ngày |
|---|---|---|---|---|
| `addYears(date, n)` | `retention.js` | Cộng năm theo lịch, 29/02 sang năm không nhuận lấy 28/02 | TuanThanh05 | 26/11/2026 |
| `fiscalYearEndFor(date, dd/mm)` | `retention.js` | Ngày kết thúc năm tài chính chứa ngày tài liệu | TuanThanh05 | 26/11/2026 |
| `computeExpiry(label, dates)` | `retention.js` | Tính mốc và ngày hết hạn: ngày lưu trữ / cuối năm tài chính / kết thúc sự kiện; Vĩnh viễn; Chưa xác định | TuanThanh05 | 26/11/2026 |
| `previewExpiry(query)` | `service.js` | Xem trước hạn lưu trữ dự kiến khi điền BM01 | TuanThanh05 | 26/11/2026 |
| `createRecord(actor, user, body)` | `service.js` | Tạo hồ sơ Đang sử dụng, sinh mã HS-; nhật ký không ghi tiêu đề | TuanThanh05 | 26/11/2026 |
| `updateRecord(actor, user, scope, code, body)` | `service.js` | Sửa hồ sơ (chỉ người tạo, khi Đang sử dụng); nhật ký trước/sau | TuanThanh05 | 26/11/2026 |
| `cancelRecord(actor, user, scope, code, body)` | `service.js` | Hủy bỏ hồ sơ tạo nhầm chưa từng gửi lưu trữ: xóa khóa mọi phiên bản, Đã hủy bỏ, xóa bản mã | TuanThanh05 | 01/12/2026 |
| `purgeBlobs(versions)` | `service.js` | Xóa bản mã đã mất khóa khỏi kho, đánh dấu `is_purged` | TuanThanh05 | 26/11/2026 |
| `getRecord(actor, user, scope, code)` | `service.js` | Chi tiết hồ sơ (ghi nhật ký lượt xem) | TuanThanh05 | 26/11/2026 |
| `loadDetail(conn, code)` | `service.js` | Gộp khai báo, nhãn, hạn lưu trữ, file + phiên bản, lịch sử xử lý | TuanThanh05 | 26/11/2026 |
| `uploadFile(actor, user, scope, code, file, opts)` | `service.js` | Tải file / phiên bản mới: nhận diện theo nội dung, đối chiếu đuôi, mã hóa, ghi kho rồi CSDL | TuanThanh05 | 26/11/2026 |
| `removeFile(actor, user, scope, code, fileId)` | `service.js` | Gỡ file khỏi danh sách đang dùng, giữ lịch sử | TuanThanh05 | 26/11/2026 |
| `getFileContent(actor, user, scope, code, fileId, query)` | `service.js` | Xem/tải file: giải mã, kiểm tra toàn vẹn; sai thì nhật ký + cảnh báo Quản trị, Giám đốc | TuanThanh05 | 26/11/2026 |
| `detectFormat(buf, name)`, `cleanFileName(name)` | `service.js` | Nhận diện PDF/DOCX/XLSX/JPG/PNG theo magic bytes; làm sạch tên file (UTF-8, bỏ đường dẫn) | TuanThanh05 | 26/11/2026 |
| `inScope`, `requireVisible`, `requireEditable`, `requireUsableType`, `checkDates` | `service.js` | Kiểm tra phạm vi dữ liệu, quyền sửa, loại tài liệu dùng được, ràng buộc ngày BM01 | TuanThanh05 | 26/11/2026 |
| `insertRecord`, `findRecord`, `getRecordDetail`, `updateRecord`, `cancelRecord`, `recordHistory` | `repo.js` | Truy vấn bảng `records` và lịch sử trong `audit_logs` | TuanThanh05 | 26/11/2026 |
| `insertFile`, `findFile`, `deactivateFile`, `countActiveFiles`, `listFiles` | `repo.js` | Truy vấn bảng `files` | TuanThanh05 | 26/11/2026 |
| `insertFileVersion`, `findFileVersion`, `nextFileVersionNo`, `destroyKeysOfRecord`, `markPurged` | `repo.js` | Truy vấn bảng `file_versions`; xóa khóa (hủy bằng mật mã) | TuanThanh05 | 26/11/2026 |
| `searchRecords` | `service.js` | Tra cứu hồ sơ theo BM07 trong phạm vi được xem, 20 dòng/trang | TuanThanh05 | 26/11/2026 |
| `loadRecordDetail` | `service.js` | Gộp chi tiết hồ sơ (dùng chung cho xem chi tiết và quy trình lưu trữ) | TuanThanh05 | 26/11/2026 |
| `submitRecord`, `withdrawRecord` | `workflow.js` | Gửi / rút yêu cầu lưu trữ; báo người duyệt (5.1 CN8, CN9) | TuanThanh05 | 26/11/2026 |
| `approveRecord` | `workflow.js` | Duyệt lưu trữ: gắn phiên bản nhãn, tính hạn chính thức (5.2 CN5–6, 5.3 CN3) | TuanThanh05 | 26/11/2026 |
| `rejectRecord` | `workflow.js` | Từ chối lưu trữ kèm lý do, trả hồ sơ về Đang sử dụng (5.2 CN7) | TuanThanh05 | 26/11/2026 |
| `listApprovals` | `workflow.js` | Hàng chờ duyệt của người đang đăng nhập: Trưởng phòng (hồ sơ, gia hạn); Giám đốc (hồ sơ của Trưởng phòng, đề xuất nhãn, đợt chờ phê duyệt, đợt chờ hủy) | TuanThanh05 | 02/12/2026 |
| `markRecordEnded` | `workflow.js` | Đánh dấu hết hiệu lực; nhãn theo sự kiện thì tính hạn (5.2 CN8, BM11) | TuanThanh05 | 26/11/2026 |
| `approverMode`, `notifyApprovers`, `requireApprover` | `workflow.js` | Xác định người duyệt tại thời điểm thao tác; báo người duyệt hoặc Quản trị hệ thống | TuanThanh05 | 26/11/2026 |
| `creatorIsDepartmentHead`, `departmentHeadOf` | `repo.js` | Người tạo có đang là Trưởng phòng; Trưởng phòng hiện tại của phòng | TuanThanh05 | 26/11/2026 |
| `setRecordStatus`, `markEnded` | `repo.js` | Chuyển trạng thái hồ sơ; ghi hết hiệu lực nghiệp vụ | TuanThanh05 | 26/11/2026 |
| `listPendingApprovals`, `searchRecords` | `repo.js` | Truy vấn hàng chờ duyệt; truy vấn tra cứu có lọc, sắp xếp, phân trang | TuanThanh05 | 26/11/2026 |
| `departmentHeads` | `core/notify.js` | Trưởng phòng đang hoạt động của các phòng ban | TuanThanh05 | 26/11/2026 |
| `notifyDepartmentHead` | `core/notify.js` | Báo Trưởng phòng; phòng chưa có Trưởng phòng thì báo Quản trị hệ thống | TuanThanh05 | 26/11/2026 |
| `timeVN`, `formatDateVN` | `core/time.js` | Giờ:phút theo giờ VN; đổi ngày sang dd/mm/yyyy | TuanThanh05 | 26/11/2026 |
| `uploadSingle(field, { optional })` | `middlewares/upload.js` | Thêm chế độ không bắt buộc file, nhận kèm trường văn bản (form phong tỏa) | TuanThanh05 | 26/11/2026 |
| `diffYMD`, `daysBetween` | `modules/records/retention.js` | Khoảng cách năm/tháng/ngày (BM03); số ngày giữa hai ngày | TuanThanh05 | 26/11/2026 |
| `listPendingExtensions` | `modules/records/repo.js` | Đề xuất gia hạn chờ Trưởng phòng duyệt cho hàng chờ duyệt | TuanThanh05 | 26/11/2026 |
| `listJobRuns`, `runJobNow` | `modules/admin/service.js` | Lịch sử chạy tác vụ; Quản trị viên chạy tay tác vụ | TuanThanh05 | 26/11/2026 |

## Tác vụ định kỳ – `backend/src/jobs` (báo cáo QT3.1 nhánh B)

| Tên hàm | File | Làm gì | Người viết | Ngày |
|---|---|---|---|---|
| `runJob` | `runner.js` | Chạy tác vụ có khóa `GET_LOCK`, ghi `job_runs` (SUCCESS / PARTIAL / FAILED / SKIPPED) | TuanThanh05 | 26/11/2026 |
| `runExpiryScan` | `expiryScan.js` | Quét hạn: đến hạn → Hết hạn, còn ≤ N ngày → cảnh báo một lần, báo tổng hợp cho Trưởng phòng từng phòng | TuanThanh05 | 02/12/2026 |
| `dueRecords`, `warnRecords`, `eachRecord` | `expiryScan.js` | Lấy hồ sơ đến hạn / cần cảnh báo; xử lý từng hồ sơ trong giao dịch riêng | TuanThanh05 | 26/11/2026 |
| `tick`, `startScheduler` | `scheduler.js` | Mỗi phút: qua giờ `JOB_RUN_TIME` mà hôm nay chưa chạy thì chạy (chạy bù); từ 23:55 neo nhật ký nếu hôm nay chưa neo | TuanThanh05 | 26/11/2026 |
| `runAuditAnchor`, `appendLine` | `auditAnchor.js` | Ghi điểm neo (seq, hash) của đầu chuỗi hoặc giá trị vừa kiểm tra vào `ANCHOR_DIR/audit-anchors.log` (chỉ ghi thêm, ép xuống đĩa), ghi nhật ký `AUDIT_ANCHOR` | TuanThanh05 | 01/12/2026 |
| `readAnchors` | `auditAnchor.js` | Đọc tệp neo; dòng hỏng đánh dấu `invalid` để báo khi đối chiếu | TuanThanh05 | 01/12/2026 |

## Module Retention – `backend/src/modules/retention` (báo cáo 5.2 CN9, 5.3 CN10–11)

| Tên hàm | File | Làm gì | Người viết | Ngày |
|---|---|---|---|---|
| `expiryAlerts` | `service.js` | Cảnh báo hạn của phòng: sắp hết hạn, đã hết hạn, chưa xác định | TuanThanh05 | 26/11/2026 |
| `listExpired` | `service.js` | Rà soát hồ sơ Hết hạn của phòng: số ngày quá hạn, phong tỏa, gia hạn chờ, lý do bị rút | TuanThanh05 | 02/12/2026 |
| `setEligibility`, `eligibilityProblem` | `service.js` | Đánh / bỏ dấu đủ điều kiện hủy nhiều hồ sơ; có hồ sơ sai thì không đổi hồ sơ nào | TuanThanh05 | 26/11/2026 |
| `alertRows`, `expiredRows`, `lockForEligibility`, `setEligible` | `repo.js` | Truy vấn và cập nhật cho các chức năng trên | TuanThanh05 | 26/11/2026 |

## Module Extensions – `backend/src/modules/extensions` (báo cáo 5.1 CN14, 5.2 CN10–11, 5.3 CN12; BM03)

| Tên hàm | File | Làm gì | Người viết | Ngày |
|---|---|---|---|---|
| `createExtension` | `service.js` | Nhân viên lập đề xuất gia hạn: kiểm tra trạng thái, đợt hủy, đề xuất trùng, giới hạn ngày | TuanThanh05 | 26/11/2026 |
| `approveExtension` | `service.js` | Trưởng phòng duyệt: hồ sơ Hết hạn → Lưu trữ với hạn mới, xóa dấu đã cảnh báo | TuanThanh05 | 26/11/2026 |
| `rejectExtension` | `service.js` | Trưởng phòng từ chối kèm lý do; báo người đề xuất | TuanThanh05 | 02/12/2026 |
| `listExtensions`, `getExtension` | `service.js` | Theo dõi đề xuất gia hạn theo phạm vi | TuanThanh05 | 26/11/2026 |
| `lockForReview`, `toDto` | `service.js` | Kiểm tra người duyệt; dạng trả về BM03 | TuanThanh05 | 26/11/2026 |
| `findExtension`, `recordBlockers`, `insertExtension`, `reviewExtension`, `applyExtension`, `listExtensions` | `repo.js` | Truy vấn bảng `extension_requests` và cập nhật hồ sơ khi duyệt | TuanThanh05 | 26/11/2026 |

## Module Holds – `backend/src/modules/holds` (báo cáo 5.4 CN11–13; BM04)

| Tên hàm | File | Làm gì | Người viết | Ngày |
|---|---|---|---|---|
| `placeHold` | `service.js` | Giám đốc đặt phong tỏa nhiều hồ sơ, kèm tệp căn cứ mã hóa (tùy chọn) | TuanThanh05 | 26/11/2026 |
| `releaseHold` | `service.js` | Gỡ phong tỏa theo cả lệnh hoặc từng hồ sơ | TuanThanh05 | 26/11/2026 |
| `getHold`, `listHolds` | `service.js` | Chi tiết, tra cứu lệnh phong tỏa; đánh dấu lệnh quá ngày dự kiến gỡ | TuanThanh05 | 26/11/2026 |
| `getEvidence` | `service.js` | Giải mã, kiểm tra toàn vẹn và trả tệp căn cứ | TuanThanh05 | 26/11/2026 |
| `notifyHoldChange` | `service.js` | Báo Trưởng phòng các phòng liên quan | TuanThanh05 | 02/12/2026 |
| `insertHold`, `lockRecords`, `addHoldRecords`, `findHold`, `holdRecords`, `releaseHoldRecord`, `listHolds` | `repo.js` | Truy vấn bảng `legal_holds`, `legal_hold_records` | TuanThanh05 | 26/11/2026 |

## Module Notifications – `backend/src/modules/notifications` (báo cáo 5.1 CN3)

| Tên hàm | File | Làm gì | Người viết | Ngày |
|---|---|---|---|---|
| `listNotifications`, `unreadCount` | `service.js` | Thông báo của tôi, số chưa đọc | TuanThanh05 | 26/11/2026 |
| `markRead`, `markAllRead` | `service.js` | Đánh dấu đã đọc một / tất cả | TuanThanh05 | 26/11/2026 |

## Module Disposals – `backend/src/modules/disposals` (báo cáo 5.2 CN12–15, 5.3 CN13–16, 5.4 CN7–11; BM05, BM12, BM17)

| Tên hàm | File | Làm gì | Người viết | Ngày |
|---|---|---|---|---|
| `createBatch` | `service.js` | Trưởng phòng lập đợt Nháp cho phòng mình; kiểm tra từng hồ sơ | TuanThanh05 | 02/12/2026 |
| `updateBatch` | `service.js` | Sửa đợt Nháp: lý do, thêm / bớt hồ sơ (bớt = rút kèm lý do) | TuanThanh05 | 26/11/2026 |
| `cancelBatch` | `service.js` | Hủy bỏ đợt Nháp; hồ sơ giữ Hết hạn và dấu hủy | TuanThanh05 | 26/11/2026 |
| `submitBatch` | `service.js` | Gửi đợt cho Giám đốc: kiểm tra lại, hồ sơ sang Chờ duyệt hủy, báo Giám đốc | TuanThanh05 | 02/12/2026 |
| `returnBatch` | `service.js` | Giám đốc trả lại đợt về Nháp kèm lý do | TuanThanh05 | 02/12/2026 |
| `approveBatch` | `service.js` | Giám đốc phê duyệt; thời điểm hủy = lúc duyệt + `DISPOSAL_WAIT_DAYS` | TuanThanh05 | 02/12/2026 |
| `notifyCreatorAndHead` | `service.js`, `jobs/disposalExecution.js` | Báo người lập đợt và Trưởng phòng hiện tại của phòng, không gửi trùng | TuanThanh05 | 02/12/2026 |
| `revokeBatch` | `service.js` | Thu hồi quyết định hủy khi chưa bắt đầu hủy (BM17) | TuanThanh05 | 26/11/2026 |
| `backToDraft` | `service.js` | Đưa đợt về Nháp: hồ sơ về Hết hạn, xóa kết quả phê duyệt cũ | TuanThanh05 | 02/12/2026 |
| `withdrawForHold` | `service.js` | Rút hồ sơ vừa bị phong tỏa khỏi đợt; đợt hết hồ sơ thì về Nháp | TuanThanh05 | 26/11/2026 |
| `listBatches`, `getBatch`, `detail`, `summary` | `service.js` | Theo dõi đợt; chi tiết gồm danh mục, hồ sơ bị loại / rút, lịch sử | TuanThanh05 | 26/11/2026 |
| `lockOwnDraft`, `lockDirector`, `checkEntries`, `entryProblem` | `service.js` | Khóa đợt và kiểm tra quyền, tách biệt nhiệm vụ, điều kiện vào đợt | TuanThanh05 | 02/12/2026 |
| `findBatch`, `batchItems`, `lockCandidates`, `insertBatch`, `includeRecords`, `updateBatch` | `repo.js` | Truy vấn bảng `disposal_batches`, `disposal_batch_records` | TuanThanh05 | 26/11/2026 |
| `setItemStatus`, `setRecordsStatus` | `repo.js` | Rút hồ sơ khỏi đợt kèm lý do; đổi trạng thái hồ sơ | TuanThanh05 | 02/12/2026 |
| `listBatches`, `batchHistory`, `openBatchesOf` | `repo.js` | Danh sách đợt, lịch sử từ nhật ký, đợt đang chứa hồ sơ | TuanThanh05 | 02/12/2026 |
| `renderPdf` | `core/pdf.js` | Dựng PDF bằng pdfmake (phông Roboto tiếng Việt, chặn tải URL ngoài) | TuanThanh05 | 26/11/2026 |
| `formatDateTimeVN` | `core/time.js` | Đổi thời điểm UTC sang dd/mm/yyyy HH:MM giờ Việt Nam | TuanThanh05 | 26/11/2026 |
| `directorQueue` | `modules/disposals/repo.js` | Hàng chờ của Giám đốc: đề xuất nhãn, đợt chờ phê duyệt, đợt đang chờ hủy | TuanThanh05 | 02/12/2026 |
| `runDisposalExecution`, `hasDueBatches` | `jobs/disposalExecution.js` | Thực hiện hủy các đợt đến giờ hẹn; có đợt đến giờ không | TuanThanh05 | 26/11/2026 |
| `processBatch` | `jobs/disposalExecution.js` | Kiểm tra lần cuối → hủy từng hồ sơ → lập biên bản, hoàn tất đợt | TuanThanh05 | 26/11/2026 |
| `disposeRecord` | `jobs/disposalExecution.js` | Xóa khóa mọi phiên bản, che tiêu đề nếu có dữ liệu cá nhân, chuyển Đã hủy | TuanThanh05 | 26/11/2026 |
| `withdrawItem`, `finalCheck`, `includedItems` | `jobs/disposalExecution.js` | Rút hồ sơ không đạt kiểm tra lần cuối; điều kiện kiểm tra | TuanThanh05 | 26/11/2026 |
| `recordFailure`, `sweepPurge` | `jobs/disposalExecution.js` | Ghi lỗi để thử lại, từ lần 3 báo Quản trị hệ thống và Trưởng phòng; xóa nốt bản mã còn sót | TuanThanh05 | 02/12/2026 |
| `failedRecently` | `jobs/scheduler.js` | Lần thực hiện hủy trong 15 phút gần nhất có lỗi không (tránh thử lại liên tục) | TuanThanh05 | 26/11/2026 |

## Module Certificates – `backend/src/modules/certificates` (báo cáo QT4.2, 5.3 CN18; BM16)

| Tên hàm | File | Làm gì | Người viết | Ngày |
|---|---|---|---|---|
| `buildSnapshot` | `document.js` | Chụp nội dung BM16: đợt, người duyệt, danh mục đã hủy, hồ sơ bị rút khi kiểm tra lần cuối | TuanThanh05 | 26/11/2026 |
| `certificateDocument`, `snapshotHash` | `document.js` | Bố cục PDF biên bản; mã băm nội dung in ở chân trang | TuanThanh05 | 26/11/2026 |
| `issueCertificate`, `discardCertificateFile` | `service.js` | Cấp số BB-, sinh PDF, lưu file và mã băm; xóa file khi giao dịch hủy | TuanThanh05 | 26/11/2026 |
| `certificateOf`, `downloadCertificate` | `service.js` | Thông tin biên bản của đợt; tải biên bản trong phạm vi có kiểm tra lại SHA-256 | TuanThanh05 | 02/12/2026 |

## Module Audit – `backend/src/modules/audit` (báo cáo 5.4 CN14–15; BM18, BM19)

| Tên hàm | File | Làm gì | Người viết | Ngày |
|---|---|---|---|---|
| `listLogs` | `service.js` | Tra cứu nhật ký chỉ đọc, mặc định 7 ngày, 50 dòng/trang; ghi nhật ký lượt xem | TuanThanh05 | 26/11/2026 |
| `verifyChain` | `service.js` | Kiểm tra toàn vẹn; ra INTACT đến đầu chuỗi thì neo ngay giá trị vừa kiểm tra | TuanThanh05 | 01/12/2026 |
| `checkChain` | `service.js` | Gọi `sp_verify_audit_chain`, lưu `integrity_checks`, cảnh báo khi sai lệch | TuanThanh05 | 26/11/2026 |
| `listChecks` | `service.js` | Lịch sử các lần kiểm tra toàn vẹn | TuanThanh05 | 26/11/2026 |
| `listAnchors` | `service.js` | Danh sách điểm neo trong tệp neo, mới nhất trước (50 dòng) | TuanThanh05 | 01/12/2026 |
| `verifyAnchors` | `service.js` | Đối chiếu từng điểm neo với mã băm hiện tại tại đúng seq; lệch / mất bản ghi / dòng hỏng thì TAMPERED và cảnh báo | TuanThanh05 | 01/12/2026 |
| `anchorFileForDownload` | `service.js` | Ghi nhật ký lượt tải tệp neo, trả đường dẫn tệp | TuanThanh05 | 01/12/2026 |
| `exportTable`, `sendExport` | `core/exporter.js` | Xuất bảng ra XLSX (exceljs) hoặc PDF (pdfmake); gửi file tải về | TuanThanh05 | 26/11/2026 |
| `RECORD_STATUS_VN`, `VALIDITY_VN`, `BATCH_STATUS_VN` | `core/labels.js` | Tên tiếng Việt của mã trạng thái | TuanThanh05 | 26/11/2026 |
| `exportRecords` | `modules/records/service.js` | Xuất kết quả tra cứu hồ sơ (tối đa 5.000 dòng), ghi nhật ký | TuanThanh05 | 26/11/2026 |
| `exportBatch` | `modules/disposals/service.js` | Xuất danh mục đề nghị hủy BM05 của một đợt trong phạm vi | TuanThanh05 | 02/12/2026 |
| `listBackups` | `modules/admin/service.js` | Danh sách bản sao lưu và lần sao lưu gần nhất | TuanThanh05 | 26/11/2026 |
| `runBackup`, `listBackups` | `jobs/backup.js` | Sao lưu CSDL + kho file, mã hóa, xóa bản quá hạn; liệt kê bản sao lưu | TuanThanh05 | 26/11/2026 |
| `dumpDatabase`, `storageEntries`, `archiveStream`, `pruneOld` | `jobs/backup.js` | mysqldump bằng tài khoản chỉ đọc; gom file kho; đóng gói; xóa bản cũ | TuanThanh05 | 26/11/2026 |
| `buildOpenApi`, `operation`, `collect`, `jsonSchema` | `docs/openapi.js` | Sinh OpenAPI 3.1 từ route Express và schema zod | TuanThanh05 | 26/11/2026 |
| `mountApiDocs` | `docs/swagger.js` | Mở Swagger UI `/api/docs` khi không chạy production | TuanThanh05 | 26/11/2026 |
| `summary`, `recordMetrics` | `modules/reports/service.js` | Thống kê BM13 theo phòng hoặc toàn doanh nghiệp | TuanThanh05 | 26/11/2026 |

## Script – `backend/scripts`

| Tên hàm | File | Làm gì | Người viết | Ngày |
|---|---|---|---|---|
| `main()` | `init-admin.js` | Tạo phòng ban, Quản trị viên đầu tiên, ghi nhật ký; in mật khẩu tạm một lần | TuanThanh05 | 26/11/2026 |
| `main()` | `restore-backup.js` | Kiểm tra toàn vẹn rồi giải mã, bung bản sao lưu ra thư mục trống | TuanThanh05 | 26/11/2026 |
| `main()` | `export-openapi.js` | Ghi tài liệu OpenAPI ra docs/openapi.json | TuanThanh05 | 26/11/2026 |

## Frontend – `frontend/src` (kế hoạch: `docs/frontend/ke-hoach-frontend.md`)

Cột **File** tính từ `frontend/src/`, ví dụ `api/client.js`, `pages/records/RecordList.jsx`. Ghi cả component lẫn hàm tiện ích, hook tự viết.

| Tên hàm / component | File | Làm gì | Người viết | Ngày |
|---|---|---|---|---|
| `login` | `api/auth.js` | Đăng nhập bằng email và mật khẩu | TuanThanh05 | 01/12/2026 |
| `logout` | `api/auth.js` | Thu hồi phiên đăng nhập hiện tại | TuanThanh05 | 01/12/2026 |
| `getMe` | `api/auth.js` | Lấy thông tin và quyền của người đang đăng nhập | TuanThanh05 | 01/12/2026 |
| `changePassword` | `api/auth.js` | Đổi mật khẩu của tài khoản hiện tại | TuanThanh05 | 01/12/2026 |
| `ApiError` | `api/client.js` | Giữ các trường lỗi mà máy chủ gửi cho giao diện | TuanThanh05 | 01/12/2026 |
| `rejectResponse` | `api/client.js` | Đọc cả lỗi tải file và thông báo cho ứng dụng khi phiên thay đổi | TuanThanh05 | 01/12/2026 |
| `downloadFile` | `api/download.js` | Tải file theo tên UTF-8 hoặc tên thường do máy chủ cung cấp | TuanThanh05 | 02/12/2026 |
| `listNotifications` | `api/notifications.js` | Lấy một trang thông báo của tài khoản | TuanThanh05 | 01/12/2026 |
| `getUnreadCount` | `api/notifications.js` | Lấy số thông báo chưa đọc | TuanThanh05 | 01/12/2026 |
| `markRead` | `api/notifications.js` | Đánh dấu một thông báo đã đọc | TuanThanh05 | 01/12/2026 |
| `markAllRead` | `api/notifications.js` | Đánh dấu toàn bộ thông báo đã đọc | TuanThanh05 | 01/12/2026 |
| `retryQuery` | `app/queryClient.js` | Thử lại một lần khi mất mạng hoặc lỗi phía máy chủ | TuanThanh05 | 01/12/2026 |
| `Home` | `app/router.jsx` | Chọn mục đầu tiên mà tài khoản có quyền truy cập | TuanThanh05 | 01/12/2026 |
| `useAuth` | `auth/AuthProvider.jsx` | Đọc tài khoản và các phép kiểm tra quyền dùng chung | TuanThanh05 | 01/12/2026 |
| `clearSession` | `auth/AuthProvider.jsx` | Đóng phiên cho các trang đang mở và dọn toàn bộ dữ liệu riêng | TuanThanh05 | 01/12/2026 |
| `AuthProvider` | `auth/AuthProvider.jsx` | Theo dõi phiên, xóa dữ liệu riêng khi đăng xuất và cung cấp quyền cho các trang | TuanThanh05 | 01/12/2026 |
| `onSuccess` | `auth/AuthProvider.jsx` | Xóa dữ liệu tài khoản trước khi quay về trang đăng nhập | TuanThanh05 | 01/12/2026 |
| `expireSession` | `auth/AuthProvider.jsx` | Giữ địa chỉ đang xem để quay lại sau khi đăng nhập | TuanThanh05 | 01/12/2026 |
| `requirePassword` | `auth/AuthProvider.jsx` | Chặn các trang nghiệp vụ ngay khi máy chủ yêu cầu đổi mật khẩu | TuanThanh05 | 01/12/2026 |
| `checkSession` | `auth/AuthProvider.jsx` | Kiểm tra cookie khi tương tác kể cả trên các trang chờ chưa gọi API | TuanThanh05 | 01/12/2026 |
| `scopeOf` | `auth/AuthProvider.jsx` | Trả về phạm vi được cấp cho một mã quyền | TuanThanh05 | 01/12/2026 |
| `can` | `auth/AuthProvider.jsx` | Kiểm tra một quyền của tài khoản | TuanThanh05 | 01/12/2026 |
| `canAny` | `auth/AuthProvider.jsx` | Kiểm tra xem tài khoản có ít nhất một quyền trong nhóm | TuanThanh05 | 01/12/2026 |
| `refreshMe` | `auth/AuthProvider.jsx` | Nạp lại thông tin tài khoản sau khi xác thực thành công | TuanThanh05 | 01/12/2026 |
| `RequirePermission` | `auth/RequirePermission.jsx` | Kiểm tra đăng nhập, yêu cầu đổi mật khẩu và quyền trước khi hiển thị trang | TuanThanh05 | 01/12/2026 |
| `EmptyState` | `components/EmptyState.jsx` | Hiển thị lời giải thích khi danh sách chưa có dữ liệu | TuanThanh05 | 01/12/2026 |
| `MonoText` | `components/MonoText.jsx` | Hiển thị mã đủ hoặc rút gọn, sao chép bằng nút tùy chọn hoặc mở liên kết | TuanThanh05 | 02/12/2026 |
| `copyText` | `components/MonoText.jsx` | Sao chép toàn bộ mã và thông báo kết quả | TuanThanh05 | 01/12/2026 |
| `NotificationBell` | `components/NotificationBell.jsx` | Hiển thị chuông, phân trang thông báo và mở đối tượng sau khi đánh dấu đã đọc | TuanThanh05 | 01/12/2026 |
| `onSuccess` | `components/NotificationBell.jsx` | Cập nhật số chưa đọc và mở trang liên quan tới thông báo | TuanThanh05 | 01/12/2026 |
| `PageHeader` | `components/PageHeader.jsx` | Hiển thị tiêu đề trang, mô tả và nhóm nút thao tác | TuanThanh05 | 01/12/2026 |
| `StatusTag` | `components/StatusTag.jsx` | Hiển thị nhãn trạng thái với màu và dấu nhận diện thành công | TuanThanh05 | 01/12/2026 |
| `TerminalPanel` | `components/TerminalPanel.jsx` | Trình bày kết quả kiểm tra trên nền tối với phông chữ đơn cách | TuanThanh05 | 01/12/2026 |
| `AppLayout` | `layouts/AppLayout.jsx` | Hiển thị đầu trang, tài khoản và thanh điều hướng theo quyền hiện hành | TuanThanh05 | 01/12/2026 |
| `ChangePassword` | `pages/auth/ChangePassword.jsx` | Hiển thị biểu mẫu đổi mật khẩu và kiểm tra các ràng buộc của tài khoản | TuanThanh05 | 01/12/2026 |
| `submitPassword` | `pages/auth/ChangePassword.jsx` | Cập nhật mật khẩu và làm mới phiên trước khi vào ứng dụng | TuanThanh05 | 01/12/2026 |
| `validatePassword` | `pages/auth/ChangePassword.jsx` | Kiểm tra mật khẩu mới với email và mật khẩu hiện tại | TuanThanh05 | 01/12/2026 |
| `validateConfirmation` | `pages/auth/ChangePassword.jsx` | Kiểm tra xác nhận có khớp mật khẩu mới | TuanThanh05 | 01/12/2026 |
| `returnPath` | `pages/auth/Login.jsx` | Chọn đường dẫn nội bộ để trở về sau khi đăng nhập | TuanThanh05 | 01/12/2026 |
| `Login` | `pages/auth/Login.jsx` | Hiển thị biểu mẫu đăng nhập và mở đúng trang sau khi xác thực | TuanThanh05 | 01/12/2026 |
| `submitLogin` | `pages/auth/Login.jsx` | Tạo phiên rồi đọc lại quyền và trạng thái mật khẩu | TuanThanh05 | 01/12/2026 |
| `useAuthForm` | `pages/auth/useAuthForm.js` | Gắn lỗi xác thực của máy chủ vào đúng ô nhập và giữ lỗi chung dưới form | TuanThanh05 | 01/12/2026 |
| `onError` | `pages/auth/useAuthForm.js` | Tô đỏ các trường được máy chủ trả về trong lỗi 422 | TuanThanh05 | 01/12/2026 |
| `formatDate` | `utils/format.js` | Đảo thứ tự ngày theo lịch, giữ nguyên ngày của tài liệu | TuanThanh05 | 01/12/2026 |
| `formatDateTime` | `utils/format.js` | Hiển thị thời điểm theo giờ Việt Nam | TuanThanh05 | 01/12/2026 |
| `formatBytes` | `utils/format.js` | Hiển thị dung lượng theo đơn vị phù hợp | TuanThanh05 | 01/12/2026 |
| `fromNow` | `utils/format.js` | Hiển thị thời gian tương đối của thông báo | TuanThanh05 | 01/12/2026 |
| `toneOf` | `utils/labels.js` | Tra tông màu của mã trạng thái theo quy ước giao diện | TuanThanh05 | 01/12/2026 |
| `listGroups` | `api/catalog.js` | Lấy danh sách nhóm để lọc hồ sơ | TuanThanh05 | 01/12/2026 |
| `listDocumentTypes` | `api/catalog.js` | Lấy loại tài liệu theo nhóm hoặc điều kiện dùng được | TuanThanh05 | 01/12/2026 |
| `recordPath` | `api/records.js` | Tạo đường dẫn API cho một hồ sơ | TuanThanh05 | 01/12/2026 |
| `listRecords` | `api/records.js` | Tra cứu hồ sơ theo bộ lọc và trang | TuanThanh05 | 01/12/2026 |
| `getRecord` | `api/records.js` | Lấy chi tiết hồ sơ kèm tệp và lịch sử | TuanThanh05 | 01/12/2026 |
| `exportRecords` | `api/records.js` | Xuất toàn bộ kết quả phù hợp với bộ lọc và thứ tự hiện tại | TuanThanh05 | 01/12/2026 |
| `previewExpiry` | `api/records.js` | Lấy hạn lưu trữ dự kiến theo loại tài liệu và các ngày đã chọn | TuanThanh05 | 01/12/2026 |
| `saveRecord` | `api/records.js` | Tạo hồ sơ hoặc cập nhật các trường đã thay đổi | TuanThanh05 | 01/12/2026 |
| `transitionRecord` | `api/records.js` | Gửi, rút, hủy bỏ, duyệt hoặc từ chối hồ sơ theo thao tác đã xác nhận | TuanThanh05 | 01/12/2026 |
| `uploadFile` | `api/records.js` | Gửi tệp mới hoặc phiên bản thay thế và theo dõi tiến trình | TuanThanh05 | 01/12/2026 |
| `removeFile` | `api/records.js` | Gỡ tệp khỏi danh sách đang sử dụng | TuanThanh05 | 01/12/2026 |
| `contentPath` | `api/records.js` | Lấy đường dẫn nội dung tệp dùng chung cho xem và tải | TuanThanh05 | 01/12/2026 |
| `RecordActions` | `pages/records/RecordActions.jsx` | Điều khiển sửa, gửi, rút và hủy bỏ theo quyền, trạng thái và lịch sử hồ sơ | TuanThanh05 | 01/12/2026 |
| `onSuccess` | `pages/records/RecordActions.jsx` | Đồng bộ trạng thái sau khi máy chủ hoàn thành thao tác | TuanThanh05 | 01/12/2026 |
| `onError` | `pages/records/RecordActions.jsx` | Hiển thị lỗi nghiệp vụ và đánh dấu trường sai trong biểu mẫu hủy | TuanThanh05 | 01/12/2026 |
| `confirmTransition` | `pages/records/RecordActions.jsx` | Yêu cầu xác nhận trước khi gửi hoặc rút yêu cầu lưu trữ | TuanThanh05 | 01/12/2026 |
| `RecordCreate` | `pages/records/RecordCreate.jsx` | Tạo hồ sơ rồi mở trang chi tiết để tiếp tục tải tệp | TuanThanh05 | 01/12/2026 |
| `RecordFields` | `components/RecordFields.jsx` | Hiển thị các cặp nhãn và giá trị theo hai cột | TuanThanh05 | 01/12/2026 |
| `RecordDetail` | `pages/records/RecordDetail.jsx` | Hiển thị thông tin, thời hạn, tệp và lịch sử của hồ sơ trong phạm vi được xem | TuanThanh05 | 01/12/2026 |
| `FileUpload` | `pages/records/RecordFiles.jsx` | Chọn tệp và gửi tiến trình tải cho thành phần Upload | TuanThanh05 | 01/12/2026 |
| `sendFile` | `pages/records/RecordFiles.jsx` | Báo kết quả của yêu cầu tải lên cho từng dòng tiến trình | TuanThanh05 | 01/12/2026 |
| `fileError` | `utils/fileError.js` | Chọn thông báo phù hợp cho lỗi đọc nội dung tệp | TuanThanh05 | 01/12/2026 |
| `FilePreview` | `pages/records/RecordFiles.jsx` | Hiển thị trực tiếp phiên bản tệp và nhận diện lỗi do máy chủ trả về | TuanThanh05 | 01/12/2026 |
| `diagnose` | `pages/records/RecordFiles.jsx` | Đọc lỗi qua client khi trình xem gốc không cung cấp trạng thái HTTP | TuanThanh05 | 01/12/2026 |
| `inspectFrame` | `pages/records/RecordFiles.jsx` | Phân biệt lỗi JSON cùng nguồn với tài liệu PDF trong trình xem của trình duyệt | TuanThanh05 | 01/12/2026 |
| `RecordFiles` | `pages/records/RecordFiles.jsx` | Quản lý tệp, phiên bản, quyền tải xuống và cảnh báo toàn vẹn | TuanThanh05 | 01/12/2026 |
| `refreshFiles` | `pages/records/RecordFiles.jsx` | Làm mới hồ sơ sau khi tải lên, thay phiên bản hoặc gỡ tệp | TuanThanh05 | 01/12/2026 |
| `reportError` | `pages/records/RecordFiles.jsx` | Hiện lỗi của thao tác tệp trong thẻ đang xem | TuanThanh05 | 01/12/2026 |
| `versionRow` | `pages/records/RecordFiles.jsx` | Hiển thị thông tin và thao tác phù hợp với một phiên bản tệp | TuanThanh05 | 01/12/2026 |
| `fileRow` | `pages/records/RecordFiles.jsx` | Trình bày phiên bản mới nhất trước, cho phép mở rộng các phiên bản cũ | TuanThanh05 | 01/12/2026 |
| `options` | `utils/form.js` | Chuyển bảng tên tiếng Việt thành các lựa chọn | TuanThanh05 | 01/12/2026 |
| `dateRange` | `utils/form.js` | Khôi phục khoảng ngày trên URL vào bộ chọn ngày | TuanThanh05 | 01/12/2026 |
| `RecordFilters` | `pages/records/RecordFilters.jsx` | Hiển thị bộ lọc và chuyển lựa chọn sang tham số tra cứu | TuanThanh05 | 01/12/2026 |
| `submitFilters` | `pages/records/RecordFilters.jsx` | Áp dụng bộ lọc, định dạng khoảng ngày và đưa danh sách về trang đầu | TuanThanh05 | 01/12/2026 |
| `groupedTypes` | `pages/records/RecordForm.jsx` | Gom các loại tài liệu dùng được theo tên nhóm để tìm kiếm | TuanThanh05 | 01/12/2026 |
| `useExpiryPreview` | `pages/records/RecordForm.jsx` | Chờ người nhập ngừng đổi loại và ngày trước khi yêu cầu tính hạn | TuanThanh05 | 01/12/2026 |
| `RecordForm` | `pages/records/RecordForm.jsx` | Nhập thông tin hồ sơ mới hoặc chỉnh sửa các trường của hồ sơ hiện tại | TuanThanh05 | 01/12/2026 |
| `onSuccess` | `pages/records/RecordForm.jsx` | Cập nhật hồ sơ đang xem và làm mới các danh sách liên quan | TuanThanh05 | 01/12/2026 |
| `submit` | `pages/records/RecordForm.jsx` | Chuẩn hóa ngày và chỉ gửi các trường thực sự đổi khi sửa | TuanThanh05 | 01/12/2026 |
| `validateEvent` | `pages/records/RecordForm.jsx` | Kiểm tra lại ngày kết thúc khi người dùng đổi ngày tài liệu | TuanThanh05 | 01/12/2026 |
| `RecordList` | `pages/records/RecordList.jsx` | Tra cứu, phân trang và xuất danh sách hồ sơ theo phạm vi quyền | TuanThanh05 | 01/12/2026 |
| `renderExpiry` | `pages/records/recordValues.js` | Hiển thị hạn dự kiến hoặc chính thức của hồ sơ | TuanThanh05 | 01/12/2026 |
| `retentionText` | `utils/format.js` | Mô tả thời hạn và mốc tính theo nhãn lưu trữ | TuanThanh05 | 01/12/2026 |
| `showFieldErrors` | `utils/form.js` | Gắn các lỗi kiểm tra dữ liệu của máy chủ vào trường tương ứng | TuanThanh05 | 01/12/2026 |
| `getApprovals` | `api/records.js` | Lấy hàng chờ duyệt của tài khoản đang đăng nhập | TuanThanh05 | 01/12/2026 |
| `formatDuration` | `utils/format.js` | Hiển thị thời gian còn lại trước giờ hủy theo ngày, giờ hoặc phút | TuanThanh05 | 01/12/2026 |
| `codeColumn` | `components/recordColumns.jsx` | Tạo cột mã nghiệp vụ liên kết tới trang chi tiết tương ứng | TuanThanh05 | 01/12/2026 |
| `ApprovalQueue` | `pages/approvals/ApprovalQueue.jsx` | Hiển thị hàng chờ lưu trữ, gia hạn, nhãn và đợt hủy theo quyền mới | TuanThanh05 | 02/12/2026 |
| `RecordApproval` | `pages/records/RecordApproval.jsx` | Duyệt hoặc từ chối hồ sơ đang nằm trong hàng chờ của tài khoản | TuanThanh05 | 01/12/2026 |
| `onSuccess` | `pages/records/RecordApproval.jsx` | Áp dụng chi tiết mới và đồng bộ hàng chờ, danh sách hồ sơ và thông báo | TuanThanh05 | 01/12/2026 |
| `onError` | `pages/records/RecordApproval.jsx` | Hiện lỗi trường nhập hoặc nạp lại quyền duyệt khi hồ sơ đã thay đổi | TuanThanh05 | 01/12/2026 |
| `confirmApproval` | `pages/records/RecordApproval.jsx` | Xác nhận nhãn và hạn dự kiến trước khi duyệt lưu trữ | TuanThanh05 | 01/12/2026 |
| `saveCatalog` | `api/catalog.js` | Tạo hoặc cập nhật một nhóm hồ sơ hay loại tài liệu | TuanThanh05 | 01/12/2026 |
| `changeCatalogStatus` | `api/catalog.js` | Ngừng sử dụng hoặc mở lại một mục danh mục | TuanThanh05 | 01/12/2026 |
| `refreshCatalog` | `api/catalog.js` | Làm mới danh mục và nhãn, kèm hàng chờ và thông báo sau chuyển trạng thái đề xuất | TuanThanh05 | 01/12/2026 |
| `listLabels` | `api/labels.js` | Lấy danh sách nhãn cùng phiên bản hiệu lực và đề xuất đang mở | TuanThanh05 | 01/12/2026 |
| `getLabel` | `api/labels.js` | Lấy nhãn và toàn bộ lịch sử phiên bản | TuanThanh05 | 01/12/2026 |
| `compareVersions` | `api/labels.js` | Đọc các trường khác nhau giữa hai phiên bản nhãn | TuanThanh05 | 01/12/2026 |
| `listProposals` | `api/labels.js` | Lấy danh sách đề xuất theo trạng thái | TuanThanh05 | 01/12/2026 |
| `getProposal` | `api/labels.js` | Lấy nội dung, so sánh và cảnh báo của đề xuất | TuanThanh05 | 01/12/2026 |
| `saveProposal` | `api/labels.js` | Lưu nháp mới hoặc cập nhật các trường đã đổi của đề xuất | TuanThanh05 | 01/12/2026 |
| `transitionProposal` | `api/labels.js` | Gửi, rút, phê duyệt hoặc từ chối đề xuất nhãn | TuanThanh05 | 01/12/2026 |
| `QueryTable` | `components/QueryTable.jsx` | Hiển thị bảng dữ liệu cùng trạng thái tải, lỗi, rỗng, phân trang, chọn và mở rộng dòng | TuanThanh05 | 02/12/2026 |
| `CatalogEditor` | `pages/catalog/Catalog.jsx` | Nhập thông tin nhóm hoặc loại tài liệu và chỉ cập nhật những trường đã đổi | TuanThanh05 | 01/12/2026 |
| `submit` | `pages/catalog/Catalog.jsx` | Loại các trường chỉ đọc hoặc không thay đổi khỏi yêu cầu lưu | TuanThanh05 | 01/12/2026 |
| `Catalog` | `pages/catalog/Catalog.jsx` | Quản lý danh mục của phòng hoặc xem danh mục mọi phòng theo quyền | TuanThanh05 | 02/12/2026 |
| `filter` | `pages/catalog/Catalog.jsx` | Ghi lựa chọn lọc loại tài liệu vào URL | TuanThanh05 | 01/12/2026 |
| `confirmStatus` | `pages/catalog/Catalog.jsx` | Xác nhận thao tác thay đổi trạng thái trước khi gửi | TuanThanh05 | 01/12/2026 |
| `displayValue` | `pages/labels/ChangeTable.jsx` | Hiển thị giá trị của luật lưu trữ trong bảng so sánh và tóm tắt | TuanThanh05 | 01/12/2026 |
| `ChangeTable` | `pages/labels/ChangeTable.jsx` | Hiển thị từng trường thay đổi giữa hai phiên bản nhãn | TuanThanh05 | 01/12/2026 |
| `VersionComparison` | `pages/labels/LabelDetail.jsx` | Chọn và so sánh hai phiên bản từ lịch sử nhãn | TuanThanh05 | 01/12/2026 |
| `LabelDetail` | `pages/labels/LabelDetail.jsx` | Hiển thị lịch sử nhãn và các thao tác đề xuất được phép | TuanThanh05 | 01/12/2026 |
| `typeCount` | `pages/labels/LabelList.jsx` | Hiển thị số loại tài liệu và các mã đi kèm | TuanThanh05 | 01/12/2026 |
| `proposalStatus` | `pages/labels/LabelList.jsx` | Hiển thị trạng thái đề xuất bằng nhãn tiếng Việt | TuanThanh05 | 01/12/2026 |
| `LabelList` | `pages/labels/LabelList.jsx` | Liệt kê nhãn và đề xuất theo phạm vi phòng ban | TuanThanh05 | 02/12/2026 |
| `ProposalWarnings` | `pages/labels/ProposalActions.jsx` | Hiển thị cảnh báo rút ngắn và số hồ sơ đang dùng phiên bản hiện hành | TuanThanh05 | 01/12/2026 |
| `ProposalActions` | `pages/labels/ProposalActions.jsx` | Cho phép người lập và người duyệt xử lý đề xuất theo trạng thái hiện tại | TuanThanh05 | 01/12/2026 |
| `onSuccess` | `pages/labels/ProposalActions.jsx` | Làm mới cả nội dung so sánh và cảnh báo sau thao tác thành công | TuanThanh05 | 01/12/2026 |
| `onError` | `pages/labels/ProposalActions.jsx` | Báo lỗi theo trường và đọc lại đề xuất khi quyền hoặc trạng thái thay đổi | TuanThanh05 | 01/12/2026 |
| `applyEdit` | `pages/labels/ProposalActions.jsx` | Gửi các thay đổi từ Drawer, giữ nguyên các trường không được sửa | TuanThanh05 | 01/12/2026 |
| `confirmTransition` | `pages/labels/ProposalActions.jsx` | Xác nhận gửi hoặc rút đề xuất trước khi chuyển trạng thái | TuanThanh05 | 01/12/2026 |
| `openPanel` | `pages/labels/ProposalActions.jsx` | Mở biểu mẫu thao tác mới và bỏ lỗi của lần xử lý trước | TuanThanh05 | 01/12/2026 |
| `ProposalCreate` | `pages/labels/ProposalCreate.jsx` | Lập đề xuất qua ba bước, dùng phiên bản hiệu lực làm dữ liệu ban đầu khi sửa hoặc ngừng | TuanThanh05 | 01/12/2026 |
| `onSuccess` | `pages/labels/ProposalCreate.jsx` | Mở đề xuất vừa lưu và làm mới các danh sách liên quan | TuanThanh05 | 01/12/2026 |
| `onError` | `pages/labels/ProposalCreate.jsx` | Đưa người nhập về bước có trường lỗi đầu tiên | TuanThanh05 | 01/12/2026 |
| `next` | `pages/labels/ProposalCreate.jsx` | Kiểm tra các ô trong bước hiện tại trước khi chuyển bước hoặc lưu nháp | TuanThanh05 | 01/12/2026 |
| `ProposalDetail` | `pages/labels/ProposalDetail.jsx` | Hiển thị mã phòng, nội dung, cảnh báo và thao tác của đề xuất nhãn | TuanThanh05 | 02/12/2026 |
| `RuleFields` | `pages/labels/ProposalFields.jsx` | Nhập luật lưu trữ và các loại tài liệu thuộc nhóm của nhãn | TuanThanh05 | 01/12/2026 |
| `ReasonFields` | `pages/labels/ProposalFields.jsx` | Nhập căn cứ pháp lý và lý do của đề xuất nhãn | TuanThanh05 | 01/12/2026 |
| `ProposalError` | `pages/labels/ProposalFields.jsx` | Hiển thị lỗi lưu cùng các loại tài liệu xung đột với đề xuất khác | TuanThanh05 | 01/12/2026 |
| `versionValues` | `pages/labels/proposalValues.js` | Lấy dữ liệu nhập ban đầu từ một phiên bản, đổi danh sách loại sang tên trường ghi | TuanThanh05 | 01/12/2026 |
| `proposalBody` | `pages/labels/proposalValues.js` | Chọn đúng các trường được gửi theo loại đề xuất, kiểu thời hạn và mốc tính | TuanThanh05 | 01/12/2026 |
| `proposalPatch` | `pages/labels/proposalValues.js` | Chỉ giữ các trường thay đổi, so sánh danh sách loại tài liệu độc lập với thứ tự chọn | TuanThanh05 | 01/12/2026 |
| `getAlerts` | `api/retention.js` | Lấy cảnh báo thời hạn của phòng đang đăng nhập | TuanThanh05 | 01/12/2026 |
| `getExpired` | `api/retention.js` | Lấy một trang hồ sơ hết hạn theo bộ lọc rà soát | TuanThanh05 | 01/12/2026 |
| `setEligibility` | `api/retention.js` | Đánh hoặc bỏ dấu đủ điều kiện hủy cho các hồ sơ đã chọn | TuanThanh05 | 01/12/2026 |
| `refreshRetention` | `api/retention.js` | Đồng bộ các danh sách liên quan sau khi thời hạn hoặc phong tỏa thay đổi | TuanThanh05 | 01/12/2026 |
| `listExtensions` | `api/extensions.js` | Tra cứu đề xuất gia hạn theo bộ lọc và trang | TuanThanh05 | 01/12/2026 |
| `getExtension` | `api/extensions.js` | Lấy thông tin xử lý đề xuất gia hạn | TuanThanh05 | 01/12/2026 |
| `requestExtension` | `api/extensions.js` | Gửi đề xuất gia hạn cho hồ sơ hết hạn | TuanThanh05 | 01/12/2026 |
| `reviewExtension` | `api/extensions.js` | Duyệt hoặc từ chối đề xuất với ý kiến đã nhập | TuanThanh05 | 01/12/2026 |
| `listHolds` | `api/holds.js` | Lấy một trang lệnh phong tỏa theo trạng thái và ngày dự kiến gỡ | TuanThanh05 | 01/12/2026 |
| `getHold` | `api/holds.js` | Lấy chi tiết lệnh phong tỏa và các hồ sơ trong lệnh | TuanThanh05 | 01/12/2026 |
| `createHold` | `api/holds.js` | Đặt lệnh bằng JSON hoặc gửi biểu mẫu nhiều phần khi có tệp căn cứ | TuanThanh05 | 01/12/2026 |
| `releaseHold` | `api/holds.js` | Gỡ phong tỏa theo danh sách mã hoặc gỡ toàn bộ lệnh | TuanThanh05 | 01/12/2026 |
| `formatPeriod` | `utils/format.js` | Hiển thị thời gian gia hạn, bỏ các đơn vị bằng không | TuanThanh05 | 01/12/2026 |
| `RecordRetentionActions` | `pages/records/RecordRetentionActions.jsx` | Hiển thị thao tác thời hạn và phong tỏa đúng quyền và trạng thái hồ sơ | TuanThanh05 | 01/12/2026 |
| `Alerts` | `pages/retention/Alerts.jsx` | Theo dõi ba nhóm cảnh báo của phòng và xử lý hồ sơ ngay tại bảng | TuanThanh05 | 01/12/2026 |
| `EligibilityTable` | `pages/retention/Expired.jsx` | Chọn các hồ sơ đủ điều kiện thao tác và cập nhật dấu hủy theo lô | TuanThanh05 | 01/12/2026 |
| `onSuccess` | `pages/retention/Expired.jsx` | Báo số hồ sơ đã đổi và làm mới danh sách sau khi cập nhật | TuanThanh05 | 01/12/2026 |
| `Expired` | `pages/retention/Expired.jsx` | Lọc và rà soát hồ sơ hết hạn của phòng đang đăng nhập | TuanThanh05 | 02/12/2026 |
| `extensionPeriod` | `pages/retention/ExtensionRequestModal.jsx` | Tính khoảng gia hạn theo năm, tháng và ngày lịch | TuanThanh05 | 01/12/2026 |
| `ExtensionRequestModal` | `pages/retention/ExtensionRequestModal.jsx` | Lập đề xuất gia hạn cho hồ sơ được truyền vào hoặc được chọn qua tìm kiếm | TuanThanh05 | 01/12/2026 |
| `onSuccess` | `pages/retention/ExtensionRequestModal.jsx` | Mở đề xuất vừa gửi và làm mới hồ sơ hết hạn | TuanThanh05 | 01/12/2026 |
| `FieldErrorAlert` | `pages/retention/FieldErrorAlert.jsx` | Liệt kê chi tiết lỗi theo mã hồ sơ khi xử lý nhiều hồ sơ cùng lúc | TuanThanh05 | 01/12/2026 |
| `MarkEndedModal` | `pages/retention/MarkEndedModal.jsx` | Xác nhận ngày và nội dung sự kiện trước khi đánh dấu hết hiệu lực một lần | TuanThanh05 | 01/12/2026 |
| `onSuccess` | `pages/retention/MarkEndedModal.jsx` | Cập nhật hồ sơ và các màn hình theo dõi hạn | TuanThanh05 | 01/12/2026 |
| `outsideRange` | `pages/retention/MarkEndedModal.jsx` | Chặn ngày ngoài khoảng từ ngày tài liệu đến hôm nay | TuanThanh05 | 01/12/2026 |
| `RecordSearch` | `pages/retention/RecordSearch.jsx` | Tìm hồ sơ từ máy chủ sau khi ngừng gõ, theo điều kiện gia hạn hoặc phong tỏa | TuanThanh05 | 01/12/2026 |
| `useListParams` | `pages/retention/useListParams.js` | Đồng bộ các bộ lọc được API hỗ trợ và trang đang xem với địa chỉ hiện tại | TuanThanh05 | 01/12/2026 |
| `filter` | `pages/retention/useListParams.js` | Đưa danh sách về trang đầu và xóa các điều kiện lọc trống | TuanThanh05 | 01/12/2026 |
| `pagination` | `pages/retention/useListParams.js` | Tạo cấu hình phân trang từ số dòng và tổng kết quả máy chủ trả về | TuanThanh05 | 01/12/2026 |
| `ExtensionReview` | `pages/extensions/ExtensionDetail.jsx` | Xác nhận duyệt hoặc từ chối đề xuất và thu nhận ý kiến của người xét duyệt | TuanThanh05 | 01/12/2026 |
| `onSuccess` | `pages/extensions/ExtensionDetail.jsx` | Đồng bộ hạn lưu trữ và các hàng chờ sau khi xét duyệt | TuanThanh05 | 01/12/2026 |
| `onError` | `pages/extensions/ExtensionDetail.jsx` | Nạp lại trạng thái đề xuất khi có xung đột hoặc người đề xuất tự duyệt | TuanThanh05 | 01/12/2026 |
| `ExtensionDetail` | `pages/extensions/ExtensionDetail.jsx` | Hiển thị đề xuất gia hạn và thao tác xét duyệt đúng quyền | TuanThanh05 | 01/12/2026 |
| `ExtensionList` | `pages/extensions/ExtensionList.jsx` | Tra cứu đề xuất gia hạn theo phạm vi quyền và mở biểu mẫu lập đề xuất | TuanThanh05 | 01/12/2026 |
| `HoldCreate` | `pages/holds/HoldCreate.jsx` | Lập lệnh phong tỏa sau khi người dùng xác nhận danh sách hồ sơ và căn cứ | TuanThanh05 | 01/12/2026 |
| `onSuccess` | `pages/holds/HoldCreate.jsx` | Mở lệnh vừa đặt và cập nhật trạng thái phong tỏa tại các màn hình | TuanThanh05 | 01/12/2026 |
| `confirmHold` | `pages/holds/HoldCreate.jsx` | Xác nhận tác động với các hồ sơ đang nằm trong đợt hủy | TuanThanh05 | 01/12/2026 |
| `HoldContent` | `pages/holds/HoldDetail.jsx` | Xem hồ sơ trong lệnh, tải căn cứ và gỡ một phần hoặc toàn bộ lệnh phong tỏa | TuanThanh05 | 01/12/2026 |
| `onSuccess` | `pages/holds/HoldDetail.jsx` | Cập nhật lệnh sau khi gỡ và làm mới trạng thái các hồ sơ | TuanThanh05 | 01/12/2026 |
| `HoldDetail` | `pages/holds/HoldDetail.jsx` | Tải lệnh phong tỏa theo mã và hiển thị trạng thái không tìm thấy | TuanThanh05 | 01/12/2026 |
| `HoldList` | `pages/holds/HoldList.jsx` | Tra cứu các lệnh phong tỏa và mở màn hình lập lệnh | TuanThanh05 | 01/12/2026 |
| `listDisposals` | `api/disposals.js` | Lấy một trang đợt hủy theo bộ lọc | TuanThanh05 | 02/12/2026 |
| `disposalPath` | `api/disposals.js` | Tạo đường dẫn cho một đợt hủy | TuanThanh05 | 02/12/2026 |
| `getDisposal` | `api/disposals.js` | Lấy danh mục hồ sơ, lịch sử và biên bản của đợt | TuanThanh05 | 02/12/2026 |
| `createDisposal` | `api/disposals.js` | Lưu đợt hủy mới ở trạng thái Nháp | TuanThanh05 | 02/12/2026 |
| `editDisposal` | `api/disposals.js` | Cập nhật các trường đã thay đổi của đợt Nháp | TuanThanh05 | 02/12/2026 |
| `actOnDisposal` | `api/disposals.js` | Gửi duyệt, phê duyệt, trả lại, hủy bỏ hoặc thu hồi đợt | TuanThanh05 | 02/12/2026 |
| `refreshDisposals` | `api/disposals.js` | Đồng bộ chi tiết đợt và các danh sách chịu ảnh hưởng | TuanThanh05 | 02/12/2026 |
| `DisposalActions` | `pages/disposals/DisposalActions.jsx` | Hiển thị thao tác của người lập đợt và Giám đốc theo trạng thái | TuanThanh05 | 02/12/2026 |
| `RemovalPicker` | `pages/disposals/DisposalActions.jsx` | Chọn hồ sơ đang có để bớt khỏi danh mục của đợt | TuanThanh05 | 02/12/2026 |
| `EditFields` | `pages/disposals/DisposalActions.jsx` | Sửa lý do và thêm bớt hồ sơ đủ điều kiện của phòng trong đợt Nháp | TuanThanh05 | 02/12/2026 |
| `draftChanges` | `pages/disposals/DisposalActions.jsx` | Lấy đúng các trường đã thay đổi để gửi yêu cầu sửa Nháp | TuanThanh05 | 02/12/2026 |
| `ActionFields` | `pages/disposals/DisposalActions.jsx` | Hiển thị xác nhận, lý do hoặc ý kiến cho quy trình phê duyệt một cấp | TuanThanh05 | 02/12/2026 |
| `actionBody` | `pages/disposals/DisposalActions.jsx` | Tạo nội dung gửi cho thao tác phê duyệt, trả lại hoặc thu hồi | TuanThanh05 | 02/12/2026 |
| `DisposalDialog` | `pages/disposals/DisposalActions.jsx` | Gửi thao tác đã xác nhận và nạp lại đợt nếu quyền hoặc trạng thái đã đổi | TuanThanh05 | 02/12/2026 |
| `onSuccess` | `pages/disposals/DisposalActions.jsx` | Cập nhật chi tiết ngay khi máy chủ chấp nhận thao tác | TuanThanh05 | 02/12/2026 |
| `onError` | `pages/disposals/DisposalActions.jsx` | Giữ lỗi nhập liệu trong biểu mẫu và đóng thao tác đã mất hiệu lực | TuanThanh05 | 02/12/2026 |
| `submit` | `pages/disposals/DisposalActions.jsx` | Bỏ qua yêu cầu sửa nếu nội dung đợt không thay đổi | TuanThanh05 | 02/12/2026 |
| `ReasonField` | `pages/disposals/DisposalCreate.jsx` | Thu thập lý do theo giới hạn độ dài của từng thao tác | TuanThanh05 | 02/12/2026 |
| `DisposalCreate` | `pages/disposals/DisposalCreate.jsx` | Lập đợt Nháp từ hồ sơ đủ điều kiện của phòng đang đăng nhập | TuanThanh05 | 02/12/2026 |
| `onSuccess` | `pages/disposals/DisposalCreate.jsx` | Hiển thị đợt vừa lập sau khi đồng bộ dữ liệu | TuanThanh05 | 02/12/2026 |
| `DisposalCountdown` | `pages/disposals/DisposalDetail.jsx` | Cập nhật thời gian còn lại mỗi phút trong khi chờ hệ thống hủy | TuanThanh05 | 02/12/2026 |
| `approvalText` | `pages/disposals/DisposalDetail.jsx` | Ghép người phê duyệt, thời điểm và ý kiến của Giám đốc | TuanThanh05 | 02/12/2026 |
| `DisposalContent` | `pages/disposals/DisposalDetail.jsx` | Hiển thị tiến trình bốn bước, hồ sơ, quyết định phê duyệt và biên bản | TuanThanh05 | 02/12/2026 |
| `DisposalDetail` | `pages/disposals/DisposalDetail.jsx` | Tải chi tiết theo mã và cho phép quay lại danh sách khi không tìm thấy đợt | TuanThanh05 | 02/12/2026 |
| `shortReason` | `pages/disposals/DisposalList.jsx` | Hiển thị lý do đầy đủ khi trỏ vào nội dung rút gọn | TuanThanh05 | 02/12/2026 |
| `DisposalList` | `pages/disposals/DisposalList.jsx` | Tra cứu và lọc các đợt hủy trong phạm vi được xem | TuanThanh05 | 02/12/2026 |
| `unavailableReason` | `pages/disposals/EligiblePicker.jsx` | Giải thích vì sao hồ sơ không thể được chọn vào đợt hủy | TuanThanh05 | 02/12/2026 |
| `EligiblePicker` | `pages/disposals/EligiblePicker.jsx` | Chọn hồ sơ đủ điều kiện của phòng đang đăng nhập qua nhiều trang | TuanThanh05 | 02/12/2026 |
| `listLogs` | `api/audit.js` | Tra cứu một trang nhật ký theo các điều kiện BM18 | TuanThanh05 | 02/12/2026 |
| `verifyChain` | `api/audit.js` | Kiểm tra chuỗi băm trong phạm vi đã chọn | TuanThanh05 | 02/12/2026 |
| `listChecks` | `api/audit.js` | Lấy một trang lịch sử kiểm tra toàn vẹn | TuanThanh05 | 02/12/2026 |
| `listAnchors` | `api/audit.js` | Lấy các điểm neo gần nhất trong tệp | TuanThanh05 | 02/12/2026 |
| `verifyAnchors` | `api/audit.js` | Đối chiếu các điểm neo với chuỗi hiện tại | TuanThanh05 | 02/12/2026 |
| `downloadAnchors` | `api/audit.js` | Tải tệp neo với tên do máy chủ cung cấp | TuanThanh05 | 02/12/2026 |
| `anchorCell` | `pages/audit/Anchors.jsx` | Ẩn các ô phía sau thông báo lỗi của một dòng neo không đọc được | TuanThanh05 | 02/12/2026 |
| `AnchorResult` | `pages/audit/Anchors.jsx` | Hiển thị số điểm neo khớp và vị trí sai lệch đầu tiên trong tệp | TuanThanh05 | 02/12/2026 |
| `Anchors` | `pages/audit/Anchors.jsx` | Liệt kê, đối chiếu và tải các điểm neo nhật ký | TuanThanh05 | 02/12/2026 |
| `reportMissing` | `pages/audit/Anchors.jsx` | Báo riêng trường hợp tệp neo chưa được tạo | TuanThanh05 | 02/12/2026 |
| `logDetails` | `pages/audit/AuditLogs.jsx` | Hiển thị mã băm đầy đủ và nội dung chi tiết của một bản ghi | TuanThanh05 | 02/12/2026 |
| `AuditLogs` | `pages/audit/AuditLogs.jsx` | Tra cứu nhật ký theo bộ lọc và số trang trên URL | TuanThanh05 | 02/12/2026 |
| `AuditTabs` | `pages/audit/AuditTabs.jsx` | Điều hướng giữa các tab được cấp quyền và giữ bộ lọc riêng của từng tab | TuanThanh05 | 02/12/2026 |
| `IntegrityResult` | `pages/audit/Integrity.jsx` | Trình bày kết quả trên phạm vi thực tế mà máy chủ đã kiểm tra | TuanThanh05 | 02/12/2026 |
| `Integrity` | `pages/audit/Integrity.jsx` | Kiểm tra toàn vẹn chuỗi băm và xem lịch sử kiểm tra phân trang | TuanThanh05 | 02/12/2026 |
| `submit` | `pages/audit/Integrity.jsx` | Chặn khoảng ngược và bỏ các đầu mút trống trước khi gửi | TuanThanh05 | 02/12/2026 |
| `listDepartments` | `api/admin.js` | Lấy danh sách phòng ban | TuanThanh05 | 02/12/2026 |
| `createDepartment` | `api/admin.js` | Tạo phòng ban | TuanThanh05 | 02/12/2026 |
| `editDepartment` | `api/admin.js` | Sửa thông tin phòng ban | TuanThanh05 | 02/12/2026 |
| `setDepartmentActive` | `api/admin.js` | Mở lại hoặc ngừng phòng ban | TuanThanh05 | 02/12/2026 |
| `listUsers` | `api/admin.js` | Tra cứu tài khoản theo bộ lọc | TuanThanh05 | 02/12/2026 |
| `createUser` | `api/admin.js` | Tạo tài khoản và nhận mật khẩu tạm | TuanThanh05 | 02/12/2026 |
| `editUser` | `api/admin.js` | Sửa thông tin tài khoản | TuanThanh05 | 02/12/2026 |
| `setUserLocked` | `api/admin.js` | Khóa hoặc mở khóa tài khoản | TuanThanh05 | 02/12/2026 |
| `resetPassword` | `api/admin.js` | Cấp mật khẩu tạm mới cho tài khoản | TuanThanh05 | 02/12/2026 |
| `setUserRoles` | `api/admin.js` | Gán các vai trò của tài khoản | TuanThanh05 | 02/12/2026 |
| `listSettings` | `api/admin.js` | Lấy danh sách tham số | TuanThanh05 | 02/12/2026 |
| `editSetting` | `api/admin.js` | Thay đổi giá trị tham số | TuanThanh05 | 02/12/2026 |
| `listRuns` | `api/admin.js` | Lấy lịch sử chạy tác vụ | TuanThanh05 | 02/12/2026 |
| `runJob` | `api/admin.js` | Chạy tay tác vụ định kỳ | TuanThanh05 | 02/12/2026 |
| `listBackups` | `api/admin.js` | Lấy bản sao lưu và kết quả gần nhất | TuanThanh05 | 02/12/2026 |
| `runBackup` | `api/admin.js` | Tạo bản sao lưu | TuanThanh05 | 02/12/2026 |
| `getSummary` | `api/reports.js` | Lấy thống kê theo phạm vi tài khoản và kỳ tính gia hạn | TuanThanh05 | 02/12/2026 |
| `TextFilter` | `components/TextFilter.jsx` | Giữ nội dung đang gõ cho đến khi xác nhận bộ lọc hoặc xóa ô | TuanThanh05 | 02/12/2026 |
| `apply` | `components/TextFilter.jsx` | Chỉ cập nhật URL khi nội dung khác với bộ lọc đang áp dụng | TuanThanh05 | 02/12/2026 |
| `AdminTabs` | `pages/admin/AdminTabs.jsx` | Điều hướng tới tab quản trị được cấp quyền và giữ bộ lọc riêng theo tab | TuanThanh05 | 02/12/2026 |
| `Backups` | `pages/admin/Backups.jsx` | Theo dõi bản sao lưu đang giữ và xác nhận chạy sao lưu mới | TuanThanh05 | 02/12/2026 |
| `DepartmentForm` | `pages/admin/Departments.jsx` | Tạo hoặc sửa phòng ban và chỉ gửi những thay đổi cần lưu | TuanThanh05 | 02/12/2026 |
| `submit` | `pages/admin/Departments.jsx` | Bỏ trường không thay đổi và biểu diễn thao tác bỏ phòng cha bằng null | TuanThanh05 | 02/12/2026 |
| `Departments` | `pages/admin/Departments.jsx` | Quản lý danh sách phòng ban và trạng thái hoạt động | TuanThanh05 | 02/12/2026 |
| `confirm` | `pages/admin/Departments.jsx` | Xác nhận ngừng hoặc mở lại phòng đã chọn | TuanThanh05 | 02/12/2026 |
| `runResult` | `pages/admin/Jobs.jsx` | Hiển thị kết quả tác vụ theo tên và màu trạng thái chung | TuanThanh05 | 02/12/2026 |
| `Jobs` | `pages/admin/Jobs.jsx` | Chạy tay tác vụ và lọc lịch sử thực hiện theo trang | TuanThanh05 | 02/12/2026 |
| `start` | `pages/admin/Jobs.jsx` | Yêu cầu xác nhận riêng trước khi thực hiện hủy | TuanThanh05 | 02/12/2026 |
| `SettingForm` | `pages/admin/Settings.jsx` | Sửa một tham số bằng kiểu nhập và giới hạn do máy chủ cung cấp | TuanThanh05 | 02/12/2026 |
| `submit` | `pages/admin/Settings.jsx` | Chỉ gọi API khi giá trị sau chuẩn hóa đã thay đổi | TuanThanh05 | 02/12/2026 |
| `Settings` | `pages/admin/Settings.jsx` | Liệt kê tham số và mở hộp thoại sửa giá trị | TuanThanh05 | 02/12/2026 |
| `TempPasswordModal` | `pages/admin/TempPasswordModal.jsx` | Hiển thị mật khẩu tạm một lần đến khi người quản trị xác nhận đã lưu | TuanThanh05 | 02/12/2026 |
| `RolePicker` | `pages/admin/UserForm.jsx` | Chặn kiêm nhiệm Quản trị hệ thống với Trưởng phòng hoặc Giám đốc | TuanThanh05 | 02/12/2026 |
| `UserForm` | `pages/admin/UserForm.jsx` | Nhập thông tin tài khoản hoặc gán vai trò với cùng quy tắc kiểm tra | TuanThanh05 | 02/12/2026 |
| `submit` | `pages/admin/UserForm.jsx` | Bỏ các trường chưa sửa và giữ vai trò ngoài yêu cầu cập nhật thông tin | TuanThanh05 | 02/12/2026 |
| `saveUser` | `pages/admin/Users.jsx` | Gửi thao tác quản trị tương ứng với lựa chọn trên dòng tài khoản | TuanThanh05 | 02/12/2026 |
| `Users` | `pages/admin/Users.jsx` | Tra cứu tài khoản và thực hiện các thao tác được cấp quyền | TuanThanh05 | 02/12/2026 |
| `open` | `pages/admin/Users.jsx` | Mở biểu mẫu mới với trạng thái lỗi sạch | TuanThanh05 | 02/12/2026 |
| `confirm` | `pages/admin/Users.jsx` | Xác nhận tác động trước khi đổi mật khẩu hoặc trạng thái đăng nhập | TuanThanh05 | 02/12/2026 |
| `useDepartments` | `pages/admin/departments.js` | Dùng chung danh sách phòng cho bảng quản trị và biểu mẫu tài khoản | TuanThanh05 | 02/12/2026 |
| `departmentOptions` | `pages/admin/departments.js` | Tạo lựa chọn phòng gồm mã và tên | TuanThanh05 | 02/12/2026 |
| `refreshAccounts` | `pages/admin/departments.js` | Làm mới số tài khoản, trưởng phòng và thông tin phòng của tài khoản | TuanThanh05 | 02/12/2026 |
| `useRunJob` | `pages/admin/useRunJob.js` | Chạy tác vụ hoặc sao lưu, báo kết quả và làm mới dữ liệu liên quan | TuanThanh05 | 02/12/2026 |
| `ReportTable` | `pages/reports/Reports.jsx` | Hiển thị bảng chỉ tiêu hoặc thông báo rỗng trong một thẻ | TuanThanh05 | 02/12/2026 |
| `Metrics` | `pages/reports/Reports.jsx` | Trình bày các chỉ tiêu số theo hàng thích ứng với chiều rộng trang | TuanThanh05 | 02/12/2026 |
| `DisposedMatrix` | `pages/reports/Reports.jsx` | Dựng bảng chéo từ các cặp năm và mã phòng có hồ sơ đã hủy | TuanThanh05 | 02/12/2026 |
| `EnterpriseReports` | `pages/reports/Reports.jsx` | Hiển thị các chỉ tiêu chỉ có trong báo cáo toàn doanh nghiệp | TuanThanh05 | 02/12/2026 |
| `Reports` | `pages/reports/Reports.jsx` | Tra cứu thống kê theo phạm vi và kỳ tính gia hạn | TuanThanh05 | 02/12/2026 |
| `labelColumns` | `pages/labels/LabelList.jsx` | Dựng các cột nhãn theo phạm vi xem của người dùng | TuanThanh05 | 02/12/2026 |
| `proposalColumns` | `pages/labels/LabelList.jsx` | Dựng các cột đề xuất và mã phòng khi xem toàn doanh nghiệp | TuanThanh05 | 02/12/2026 |
