# Chế độ demo (thời hạn và thời gian chờ hủy tính theo giây)

Dùng khi demo trước hội đồng, để đi trọn vòng đời hồ sơ (lưu trữ → hết hạn → đợt hủy → hủy → biên bản) trong vài phút thay vì nhiều năm. Không mô tả trong báo cáo.

## Bật, tắt

Quản trị → **Tham số** → khung **Chế độ demo** → gạt công tắc. Việc bật / tắt được ghi nhật ký (`SETTING_UPDATE`) và Giám đốc nhận thông báo như mọi tham số khác.

| | Tắt (mặc định) | Bật |
|---|---|---|
| Thời hạn nhãn | Chỉ theo năm (1–100) | Thêm đơn vị **Giây** (1–86.400), mốc tính cố định là ngày lưu trữ |
| Thời gian chờ hủy sau khi Giám đốc phê duyệt | `DISPOSAL_WAIT_DAYS` ngày | `DISPOSAL_WAIT_SECONDS` giây (10–3.600, mặc định 60), sửa ngay dưới công tắc |
| Quét hạn | Mỗi ngày một lần theo `JOB_RUN_TIME` | Thêm: hồ sơ tính hạn theo giây đến hạn là quét ngay (bộ hẹn giờ kiểm tra mỗi 10 giây) |

Khi tắt lại: không lập, gửi, phê duyệt được nhãn theo giây và không duyệt lưu trữ hồ sơ thuộc nhãn theo giây. Hồ sơ đã có thời điểm hết hạn theo giây vẫn giữ nguyên.

Ở `NODE_ENV=production` không bật được chế độ demo, trừ khi đặt `ALLOW_DEMO_MODE=true` trong `backend/.env`.

## Kịch bản demo nhanh (khoảng 3 phút)

1. Quản trị bật chế độ demo, đặt số giây chờ hủy 30.
2. Trưởng phòng lập đề xuất nhãn: Có thời hạn → Đơn vị **Giây** → T = 30; Giám đốc phê duyệt.
3. Nhân viên tạo hồ sơ, tải file, gửi; Trưởng phòng duyệt → ngày hết hạn hiện đến từng giây.
4. Khoảng 30 giây sau hồ sơ tự chuyển **Hết hạn**.
5. Trưởng phòng đánh dấu đủ điều kiện, lập đợt, gửi; Giám đốc phê duyệt → đếm ngược theo giây.
6. Hết 30 giây, hệ thống tự hủy, đợt **Hoàn tất**, tải biên bản.

## Thay đổi kỹ thuật

- CSDL: `label_versions.retention_seconds`, `records.expires_at`, tham số `DEMO_MODE`, `DISPOSAL_WAIT_SECONDS`. Trigger `trg_records_update` thêm luật 8b (`expires_at` chỉ đặt khi duyệt, chỉ xóa khi gia hạn) và luật 9 chặn chuyển Hết hạn trước `expires_at`. Cần tạo lại CSDL: `docker compose down -v && docker compose up -d`, rồi `npm run init-admin`.
- API: `GET /api/auth/me` có thêm `demoMode`; đề xuất nhãn có thêm `retentionSeconds`; hạn của hồ sơ có thêm `expiresAt`.
- Lần quét do chế độ demo gọi ghi `job_runs.note` bắt đầu bằng "Chế độ demo" và không tính là lần quét hằng ngày.
- Test: `backend/tests/demo-mode.test.js`.
