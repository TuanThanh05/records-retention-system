# Biểu mẫu dữ liệu demo

Điền hoặc sửa các bảng dưới đây rồi chạy (trong thư mục `backend/`, máy chủ API không cần bật):

```bash
npm run seed                      # đọc file này: seed/du-lieu-demo.md
npm run seed -- duong-dan/khac.md # hoặc một file khác cùng mẫu
```

Quy tắc điền:

- Giữ nguyên tiêu đề các mục (`## 1.` … `## 9.`) và dòng tiêu đề của bảng; chỉ thêm, sửa, xóa các dòng dữ liệu.
- Ngày ghi `dd/mm/yyyy`. Ô để trống nghĩa là không có.
- Các giá trị chọn (vai trò, mốc tính, trạng thái…) phải ghi đúng một trong các giá trị liệt kê dưới mỗi bảng.
- Script chỉ chạy trên CSDL vừa tạo lại (chỉ có tài khoản Quản trị của `npm run init-admin`). Chạy sai chỗ nào, script báo lỗi trước khi tạo bất kỳ dữ liệu nào.

## 1. Thông tin chung

| Câu hỏi | Trả lời |
|---|---|
| Tên doanh nghiệp in trên biên bản hủy | Công ty TNHH Mẫu |
| Mật khẩu chung của mọi tài khoản demo (12–64 ký tự, kể cả Quản trị) | MKDemo123321 |
| Bật chế độ demo (tính theo giây) sau khi seed xong | Không |
| Số giây chờ hủy khi bật chế độ demo (10–3600) | 60 |
| Số hồ sơ Lưu trữ sinh thêm cho mỗi phòng (0–50, để biểu đồ thống kê có số liệu) | 8 |

Trả lời "Có / Không" cho câu hỏi thứ ba. Mật khẩu chỉ dùng cho dữ liệu demo; không được chứa phần trước dấu @ của email nào ở mục 3.

## 2. Phòng ban

Phòng của Quản trị (tạo bằng `init-admin`) đã có sẵn, không cần ghi lại.

| Mã phòng | Tên phòng |
|---|---|
| KT | Phòng Kế toán |
| NS | Phòng Nhân sự |

Mã: 1–10 chữ in hoa hoặc số, không dùng `BGD` (Ban Giám đốc do hệ thống tự tạo).

## 3. Tài khoản

| Email | Họ tên | Vai trò | Phòng |
|---|---|---|---|
| gd@congty.vn | Nguyễn Minh Đức | Giám đốc | |
| tp.kt@congty.vn | Trần Thị Thu Hà | Trưởng phòng | KT |
| nv.kt@congty.vn | Lê Văn Nam | Nhân viên | KT |
| tp.ns@congty.vn | Phạm Thị Lan | Trưởng phòng | NS |
| nv.ns@congty.vn | Hoàng Văn Bình | Nhân viên | NS |

Vai trò: `Giám đốc` (đúng 1 người, để trống Phòng), `Trưởng phòng` (mỗi phòng 1 người), `Nhân viên`, `Quản trị`.

## 4. Nhóm hồ sơ và loại tài liệu

Mỗi dòng là một loại tài liệu; nhóm lặp lại ở nhiều dòng thì chỉ tạo một lần. Trưởng phòng của phòng đó là người tạo.

| Phòng | Mã nhóm | Tên nhóm | Mã loại | Tên loại |
|---|---|---|---|---|
| KT | KTOAN | Kế toán | HDON | Hóa đơn |
| KT | KTOAN | Kế toán | BCTC | Báo cáo tài chính |
| KT | KTOAN | Kế toán | SOKT | Sổ kế toán |
| NS | NSU | Nhân sự | HDLD | Hợp đồng lao động |
| NS | NSU | Nhân sự | QDBN | Quyết định bổ nhiệm |

Mã nhóm, mã loại: 1–20 chữ in hoa, số, `_` hoặc `-`.

## 5. Nhãn lưu trữ

Trưởng phòng lập đề xuất, Giám đốc phê duyệt. Mỗi loại tài liệu chỉ thuộc một nhãn.

| Mã nhãn | Tên nhãn | Phòng | Mã nhóm | Thời hạn | Mốc tính | Tên sự kiện | Cảnh báo trước (ngày) | Có dữ liệu cá nhân | Loại áp dụng | Căn cứ pháp lý |
|---|---|---|---|---|---|---|---|---|---|---|
| CTKT | Chứng từ kế toán | KT | KTOAN | 1 năm | Cuối năm tài chính | | 30 | Không | HDON, BCTC | Quy chế lưu trữ nội bộ, mục chứng từ kế toán |
| SKT10 | Sổ kế toán | KT | KTOAN | 10 năm | Cuối năm tài chính | | 60 | Không | SOKT | Luật Kế toán 2015, Điều 41 |
| HSNLD | Hồ sơ người lao động | NS | NSU | 2 năm | Kết thúc sự kiện | Chấm dứt hợp đồng lao động | 30 | Có | HDLD | Quy chế nhân sự nội bộ |
| VV | Quyết định nhân sự | NS | NSU | Vĩnh viễn | | | | Không | QDBN | Quy chế nhân sự nội bộ |

- Thời hạn: `N năm` (1–100), `Vĩnh viễn`, hoặc `N giây` (1–86400, cần bản vá chế độ demo; mốc tính phải là `Ngày lưu trữ`).
- Mốc tính: `Ngày lưu trữ`, `Cuối năm tài chính`, `Kết thúc sự kiện` (bắt buộc ghi Tên sự kiện). Vĩnh viễn thì để trống.
- Có dữ liệu cá nhân: `Có` thì khi hủy, tiêu đề hồ sơ bị thay bằng mã.

## 6. Hồ sơ

| Tiêu đề | Mã loại | Người tạo | Ngày tài liệu | Ngày kết thúc sự kiện | Đánh dấu hết hiệu lực ngày | Trạng thái cuối | Lý do | Mô tả |
|---|---|---|---|---|---|---|---|---|
| Hóa đơn năm 2015 | HDON | nv.kt@congty.vn | 30/06/2015 | | | Hết hạn | | Hóa đơn GTGT đầu ra năm 2015 |
| Hóa đơn năm 2016 | HDON | nv.kt@congty.vn | 30/06/2016 | | | Hết hạn | | Hóa đơn GTGT đầu ra năm 2016 |
| Báo cáo tài chính 2016 | BCTC | nv.kt@congty.vn | 30/06/2016 | | | Chờ gia hạn | Còn cần đối chiếu số liệu với đợt kiểm toán năm 2027 | |
| Hóa đơn năm 2017 | HDON | nv.kt@congty.vn | 30/06/2017 | | | Hết hạn | | Hóa đơn GTGT đầu ra năm 2017 |
| Báo cáo tài chính 2018 | BCTC | nv.kt@congty.vn | 30/06/2018 | | | Hết hạn | | |
| Hóa đơn năm 2019 | HDON | nv.kt@congty.vn | 30/06/2019 | | | Đủ điều kiện hủy | | |
| Sổ cái năm 2024 | SOKT | nv.kt@congty.vn | 31/12/2024 | | | Lưu trữ | | Sổ cái tổng hợp các tài khoản năm 2024 |
| Hóa đơn tháng 10/2026 | HDON | nv.kt@congty.vn | 15/10/2026 | | | Bị từ chối | Bản scan thiếu chữ ký của kế toán trưởng | |
| Hóa đơn tháng 11/2026 | HDON | nv.kt@congty.vn | 15/11/2026 | | | Chờ duyệt lưu trữ | | |
| Bảng kê tạo nhầm | HDON | nv.kt@congty.vn | 01/11/2026 | | | Đã hủy bỏ | Tạo trùng với hồ sơ hóa đơn tháng 11 | |
| Báo cáo quản trị của Trưởng phòng 2025 | BCTC | tp.kt@congty.vn | 31/12/2025 | | | Chờ duyệt lưu trữ | | Hồ sơ do Trưởng phòng tạo, Giám đốc duyệt |
| Hợp đồng lao động – Nguyễn Văn A | HDLD | nv.ns@congty.vn | 01/03/2018 | | | Lưu trữ | | Người lao động đang làm việc |
| Hợp đồng lao động – Trần Thị B | HDLD | nv.ns@congty.vn | 01/03/2018 | 15/03/2020 | | Hết hạn | | |
| Hợp đồng lao động – Lê Văn C | HDLD | nv.ns@congty.vn | 01/06/2019 | | 31/01/2021 | Hết hạn | | Nghỉ việc theo quyết định 05/QĐ-NS |
| Quyết định bổ nhiệm Trưởng phòng Kế toán | QDBN | nv.ns@congty.vn | 15/01/2020 | | | Lưu trữ | | |

Trạng thái cuối (script tự làm các bước trung gian, người duyệt là Trưởng phòng của phòng, hồ sơ do Trưởng phòng tạo thì Giám đốc duyệt):

| Trạng thái cuối | Script làm gì |
|---|---|
| Đang sử dụng | Tạo hồ sơ, tải file PDF |
| Chờ duyệt lưu trữ | + gửi lưu trữ |
| Bị từ chối | + gửi, người duyệt từ chối với **Lý do** (hồ sơ về Đang sử dụng) |
| Đã hủy bỏ | Tạo rồi hủy bỏ với **Lý do** |
| Lưu trữ | + gửi, duyệt |
| Hết hạn | + gửi, duyệt, chạy quét hạn. Ngày hết hạn phải đã qua, nếu chưa script báo lỗi |
| Chờ gia hạn | Hết hạn + Nhân viên đề xuất gia hạn thêm 1 năm với **Lý do** |
| Đã gia hạn | Chờ gia hạn + Trưởng phòng duyệt |
| Đủ điều kiện hủy | Hết hạn + Trưởng phòng đánh dấu đủ điều kiện hủy |

- Đánh dấu hết hiệu lực ngày: chỉ cho nhãn mốc `Kết thúc sự kiện` khi chưa khai Ngày kết thúc sự kiện; Trưởng phòng đánh dấu sau khi duyệt.
- Tiêu đề không được trùng nhau. Hồ sơ đưa vào đợt hủy (mục 7) hoặc phong tỏa (mục 8) ghi trạng thái `Hết hạn` (phong tỏa được cả `Lưu trữ`).

## 7. Đợt hủy

Trưởng phòng của phòng lập đợt, Giám đốc xử lý. Hồ sơ trong đợt tự được đánh dấu đủ điều kiện hủy.

| Phòng | Lý do đề xuất hủy | Hồ sơ (tiêu đề, cách nhau bằng dấu ;) | Trạng thái cuối | Lý do trả lại |
|---|---|---|---|---|
| KT | Chứng từ kế toán năm 2015, 2016 đã hết thời hạn lưu trữ | Hóa đơn năm 2015; Hóa đơn năm 2016 | Hoàn tất | |
| KT | Báo cáo tài chính năm 2018 đã hết thời hạn lưu trữ | Báo cáo tài chính 2018 | Chờ phê duyệt | |
| NS | Hồ sơ người lao động đã nghỉ việc quá thời hạn lưu | Hợp đồng lao động – Trần Thị B | Bị trả lại | Cần bổ sung xác nhận đã thanh lý hợp đồng |

Trạng thái cuối: `Nháp`, `Chờ phê duyệt`, `Bị trả lại` (về Nháp kèm Lý do trả lại), `Đã phê duyệt` (đếm ngược theo số ngày chờ), `Hoàn tất` (đã hủy, có biên bản; script tạm bật chế độ demo để không phải chờ, cần bản vá chế độ demo).

## 8. Phong tỏa

Giám đốc đặt phong tỏa.

| Hồ sơ (tiêu đề, cách nhau bằng dấu ;) | Lý do | Căn cứ | Ngày dự kiến gỡ |
|---|---|---|---|
| Hóa đơn năm 2017 | Giữ lại phục vụ thanh tra thuế năm 2026 | Quyết định thanh tra số 123/QĐ-CCT | 30/06/2027 |

## 9. Ghi chú cho nhóm

Mục này script không đọc. Ghi lại thay đổi so với mẫu để cập nhật Bảng 5.3 trong báo cáo nếu cần.
