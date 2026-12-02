# THAY ĐỔI VAI TRÒ – BỎ CÁN BỘ LƯU TRỮ, GỘP VÀO TRƯỞNG PHÒNG

> Trạng thái: nhóm duyệt 02/12/2026. **Đã sửa CSDL và backend** (nhánh `feature/be-bo-cblt`, 159 test qua). Giao diện làm ở FE-09.
> Phát sinh 02/12/2026, từ góp ý của bạn kiểm thử: Trưởng phòng hiểu nội dung tài liệu của phòng hơn, nên tự lập chính sách và Giám đốc duyệt.

## 1. Quyết định đã chốt

| # | Nội dung | Chốt |
|---|---|---|
| Q1 | Vai trò | Còn 4 vai trò: Nhân viên, Trưởng phòng, Giám đốc, Quản trị hệ thống. Bỏ hẳn Cán bộ lưu trữ |
| Q2 | Danh mục, nhãn | Trưởng phòng quản lý nhóm hồ sơ, loại tài liệu và lập đề xuất nhãn, **chỉ của phòng mình**. Giám đốc duyệt nhãn |
| Q3 | Đợt hủy | Trưởng phòng rà soát hồ sơ hết hạn của phòng, đánh dấu đủ điều kiện, lập đợt. **Chỉ Giám đốc duyệt** (bỏ duyệt cấp 1). Sau duyệt vẫn chờ `DISPOSAL_WAIT_DAYS` rồi mới hủy |
| Q4 | Duyệt lưu trữ | Hồ sơ của Nhân viên: Trưởng phòng duyệt. Hồ sơ do Trưởng phòng tạo: **Giám đốc duyệt** |

Giữ nguyên: người duyệt luôn khác người tạo hoặc người lập; Giám đốc có thể thu hồi quyết định hủy trước giờ hủy; phong tỏa, nhật ký, điểm neo, mã hóa và hủy bằng mật mã không đổi.

## 2. Hệ quả cần ghi rõ trong báo cáo

- Đợt hủy còn **1 người lập + 1 người duyệt**, thay cho 1 người lập + 2 cấp duyệt. Phần bù lại: thời gian chờ trước khi hủy, Giám đốc thu hồi được, phong tỏa chặn đến phút cuối, mọi bước đều ghi nhật ký không sửa được.
- Danh mục tách theo phòng. Cùng là "Hóa đơn" mà hai phòng cùng dùng thì mỗi phòng có một loại tài liệu riêng. Giám đốc duyệt mọi nhãn để thời hạn thống nhất.
- Chỉ Giám đốc xem được toàn doanh nghiệp (hồ sơ, đợt hủy, thống kê). Trưởng phòng chỉ xem phòng mình.

## 3. Ma trận quyền mới

Phạm vi: OWN = của mình, DEPT = phòng mình, ALL = toàn doanh nghiệp. Dấu "—" là không có quyền.

| Quyền | Nhân viên | Trưởng phòng | Giám đốc | Đổi so với hiện tại |
|---|---|---|---|---|
| `RECORD.VIEW`, `RECORD.DOWNLOAD` | DEPT | DEPT | ALL | Mất phạm vi ALL của CBLT |
| `RECORD.EXPORT` | — | DEPT | ALL | |
| `RECORD.APPROVE_ARCHIVE` | — | DEPT | ALL (hồ sơ do TP tạo) | GĐ thay CBLT |
| `RECORD.REVIEW_EXPIRED`, `RECORD.MARK_ELIGIBLE` | — | DEPT | — | TP thay CBLT |
| `EXTENSION.VIEW` | DEPT | DEPT | — | |
| `CATALOG.MANAGE` | — | DEPT | — | TP thay CBLT, theo phòng |
| `LABEL.VIEW` | — | DEPT | ALL | |
| `LABEL.PROPOSE` | — | DEPT | — | TP thay CBLT, theo phòng |
| `LABEL.APPROVE` | — | — | ALL | Không đổi |
| `DISPOSAL.MANAGE` | — | DEPT | — | TP thay CBLT |
| `DISPOSAL.VIEW`, `DISPOSAL.EXPORT`, `CERTIFICATE.DOWNLOAD` | — | DEPT | ALL | |
| `DISPOSAL.APPROVE_LEVEL_1` | — | **bỏ** | — | Bỏ quyền |
| `DISPOSAL.APPROVE` | — | — | ALL | Thay `DISPOSAL.APPROVE_LEVEL_2` (đổi mã cho khớp: không còn cấp 1, cấp 2) |
| `REPORT.VIEW` | — | DEPT | ALL | |

Quyền của Nhân viên (tạo hồ sơ, đề xuất gia hạn…), quyền phong tỏa và nhật ký của Giám đốc, quyền của Quản trị hệ thống: không đổi.

## 4. Thay đổi CSDL (`database/records_retention.sql`)

1. `roles`: bỏ dòng `RECORDS_OFFICER`; enum `code` bỏ giá trị này; trigger kiêm nhiệm vai trò bỏ `RECORDS_OFFICER` khỏi danh sách.
2. `record_groups`: thêm `department_id` (NOT NULL, khóa ngoại `departments`). Loại tài liệu thuộc phòng theo nhóm của nó.
3. Nhãn không cần cột phòng: nhãn đã gắn với một nhóm (`retention_labels.group_id`) và trigger sẵn có chỉ cho áp loại tài liệu cùng nhóm, nên nhãn thuộc phòng của nhóm. Hồ sơ chỉ dùng được loại tài liệu của phòng mình: thủ tục `sp_check_type_department`, gọi khi thêm hồ sơ và khi đổi loại tài liệu.
4. Đợt hủy: trạng thái `DRAFT → PENDING_APPROVAL → APPROVED → COMPLETED` (và `CANCELLED`); cột `approver_id`, `approved_at`, `approval_comment` thay các cột cấp 1, cấp 2; CHECK người phê duyệt khác người lập. `disposal_batch_records`: bỏ `EXCLUDED` và `exclusion_requested`; `exclusion_reason` đổi thành `withdraw_reason`.
5. `role_permissions`: viết lại theo mục 3.
6. Dữ liệu cũ không chuyển được, phải nạp lại CSDL từ đầu (`docker compose down -v`, `init-admin`).

## 5. Thay đổi backend

| Chỗ | Việc |
|---|---|
| `modules/admin` | Danh sách vai trò còn 4 |
| `modules/catalog` | Tạo, sửa nhóm và loại theo phòng của Trưởng phòng; lọc danh sách theo phạm vi |
| `modules/labels` | Đề xuất chỉ gồm loại tài liệu của phòng mình; nhãn có phòng |
| `modules/records/workflow.js` | Hồ sơ do Trưởng phòng tạo thì Giám đốc duyệt; thông báo "thiếu nhãn" gửi Trưởng phòng của phòng |
| `modules/records` (tạo hồ sơ) | Chỉ chọn được loại tài liệu của phòng mình |
| `modules/retention` | Rà soát hết hạn theo phòng |
| `modules/disposals` | Bỏ duyệt cấp 1, đề nghị loại; gửi thì chờ Giám đốc; trả lại về Nháp |
| `modules/extensions`, `holds`, `jobs/expiryScan.js`, `jobs/disposalExecution.js` | Thông báo trước gửi CBLT, nay gửi Trưởng phòng của phòng liên quan (lỗi hủy thì gửi cả Quản trị hệ thống) |
| `modules/reports` | Phạm vi ALL chỉ còn Giám đốc |
| `tests/` | Sửa 10 tệp test có dùng CBLT; thêm test: Trưởng phòng không sửa được danh mục phòng khác, Giám đốc duyệt hồ sơ của Trưởng phòng, đợt hủy 1 cấp |
| `docs/danh-sach-api.md`, OpenAPI | Sinh lại |

## 5b. API đã đổi (giao diện FE-09 phải theo)

| API | Thay đổi |
|---|---|
| `POST /api/disposals` | Bỏ `departmentCode`: đợt luôn thuộc phòng của Trưởng phòng lập |
| `POST /api/disposals/{code}/submit` | Đợt sang `PENDING_APPROVAL`, báo Giám đốc |
| `POST /api/disposals/{code}/approve`, `.../return` | **Mới**, thay `approve-level-2`, `return-level-2` (quyền `DISPOSAL.APPROVE`) |
| `.../exclusions`, `.../exclusions/remove`, `.../approve-level-1`, `.../return-level-1` | **Bỏ** |
| Chi tiết đợt | `approval: { approver, approvedAt, comment } \| null` thay `level1`, `level2`; dòng hồ sơ bỏ `exclusionRequested`; `removed` chỉ còn `WITHDRAWN` |
| `GET /api/disposals/{code}/export`, `.../certificate` | Kiểm tra phạm vi: Trưởng phòng chỉ đợt của phòng mình (ngoài phạm vi 404) |
| `GET /api/records/approvals` | Bỏ `disposals` (cấp 1); Giám đốc: `disposalsLevel2` đổi thành `disposalsPending` (`submittedAt` thay `level1ApprovedAt`), `items` có thêm hồ sơ do Trưởng phòng tạo |
| `GET /api/retention/expired` | Theo phòng của Trưởng phòng; `lastExclusionReason` đổi thành `lastWithdrawReason` |
| `POST /api/retention/eligibility` | Hồ sơ phòng khác báo "Không tìm thấy hồ sơ" |
| `GET /api/catalog/*`, `GET /api/labels*` | Lọc theo phạm vi (Nhân viên, Trưởng phòng: phòng mình; Giám đốc: tất cả); nhóm, loại tài liệu, nhãn có thêm `department`; đề xuất nhãn có `department` |
| `POST /api/catalog/groups` | Nhóm thuộc phòng của người tạo |
| Thêm loại tài liệu, đề xuất nhãn | Chỉ với nhóm / nhãn của phòng mình (khác phòng: 422 hoặc 404) |
| `GET /api/reports/summary` | `batchesByStatus` còn 5 khóa; phạm vi ALL chỉ còn Giám đốc |
| `PUT /api/admin/users/{id}/roles`, `POST /api/admin/users` | Còn 4 vai trò |

## 6. Thay đổi giao diện (phần việc FE-09)

- Menu tự đổi theo quyền: Trưởng phòng có thêm Hồ sơ hết hạn, Danh mục, Nhãn lưu trữ, Đợt hủy (lập). Giám đốc không còn chỗ duyệt cấp 1.
- Đợt hủy: Steps còn Nháp → Chờ phê duyệt → Đã phê duyệt → Hoàn tất. Bỏ nút Đồng ý đợt, Đề nghị loại, Bỏ đề nghị loại.
- Hàng chờ duyệt của Giám đốc có thêm "Hồ sơ chờ duyệt lưu trữ" (hồ sơ của Trưởng phòng).
- Danh mục, Nhãn: bỏ ô chọn phòng (lấy phòng của người đăng nhập); Giám đốc chỉ xem.
- Quản trị → Tài khoản: còn 4 vai trò.
- `labels.js`, `ROLE_VN`, `BATCH_VN`, `DISPOSAL_ACTION_VN`: bỏ các mục của CBLT và duyệt cấp 1.

## 7. Cách làm và thứ tự

1. Merge `frontend` vào `main` trước (đang dở).
2. Nhóm duyệt tài liệu này. Có chỗ muốn đổi thì sửa ở đây trước.
3. Backend: nhánh `feature/be-bo-cblt` từ `main`. Viết bản vá CSDL + backend + test, chạy hết bộ test; nhóm áp, commit, PR vào `main`. **Xong 02/12.**
4. Giao diện: đặc tả FE-09 trong `ke-hoach-frontend.md` (**viết xong 02/12**, kèm cập nhật `man-hinh-theo-vai-tro.md`), làm trên `feature/fe-09-bo-cblt`, review như các phần trước.
5. Báo cáo: sửa theo mục 8.
6. Tạo dữ liệu mẫu mới cho 4 vai trò để kiểm thử và chụp ảnh.

## 8. Báo cáo cần sửa (đã thêm vào mục 7 của `ke-hoach.md`, #40–#44)

- Chương 1: danh sách tác nhân còn 4.
- Chương 2: bỏ mục 5.3 (Cán bộ lưu trữ), chuyển các chức năng sang 5.2 (Trưởng phòng) hoặc 5.4 (Giám đốc); sửa các quy trình QT có CBLT và duyệt cấp 1; sửa BM05, BM16 (người lập, người duyệt), BM13 (phạm vi).
- Chương 3: sơ đồ use case, bảng use case, bảng phân quyền, thiết kế CSDL (`record_groups`, `retention_labels`, `disposal_batches`, `roles`), danh sách màn hình.
- Mục 7 hiện có: các mục 11, 14, 15, 19–23, 28, 37 nói tới CBLT hoặc cấp 1 phải viết lại.
