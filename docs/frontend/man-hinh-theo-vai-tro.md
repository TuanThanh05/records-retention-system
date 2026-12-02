# Màn hình theo vai trò

Tài liệu cho bạn làm frontend: mỗi vai trò thấy màn hình nào, làm được gì, gọi API nào. Đường dẫn API đều có tiền tố `/api`. Chi tiết tham số, dữ liệu gửi lên và ví dụ trả về xem [`danh-sach-api.md`](danh-sach-api.md); cách gọi API chung xem [`huong-dan-frontend.md`](huong-dan-frontend.md).

**Nguyên tắc hiện menu**: gọi `GET /api/auth/me`, lấy `permissions` (mảng `{ code, scope }`). Có mã quyền ở cột "Quyền" thì hiện màn hình đó. Mỗi tài khoản có **đúng một vai trò**; Giám đốc thuộc Ban Giám đốc (`BGD`, hệ thống tự tạo). Backend luôn tự kiểm tra lại (403 nếu không có quyền, 404 nếu đối tượng ngoài phạm vi).

Phạm vi (`scope`): **OWN** – của chính mình, **DEPARTMENT** – trong phòng mình, **ALL** – toàn doanh nghiệp.

## Ma trận quyền (theo `database/records_retention.sql`)

| Quyền | Nhân viên | Trưởng phòng | Giám đốc | Quản trị |
|---|---|---|---|---|
| ACCOUNT.CHANGE_PASSWORD, NOTIFICATION.VIEW | OWN | OWN | OWN | OWN |
| RECORD.CREATE | DEPARTMENT | DEPARTMENT | | |
| RECORD.UPDATE, RECORD.SUBMIT, RECORD.CANCEL | OWN | OWN | | |
| RECORD.VIEW, RECORD.DOWNLOAD | DEPARTMENT | DEPARTMENT | ALL | |
| RECORD.EXPORT, REPORT.VIEW | | DEPARTMENT | ALL | |
| RECORD.APPROVE_ARCHIVE | | DEPARTMENT (hồ sơ của Nhân viên) | ALL (hồ sơ do Trưởng phòng tạo) | |
| RECORD.MARK_ENDED, RECORD.VIEW_EXPIRY_ALERTS | | DEPARTMENT | | |
| RECORD.REVIEW_EXPIRED, RECORD.MARK_ELIGIBLE | | DEPARTMENT | | |
| EXTENSION.REQUEST | DEPARTMENT | | | |
| EXTENSION.APPROVE | | DEPARTMENT | | |
| EXTENSION.VIEW | DEPARTMENT | DEPARTMENT | | |
| CATALOG.MANAGE, LABEL.PROPOSE | | DEPARTMENT | | |
| LABEL.VIEW | | DEPARTMENT | ALL | |
| LABEL.APPROVE | | | ALL | |
| DISPOSAL.MANAGE | | DEPARTMENT | | |
| DISPOSAL.VIEW, DISPOSAL.EXPORT, CERTIFICATE.DOWNLOAD | | DEPARTMENT | ALL | |
| DISPOSAL.APPROVE, DISPOSAL.REVOKE, HOLD.MANAGE | | | ALL | |
| AUDIT.VIEW, AUDIT.VERIFY | | | ALL | ALL |
| ADMIN.DEPARTMENTS / USERS / ROLES / SETTINGS / BACKUP / JOBS | | | | ALL |

Danh mục, nhãn, đợt hủy **thuộc một phòng** (theo phòng của nhóm hồ sơ hoặc của người lập đợt). Trưởng phòng chỉ thấy và sửa của phòng mình; mở đối tượng của phòng khác nhận 404.

## Dùng chung cho mọi người

| Màn hình | Làm được gì | API | Quyền |
|---|---|---|---|
| Đăng nhập | Đăng nhập, đăng xuất. `mustChangePassword: true` thì bắt buộc sang màn hình đổi mật khẩu | `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` | – |
| Đổi mật khẩu (BM09) | Mật khẩu cũ, mật khẩu mới (12–64 ký tự) | `POST /auth/change-password` | ACCOUNT.CHANGE_PASSWORD |
| Chuông thông báo | Số chưa đọc, danh sách, đánh dấu đã đọc; bấm vào nhảy tới đối tượng theo `objectType` + `objectCode` (RECORD → chi tiết hồ sơ, DISPOSAL_BATCH → chi tiết đợt, EXTENSION → đề xuất gia hạn, LEGAL_HOLD → lệnh phong tỏa) | `GET /notifications`, `GET /notifications/unread-count`, `POST /notifications/{id}/read`, `POST /notifications/read-all` | NOTIFICATION.VIEW |

## 1. Nhân viên – tạo hồ sơ, xin lưu trữ (trong phòng mình)

| Màn hình | Làm được gì | API |
|---|---|---|
| Tra cứu hồ sơ (BM07) | Lọc theo từ khóa (mã, tiêu đề), nhóm, loại, trạng thái, hiệu lực, phong tỏa, khoảng ngày, "của tôi"; 20 dòng/trang | `GET /records` |
| Tạo hồ sơ (BM01) | Chọn loại tài liệu, xem trước ngày hết hạn dự kiến, lưu | `GET /catalog/document-types`, `GET /records/expiry-preview`, `POST /records` |
| Chi tiết hồ sơ | Thông tin, nhãn, ngày hết hạn, file và phiên bản, lịch sử xử lý. Hồ sơ mình tạo ở trạng thái **Đang sử dụng**: sửa, tải file, thay file (phiên bản mới), gỡ file, hủy bỏ hồ sơ tạo nhầm (BM06), **gửi lưu trữ**. Ở **Chờ duyệt lưu trữ**: rút yêu cầu | `GET /records/{code}`, `PATCH /records/{code}`, `POST /records/{code}/files`, `POST .../files/{fileId}/versions`, `POST .../files/{fileId}/remove`, `POST /records/{code}/cancel`, `POST /records/{code}/submit`, `POST /records/{code}/withdraw` |
| Xem / tải file | Xem PDF, ảnh ngay trên trang (`download=0`), tải về; chọn phiên bản cũ (`version`) | `GET /records/{code}/files/{fileId}/content` |
| Gia hạn (BM03) | Hồ sơ của phòng ở trạng thái **Hết hạn**: lập đề xuất (ngày hết hạn mới, lý do); theo dõi kết quả | `POST /extensions`, `GET /extensions`, `GET /extensions/{code}` |

## 2. Trưởng phòng – duyệt việc, chính sách lưu trữ và đợt hủy của phòng

Làm được mọi thứ của Nhân viên với hồ sơ do mình tạo (trừ lập đề xuất gia hạn, vì Trưởng phòng là người duyệt). Hồ sơ do Trưởng phòng tạo và gửi lưu trữ thì **Giám đốc** duyệt. Thêm:

| Màn hình | Làm được gì | API |
|---|---|---|
| **Hàng chờ duyệt** (trang chính) | `items` – yêu cầu lưu trữ của Nhân viên trong phòng; `extensions` – đề xuất gia hạn. Mỗi mục có `waitingDays`, chờ lâu nhất lên trước | `GET /records/approvals` |
| Duyệt lưu trữ (BM10) | Duyệt (gắn nhãn, tính hạn chính thức) hoặc từ chối kèm lý do | `POST /records/{code}/approve`, `POST /records/{code}/reject` |
| Duyệt gia hạn | Duyệt (ý kiến tùy chọn) hoặc từ chối (lý do bắt buộc) | `POST /extensions/{code}/approve`, `POST /extensions/{code}/reject` |
| Cảnh báo hạn | 3 tab: sắp hết hạn (`daysLeft`), đã hết hạn (`overdueDays`), chưa xác định hạn. Tab "chưa xác định" có nút **Đánh dấu hết hiệu lực** (BM11) | `GET /retention/alerts`, `POST /records/{code}/mark-ended` |
| Danh mục | Nhóm hồ sơ (BM14), loại tài liệu (BM15) của phòng: thêm, sửa, ngừng, mở lại. Không chọn phòng: máy chủ lấy phòng của người đăng nhập | `/catalog/groups…`, `/catalog/document-types…` |
| Đề xuất nhãn (BM02) | Lập đề xuất tạo (nhóm của phòng mình) / sửa / ngừng áp dụng (nhãn của phòng mình); sửa ở Nháp hoặc Bị từ chối; gửi Giám đốc; rút; xem nhãn, lịch sử phiên bản, so sánh 2 phiên bản | `GET/POST /labels/proposals`, `GET/PATCH /labels/proposals/{id}`, `POST .../submit`, `POST .../withdraw`, `GET /labels`, `GET /labels/{code}`, `GET /labels/{code}/compare` |
| Rà soát hết hạn | Hồ sơ Hết hạn của phòng, lọc nhóm / loại / nhãn / khoảng ngày; cột gia hạn đang chờ, lý do rút khỏi đợt trước (`lastWithdrawReason`), dấu hủy; `canMark` = được chọn. Tick nhiều hồ sơ → **Đánh dấu / bỏ dấu đủ điều kiện hủy** | `GET /retention/expired`, `POST /retention/eligibility` |
| Đợt hủy (BM05) | Lập đợt cho phòng mình từ hồ sơ đủ điều kiện (`GET /retention/expired?eligibleOnly=true`, gửi `{ reason, recordCodes }`); sửa đợt Nháp (thêm / bớt hồ sơ, lý do); hủy bỏ đợt; **gửi Giám đốc phê duyệt**; theo dõi đợt của phòng; xuất BM05; tải biên bản hủy (BM16) khi Hoàn tất | `POST /disposals`, `PATCH /disposals/{code}`, `POST .../cancel`, `POST .../submit`, `GET /disposals`, `GET /disposals/{code}`, `GET .../export?format=pdf`, `GET .../certificate` |
| Thống kê (BM13) | Số liệu của phòng | `GET /reports/summary` |
| Xuất danh sách | Theo bộ lọc tra cứu, XLSX hoặc PDF, tối đa 5.000 dòng | `GET /records/export?format=xlsx` |

## 3. Giám đốc – phê duyệt cuối, phong tỏa, giám sát (không tạo hồ sơ)

| Màn hình | Làm được gì | API |
|---|---|---|
| **Hàng chờ duyệt** (trang chính) | `items` – yêu cầu lưu trữ của hồ sơ **do Trưởng phòng tạo**; `labelProposals` – đề xuất nhãn chờ duyệt; `disposalsPending` – đợt chờ phê duyệt (`submittedAt`); `disposalsScheduled` – đợt đã duyệt đang chờ hủy, `minutesLeft` để hiện đếm ngược và nút thu hồi | `GET /records/approvals` |
| Duyệt lưu trữ (BM10) | Hồ sơ do Trưởng phòng tạo: duyệt hoặc từ chối kèm lý do | `POST /records/{code}/approve`, `POST /records/{code}/reject` |
| Duyệt nhãn | Xem so sánh với phiên bản đang hiệu lực, cảnh báo rút ngắn thời hạn; phê duyệt / từ chối (lý do) | `GET /labels/proposals/{id}`, `POST .../approve`, `POST .../reject` |
| Danh mục, nhãn | Chỉ xem, mọi phòng (cột Phòng ban) | `GET /catalog/groups`, `GET /catalog/document-types`, `GET /labels`, `GET /labels/{code}` |
| Đợt hủy (BM12) | Theo dõi mọi đợt (lọc theo mã phòng); **phê duyệt** (ý kiến tùy chọn; đặt giờ hủy = lúc duyệt + số ngày chờ), **trả lại** (lý do, đợt về Nháp), **thu hồi** khi chưa bắt đầu hủy (BM17: lý do + `confirm: true`); xuất BM05; tải biên bản | `GET /disposals`, `GET /disposals/{code}`, `POST .../approve`, `POST .../return`, `POST .../revoke`, `GET .../export`, `GET .../certificate` |
| Phong tỏa (BM04) | Chọn nhiều hồ sơ từ tra cứu → đặt phong tỏa (lý do, căn cứ, ngày dự kiến gỡ, tệp căn cứ PDF tùy chọn – gửi multipart, trường file `evidence`); gỡ cả lệnh hoặc từng hồ sơ; danh sách lệnh, lọc lệnh quá ngày dự kiến gỡ | `POST /holds`, `GET /holds`, `GET /holds/{code}`, `GET /holds/{code}/evidence`, `POST /holds/{code}/release` |
| Tra cứu, thống kê | Hồ sơ toàn doanh nghiệp, xuất danh sách; thống kê toàn doanh nghiệp, chia theo phòng, đợt hủy theo trạng thái, gia hạn trong kỳ | `GET /records`, `GET /records/export`, `GET /reports/summary?from=&to=` |
| Nhật ký (BM18, BM19) | Lọc theo thời gian (mặc định 7 ngày), người, thao tác, đối tượng, kết quả, IP; 50 dòng/trang; nút **Kiểm tra toàn vẹn** (toàn bộ hoặc từ bản ghi a đến b); lịch sử kiểm tra; tab **Điểm neo**: danh sách điểm neo, nút **Đối chiếu điểm neo**, nút **Tải tệp neo** (Giám đốc tải về cất riêng) | `GET /audit/logs`, `POST /audit/verify`, `GET /audit/checks`, `GET /audit/anchors`, `POST /audit/anchors/verify`, `GET /audit/anchors/file` |

## 4. Quản trị hệ thống – vận hành (không xem hồ sơ)

| Màn hình | Làm được gì | API |
|---|---|---|
| Phòng ban (BM20) | Thêm, sửa, ngừng, mở lại | `GET/POST /admin/departments`, `PATCH /admin/departments/{code}`, `POST .../deactivate`, `POST .../activate` |
| Tài khoản (BM21) | Tạo với đúng một vai trò (hiện **mật khẩu tạm một lần**; Giám đốc không chọn phòng), sửa, khóa, mở khóa, đặt lại mật khẩu, đổi vai trò (không đổi sang / từ Giám đốc) | `GET/POST /admin/users`, `GET/PATCH /admin/users/{id}`, `POST .../lock`, `POST .../unlock`, `POST .../reset-password`, `PUT .../roles` |
| Tham số (BM22) | Sửa giá trị trong khoảng cho phép | `GET /admin/settings`, `PATCH /admin/settings/{key}` |
| Tác vụ định kỳ | Lịch sử chạy quét hạn, thực hiện hủy, sao lưu, neo nhật ký; chạy tay quét hạn / thực hiện hủy / neo nhật ký | `GET /admin/jobs/runs`, `POST /admin/jobs/{job}/run` |
| Sao lưu | Danh sách bản sao lưu, lần gần nhất, nút sao lưu ngay | `GET /admin/backups`, `POST /admin/backups/run` |
| Nhật ký | Như Giám đốc | `/audit/…` |

## Lưu ý khi làm giao diện

- Nút chỉ hiện khi đúng trạng thái (ví dụ "Gửi lưu trữ" chỉ khi `status = IN_USE` và người xem là người tạo); backend vẫn trả 409 nếu sai trạng thái – hiện `error.message` cho người dùng.
- Thao tác không hoàn tác (hủy bỏ hồ sơ, phê duyệt hủy, thu hồi, phong tỏa) phải có hộp thoại xác nhận (yêu cầu chất lượng 15).
- Lỗi 422: `details[].field` là tên trường form; với thao tác chọn nhiều (đánh dấu hủy, phong tỏa, lập / sửa đợt) `field` là **mã hồ sơ** lỗi.
- Ngày gửi `YYYY-MM-DD`, hiển thị dd/mm/yyyy; thời điểm (`…At`) là UTC – đổi sang giờ Việt Nam khi hiển thị.
- Trạng thái hồ sơ: IN_USE Đang sử dụng · PENDING_ARCHIVE Chờ duyệt lưu trữ · ARCHIVED Lưu trữ · EXPIRED Hết hạn · PENDING_DISPOSAL Chờ duyệt hủy · DISPOSED Đã hủy · CANCELLED Đã hủy bỏ. Trạng thái đợt: DRAFT Nháp · PENDING_APPROVAL Chờ phê duyệt · APPROVED Đã phê duyệt · COMPLETED Hoàn tất · CANCELLED Đã hủy bỏ.

## Gợi ý cấu trúc mã React

```
frontend/src/
  api/          client.js (fetch + credentials:'include' + xử lý 401/422), mỗi nhóm API một file: records.js, disposals.js…
  auth/         AuthContext (giữ kết quả /auth/me), RequirePermission (ẩn route/nút theo mã quyền)
  layouts/      MainLayout (menu sinh từ quyền, chuông thông báo)
  pages/
    common/     Login, ChangePassword, Notifications
    records/    RecordSearch, RecordCreate, RecordDetail (file, lịch sử, các nút theo trạng thái)
    approvals/  ApprovalQueue (gom các nhóm theo vai trò)
    retention/  ExpiryAlerts, ExpiredReview, Extensions
    catalog/    Groups, DocumentTypes
    labels/     Labels, LabelProposals, ProposalDetail (so sánh phiên bản)
    disposals/  BatchList, BatchEdit, BatchDetail (phê duyệt / trả lại / thu hồi / biên bản)
    holds/      HoldList, HoldCreate, HoldDetail
    audit/      AuditLogs, IntegrityCheck
    admin/      Departments, Users, Settings, Jobs, Backups
    reports/    Summary
  utils/        format.js (ngày dd/mm/yyyy, giờ VN), labels.js (tên tiếng Việt của trạng thái)
```

Menu gợi ý: dùng một bảng cấu hình `{ path, label, permission }` rồi lọc theo `permissions` từ `/auth/me`, để thêm / bớt vai trò không phải sửa code menu.
