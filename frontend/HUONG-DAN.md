# Frontend – Hệ thống quản lý lưu trữ và hủy dữ liệu

Giao diện một file (`index.html`, HTML + JavaScript thuần, không cần build), kèm `server.js` để chạy cùng nguồn với API.

## Cài đặt (làm một lần)
1. Chép 4 file này vào thư mục `frontend/` của repo (README.md cũ nói về React, bạn có thể giữ hoặc xóa).
2. Chạy backend theo `backend/README.md` (MySQL, `.env`, `npm run dev`, tạo admin bằng `scripts/init-admin.js`).

## Chạy
```bash
cd frontend
node server.js        # mở http://localhost:5173
```
`server.js` chuyển tiếp `/api` sang `http://localhost:3000` nên cookie phiên hoạt động. Đổi cổng backend: `API=http://localhost:4000 node server.js`.
Nếu chạy cổng khác 5173, thêm địa chỉ đó vào `CORS_ORIGINS` trong `backend/.env`.

## Kịch bản demo gợi ý (5 vai trò)
1. **Quản trị**: đăng nhập, đổi mật khẩu; tạo phòng ban và 4 tài khoản (nhân viên, trưởng phòng, cán bộ lưu trữ, giám đốc); xem mật khẩu tạm hiện một lần.
2. **Cán bộ lưu trữ**: Chính sách và nhãn → thêm nhóm hồ sơ, loại tài liệu → lập đề xuất nhãn → gửi duyệt. **Giám đốc** duyệt nhãn.
3. **Nhân viên**: tạo hồ sơ, tải tệp, gửi yêu cầu lưu trữ. **Trưởng phòng** vào "Chờ tôi duyệt" và duyệt.
4. **Hết hạn** (cần chỉnh CSDL để không phải chờ nhiều năm): `DB_ROOT_PASSWORD=... node frontend/demo-expire.mjs <MÃ_HỒ_SƠ>`, rồi Quản trị chạy "quét hạn ngay".
5. **Cán bộ lưu trữ**: Hồ sơ hết hạn → đánh dấu đủ điều kiện → lập đợt hủy → gửi duyệt. **Trưởng phòng** duyệt cấp 1, **Giám đốc** duyệt cấp 2 (có thể thu hồi trong thời gian chờ).
6. **Giám đốc**: Phong tỏa hồ sơ (thử với một hồ sơ hết hạn rồi gỡ). **Quản trị / Giám đốc**: Nhật ký và toàn vẹn → "Kiểm tra toàn vẹn chuỗi băm".

Lưu ý: bước thực hiện hủy thật chạy sau thời gian chờ (tham số `DISPOSAL_WAIT_DAYS`, tối thiểu 1 ngày), nên demo thường dừng ở trạng thái "Đã phê duyệt" và cho thấy đếm ngược.
Đăng nhập sai quá 10 lần mỗi phút sẽ bị giới hạn (`LOGIN_RATE_LIMIT`).

## Chức năng đã có (đối chiếu báo cáo và `docs/frontend/man-hinh-theo-vai-tro.md`)
- Chung: đăng nhập, đổi mật khẩu bắt buộc, chuông thông báo (bấm để nhảy tới đối tượng), menu theo quyền.
- Hồ sơ: tra cứu nhiều bộ lọc, xuất Excel/PDF, tạo hồ sơ có xem trước ngày hết hạn, sửa, tệp và phiên bản, xem/tải tệp, hủy bỏ, gửi/rút/duyệt/từ chối lưu trữ, lịch sử xử lý, lịch sử gia hạn.
- Cảnh báo hạn (3 tab, đánh dấu hết hiệu lực BM11), hồ sơ hết hạn (lọc, đánh dấu đủ điều kiện hủy), gia hạn (BM03).
- Đợt hủy: lập, sửa nháp, gửi, duyệt cấp 1 (loại hồ sơ), duyệt cấp 2, thu hồi, biên bản hủy, xuất danh mục.
- Chính sách: nhóm, loại tài liệu, đề xuất nhãn (BM02) có so sánh phiên bản và cảnh báo rút ngắn thời hạn, lịch sử phiên bản nhãn.
- Phong tỏa (BM04), thống kê theo kỳ (BM13), nhật ký có lọc và kiểm tra toàn vẹn theo khoảng bản ghi (BM18, BM19) kèm lịch sử kiểm tra.
- Quản trị: tài khoản, phòng ban, tham số, tác vụ định kỳ, sao lưu.

## Giới hạn hiện tại
- Chưa có nút "xuất điểm neo nhật ký": backend hiện chưa có API này (báo cáo mô tả neo chạy tự động bằng tác vụ ở phía backend).
- Chưa tối ưu cho điện thoại (báo cáo không yêu cầu).
