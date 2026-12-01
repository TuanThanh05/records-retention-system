# Danh sách API backend

Toàn bộ **99 API** backend đang có, chia theo nhóm chức năng. Cách gọi chung (cookie phiên, lỗi, ngày giờ, phân trang, tải file) xem [`huong-dan-frontend.md`](huong-dan-frontend.md); màn hình nào dùng API nào xem [`man-hinh-theo-vai-tro.md`](man-hinh-theo-vai-tro.md).

- Đường dẫn ghi đầy đủ, có tiền tố `/api`. `{code}`, `{id}` là tham số trên đường dẫn.
- **Quyền**: mã quyền người gọi phải có (xem `permissions` trong `GET /api/auth/me`). "hoặc" = có một trong các quyền là được.
- **Ví dụ trả về** là dữ liệu thật lấy khi chạy bộ test backend (tên, mã là dữ liệu test; email đã đổi thành `nguoidungN@congty.vn`; mảng dài chỉ giữ 2 phần tử đầu). Mọi `id` là **chuỗi**.
- Lỗi không ghi lại ở từng API: luôn có dạng `{ error: { code, message, details, requestId } }`, bảng mã lỗi ở mục 6 của hướng dẫn.
- Muốn thử nhanh: Swagger `http://localhost:3000/api/docs` (chỉ bật khi chạy dev) hoặc file [`../api.http`](../api.http).
- Khi backend đổi API, cập nhật file này cùng `docs/openapi.json` (`npm run docs:openapi` trong `backend/`).

## Mục lục

1. [Đăng nhập, tài khoản của tôi](#nhom-1) – 4 API
2. [Quản trị hệ thống](#nhom-2) – 19 API
3. [Nhóm hồ sơ, loại tài liệu](#nhom-3) – 11 API
4. [Nhãn lưu trữ](#nhom-4) – 11 API
5. [Hồ sơ](#nhom-5) – 17 API
6. [Theo dõi hạn, rà soát](#nhom-6) – 3 API
7. [Gia hạn](#nhom-7) – 5 API
8. [Phong tỏa](#nhom-8) – 5 API
9. [Thông báo](#nhom-9) – 4 API
10. [Đợt hủy, biên bản](#nhom-10) – 15 API
11. [Nhật ký](#nhom-11) – 3 API
12. [Thống kê](#nhom-12) – 1 API
13. [Hệ thống](#nhom-13) – 1 API

<a id="nhom-1"></a>
## 1. Đăng nhập, tài khoản của tôi

| # | Phương thức | Đường dẫn | Việc | Quyền |
|---|---|---|---|---|
| [1](#api-1) | `POST` | `/api/auth/login` | Đăng nhập (BM08) – cấp cookie phiên | – (không cần đăng nhập) |
| [2](#api-2) | `POST` | `/api/auth/logout` | Đăng xuất, thu hồi phiên | chỉ cần đăng nhập |
| [3](#api-3) | `POST` | `/api/auth/change-password` | Đổi mật khẩu (BM09) | ACCOUNT.CHANGE_PASSWORD |
| [4](#api-4) | `GET` | `/api/auth/me` | Thông tin người dùng, vai trò, quyền | chỉ cần đăng nhập |

<a id="api-1"></a>
### 1. `POST /api/auth/login`

Đăng nhập (BM08) – cấp cookie phiên. **Quyền:** – (không cần đăng nhập)

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `email` | string | có |  |
| `password` | string | có | dài ≥ 1; dài ≤ 128 |

Trả về **200**, ví dụ:

```json
{
  "mustChangePassword": false,
  "sessionExpiresAt": "2026-11-26T17:13:58.698Z"
}
```

<a id="api-2"></a>
### 2. `POST /api/auth/logout`

Đăng xuất, thu hồi phiên. **Quyền:** chỉ cần đăng nhập

Trả về **204**, không có nội dung.

<a id="api-3"></a>
### 3. `POST /api/auth/change-password`

Đổi mật khẩu (BM09). **Quyền:** ACCOUNT.CHANGE_PASSWORD

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `currentPassword` | string | có | dài ≥ 1; dài ≤ 128 |
| `newPassword` | string | có | dài ≥ 1; dài ≤ 256 |
| `confirmPassword` | string | có | dài ≥ 1; dài ≤ 256 |

Trả về **200**, ví dụ:

```json
{
  "mustChangePassword": false,
  "sessionExpiresAt": "2026-11-26T17:14:06.828Z"
}
```

<a id="api-4"></a>
### 4. `GET /api/auth/me`

Thông tin người dùng, vai trò, quyền. **Quyền:** chỉ cần đăng nhập

Trả về **200**, ví dụ:

```json
{
  "id": "27",
  "email": "nguoidung1@congty.vn",
  "fullName": "Người dùng test",
  "department": {
    "id": "29",
    "code": "T753FD6F",
    "name": "Phòng test T753FD6F"
  },
  "roles": [
    {
      "code": "EMPLOYEE",
      "name": "Nhân viên"
    }
  ],
  "permissions": [
    {
      "code": "ACCOUNT.CHANGE_PASSWORD",
      "scope": "OWN"
    },
    {
      "code": "EXTENSION.REQUEST",
      "scope": "DEPARTMENT"
    },
    "… (còn 8 phần tử)"
  ],
  "mustChangePassword": false,
  "sessionExpiresAt": "2026-11-26T17:14:04.236Z"
}
```

<a id="nhom-2"></a>
## 2. Quản trị hệ thống

| # | Phương thức | Đường dẫn | Việc | Quyền |
|---|---|---|---|---|
| [5](#api-5) | `GET` | `/api/admin/departments` | Danh sách phòng ban | ADMIN.DEPARTMENTS |
| [6](#api-6) | `POST` | `/api/admin/departments` | Tạo phòng ban (BM20) | ADMIN.DEPARTMENTS |
| [7](#api-7) | `PATCH` | `/api/admin/departments/{code}` | Sửa phòng ban | ADMIN.DEPARTMENTS |
| [8](#api-8) | `POST` | `/api/admin/departments/{code}/deactivate` | Ngừng hoạt động phòng ban | ADMIN.DEPARTMENTS |
| [9](#api-9) | `POST` | `/api/admin/departments/{code}/activate` | Mở lại phòng ban | ADMIN.DEPARTMENTS |
| [10](#api-10) | `GET` | `/api/admin/users` | Danh sách tài khoản | ADMIN.USERS |
| [11](#api-11) | `POST` | `/api/admin/users` | Tạo tài khoản (BM21) – trả mật khẩu tạm một lần | ADMIN.USERS |
| [12](#api-12) | `GET` | `/api/admin/users/{id}` | Chi tiết tài khoản | ADMIN.USERS |
| [13](#api-13) | `PATCH` | `/api/admin/users/{id}` | Sửa tài khoản | ADMIN.USERS |
| [14](#api-14) | `POST` | `/api/admin/users/{id}/lock` | Khóa tài khoản | ADMIN.USERS |
| [15](#api-15) | `POST` | `/api/admin/users/{id}/unlock` | Mở khóa tài khoản | ADMIN.USERS |
| [16](#api-16) | `POST` | `/api/admin/users/{id}/reset-password` | Đặt lại mật khẩu – trả mật khẩu tạm một lần | ADMIN.USERS |
| [17](#api-17) | `PUT` | `/api/admin/users/{id}/roles` | Gán / thu hồi vai trò (BM21 phần B) | ADMIN.ROLES |
| [18](#api-18) | `GET` | `/api/admin/settings` | Danh sách tham số hệ thống (BM22) | ADMIN.SETTINGS |
| [19](#api-19) | `PATCH` | `/api/admin/settings/{key}` | Sửa tham số hệ thống | ADMIN.SETTINGS |
| [20](#api-20) | `GET` | `/api/admin/jobs/runs` | Lịch sử chạy tác vụ định kỳ | ADMIN.JOBS |
| [21](#api-21) | `POST` | `/api/admin/jobs/{job}/run` | Chạy tay tác vụ (quét hạn / thực hiện hủy) | ADMIN.JOBS |
| [22](#api-22) | `GET` | `/api/admin/backups` | Danh sách bản sao lưu, lần sao lưu gần nhất | ADMIN.BACKUP |
| [23](#api-23) | `POST` | `/api/admin/backups/run` | Chạy sao lưu thủ công | ADMIN.BACKUP |

<a id="api-5"></a>
### 5. `GET /api/admin/departments`

Danh sách phòng ban. **Quyền:** ADMIN.DEPARTMENTS

Trả về **200**, ví dụ:

```json
{
  "items": [
    {
      "code": "CNTT",
      "name": "CNTT",
      "status": "ACTIVE",
      "parentCode": null,
      "head": null,
      "activeUsers": 1,
      "createdAt": "2026-11-26T09:13:48.306Z"
    },
    {
      "code": "D1D328F9",
      "name": "Phòng Kế toán test",
      "status": "ACTIVE",
      "parentCode": null,
      "head": null,
      "activeUsers": 0,
      "createdAt": "2026-11-26T09:13:58.760Z"
    },
    "… (còn 8 phần tử)"
  ]
}
```

<a id="api-6"></a>
### 6. `POST /api/admin/departments`

Tạo phòng ban (BM20). **Quyền:** ADMIN.DEPARTMENTS

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `code` | string | có | mẫu `^[A-Z0-9]{1,10}$` |
| `name` | string | có | dài ≥ 1; dài ≤ 150 |
| `parentCode` | string \| null |  | mẫu `^[A-Z0-9]{1,10}$` |

Trả về **201**, ví dụ:

```json
{
  "code": "D1D328F9",
  "name": "Phòng Kế toán test",
  "status": "ACTIVE",
  "parentCode": null
}
```

<a id="api-7"></a>
### 7. `PATCH /api/admin/departments/{code}`

Sửa phòng ban. **Quyền:** ADMIN.DEPARTMENTS

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^[A-Z0-9]{1,10}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `name` | string |  | dài ≥ 1; dài ≤ 150 |
| `parentCode` | string \| null |  | mẫu `^[A-Z0-9]{1,10}$` |

Trả về **200**, ví dụ:

```json
{
  "code": "DBA35503",
  "name": "Tên mới",
  "status": "ACTIVE",
  "parentCode": null
}
```

<a id="api-8"></a>
### 8. `POST /api/admin/departments/{code}/deactivate`

Ngừng hoạt động phòng ban. **Quyền:** ADMIN.DEPARTMENTS

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^[A-Z0-9]{1,10}$` |

Trả về **200**, ví dụ:

```json
{
  "code": "D9E90F5B",
  "status": "INACTIVE"
}
```

<a id="api-9"></a>
### 9. `POST /api/admin/departments/{code}/activate`

Mở lại phòng ban. **Quyền:** ADMIN.DEPARTMENTS

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^[A-Z0-9]{1,10}$` |

Trả về **200**, ví dụ:

```json
{
  "code": "D9E90F5B",
  "status": "ACTIVE"
}
```

<a id="api-10"></a>
### 10. `GET /api/admin/users`

Danh sách tài khoản. **Quyền:** ADMIN.USERS

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `q` | query | string |  | dài ≤ 100 |
| `departmentCode` | query | string |  | mẫu `^[A-Z0-9]{1,10}$` |
| `status` | query | string |  | `ACTIVE` / `LOCKED` |
| `role` | query | string |  | `EMPLOYEE` / `DEPARTMENT_HEAD` / `RECORDS_OFFICER` / `DIRECTOR` / `SYSTEM_ADMIN` |
| `page` | query | integer |  | ≥ 1; mặc định `1` |
| `pageSize` | query | integer |  | ≥ 1; ≤ 100; mặc định `20` |

Trả về **200**, ví dụ:

```json
{
  "items": [
    {
      "id": "20",
      "email": "nguoidung3@congty.vn",
      "fullName": "Người dùng API",
      "status": "ACTIVE",
      "department": {
        "code": "TF73ABBA",
        "name": "Phòng test TF73ABBA"
      },
      "roles": [
        "DEPARTMENT_HEAD"
      ],
      "mustChangePassword": true,
      "lastLoginAt": null,
      "lockedAt": null,
      "createdAt": "2026-11-26T09:14:04.106Z",
      "createdBy": "nguoidung4@congty.vn"
    },
    {
      "id": "19",
      "email": "nguoidung5@congty.vn",
      "fullName": "Người dùng API",
      "status": "ACTIVE",
      "department": {
        "code": "TF73ABBA",
        "name": "Phòng test TF73ABBA"
      },
      "roles": [
        "EMPLOYEE"
      ],
      "mustChangePassword": true,
      "lastLoginAt": null,
      "lockedAt": null,
      "createdAt": "2026-11-26T09:14:03.846Z",
      "createdBy": "nguoidung4@congty.vn"
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 2
}
```

<a id="api-11"></a>
### 11. `POST /api/admin/users`

Tạo tài khoản (BM21) – trả mật khẩu tạm một lần. **Quyền:** ADMIN.USERS

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `email` | string | có |  |
| `fullName` | string | có | dài ≥ 1; dài ≤ 100 |
| `departmentCode` | string | có | mẫu `^[A-Z0-9]{1,10}$` |
| `roles` | mảng string | có | ≥ 1 phần tử; mỗi phần tử: `EMPLOYEE` / `DEPARTMENT_HEAD` / `RECORDS_OFFICER` / `DIRECTOR` / `SYSTEM_ADMIN` |

Trả về **201**, ví dụ:

```json
{
  "user": {
    "id": "7",
    "email": "nguoidung6@congty.vn",
    "fullName": "Người dùng API",
    "status": "ACTIVE",
    "department": {
      "code": "TB67C0F5",
      "name": "Phòng test TB67C0F5"
    },
    "roles": [
      "EMPLOYEE"
    ],
    "mustChangePassword": true,
    "lastLoginAt": null,
    "lockedAt": null,
    "createdAt": "2026-11-26T09:13:59.212Z",
    "createdBy": "nguoidung4@congty.vn"
  },
  "tempPassword": "hZAqK-viPLhGJDiDaxYmPZbY"
}
```

<a id="api-12"></a>
### 12. `GET /api/admin/users/{id}`

Chi tiết tài khoản. **Quyền:** ADMIN.USERS

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `id` | đường dẫn | string | có | mẫu `^\d{1,19}$` |

Trả về **200**, ví dụ:

```json
{
  "id": "26",
  "email": "nguoidung7@congty.vn",
  "fullName": "Người dùng test",
  "status": "ACTIVE",
  "department": {
    "code": "T9E858EA",
    "name": "Phòng test T9E858EA"
  },
  "roles": [
    "EMPLOYEE"
  ],
  "mustChangePassword": false,
  "lastLoginAt": null,
  "lockedAt": null,
  "createdAt": "2026-11-26T09:14:04.213Z",
  "createdBy": "admin@congty.vn"
}
```

<a id="api-13"></a>
### 13. `PATCH /api/admin/users/{id}`

Sửa tài khoản. **Quyền:** ADMIN.USERS

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `id` | đường dẫn | string | có | mẫu `^\d{1,19}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `fullName` | string |  | dài ≥ 1; dài ≤ 100 |
| `departmentCode` | string |  | mẫu `^[A-Z0-9]{1,10}$` |

Trả về **200**, ví dụ:

```json
{
  "id": "13",
  "email": "nguoidung8@congty.vn",
  "fullName": "Tên mới",
  "status": "ACTIVE",
  "department": {
    "code": "TE883B2A",
    "name": "Phòng test TE883B2A"
  },
  "roles": [
    "EMPLOYEE"
  ],
  "mustChangePassword": true,
  "lastLoginAt": null,
  "lockedAt": null,
  "createdAt": "2026-11-26T09:14:01.336Z",
  "createdBy": "nguoidung4@congty.vn"
}
```

<a id="api-14"></a>
### 14. `POST /api/admin/users/{id}/lock`

Khóa tài khoản. **Quyền:** ADMIN.USERS

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `id` | đường dẫn | string | có | mẫu `^\d{1,19}$` |

Trả về **200**, ví dụ:

```json
{
  "id": "15",
  "email": "nguoidung9@congty.vn",
  "fullName": "Người dùng test",
  "status": "LOCKED",
  "department": {
    "code": "T0ED247B",
    "name": "Phòng test T0ED247B"
  },
  "roles": [
    "EMPLOYEE"
  ],
  "mustChangePassword": false,
  "lastLoginAt": "2026-11-26T09:14:01.628Z",
  "lockedAt": "2026-11-26T09:14:01.636Z",
  "createdAt": "2026-11-26T09:14:01.621Z",
  "createdBy": "admin@congty.vn"
}
```

<a id="api-15"></a>
### 15. `POST /api/admin/users/{id}/unlock`

Mở khóa tài khoản. **Quyền:** ADMIN.USERS

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `id` | đường dẫn | string | có | mẫu `^\d{1,19}$` |

Trả về **200**, ví dụ:

```json
{
  "id": "15",
  "email": "nguoidung9@congty.vn",
  "fullName": "Người dùng test",
  "status": "ACTIVE",
  "department": {
    "code": "T0ED247B",
    "name": "Phòng test T0ED247B"
  },
  "roles": [
    "EMPLOYEE"
  ],
  "mustChangePassword": false,
  "lastLoginAt": "2026-11-26T09:14:01.628Z",
  "lockedAt": null,
  "createdAt": "2026-11-26T09:14:01.621Z",
  "createdBy": "admin@congty.vn"
}
```

<a id="api-16"></a>
### 16. `POST /api/admin/users/{id}/reset-password`

Đặt lại mật khẩu – trả mật khẩu tạm một lần. **Quyền:** ADMIN.USERS

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `id` | đường dẫn | string | có | mẫu `^\d{1,19}$` |

Trả về **200**, ví dụ:

```json
{
  "tempPassword": "TRYVTl0Jz1qB_NSHkn1w-rFq"
}
```

<a id="api-17"></a>
### 17. `PUT /api/admin/users/{id}/roles`

Gán / thu hồi vai trò (BM21 phần B). **Quyền:** ADMIN.ROLES

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `id` | đường dẫn | string | có | mẫu `^\d{1,19}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `roles` | mảng string | có | ≥ 1 phần tử; mỗi phần tử: `EMPLOYEE` / `DEPARTMENT_HEAD` / `RECORDS_OFFICER` / `DIRECTOR` / `SYSTEM_ADMIN` |

Trả về **200**, ví dụ:

```json
{
  "userId": "21",
  "roles": [
    "EMPLOYEE",
    "RECORDS_OFFICER"
  ],
  "changed": true
}
```

<a id="api-18"></a>
### 18. `GET /api/admin/settings`

Danh sách tham số hệ thống (BM22). **Quyền:** ADMIN.SETTINGS

Trả về **200**, ví dụ:

```json
{
  "items": [
    {
      "key": "BACKUP_RETENTION_DAYS",
      "value": 30,
      "type": "INTEGER",
      "min": 7,
      "max": 30,
      "description": "Số ngày giữ bản sao lưu",
      "updatedAt": "2026-11-26T09:13:47.600Z",
      "updatedBy": null
    },
    {
      "key": "COMPANY_NAME",
      "value": "Công ty TNHH Mẫu",
      "type": "STRING",
      "min": null,
      "max": null,
      "description": "Tên doanh nghiệp in trên biên bản hủy",
      "updatedAt": "2026-11-26T09:13:47.600Z",
      "updatedBy": null
    },
    "… (còn 9 phần tử)"
  ]
}
```

<a id="api-19"></a>
### 19. `PATCH /api/admin/settings/{key}`

Sửa tham số hệ thống. **Quyền:** ADMIN.SETTINGS

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `key` | đường dẫn | string | có | mẫu `^[A-Z_]{1,50}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `value` | string \| number | có |  |

Trả về **200**, ví dụ:

```json
{
  "key": "BACKUP_RETENTION_DAYS",
  "value": 14,
  "type": "INTEGER",
  "min": 7,
  "max": 30,
  "description": "Số ngày giữ bản sao lưu",
  "updatedAt": "2026-11-26T09:14:04.262Z",
  "updatedBy": "nguoidung4@congty.vn"
}
```

<a id="api-20"></a>
### 20. `GET /api/admin/jobs/runs`

Lịch sử chạy tác vụ định kỳ. **Quyền:** ADMIN.JOBS

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `jobName` | query | string |  | `EXPIRY_SCAN` / `DISPOSAL_EXECUTION` / `BACKUP` |
| `page` | query | integer |  | ≥ 1; mặc định `1` |

Trả về **200**, ví dụ:

```json
{
  "page": 1,
  "pageSize": 20,
  "total": 16,
  "items": [
    {
      "id": "19",
      "jobName": "EXPIRY_SCAN",
      "runType": "MANUAL",
      "triggeredBy": "nguoidung10@congty.vn",
      "startedAt": "2026-11-26T09:14:13.902Z",
      "finishedAt": "2026-11-26T09:14:13.907Z",
      "result": "SUCCESS",
      "processedCount": 0,
      "errorCount": 0,
      "note": "Hết hạn: 0; cảnh báo: 0; lỗi: 0"
    },
    {
      "id": "18",
      "jobName": "EXPIRY_SCAN",
      "runType": "MANUAL",
      "triggeredBy": "nguoidung10@congty.vn",
      "startedAt": "2026-11-26T09:14:13.859Z",
      "finishedAt": "2026-11-26T09:14:13.886Z",
      "result": "SUCCESS",
      "processedCount": 2,
      "errorCount": 0,
      "note": "Hết hạn: 1; cảnh báo: 1; lỗi: 0"
    },
    "… (còn 14 phần tử)"
  ]
}
```

<a id="api-21"></a>
### 21. `POST /api/admin/jobs/{job}/run`

Chạy tay tác vụ (quét hạn / thực hiện hủy). **Quyền:** ADMIN.JOBS

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `job` | đường dẫn | string | có | `expiry-scan` / `disposal-execution` |

Trả về **200**, ví dụ:

```json
{
  "runId": "1",
  "result": "SUCCESS",
  "processedCount": 1,
  "errorCount": 0,
  "note": "Hết hạn: 1; cảnh báo: 0; lỗi: 0"
}
```

<a id="api-22"></a>
### 22. `GET /api/admin/backups`

Danh sách bản sao lưu, lần sao lưu gần nhất. **Quyền:** ADMIN.BACKUP

Trả về **200**, ví dụ:

```json
{
  "lastRun": {
    "startedAt": "2026-11-26T09:14:16.233Z",
    "finishedAt": "2026-11-26T09:14:16.454Z",
    "result": "SUCCESS",
    "note": "rr-backup-2026-11-26T09-14-16Z.rrbk (125410 byte, 29 file kho); xóa 1 bản cũ"
  },
  "items": [
    {
      "name": "rr-backup-2026-11-26T09-14-16Z.rrbk",
      "sizeBytes": 125410,
      "createdAt": "2026-11-26T09:14:16.448Z"
    },
    {
      "name": "rr-backup-2026-11-26T09-14-13Z.rrbk",
      "sizeBytes": 114533,
      "createdAt": "2026-11-26T09:14:14.256Z"
    }
  ]
}
```

<a id="api-23"></a>
### 23. `POST /api/admin/backups/run`

Chạy sao lưu thủ công. **Quyền:** ADMIN.BACKUP

Trả về **200**, ví dụ:

```json
{
  "runId": "24",
  "result": "SUCCESS",
  "processedCount": 30,
  "errorCount": 0,
  "note": "rr-backup-2026-11-26T09-14-16Z.rrbk (125410 byte, 29 file kho); xóa 1 bản cũ"
}
```

<a id="nhom-3"></a>
## 3. Nhóm hồ sơ, loại tài liệu

| # | Phương thức | Đường dẫn | Việc | Quyền |
|---|---|---|---|---|
| [24](#api-24) | `GET` | `/api/catalog/groups` | Danh sách nhóm hồ sơ | CATALOG.MANAGE hoặc LABEL.VIEW hoặc RECORD.CREATE hoặc RECORD.VIEW |
| [25](#api-25) | `POST` | `/api/catalog/groups` | Thêm nhóm hồ sơ (BM14) | CATALOG.MANAGE |
| [26](#api-26) | `PATCH` | `/api/catalog/groups/{code}` | Sửa nhóm hồ sơ | CATALOG.MANAGE |
| [27](#api-27) | `POST` | `/api/catalog/groups/{code}/deactivate` | Ngừng sử dụng nhóm | CATALOG.MANAGE |
| [28](#api-28) | `POST` | `/api/catalog/groups/{code}/activate` | Mở lại nhóm | CATALOG.MANAGE |
| [29](#api-29) | `GET` | `/api/catalog/document-types` | Danh sách loại tài liệu | CATALOG.MANAGE hoặc LABEL.VIEW hoặc RECORD.CREATE hoặc RECORD.VIEW |
| [30](#api-30) | `POST` | `/api/catalog/document-types` | Thêm loại tài liệu (BM15) | CATALOG.MANAGE |
| [31](#api-31) | `GET` | `/api/catalog/document-types/{code}` | Chi tiết loại tài liệu | CATALOG.MANAGE hoặc LABEL.VIEW hoặc RECORD.CREATE hoặc RECORD.VIEW |
| [32](#api-32) | `PATCH` | `/api/catalog/document-types/{code}` | Sửa loại tài liệu | CATALOG.MANAGE |
| [33](#api-33) | `POST` | `/api/catalog/document-types/{code}/deactivate` | Ngừng sử dụng loại tài liệu | CATALOG.MANAGE |
| [34](#api-34) | `POST` | `/api/catalog/document-types/{code}/activate` | Mở lại loại tài liệu | CATALOG.MANAGE |

<a id="api-24"></a>
### 24. `GET /api/catalog/groups`

Danh sách nhóm hồ sơ. **Quyền:** CATALOG.MANAGE hoặc LABEL.VIEW hoặc RECORD.CREATE hoặc RECORD.VIEW

Trả về **200**, ví dụ:

```json
{
  "items": [
    {
      "code": "G0AFD03",
      "name": "Nhóm G0AFD03",
      "description": null,
      "status": "ACTIVE",
      "typeCount": 1,
      "activeLabels": 1,
      "createdAt": "2026-11-26T09:14:10.478Z"
    },
    {
      "code": "G12653C",
      "name": "Nhóm G12653C",
      "description": null,
      "status": "ACTIVE",
      "typeCount": 1,
      "activeLabels": 0,
      "createdAt": "2026-11-26T09:14:19.453Z"
    },
    "… (còn 30 phần tử)"
  ]
}
```

<a id="api-25"></a>
### 25. `POST /api/catalog/groups`

Thêm nhóm hồ sơ (BM14). **Quyền:** CATALOG.MANAGE

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `code` | string | có | mẫu `^[A-Z0-9_-]{1,20}$` |
| `name` | string | có | dài ≥ 1; dài ≤ 150 |
| `description` | string \| null |  | dài ≤ 500 |

Trả về **201**, ví dụ:

```json
{
  "code": "GD4BFEC",
  "name": "Nhóm GD4BFEC",
  "description": null,
  "status": "ACTIVE"
}
```

<a id="api-26"></a>
### 26. `PATCH /api/catalog/groups/{code}`

Sửa nhóm hồ sơ. **Quyền:** CATALOG.MANAGE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^[A-Z0-9_-]{1,20}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `name` | string |  | dài ≥ 1; dài ≤ 150 |
| `description` | string \| null |  | dài ≤ 500 |

Trả về **200**, ví dụ:

```json
{
  "code": "GCD5E8C",
  "name": "Tài chính – Kế toán",
  "description": "Chứng từ kế toán",
  "status": "ACTIVE"
}
```

<a id="api-27"></a>
### 27. `POST /api/catalog/groups/{code}/deactivate`

Ngừng sử dụng nhóm. **Quyền:** CATALOG.MANAGE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^[A-Z0-9_-]{1,20}$` |

Trả về **200**, ví dụ:

```json
{
  "code": "G76CE49",
  "status": "INACTIVE"
}
```

<a id="api-28"></a>
### 28. `POST /api/catalog/groups/{code}/activate`

Mở lại nhóm. **Quyền:** CATALOG.MANAGE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^[A-Z0-9_-]{1,20}$` |

Trả về **200**, ví dụ:

```json
{
  "code": "G76CE49",
  "status": "ACTIVE"
}
```

<a id="api-29"></a>
### 29. `GET /api/catalog/document-types`

Danh sách loại tài liệu. **Quyền:** CATALOG.MANAGE hoặc LABEL.VIEW hoặc RECORD.CREATE hoặc RECORD.VIEW

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `groupCode` | query | string |  | mẫu `^[A-Z0-9_-]{1,20}$` |
| `status` | query | string |  | `ACTIVE` / `INACTIVE` |
| `usable` | query | string |  | `true` / `false` |

Trả về **200**, ví dụ:

```json
{
  "items": [
    {
      "code": "T1C68D8E",
      "name": "Loại T1C68D8E",
      "description": null,
      "status": "ACTIVE",
      "group": {
        "code": "G55AD58",
        "name": "Nhóm G55AD58"
      },
      "label": {
        "code": "L16987D",
        "versionNo": 1,
        "name": "Nhãn test",
        "retentionType": "FIXED",
        "retentionYears": 1,
        "startTrigger": "FISCAL_YEAR_END",
        "eventName": null,
        "warningDays": 30,
        "containsPersonalData": false
      },
      "usable": true,
      "createdAt": "2026-11-26T09:14:15.455Z"
    },
    {
      "code": "T325D986",
      "name": "Loại T325D986",
      "description": null,
      "status": "ACTIVE",
      "group": {
        "code": "GC115F1",
        "name": "Nhóm GC115F1"
      },
      "label": {
        "code": "L4417CD",
        "versionNo": 1,
        "name": "Nhãn test",
        "retentionType": "FIXED",
        "retentionYears": 1,
        "startTrigger": "FISCAL_YEAR_END",
        "eventName": null,
        "warningDays": 365,
        "containsPersonalData": false
      },
      "usable": true,
      "createdAt": "2026-11-26T09:14:13.285Z"
    },
    "… (còn 9 phần tử)"
  ]
}
```

<a id="api-30"></a>
### 30. `POST /api/catalog/document-types`

Thêm loại tài liệu (BM15). **Quyền:** CATALOG.MANAGE

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `code` | string | có | mẫu `^[A-Z0-9_-]{1,20}$` |
| `name` | string | có | dài ≥ 1; dài ≤ 150 |
| `groupCode` | string | có | mẫu `^[A-Z0-9_-]{1,20}$` |
| `description` | string \| null |  | dài ≤ 500 |

Trả về **201**, ví dụ:

```json
{
  "code": "T3DA3046",
  "name": "Loại T3DA3046",
  "description": null,
  "status": "ACTIVE",
  "group": {
    "code": "GD4BFEC",
    "name": "Nhóm GD4BFEC"
  },
  "label": null,
  "usable": false,
  "createdAt": "2026-11-26T09:14:08.232Z"
}
```

<a id="api-31"></a>
### 31. `GET /api/catalog/document-types/{code}`

Chi tiết loại tài liệu. **Quyền:** CATALOG.MANAGE hoặc LABEL.VIEW hoặc RECORD.CREATE hoặc RECORD.VIEW

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^[A-Z0-9_-]{1,20}$` |

Trả về **200**, ví dụ:

```json
{
  "code": "T13CBBAC",
  "name": "Loại T13CBBAC",
  "description": null,
  "status": "ACTIVE",
  "group": {
    "code": "G3162D4",
    "name": "Nhóm G3162D4"
  },
  "label": null,
  "usable": false,
  "createdAt": "2026-11-26T09:14:19.169Z"
}
```

<a id="api-32"></a>
### 32. `PATCH /api/catalog/document-types/{code}`

Sửa loại tài liệu. **Quyền:** CATALOG.MANAGE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^[A-Z0-9_-]{1,20}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `name` | string |  | dài ≥ 1; dài ≤ 150 |
| `description` | string \| null |  | dài ≤ 500 |

Trả về **200**, ví dụ:

```json
{
  "code": "T85145B9",
  "name": "Hóa đơn GTGT",
  "description": null,
  "status": "ACTIVE",
  "group": {
    "code": "G7E2DFD",
    "name": "Nhóm G7E2DFD"
  },
  "label": null,
  "usable": false,
  "createdAt": "2026-11-26T09:14:19.199Z"
}
```

<a id="api-33"></a>
### 33. `POST /api/catalog/document-types/{code}/deactivate`

Ngừng sử dụng loại tài liệu. **Quyền:** CATALOG.MANAGE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^[A-Z0-9_-]{1,20}$` |

Trả về **200**, ví dụ:

```json
{
  "code": "T252BF98",
  "name": "Loại T252BF98",
  "description": null,
  "status": "INACTIVE",
  "group": {
    "code": "G6162B4",
    "name": "Nhóm G6162B4"
  },
  "label": {
    "code": "LE9EC4D",
    "versionNo": 1,
    "name": "Nhãn test",
    "retentionType": "FIXED",
    "retentionYears": 10,
    "startTrigger": "FISCAL_YEAR_END",
    "eventName": null,
    "warningDays": 30,
    "containsPersonalData": false
  },
  "usable": false,
  "createdAt": "2026-11-26T09:14:17.884Z"
}
```

<a id="api-34"></a>
### 34. `POST /api/catalog/document-types/{code}/activate`

Mở lại loại tài liệu. **Quyền:** CATALOG.MANAGE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^[A-Z0-9_-]{1,20}$` |

Trả về **200**, ví dụ:

```json
{
  "code": "T85145B9",
  "name": "Hóa đơn GTGT",
  "description": null,
  "status": "ACTIVE",
  "group": {
    "code": "G7E2DFD",
    "name": "Nhóm G7E2DFD"
  },
  "label": null,
  "usable": false,
  "createdAt": "2026-11-26T09:14:19.199Z"
}
```

<a id="nhom-4"></a>
## 4. Nhãn lưu trữ

| # | Phương thức | Đường dẫn | Việc | Quyền |
|---|---|---|---|---|
| [35](#api-35) | `GET` | `/api/labels/proposals` | Danh sách đề xuất nhãn | LABEL.VIEW |
| [36](#api-36) | `POST` | `/api/labels/proposals` | Lập đề xuất nhãn (BM02) – tạo / sửa / ngừng áp dụng | LABEL.PROPOSE |
| [37](#api-37) | `GET` | `/api/labels/proposals/{id}` | Chi tiết đề xuất kèm so sánh, cảnh báo rút ngắn | LABEL.VIEW |
| [38](#api-38) | `PATCH` | `/api/labels/proposals/{id}` | Sửa đề xuất ở Nháp / Bị từ chối | LABEL.PROPOSE |
| [39](#api-39) | `POST` | `/api/labels/proposals/{id}/submit` | Gửi đề xuất cho Giám đốc | LABEL.PROPOSE |
| [40](#api-40) | `POST` | `/api/labels/proposals/{id}/withdraw` | Rút đề xuất về Nháp | LABEL.PROPOSE |
| [41](#api-41) | `POST` | `/api/labels/proposals/{id}/approve` | Giám đốc phê duyệt đề xuất nhãn | LABEL.APPROVE |
| [42](#api-42) | `POST` | `/api/labels/proposals/{id}/reject` | Giám đốc từ chối đề xuất nhãn | LABEL.APPROVE |
| [43](#api-43) | `GET` | `/api/labels` | Danh sách nhãn | LABEL.VIEW |
| [44](#api-44) | `GET` | `/api/labels/{code}` | Nhãn và lịch sử phiên bản | LABEL.VIEW |
| [45](#api-45) | `GET` | `/api/labels/{code}/compare` | So sánh hai phiên bản nhãn | LABEL.VIEW |

<a id="api-35"></a>
### 35. `GET /api/labels/proposals`

Danh sách đề xuất nhãn. **Quyền:** LABEL.VIEW

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `status` | query | string |  | `DRAFT` / `PENDING` / `ACTIVE` / `RETIRED` / `REJECTED` |

Trả về **200**, ví dụ:

```json
{
  "items": [
    {
      "id": "30",
      "labelCode": "NS-1N-461882",
      "groupCode": "NS461882",
      "versionNo": 1,
      "proposalType": "CREATE",
      "status": "ACTIVE",
      "labelName": "Hồ sơ nhân sự 1 năm",
      "retentionType": "FIXED",
      "retentionYears": 1,
      "startTrigger": "EVENT_END",
      "eventName": "Nhân viên nghỉ việc",
      "warningDays": 30,
      "containsPersonalData": true,
      "legalBasis": "Quy chế nội bộ",
      "proposalReason": "Ban hành nhãn cho hợp đồng lao động",
      "documentTypes": [],
      "createdBy": "nguoidung13@congty.vn",
      "createdAt": "2026-11-26T09:14:21.913Z",
      "submittedAt": "2026-11-26T09:14:21.929Z",
      "reviewedBy": "nguoidung14@congty.vn",
      "reviewedAt": "2026-11-26T09:14:21.946Z",
      "reviewComment": null,
      "effectiveAt": "2026-11-26T09:14:21.946Z",
      "retiredAt": null
    },
    {
      "id": "29",
      "labelCode": "LDF632F",
      "groupCode": "GB920D6",
      "versionNo": 1,
      "proposalType": "CREATE",
      "status": "ACTIVE",
      "labelName": "Nhãn test",
      "retentionType": "FIXED",
      "retentionYears": 5,
      "startTrigger": "EVENT_END",
      "eventName": "Nhân viên nghỉ việc",
      "warningDays": 30,
      "containsPersonalData": false,
      "legalBasis": "Quy định nội bộ",
      "proposalReason": "Tạo nhãn phục vụ kiểm thử",
      "documentTypes": [],
      "createdBy": "nguoidung15@congty.vn",
      "createdAt": "2026-11-26T09:14:20.765Z",
      "submittedAt": "2026-11-26T09:14:20.774Z",
      "reviewedBy": "nguoidung14@congty.vn",
      "reviewedAt": "2026-11-26T09:14:20.785Z",
      "reviewComment": null,
      "effectiveAt": "2026-11-26T09:14:20.785Z",
      "retiredAt": null
    },
    "… (còn 28 phần tử)"
  ]
}
```

<a id="api-36"></a>
### 36. `POST /api/labels/proposals`

Lập đề xuất nhãn (BM02) – tạo / sửa / ngừng áp dụng. **Quyền:** LABEL.PROPOSE

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|

Trả về **201**, ví dụ:

```json
{
  "id": "1",
  "labelCode": "L5913A6",
  "groupCode": "GD4BFEC",
  "versionNo": 1,
  "proposalType": "CREATE",
  "status": "DRAFT",
  "labelName": "Nhãn test",
  "retentionType": "FIXED",
  "retentionYears": 1,
  "startTrigger": "FISCAL_YEAR_END",
  "eventName": null,
  "warningDays": 30,
  "containsPersonalData": false,
  "legalBasis": "Quy định nội bộ",
  "proposalReason": "Tạo nhãn phục vụ kiểm thử",
  "documentTypes": [
    "T3DA3046"
  ],
  "createdBy": "nguoidung28@congty.vn",
  "createdAt": "2026-11-26T09:14:08.253Z",
  "submittedAt": null,
  "reviewedBy": null,
  "reviewedAt": null,
  "reviewComment": null,
  "effectiveAt": null,
  "retiredAt": null,
  "comparison": null,
  "warnings": []
}
```

<a id="api-37"></a>
### 37. `GET /api/labels/proposals/{id}`

Chi tiết đề xuất kèm so sánh, cảnh báo rút ngắn. **Quyền:** LABEL.VIEW

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `id` | đường dẫn | string | có | mẫu `^\d{1,19}$` |

Trả về **200**, ví dụ:

```json
{
  "id": "21",
  "labelCode": "L0B6F08",
  "groupCode": "G7B28F8",
  "versionNo": 2,
  "proposalType": "UPDATE",
  "status": "PENDING",
  "labelName": "Nhãn L0B6F08",
  "retentionType": "FIXED",
  "retentionYears": 5,
  "startTrigger": "FISCAL_YEAR_END",
  "eventName": null,
  "warningDays": 30,
  "containsPersonalData": false,
  "legalBasis": "Quy định nội bộ 2026",
  "proposalReason": "Rút ngắn theo quy định nội bộ mới",
  "documentTypes": [
    "T3B28DC2"
  ],
  "createdBy": "nguoidung17@congty.vn",
  "createdAt": "2026-11-26T09:14:19.667Z",
  "submittedAt": "2026-11-26T09:14:19.676Z",
  "reviewedBy": null,
  "reviewedAt": null,
  "reviewComment": null,
  "effectiveAt": null,
  "retiredAt": null,
  "comparison": {
    "againstVersionNo": 1,
    "changes": [
      {
        "field": "retentionYears",
        "label": "Thời hạn T (năm)",
        "old": 10,
        "new": 5
      },
      {
        "field": "legalBasis",
        "label": "Căn cứ pháp lý",
        "old": "Điều 13 Nghị định 174/2016/NĐ-CP",
        "new": "Quy định nội bộ 2026"
      },
      "… (còn 1 phần tử)"
    ]
  },
  "warnings": [
    {
      "code": "SHORTENED_PERIOD",
      "message": "Rút ngắn thời hạn: thời hạn mới ngắn hơn phiên bản đang hiệu lực",
      "old": "10 năm",
      "new": "5 năm",
      "affectedRecords": 0
    }
  ]
}
```

<a id="api-38"></a>
### 38. `PATCH /api/labels/proposals/{id}`

Sửa đề xuất ở Nháp / Bị từ chối. **Quyền:** LABEL.PROPOSE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `id` | đường dẫn | string | có | mẫu `^\d{1,19}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `labelName` | string |  | dài ≥ 1; dài ≤ 150 |
| `legalBasis` | string |  | dài ≥ 1; dài ≤ 1000 |
| `retentionType` | string |  | `FIXED` / `PERMANENT` |
| `retentionYears` | integer \| null |  |  |
| `startTrigger` | string \| null |  | `ARCHIVED_DATE` / `FISCAL_YEAR_END` / `EVENT_END` |
| `eventName` | string \| null |  | dài ≤ 100 |
| `warningDays` | integer \| null |  |  |
| `containsPersonalData` | boolean |  |  |
| `documentTypeCodes` | mảng string |  | ≤ 200 phần tử; mỗi phần tử: mẫu `^[A-Z0-9_-]{1,20}$` |
| `proposalReason` | string |  | dài ≥ 10; dài ≤ 1000 |

Trả về **200**, ví dụ:

```json
{
  "id": "16",
  "labelCode": "L772E5A",
  "groupCode": "G34F693",
  "versionNo": 1,
  "proposalType": "CREATE",
  "status": "DRAFT",
  "labelName": "Nhãn L772E5A",
  "retentionType": "FIXED",
  "retentionYears": 5,
  "startTrigger": "FISCAL_YEAR_END",
  "eventName": null,
  "warningDays": 30,
  "containsPersonalData": false,
  "legalBasis": "Điều 13 Nghị định 174/2016/NĐ-CP",
  "proposalReason": "Thiết lập ban đầu cho chứng từ kế toán",
  "documentTypes": [
    "T1A51595"
  ],
  "createdBy": "nguoidung17@congty.vn",
  "createdAt": "2026-11-26T09:14:19.409Z",
  "submittedAt": null,
  "reviewedBy": null,
  "reviewedAt": null,
  "reviewComment": null,
  "effectiveAt": null,
  "retiredAt": null,
  "comparison": null,
  "warnings": []
}
```

<a id="api-39"></a>
### 39. `POST /api/labels/proposals/{id}/submit`

Gửi đề xuất cho Giám đốc. **Quyền:** LABEL.PROPOSE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `id` | đường dẫn | string | có | mẫu `^\d{1,19}$` |

Trả về **200**, ví dụ:

```json
{
  "id": "1",
  "labelCode": "L5913A6",
  "groupCode": "GD4BFEC",
  "versionNo": 1,
  "proposalType": "CREATE",
  "status": "PENDING",
  "labelName": "Nhãn test",
  "retentionType": "FIXED",
  "retentionYears": 1,
  "startTrigger": "FISCAL_YEAR_END",
  "eventName": null,
  "warningDays": 30,
  "containsPersonalData": false,
  "legalBasis": "Quy định nội bộ",
  "proposalReason": "Tạo nhãn phục vụ kiểm thử",
  "documentTypes": [
    "T3DA3046"
  ],
  "createdBy": "nguoidung28@congty.vn",
  "createdAt": "2026-11-26T09:14:08.253Z",
  "submittedAt": "2026-11-26T09:14:08.270Z",
  "reviewedBy": null,
  "reviewedAt": null,
  "reviewComment": null,
  "effectiveAt": null,
  "retiredAt": null,
  "comparison": null,
  "warnings": []
}
```

<a id="api-40"></a>
### 40. `POST /api/labels/proposals/{id}/withdraw`

Rút đề xuất về Nháp. **Quyền:** LABEL.PROPOSE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `id` | đường dẫn | string | có | mẫu `^\d{1,19}$` |

Trả về **200**, ví dụ:

```json
{
  "id": "17",
  "labelCode": "LED2978",
  "groupCode": "G12653C",
  "versionNo": 1,
  "proposalType": "CREATE",
  "status": "DRAFT",
  "labelName": "Nhãn LED2978",
  "retentionType": "FIXED",
  "retentionYears": 10,
  "startTrigger": "FISCAL_YEAR_END",
  "eventName": null,
  "warningDays": 30,
  "containsPersonalData": false,
  "legalBasis": "Điều 13 Nghị định 174/2016/NĐ-CP",
  "proposalReason": "Thiết lập ban đầu cho chứng từ kế toán",
  "documentTypes": [
    "T329EBB0"
  ],
  "createdBy": "nguoidung17@congty.vn",
  "createdAt": "2026-11-26T09:14:19.468Z",
  "submittedAt": "2026-11-26T09:14:19.476Z",
  "reviewedBy": null,
  "reviewedAt": null,
  "reviewComment": null,
  "effectiveAt": null,
  "retiredAt": null,
  "comparison": null,
  "warnings": []
}
```

<a id="api-41"></a>
### 41. `POST /api/labels/proposals/{id}/approve`

Giám đốc phê duyệt đề xuất nhãn. **Quyền:** LABEL.APPROVE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `id` | đường dẫn | string | có | mẫu `^\d{1,19}$` |

Trả về **200**, ví dụ:

```json
{
  "id": "1",
  "labelCode": "L5913A6",
  "groupCode": "GD4BFEC",
  "versionNo": 1,
  "proposalType": "CREATE",
  "status": "ACTIVE",
  "labelName": "Nhãn test",
  "retentionType": "FIXED",
  "retentionYears": 1,
  "startTrigger": "FISCAL_YEAR_END",
  "eventName": null,
  "warningDays": 30,
  "containsPersonalData": false,
  "legalBasis": "Quy định nội bộ",
  "proposalReason": "Tạo nhãn phục vụ kiểm thử",
  "documentTypes": [
    "T3DA3046"
  ],
  "createdBy": "nguoidung28@congty.vn",
  "createdAt": "2026-11-26T09:14:08.253Z",
  "submittedAt": "2026-11-26T09:14:08.270Z",
  "reviewedBy": "nguoidung14@congty.vn",
  "reviewedAt": "2026-11-26T09:14:08.285Z",
  "reviewComment": null,
  "effectiveAt": "2026-11-26T09:14:08.285Z",
  "retiredAt": null,
  "typesWithoutLabel": []
}
```

<a id="api-42"></a>
### 42. `POST /api/labels/proposals/{id}/reject`

Giám đốc từ chối đề xuất nhãn. **Quyền:** LABEL.APPROVE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `id` | đường dẫn | string | có | mẫu `^\d{1,19}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `comment` | string | có | dài ≥ 10; dài ≤ 500 |

Trả về **200**, ví dụ:

```json
{
  "id": "18",
  "labelCode": "LB0E6E6",
  "groupCode": "GB3FB04",
  "versionNo": 1,
  "proposalType": "CREATE",
  "status": "REJECTED",
  "labelName": "Nhãn LB0E6E6",
  "retentionType": "FIXED",
  "retentionYears": 10,
  "startTrigger": "FISCAL_YEAR_END",
  "eventName": null,
  "warningDays": 30,
  "containsPersonalData": false,
  "legalBasis": "Điều 13 Nghị định 174/2016/NĐ-CP",
  "proposalReason": "Thiết lập ban đầu cho chứng từ kế toán",
  "documentTypes": [
    "T1C5D568"
  ],
  "createdBy": "nguoidung17@congty.vn",
  "createdAt": "2026-11-26T09:14:19.526Z",
  "submittedAt": "2026-11-26T09:14:19.536Z",
  "reviewedBy": "nguoidung14@congty.vn",
  "reviewedAt": "2026-11-26T09:14:19.548Z",
  "reviewComment": "Căn cứ pháp lý chưa đúng điều khoản",
  "effectiveAt": null,
  "retiredAt": null,
  "comparison": null,
  "warnings": []
}
```

<a id="api-43"></a>
### 43. `GET /api/labels`

Danh sách nhãn. **Quyền:** LABEL.VIEW

Trả về **200**, ví dụ:

```json
{
  "items": [
    {
      "code": "KT-B06E7",
      "name": "Nhãn KT-B06E7",
      "group": {
        "code": "G50622E",
        "name": "Nhóm G50622E"
      },
      "active": {
        "versionNo": 1,
        "retentionType": "FIXED",
        "retentionYears": 10,
        "startTrigger": "FISCAL_YEAR_END",
        "eventName": null,
        "warningDays": 30,
        "containsPersonalData": false,
        "effectiveAt": "2026-11-26T09:14:19.276Z"
      },
      "documentTypes": [
        "T626F5C9",
        "TFCBA697"
      ],
      "openProposal": null
    },
    {
      "code": "L0477A3",
      "name": "Nhãn L0477A3",
      "group": {
        "code": "GD2D599",
        "name": "Nhóm GD2D599"
      },
      "active": null,
      "documentTypes": [],
      "openProposal": {
        "id": "15",
        "versionNo": 1,
        "status": "DRAFT",
        "proposalType": "CREATE"
      }
    },
    "… (còn 21 phần tử)"
  ]
}
```

<a id="api-44"></a>
### 44. `GET /api/labels/{code}`

Nhãn và lịch sử phiên bản. **Quyền:** LABEL.VIEW

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^[A-Z0-9-]{1,20}$` |

Trả về **200**, ví dụ:

```json
{
  "code": "L0B6F08",
  "name": "Nhãn L0B6F08",
  "versions": [
    {
      "id": "20",
      "labelCode": "L0B6F08",
      "groupCode": "G7B28F8",
      "versionNo": 1,
      "proposalType": "CREATE",
      "status": "RETIRED",
      "labelName": "Nhãn L0B6F08",
      "retentionType": "FIXED",
      "retentionYears": 10,
      "startTrigger": "FISCAL_YEAR_END",
      "eventName": null,
      "warningDays": 30,
      "containsPersonalData": false,
      "legalBasis": "Điều 13 Nghị định 174/2016/NĐ-CP",
      "proposalReason": "Thiết lập ban đầu cho chứng từ kế toán",
      "documentTypes": [
        "T3B28DC2",
        "TCAA48FE"
      ],
      "createdBy": "nguoidung17@congty.vn",
      "createdAt": "2026-11-26T09:14:19.635Z",
      "submittedAt": "2026-11-26T09:14:19.643Z",
      "reviewedBy": "nguoidung14@congty.vn",
      "reviewedAt": "2026-11-26T09:14:19.658Z",
      "reviewComment": null,
      "effectiveAt": "2026-11-26T09:14:19.658Z",
      "retiredAt": "2026-11-26T09:14:19.694Z",
      "recordCount": 0
    },
    {
      "id": "21",
      "labelCode": "L0B6F08",
      "groupCode": "G7B28F8",
      "versionNo": 2,
      "proposalType": "UPDATE",
      "status": "ACTIVE",
      "labelName": "Nhãn L0B6F08",
      "retentionType": "FIXED",
      "retentionYears": 5,
      "startTrigger": "FISCAL_YEAR_END",
      "eventName": null,
      "warningDays": 30,
      "containsPersonalData": false,
      "legalBasis": "Quy định nội bộ 2026",
      "proposalReason": "Rút ngắn theo quy định nội bộ mới",
      "documentTypes": [
        "T3B28DC2"
      ],
      "createdBy": "nguoidung17@congty.vn",
      "createdAt": "2026-11-26T09:14:19.667Z",
      "submittedAt": "2026-11-26T09:14:19.676Z",
      "reviewedBy": "nguoidung14@congty.vn",
      "reviewedAt": "2026-11-26T09:14:19.695Z",
      "reviewComment": null,
      "effectiveAt": "2026-11-26T09:14:19.695Z",
      "retiredAt": null,
      "recordCount": 0
    }
  ]
}
```

<a id="api-45"></a>
### 45. `GET /api/labels/{code}/compare`

So sánh hai phiên bản nhãn. **Quyền:** LABEL.VIEW

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^[A-Z0-9-]{1,20}$` |
| `from` | query | integer | có | ≥ 1 |
| `to` | query | integer | có | ≥ 1 |

Trả về **200**, ví dụ:

```json
{
  "labelCode": "L0B6F08",
  "from": 1,
  "to": 2,
  "changes": [
    {
      "field": "retentionYears",
      "label": "Thời hạn T (năm)",
      "old": 10,
      "new": 5
    },
    {
      "field": "legalBasis",
      "label": "Căn cứ pháp lý",
      "old": "Điều 13 Nghị định 174/2016/NĐ-CP",
      "new": "Quy định nội bộ 2026"
    },
    "… (còn 1 phần tử)"
  ]
}
```

<a id="nhom-5"></a>
## 5. Hồ sơ

| # | Phương thức | Đường dẫn | Việc | Quyền |
|---|---|---|---|---|
| [46](#api-46) | `GET` | `/api/records` | Tra cứu hồ sơ (BM07), 20 dòng/trang | RECORD.VIEW |
| [47](#api-47) | `POST` | `/api/records` | Tạo hồ sơ (BM01) | RECORD.CREATE |
| [48](#api-48) | `GET` | `/api/records/export` | Xuất danh sách hồ sơ ra XLSX / PDF (tối đa 5.000 dòng) | RECORD.EXPORT |
| [49](#api-49) | `GET` | `/api/records/approvals` | Hàng chờ duyệt của tôi (Trưởng phòng, Cán bộ lưu trữ, Giám đốc) | RECORD.APPROVE_ARCHIVE hoặc DISPOSAL.APPROVE_LEVEL_2 |
| [50](#api-50) | `GET` | `/api/records/expiry-preview` | Xem trước ngày hết hạn dự kiến khi tạo hồ sơ | RECORD.CREATE |
| [51](#api-51) | `GET` | `/api/records/{code}` | Chi tiết hồ sơ, file, lịch sử xử lý | RECORD.VIEW |
| [52](#api-52) | `PATCH` | `/api/records/{code}` | Sửa hồ sơ khi Đang sử dụng | RECORD.UPDATE |
| [53](#api-53) | `POST` | `/api/records/{code}/cancel` | Hủy bỏ hồ sơ tạo nhầm (BM06) | RECORD.CANCEL |
| [54](#api-54) | `POST` | `/api/records/{code}/files` | Tải file lên (mã hóa AES-256-GCM) | RECORD.UPDATE |
| [55](#api-55) | `POST` | `/api/records/{code}/files/{fileId}/versions` | Thay file – tạo phiên bản mới | RECORD.UPDATE |
| [56](#api-56) | `POST` | `/api/records/{code}/files/{fileId}/remove` | Gỡ file khỏi danh sách đang dùng | RECORD.UPDATE |
| [57](#api-57) | `GET` | `/api/records/{code}/files/{fileId}/content` | Xem / tải file (giải mã, kiểm tra toàn vẹn) | RECORD.DOWNLOAD |
| [58](#api-58) | `POST` | `/api/records/{code}/submit` | Gửi yêu cầu lưu trữ | RECORD.SUBMIT |
| [59](#api-59) | `POST` | `/api/records/{code}/withdraw` | Rút yêu cầu lưu trữ | RECORD.SUBMIT |
| [60](#api-60) | `POST` | `/api/records/{code}/approve` | Duyệt lưu trữ – gắn nhãn, tính hạn chính thức | RECORD.APPROVE_ARCHIVE |
| [61](#api-61) | `POST` | `/api/records/{code}/reject` | Từ chối lưu trữ (BM10) | RECORD.APPROVE_ARCHIVE |
| [62](#api-62) | `POST` | `/api/records/{code}/mark-ended` | Đánh dấu hết hiệu lực (BM11) | RECORD.MARK_ENDED |

<a id="api-46"></a>
### 46. `GET /api/records`

Tra cứu hồ sơ (BM07), 20 dòng/trang. **Quyền:** RECORD.VIEW

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `q` | query | string |  | dài ≤ 100 |
| `groupCode` | query | string |  | dài ≤ 20 |
| `documentTypeCode` | query | string |  | mẫu `^[A-Z0-9_-]{1,20}$` |
| `status` | query | mảng string |  | mỗi phần tử: `IN_USE` / `PENDING_ARCHIVE` / `ARCHIVED` / `EXPIRED` / `PENDING_DISPOSAL` / `DISPOSED` / `CANCELLED`; nhiều giá trị: `status=A,B` |
| `validity` | query | string |  | `VALID` / `ENDED` |
| `onHold` | query | string |  | `true` / `false` |
| `documentDateFrom` | query | string |  | ngày `YYYY-MM-DD` |
| `documentDateTo` | query | string |  | ngày `YYYY-MM-DD` |
| `expiryDateFrom` | query | string |  | ngày `YYYY-MM-DD` |
| `expiryDateTo` | query | string |  | ngày `YYYY-MM-DD` |
| `mine` | query | string |  | `true` / `false` |
| `sortBy` | query | string |  | `createdAt` / `expiryDate` / `code`; mặc định `createdAt` |
| `sortDir` | query | string |  | `asc` / `desc`; mặc định `desc` |
| `page` | query | integer |  | ≥ 1; mặc định `1` |

Trả về **200**, ví dụ:

```json
{
  "page": 1,
  "pageSize": 20,
  "total": 8,
  "items": [
    {
      "code": "HS-T417EF72-2026-000001",
      "title": "Hợp đồng mua bán số 07",
      "status": "IN_USE",
      "validity": "VALID",
      "isOnHold": false,
      "documentDate": "2026-06-15",
      "createdAt": "2026-11-26T09:14:17.744Z",
      "expiry": null,
      "documentType": {
        "code": "T8641B08",
        "name": "Loại T8641B08"
      },
      "group": {
        "code": "GAB085B",
        "name": "Nhóm GAB085B"
      },
      "department": "T417EF72",
      "createdBy": "nguoidung29@congty.vn",
      "label": null
    },
    {
      "code": "HS-T417EF72-2026-000002",
      "title": "Hợp đồng mua bán số 07",
      "status": "IN_USE",
      "validity": "VALID",
      "isOnHold": false,
      "documentDate": "2026-06-15",
      "createdAt": "2026-11-26T09:14:17.797Z",
      "expiry": null,
      "documentType": {
        "code": "T8641B08",
        "name": "Loại T8641B08"
      },
      "group": {
        "code": "GAB085B",
        "name": "Nhóm GAB085B"
      },
      "department": "T417EF72",
      "createdBy": "nguoidung29@congty.vn",
      "label": null
    },
    "… (còn 6 phần tử)"
  ]
}
```

<a id="api-47"></a>
### 47. `POST /api/records`

Tạo hồ sơ (BM01). **Quyền:** RECORD.CREATE

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `title` | string | có | dài ≤ 255 |
| `documentTypeCode` | string | có | mẫu `^[A-Z0-9_-]{1,20}$` |
| `documentDate` | string | có | ngày `YYYY-MM-DD` |
| `eventEndDate` | string \| null |  | ngày `YYYY-MM-DD` |
| `description` | string \| null |  | dài ≤ 2000 |

Trả về **201**, ví dụ:

```json
{
  "code": "HS-TF155E7C-2026-000001",
  "title": "Chờ hủy",
  "description": null,
  "status": "IN_USE",
  "validity": "VALID",
  "isOnHold": false,
  "isDisposalEligible": false,
  "documentDate": "2019-03-01",
  "eventEndDate": null,
  "eventNote": null,
  "documentType": {
    "code": "T3DA3046",
    "name": "Loại T3DA3046"
  },
  "group": {
    "code": "GD4BFEC",
    "name": "Nhóm GD4BFEC"
  },
  "department": {
    "code": "TF155E7C",
    "name": "Phòng test TF155E7C"
  },
  "createdBy": {
    "email": "nguoidung30@congty.vn",
    "fullName": "Người dùng test"
  },
  "createdAt": "2026-11-26T09:14:08.459Z",
  "label": {
    "code": "L5913A6",
    "versionNo": 1,
    "name": "Nhãn test",
    "retentionType": "FIXED",
    "retentionYears": 1,
    "startTrigger": "FISCAL_YEAR_END",
    "eventName": null,
    "containsPersonalData": false,
    "applied": false
  },
  "expiry": {
    "kind": "DATE",
    "startDate": "2019-12-31",
    "expiryDate": "2020-12-31",
    "official": false
  },
  "lastRejectionReason": null,
  "cancelReason": null,
  "cancelledAt": null,
  "disposedAt": null,
  "files": [],
  "history": [
    {
      "seq": 93,
      "at": "2026-11-26T09:14:08.462Z",
      "action": "RECORD_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung30@congty.vn",
      "reason": null
    }
  ]
}
```

<a id="api-48"></a>
### 48. `GET /api/records/export`

Xuất danh sách hồ sơ ra XLSX / PDF (tối đa 5.000 dòng). **Quyền:** RECORD.EXPORT

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `q` | query | string |  | dài ≤ 100 |
| `groupCode` | query | string |  | dài ≤ 20 |
| `documentTypeCode` | query | string |  | mẫu `^[A-Z0-9_-]{1,20}$` |
| `status` | query | mảng string |  | mỗi phần tử: `IN_USE` / `PENDING_ARCHIVE` / `ARCHIVED` / `EXPIRED` / `PENDING_DISPOSAL` / `DISPOSED` / `CANCELLED`; nhiều giá trị: `status=A,B` |
| `validity` | query | string |  | `VALID` / `ENDED` |
| `onHold` | query | string |  | `true` / `false` |
| `documentDateFrom` | query | string |  | ngày `YYYY-MM-DD` |
| `documentDateTo` | query | string |  | ngày `YYYY-MM-DD` |
| `expiryDateFrom` | query | string |  | ngày `YYYY-MM-DD` |
| `expiryDateTo` | query | string |  | ngày `YYYY-MM-DD` |
| `mine` | query | string |  | `true` / `false` |
| `sortBy` | query | string |  | `createdAt` / `expiryDate` / `code`; mặc định `createdAt` |
| `sortDir` | query | string |  | `asc` / `desc`; mặc định `desc` |
| `page` | query | integer |  | ≥ 1; mặc định `1` |
| `format` | query | string |  | `xlsx` / `pdf`; mặc định `xlsx` |

Trả về **200**: file nhị phân `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`, tên file trong `Content-Disposition` (ví dụ `attachment; filename="danh-sach-ho-so.xlsx"`).

<a id="api-49"></a>
### 49. `GET /api/records/approvals`

Hàng chờ duyệt của tôi (Trưởng phòng, Cán bộ lưu trữ, Giám đốc). **Quyền:** RECORD.APPROVE_ARCHIVE hoặc DISPOSAL.APPROVE_LEVEL_2

Trả về **200**, ví dụ:

```json
{
  "items": [
    {
      "code": "HS-T417EF72-2026-000004",
      "title": "Hợp đồng mua bán số 07",
      "documentDate": "2026-06-15",
      "submittedAt": "2026-11-26T09:14:18.050Z",
      "waitingDays": 0,
      "documentType": {
        "code": "T8641B08",
        "name": "Loại T8641B08"
      },
      "department": "T417EF72",
      "createdBy": {
        "email": "nguoidung29@congty.vn",
        "fullName": "Người dùng test"
      }
    }
  ],
  "extensions": [],
  "disposals": []
}
```

<a id="api-50"></a>
### 50. `GET /api/records/expiry-preview`

Xem trước ngày hết hạn dự kiến khi tạo hồ sơ. **Quyền:** RECORD.CREATE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `documentTypeCode` | query | string | có | mẫu `^[A-Z0-9_-]{1,20}$` |
| `documentDate` | query | string | có | ngày `YYYY-MM-DD` |
| `eventEndDate` | query | string \| null |  | ngày `YYYY-MM-DD` |

Trả về **200**, ví dụ:

```json
{
  "label": {
    "code": "LEF2947",
    "versionNo": 1,
    "name": "Nhãn test",
    "retentionType": "FIXED",
    "retentionYears": 10,
    "startTrigger": "FISCAL_YEAR_END",
    "eventName": null
  },
  "expected": {
    "kind": "DATE",
    "startDate": "2026-12-31",
    "expiryDate": "2036-12-31"
  }
}
```

<a id="api-51"></a>
### 51. `GET /api/records/{code}`

Chi tiết hồ sơ, file, lịch sử xử lý. **Quyền:** RECORD.VIEW

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |

Trả về **200**, ví dụ:

```json
{
  "code": "HS-TF155E7C-2026-000002",
  "title": "HS-TF155E7C-2026-000002",
  "description": null,
  "status": "DISPOSED",
  "validity": "VALID",
  "isOnHold": false,
  "isDisposalEligible": true,
  "documentDate": "2019-03-01",
  "eventEndDate": null,
  "eventNote": null,
  "documentType": {
    "code": "TDCB8E6D",
    "name": "Loại TDCB8E6D"
  },
  "group": {
    "code": "G6C56D3",
    "name": "Nhóm G6C56D3"
  },
  "department": {
    "code": "TF155E7C",
    "name": "Phòng test TF155E7C"
  },
  "createdBy": {
    "email": "nguoidung30@congty.vn",
    "fullName": "Người dùng test"
  },
  "createdAt": "2026-11-26T09:14:08.651Z",
  "label": {
    "code": "L7FCA4C",
    "versionNo": 1,
    "name": "Nhãn test",
    "retentionType": "FIXED",
    "retentionYears": 1,
    "startTrigger": "FISCAL_YEAR_END",
    "eventName": null,
    "containsPersonalData": true,
    "applied": true
  },
  "expiry": {
    "kind": "DATE",
    "startDate": "2019-12-31",
    "expiryDate": "2020-12-31",
    "official": true
  },
  "lastRejectionReason": null,
  "cancelReason": null,
  "cancelledAt": null,
  "disposedAt": "2026-11-26T09:14:08.880Z",
  "files": [
    {
      "id": "2",
      "originalName": "chung-tu.pdf",
      "isActive": true,
      "versions": [
        {
          "versionNo": 1,
          "format": "PDF",
          "sizeBytes": 125,
          "sha256": "79370862c6cb54e96ed3125464c11e4ce3e8b08fb5048723695b6b9e9728d701",
          "uploadedBy": "nguoidung30@congty.vn",
          "uploadedAt": "2026-11-26T09:14:08.666Z",
          "contentAvailable": false,
          "purged": true
        },
        {
          "versionNo": 2,
          "format": "PNG",
          "sizeBytes": 69,
          "sha256": "b1ff9c8ea3a780bad09b346c423d2d0e46815926879b18e841d928376a946640",
          "uploadedBy": "nguoidung30@congty.vn",
          "uploadedAt": "2026-11-26T09:14:08.685Z",
          "contentAvailable": false,
          "purged": true
        }
      ]
    }
  ],
  "history": [
    {
      "seq": 106,
      "at": "2026-11-26T09:14:08.652Z",
      "action": "RECORD_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung30@congty.vn",
      "reason": null
    },
    {
      "seq": 107,
      "at": "2026-11-26T09:14:08.667Z",
      "action": "FILE_UPLOAD",
      "result": "SUCCESS",
      "by": "nguoidung30@congty.vn",
      "reason": null
    },
    "… (còn 7 phần tử)"
  ]
}
```

<a id="api-52"></a>
### 52. `PATCH /api/records/{code}`

Sửa hồ sơ khi Đang sử dụng. **Quyền:** RECORD.UPDATE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `title` | string |  | dài ≤ 255 |
| `documentTypeCode` | string |  | mẫu `^[A-Z0-9_-]{1,20}$` |
| `documentDate` | string |  | ngày `YYYY-MM-DD` |
| `eventEndDate` | string \| null |  | ngày `YYYY-MM-DD` |
| `description` | string \| null |  | dài ≤ 2000 |

Trả về **200**, ví dụ:

```json
{
  "code": "HS-T73F4B0D-2026-000004",
  "title": "Hóa đơn GTGT số 0099999",
  "description": null,
  "status": "IN_USE",
  "validity": "VALID",
  "isOnHold": false,
  "isDisposalEligible": false,
  "documentDate": "2026-07-01",
  "eventEndDate": null,
  "eventNote": null,
  "documentType": {
    "code": "T66439D1",
    "name": "Loại T66439D1"
  },
  "group": {
    "code": "GE91408",
    "name": "Nhóm GE91408"
  },
  "department": {
    "code": "T73F4B0D",
    "name": "Phòng test T73F4B0D"
  },
  "createdBy": {
    "email": "nguoidung33@congty.vn",
    "fullName": "Người dùng test"
  },
  "createdAt": "2026-11-26T09:14:20.809Z",
  "label": {
    "code": "LEF2947",
    "versionNo": 1,
    "name": "Nhãn test",
    "retentionType": "FIXED",
    "retentionYears": 10,
    "startTrigger": "FISCAL_YEAR_END",
    "eventName": null,
    "containsPersonalData": false,
    "applied": false
  },
  "expiry": {
    "kind": "DATE",
    "startDate": "2026-12-31",
    "expiryDate": "2036-12-31",
    "official": false
  },
  "lastRejectionReason": null,
  "cancelReason": null,
  "cancelledAt": null,
  "disposedAt": null,
  "files": [],
  "history": [
    {
      "seq": 709,
      "at": "2026-11-26T09:14:20.809Z",
      "action": "RECORD_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung33@congty.vn",
      "reason": null
    },
    {
      "seq": 710,
      "at": "2026-11-26T09:14:20.819Z",
      "action": "RECORD_UPDATE",
      "result": "SUCCESS",
      "by": "nguoidung33@congty.vn",
      "reason": null
    }
  ]
}
```

<a id="api-53"></a>
### 53. `POST /api/records/{code}/cancel`

Hủy bỏ hồ sơ tạo nhầm (BM06). **Quyền:** RECORD.CANCEL

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `reason` | string | có | dài ≥ 10; dài ≤ 500 |
| `confirm` | boolean | có |  |

Trả về **200**, ví dụ:

```json
{
  "code": "HS-T73F4B0D-2026-000011",
  "title": "Hóa đơn GTGT số 0012345",
  "description": null,
  "status": "CANCELLED",
  "validity": "VALID",
  "isOnHold": false,
  "isDisposalEligible": false,
  "documentDate": "2026-06-15",
  "eventEndDate": null,
  "eventNote": null,
  "documentType": {
    "code": "T66439D1",
    "name": "Loại T66439D1"
  },
  "group": {
    "code": "GE91408",
    "name": "Nhóm GE91408"
  },
  "department": {
    "code": "T73F4B0D",
    "name": "Phòng test T73F4B0D"
  },
  "createdBy": {
    "email": "nguoidung33@congty.vn",
    "fullName": "Người dùng test"
  },
  "createdAt": "2026-11-26T09:14:21.136Z",
  "label": {
    "code": "LEF2947",
    "versionNo": 1,
    "name": "Nhãn test",
    "retentionType": "FIXED",
    "retentionYears": 10,
    "startTrigger": "FISCAL_YEAR_END",
    "eventName": null,
    "containsPersonalData": false,
    "applied": false
  },
  "expiry": {
    "kind": "DATE",
    "startDate": "2026-12-31",
    "expiryDate": "2036-12-31",
    "official": false
  },
  "lastRejectionReason": null,
  "cancelReason": "Tạo nhầm loại tài liệu",
  "cancelledAt": "2026-11-26T09:14:21.166Z",
  "disposedAt": null,
  "files": [
    {
      "id": "48",
      "originalName": "x.pdf",
      "isActive": true,
      "versions": [
        {
          "versionNo": 1,
          "format": "PDF",
          "sizeBytes": 125,
          "sha256": "79370862c6cb54e96ed3125464c11e4ce3e8b08fb5048723695b6b9e9728d701",
          "uploadedBy": "nguoidung33@congty.vn",
          "uploadedAt": "2026-11-26T09:14:21.145Z",
          "contentAvailable": false,
          "purged": true
        }
      ]
    }
  ],
  "history": [
    {
      "seq": 737,
      "at": "2026-11-26T09:14:21.137Z",
      "action": "RECORD_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung33@congty.vn",
      "reason": null
    },
    {
      "seq": 738,
      "at": "2026-11-26T09:14:21.145Z",
      "action": "FILE_UPLOAD",
      "result": "SUCCESS",
      "by": "nguoidung33@congty.vn",
      "reason": null
    },
    "… (còn 1 phần tử)"
  ]
}
```

<a id="api-54"></a>
### 54. `POST /api/records/{code}/files`

Tải file lên (mã hóa AES-256-GCM). **Quyền:** RECORD.UPDATE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |

Gửi lên (multipart/form-data – dùng FormData):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `file` | file | có |  |

Trả về **201**, ví dụ:

```json
{
  "code": "HS-TF155E7C-2026-000001",
  "title": "Chờ hủy",
  "description": null,
  "status": "IN_USE",
  "validity": "VALID",
  "isOnHold": false,
  "isDisposalEligible": false,
  "documentDate": "2019-03-01",
  "eventEndDate": null,
  "eventNote": null,
  "documentType": {
    "code": "T3DA3046",
    "name": "Loại T3DA3046"
  },
  "group": {
    "code": "GD4BFEC",
    "name": "Nhóm GD4BFEC"
  },
  "department": {
    "code": "TF155E7C",
    "name": "Phòng test TF155E7C"
  },
  "createdBy": {
    "email": "nguoidung30@congty.vn",
    "fullName": "Người dùng test"
  },
  "createdAt": "2026-11-26T09:14:08.459Z",
  "label": {
    "code": "L5913A6",
    "versionNo": 1,
    "name": "Nhãn test",
    "retentionType": "FIXED",
    "retentionYears": 1,
    "startTrigger": "FISCAL_YEAR_END",
    "eventName": null,
    "containsPersonalData": false,
    "applied": false
  },
  "expiry": {
    "kind": "DATE",
    "startDate": "2019-12-31",
    "expiryDate": "2020-12-31",
    "official": false
  },
  "lastRejectionReason": null,
  "cancelReason": null,
  "cancelledAt": null,
  "disposedAt": null,
  "files": [
    {
      "id": "1",
      "originalName": "chung-tu.pdf",
      "isActive": true,
      "versions": [
        {
          "versionNo": 1,
          "format": "PDF",
          "sizeBytes": 125,
          "sha256": "79370862c6cb54e96ed3125464c11e4ce3e8b08fb5048723695b6b9e9728d701",
          "uploadedBy": "nguoidung30@congty.vn",
          "uploadedAt": "2026-11-26T09:14:08.484Z",
          "contentAvailable": true,
          "purged": false
        }
      ]
    }
  ],
  "history": [
    {
      "seq": 93,
      "at": "2026-11-26T09:14:08.462Z",
      "action": "RECORD_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung30@congty.vn",
      "reason": null
    },
    {
      "seq": 94,
      "at": "2026-11-26T09:14:08.485Z",
      "action": "FILE_UPLOAD",
      "result": "SUCCESS",
      "by": "nguoidung30@congty.vn",
      "reason": null
    }
  ]
}
```

<a id="api-55"></a>
### 55. `POST /api/records/{code}/files/{fileId}/versions`

Thay file – tạo phiên bản mới. **Quyền:** RECORD.UPDATE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |
| `fileId` | đường dẫn | string | có | mẫu `^\d{1,19}$` |

Gửi lên (multipart/form-data – dùng FormData):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `file` | file | có |  |

Trả về **201**, ví dụ:

```json
{
  "code": "HS-TF155E7C-2026-000002",
  "title": "Hợp đồng lao động Nguyễn Văn A",
  "description": null,
  "status": "IN_USE",
  "validity": "VALID",
  "isOnHold": false,
  "isDisposalEligible": false,
  "documentDate": "2019-03-01",
  "eventEndDate": null,
  "eventNote": null,
  "documentType": {
    "code": "TDCB8E6D",
    "name": "Loại TDCB8E6D"
  },
  "group": {
    "code": "G6C56D3",
    "name": "Nhóm G6C56D3"
  },
  "department": {
    "code": "TF155E7C",
    "name": "Phòng test TF155E7C"
  },
  "createdBy": {
    "email": "nguoidung30@congty.vn",
    "fullName": "Người dùng test"
  },
  "createdAt": "2026-11-26T09:14:08.651Z",
  "label": {
    "code": "L7FCA4C",
    "versionNo": 1,
    "name": "Nhãn test",
    "retentionType": "FIXED",
    "retentionYears": 1,
    "startTrigger": "FISCAL_YEAR_END",
    "eventName": null,
    "containsPersonalData": true,
    "applied": false
  },
  "expiry": {
    "kind": "DATE",
    "startDate": "2019-12-31",
    "expiryDate": "2020-12-31",
    "official": false
  },
  "lastRejectionReason": null,
  "cancelReason": null,
  "cancelledAt": null,
  "disposedAt": null,
  "files": [
    {
      "id": "2",
      "originalName": "chung-tu.pdf",
      "isActive": true,
      "versions": [
        {
          "versionNo": 1,
          "format": "PDF",
          "sizeBytes": 125,
          "sha256": "79370862c6cb54e96ed3125464c11e4ce3e8b08fb5048723695b6b9e9728d701",
          "uploadedBy": "nguoidung30@congty.vn",
          "uploadedAt": "2026-11-26T09:14:08.666Z",
          "contentAvailable": true,
          "purged": false
        },
        {
          "versionNo": 2,
          "format": "PNG",
          "sizeBytes": 69,
          "sha256": "b1ff9c8ea3a780bad09b346c423d2d0e46815926879b18e841d928376a946640",
          "uploadedBy": "nguoidung30@congty.vn",
          "uploadedAt": "2026-11-26T09:14:08.685Z",
          "contentAvailable": true,
          "purged": false
        }
      ]
    }
  ],
  "history": [
    {
      "seq": 106,
      "at": "2026-11-26T09:14:08.652Z",
      "action": "RECORD_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung30@congty.vn",
      "reason": null
    },
    {
      "seq": 107,
      "at": "2026-11-26T09:14:08.667Z",
      "action": "FILE_UPLOAD",
      "result": "SUCCESS",
      "by": "nguoidung30@congty.vn",
      "reason": null
    },
    "… (còn 1 phần tử)"
  ]
}
```

<a id="api-56"></a>
### 56. `POST /api/records/{code}/files/{fileId}/remove`

Gỡ file khỏi danh sách đang dùng. **Quyền:** RECORD.UPDATE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |
| `fileId` | đường dẫn | string | có | mẫu `^\d{1,19}$` |

Trả về **200**, ví dụ:

```json
{
  "code": "HS-T73F4B0D-2026-000010",
  "title": "Hóa đơn GTGT số 0012345",
  "description": null,
  "status": "IN_USE",
  "validity": "VALID",
  "isOnHold": false,
  "isDisposalEligible": false,
  "documentDate": "2026-06-15",
  "eventEndDate": null,
  "eventNote": null,
  "documentType": {
    "code": "T66439D1",
    "name": "Loại T66439D1"
  },
  "group": {
    "code": "GE91408",
    "name": "Nhóm GE91408"
  },
  "department": {
    "code": "T73F4B0D",
    "name": "Phòng test T73F4B0D"
  },
  "createdBy": {
    "email": "nguoidung33@congty.vn",
    "fullName": "Người dùng test"
  },
  "createdAt": "2026-11-26T09:14:21.085Z",
  "label": {
    "code": "LEF2947",
    "versionNo": 1,
    "name": "Nhãn test",
    "retentionType": "FIXED",
    "retentionYears": 10,
    "startTrigger": "FISCAL_YEAR_END",
    "eventName": null,
    "containsPersonalData": false,
    "applied": false
  },
  "expiry": {
    "kind": "DATE",
    "startDate": "2026-12-31",
    "expiryDate": "2036-12-31",
    "official": false
  },
  "lastRejectionReason": null,
  "cancelReason": null,
  "cancelledAt": null,
  "disposedAt": null,
  "files": [
    {
      "id": "47",
      "originalName": "v1.pdf",
      "isActive": false,
      "versions": [
        {
          "versionNo": 1,
          "format": "PDF",
          "sizeBytes": 125,
          "sha256": "79370862c6cb54e96ed3125464c11e4ce3e8b08fb5048723695b6b9e9728d701",
          "uploadedBy": "nguoidung33@congty.vn",
          "uploadedAt": "2026-11-26T09:14:21.095Z",
          "contentAvailable": true,
          "purged": false
        },
        {
          "versionNo": 2,
          "format": "PNG",
          "sizeBytes": 69,
          "sha256": "b1ff9c8ea3a780bad09b346c423d2d0e46815926879b18e841d928376a946640",
          "uploadedBy": "nguoidung33@congty.vn",
          "uploadedAt": "2026-11-26T09:14:21.105Z",
          "contentAvailable": true,
          "purged": false
        }
      ]
    }
  ],
  "history": [
    {
      "seq": 732,
      "at": "2026-11-26T09:14:21.086Z",
      "action": "RECORD_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung33@congty.vn",
      "reason": null
    },
    {
      "seq": 733,
      "at": "2026-11-26T09:14:21.096Z",
      "action": "FILE_UPLOAD",
      "result": "SUCCESS",
      "by": "nguoidung33@congty.vn",
      "reason": null
    },
    "… (còn 2 phần tử)"
  ]
}
```

<a id="api-57"></a>
### 57. `GET /api/records/{code}/files/{fileId}/content`

Xem / tải file (giải mã, kiểm tra toàn vẹn). **Quyền:** RECORD.DOWNLOAD

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |
| `fileId` | đường dẫn | string | có | mẫu `^\d{1,19}$` |
| `version` | query | integer |  | ≥ 1 |
| `download` | query | string |  | `0` / `1`; mặc định `1` |

Trả về **200**: file nhị phân `application/pdf`, tên file trong `Content-Disposition` (ví dụ `attachment; filename="file"; filename*=UTF-8''H%C3%B3a%20%C4%91%C6%A1n%20th%C3%A1ng%206.pdf`).

<a id="api-58"></a>
### 58. `POST /api/records/{code}/submit`

Gửi yêu cầu lưu trữ. **Quyền:** RECORD.SUBMIT

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |

Trả về **200**, ví dụ:

```json
{
  "code": "HS-TF155E7C-2026-000001",
  "title": "Chờ hủy",
  "description": null,
  "status": "PENDING_ARCHIVE",
  "validity": "VALID",
  "isOnHold": false,
  "isDisposalEligible": false,
  "documentDate": "2019-03-01",
  "eventEndDate": null,
  "eventNote": null,
  "documentType": {
    "code": "T3DA3046",
    "name": "Loại T3DA3046"
  },
  "group": {
    "code": "GD4BFEC",
    "name": "Nhóm GD4BFEC"
  },
  "department": {
    "code": "TF155E7C",
    "name": "Phòng test TF155E7C"
  },
  "createdBy": {
    "email": "nguoidung30@congty.vn",
    "fullName": "Người dùng test"
  },
  "createdAt": "2026-11-26T09:14:08.459Z",
  "label": {
    "code": "L5913A6",
    "versionNo": 1,
    "name": "Nhãn test",
    "retentionType": "FIXED",
    "retentionYears": 1,
    "startTrigger": "FISCAL_YEAR_END",
    "eventName": null,
    "containsPersonalData": false,
    "applied": false
  },
  "expiry": {
    "kind": "DATE",
    "startDate": "2019-12-31",
    "expiryDate": "2020-12-31",
    "official": false
  },
  "lastRejectionReason": null,
  "cancelReason": null,
  "cancelledAt": null,
  "disposedAt": null,
  "files": [
    {
      "id": "1",
      "originalName": "chung-tu.pdf",
      "isActive": true,
      "versions": [
        {
          "versionNo": 1,
          "format": "PDF",
          "sizeBytes": 125,
          "sha256": "79370862c6cb54e96ed3125464c11e4ce3e8b08fb5048723695b6b9e9728d701",
          "uploadedBy": "nguoidung30@congty.vn",
          "uploadedAt": "2026-11-26T09:14:08.484Z",
          "contentAvailable": true,
          "purged": false
        }
      ]
    }
  ],
  "history": [
    {
      "seq": 93,
      "at": "2026-11-26T09:14:08.462Z",
      "action": "RECORD_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung30@congty.vn",
      "reason": null
    },
    {
      "seq": 94,
      "at": "2026-11-26T09:14:08.485Z",
      "action": "FILE_UPLOAD",
      "result": "SUCCESS",
      "by": "nguoidung30@congty.vn",
      "reason": null
    },
    "… (còn 1 phần tử)"
  ]
}
```

<a id="api-59"></a>
### 59. `POST /api/records/{code}/withdraw`

Rút yêu cầu lưu trữ. **Quyền:** RECORD.SUBMIT

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |

Trả về **200**, ví dụ:

```json
{
  "code": "HS-T417EF72-2026-000002",
  "title": "Hợp đồng mua bán số 07",
  "description": null,
  "status": "IN_USE",
  "validity": "VALID",
  "isOnHold": false,
  "isDisposalEligible": false,
  "documentDate": "2026-06-15",
  "eventEndDate": null,
  "eventNote": null,
  "documentType": {
    "code": "T8641B08",
    "name": "Loại T8641B08"
  },
  "group": {
    "code": "GAB085B",
    "name": "Nhóm GAB085B"
  },
  "department": {
    "code": "T417EF72",
    "name": "Phòng test T417EF72"
  },
  "createdBy": {
    "email": "nguoidung29@congty.vn",
    "fullName": "Người dùng test"
  },
  "createdAt": "2026-11-26T09:14:17.797Z",
  "label": {
    "code": "LE37916",
    "versionNo": 1,
    "name": "Nhãn test",
    "retentionType": "FIXED",
    "retentionYears": 10,
    "startTrigger": "FISCAL_YEAR_END",
    "eventName": null,
    "containsPersonalData": false,
    "applied": false
  },
  "expiry": {
    "kind": "DATE",
    "startDate": "2026-12-31",
    "expiryDate": "2036-12-31",
    "official": false
  },
  "lastRejectionReason": null,
  "cancelReason": null,
  "cancelledAt": null,
  "disposedAt": null,
  "files": [
    {
      "id": "31",
      "originalName": "chung-tu.pdf",
      "isActive": true,
      "versions": [
        {
          "versionNo": 1,
          "format": "PDF",
          "sizeBytes": 125,
          "sha256": "79370862c6cb54e96ed3125464c11e4ce3e8b08fb5048723695b6b9e9728d701",
          "uploadedBy": "nguoidung29@congty.vn",
          "uploadedAt": "2026-11-26T09:14:17.809Z",
          "contentAvailable": true,
          "purged": false
        }
      ]
    }
  ],
  "history": [
    {
      "seq": 544,
      "at": "2026-11-26T09:14:17.798Z",
      "action": "RECORD_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung29@congty.vn",
      "reason": null
    },
    {
      "seq": 545,
      "at": "2026-11-26T09:14:17.810Z",
      "action": "FILE_UPLOAD",
      "result": "SUCCESS",
      "by": "nguoidung29@congty.vn",
      "reason": null
    },
    "… (còn 2 phần tử)"
  ]
}
```

<a id="api-60"></a>
### 60. `POST /api/records/{code}/approve`

Duyệt lưu trữ – gắn nhãn, tính hạn chính thức. **Quyền:** RECORD.APPROVE_ARCHIVE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |

Trả về **200**, ví dụ:

```json
{
  "code": "HS-TF155E7C-2026-000001",
  "title": "Chờ hủy",
  "description": null,
  "status": "ARCHIVED",
  "validity": "VALID",
  "isOnHold": false,
  "isDisposalEligible": false,
  "documentDate": "2019-03-01",
  "eventEndDate": null,
  "eventNote": null,
  "documentType": {
    "code": "T3DA3046",
    "name": "Loại T3DA3046"
  },
  "group": {
    "code": "GD4BFEC",
    "name": "Nhóm GD4BFEC"
  },
  "department": {
    "code": "TF155E7C",
    "name": "Phòng test TF155E7C"
  },
  "createdBy": {
    "email": "nguoidung30@congty.vn",
    "fullName": "Người dùng test"
  },
  "createdAt": "2026-11-26T09:14:08.459Z",
  "label": {
    "code": "L5913A6",
    "versionNo": 1,
    "name": "Nhãn test",
    "retentionType": "FIXED",
    "retentionYears": 1,
    "startTrigger": "FISCAL_YEAR_END",
    "eventName": null,
    "containsPersonalData": false,
    "applied": true
  },
  "expiry": {
    "kind": "DATE",
    "startDate": "2019-12-31",
    "expiryDate": "2020-12-31",
    "official": true
  },
  "lastRejectionReason": null,
  "cancelReason": null,
  "cancelledAt": null,
  "disposedAt": null,
  "files": [
    {
      "id": "1",
      "originalName": "chung-tu.pdf",
      "isActive": true,
      "versions": [
        {
          "versionNo": 1,
          "format": "PDF",
          "sizeBytes": 125,
          "sha256": "79370862c6cb54e96ed3125464c11e4ce3e8b08fb5048723695b6b9e9728d701",
          "uploadedBy": "nguoidung30@congty.vn",
          "uploadedAt": "2026-11-26T09:14:08.484Z",
          "contentAvailable": true,
          "purged": false
        }
      ]
    }
  ],
  "history": [
    {
      "seq": 93,
      "at": "2026-11-26T09:14:08.462Z",
      "action": "RECORD_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung30@congty.vn",
      "reason": null
    },
    {
      "seq": 94,
      "at": "2026-11-26T09:14:08.485Z",
      "action": "FILE_UPLOAD",
      "result": "SUCCESS",
      "by": "nguoidung30@congty.vn",
      "reason": null
    },
    "… (còn 2 phần tử)"
  ]
}
```

<a id="api-61"></a>
### 61. `POST /api/records/{code}/reject`

Từ chối lưu trữ (BM10). **Quyền:** RECORD.APPROVE_ARCHIVE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `reason` | string | có | dài ≥ 10; dài ≤ 500 |

Trả về **200**, ví dụ:

```json
{
  "code": "HS-T417EF72-2026-000005",
  "title": "Hợp đồng mua bán số 07",
  "description": null,
  "status": "IN_USE",
  "validity": "VALID",
  "isOnHold": false,
  "isDisposalEligible": false,
  "documentDate": "2026-06-15",
  "eventEndDate": null,
  "eventNote": null,
  "documentType": {
    "code": "T8641B08",
    "name": "Loại T8641B08"
  },
  "group": {
    "code": "GAB085B",
    "name": "Nhóm GAB085B"
  },
  "department": {
    "code": "T417EF72",
    "name": "Phòng test T417EF72"
  },
  "createdBy": {
    "email": "nguoidung29@congty.vn",
    "fullName": "Người dùng test"
  },
  "createdAt": "2026-11-26T09:14:18.082Z",
  "label": {
    "code": "LE37916",
    "versionNo": 1,
    "name": "Nhãn test",
    "retentionType": "FIXED",
    "retentionYears": 10,
    "startTrigger": "FISCAL_YEAR_END",
    "eventName": null,
    "containsPersonalData": false,
    "applied": false
  },
  "expiry": {
    "kind": "DATE",
    "startDate": "2026-12-31",
    "expiryDate": "2036-12-31",
    "official": false
  },
  "lastRejectionReason": "Thiếu phụ lục hợp đồng số 2",
  "cancelReason": null,
  "cancelledAt": null,
  "disposedAt": null,
  "files": [
    {
      "id": "35",
      "originalName": "chung-tu.pdf",
      "isActive": true,
      "versions": [
        {
          "versionNo": 1,
          "format": "PDF",
          "sizeBytes": 125,
          "sha256": "79370862c6cb54e96ed3125464c11e4ce3e8b08fb5048723695b6b9e9728d701",
          "uploadedBy": "nguoidung29@congty.vn",
          "uploadedAt": "2026-11-26T09:14:18.091Z",
          "contentAvailable": true,
          "purged": false
        }
      ]
    }
  ],
  "history": [
    {
      "seq": 567,
      "at": "2026-11-26T09:14:18.083Z",
      "action": "RECORD_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung29@congty.vn",
      "reason": null
    },
    {
      "seq": 568,
      "at": "2026-11-26T09:14:18.092Z",
      "action": "FILE_UPLOAD",
      "result": "SUCCESS",
      "by": "nguoidung29@congty.vn",
      "reason": null
    },
    "… (còn 2 phần tử)"
  ]
}
```

<a id="api-62"></a>
### 62. `POST /api/records/{code}/mark-ended`

Đánh dấu hết hiệu lực (BM11). **Quyền:** RECORD.MARK_ENDED

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `eventEndDate` | string \| null |  | ngày `YYYY-MM-DD` |
| `eventNote` | string \| null |  | dài ≥ 1; dài ≤ 255 |

Trả về **200**, ví dụ:

```json
{
  "code": "HS-T417EF72-2026-000008",
  "title": "Hợp đồng mua bán số 07",
  "description": null,
  "status": "ARCHIVED",
  "validity": "ENDED",
  "isOnHold": false,
  "isDisposalEligible": false,
  "documentDate": "2026-06-15",
  "eventEndDate": "2026-11-26",
  "eventNote": "Thanh lý hợp đồng",
  "documentType": {
    "code": "T58C9612",
    "name": "Loại T58C9612"
  },
  "group": {
    "code": "G22BBA9",
    "name": "Nhóm G22BBA9"
  },
  "department": {
    "code": "T417EF72",
    "name": "Phòng test T417EF72"
  },
  "createdBy": {
    "email": "nguoidung29@congty.vn",
    "fullName": "Người dùng test"
  },
  "createdAt": "2026-11-26T09:14:18.199Z",
  "label": {
    "code": "LC7647E",
    "versionNo": 1,
    "name": "Nhãn test",
    "retentionType": "FIXED",
    "retentionYears": 5,
    "startTrigger": "EVENT_END",
    "eventName": "Thanh lý hợp đồng",
    "containsPersonalData": false,
    "applied": true
  },
  "expiry": {
    "kind": "DATE",
    "startDate": "2026-11-26",
    "expiryDate": "2031-11-26",
    "official": true
  },
  "lastRejectionReason": null,
  "cancelReason": null,
  "cancelledAt": null,
  "disposedAt": null,
  "files": [
    {
      "id": "38",
      "originalName": "chung-tu.pdf",
      "isActive": true,
      "versions": [
        {
          "versionNo": 1,
          "format": "PDF",
          "sizeBytes": 125,
          "sha256": "79370862c6cb54e96ed3125464c11e4ce3e8b08fb5048723695b6b9e9728d701",
          "uploadedBy": "nguoidung29@congty.vn",
          "uploadedAt": "2026-11-26T09:14:18.210Z",
          "contentAvailable": true,
          "purged": false
        }
      ]
    }
  ],
  "history": [
    {
      "seq": 579,
      "at": "2026-11-26T09:14:18.200Z",
      "action": "RECORD_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung29@congty.vn",
      "reason": null
    },
    {
      "seq": 580,
      "at": "2026-11-26T09:14:18.211Z",
      "action": "FILE_UPLOAD",
      "result": "SUCCESS",
      "by": "nguoidung29@congty.vn",
      "reason": null
    },
    "… (còn 3 phần tử)"
  ]
}
```

<a id="nhom-6"></a>
## 6. Theo dõi hạn, rà soát

| # | Phương thức | Đường dẫn | Việc | Quyền |
|---|---|---|---|---|
| [63](#api-63) | `GET` | `/api/retention/alerts` | Cảnh báo hạn của phòng: sắp hết hạn, đã hết hạn, chưa xác định | RECORD.VIEW_EXPIRY_ALERTS |
| [64](#api-64) | `GET` | `/api/retention/expired` | Rà soát hồ sơ hết hạn mọi phòng ban | RECORD.REVIEW_EXPIRED |
| [65](#api-65) | `POST` | `/api/retention/eligibility` | Đánh / bỏ dấu đủ điều kiện hủy | RECORD.MARK_ELIGIBLE |

<a id="api-63"></a>
### 63. `GET /api/retention/alerts`

Cảnh báo hạn của phòng: sắp hết hạn, đã hết hạn, chưa xác định. **Quyền:** RECORD.VIEW_EXPIRY_ALERTS

Trả về **200**, ví dụ:

```json
{
  "today": "2026-11-26",
  "upcoming": [
    {
      "code": "HS-TACCFD10-2026-000002",
      "title": "Chứng từ kế toán",
      "status": "ARCHIVED",
      "isOnHold": false,
      "documentType": {
        "code": "T325D986",
        "name": "Loại T325D986"
      },
      "label": "L4417CD",
      "expiryDate": "2026-12-31",
      "daysLeft": 35,
      "warningDays": 365
    }
  ],
  "expired": [
    {
      "code": "HS-TACCFD10-2026-000001",
      "title": "Chứng từ kế toán",
      "status": "EXPIRED",
      "isOnHold": false,
      "documentType": {
        "code": "T91A7D96",
        "name": "Loại T91A7D96"
      },
      "label": "L4D3BF5",
      "expiryDate": "2021-12-31",
      "overdueDays": 1791
    }
  ],
  "undetermined": [
    {
      "code": "HS-TACCFD10-2026-000004",
      "title": "Chứng từ kế toán",
      "status": "ARCHIVED",
      "isOnHold": false,
      "documentType": {
        "code": "TA36FDA9",
        "name": "Loại TA36FDA9"
      },
      "label": "L657FA1",
      "expiryDate": null,
      "validity": "VALID"
    }
  ]
}
```

<a id="api-64"></a>
### 64. `GET /api/retention/expired`

Rà soát hồ sơ hết hạn mọi phòng ban. **Quyền:** RECORD.REVIEW_EXPIRED

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `departmentCode` | query | string |  | dài ≤ 20 |
| `groupCode` | query | string |  | dài ≤ 20 |
| `documentTypeCode` | query | string |  | dài ≤ 20 |
| `labelCode` | query | string |  | dài ≤ 20 |
| `expiryDateFrom` | query | string |  | ngày `YYYY-MM-DD` |
| `expiryDateTo` | query | string |  | ngày `YYYY-MM-DD` |
| `eligibleOnly` | query | string |  | `true` / `false` |
| `page` | query | integer |  | ≥ 1; mặc định `1` |

Trả về **200**, ví dụ:

```json
{
  "page": 1,
  "pageSize": 20,
  "total": 6,
  "items": [
    {
      "code": "HS-TEDC8E01-2026-000001",
      "title": "Chứng từ cũ",
      "department": "TEDC8E01",
      "group": "G0AFD03",
      "documentType": {
        "code": "TDBC6767",
        "name": "Loại TDBC6767"
      },
      "label": {
        "code": "L0508E8",
        "versionNo": 1
      },
      "expiryDate": "2020-12-31",
      "overdueDays": 2156,
      "isOnHold": false,
      "pendingExtension": null,
      "lastExclusionReason": null,
      "isDisposalEligible": true,
      "inBatch": true,
      "canMark": true
    },
    {
      "code": "HS-TEDC8E01-2026-000002",
      "title": "Chứng từ cũ",
      "department": "TEDC8E01",
      "group": "G0AFD03",
      "documentType": {
        "code": "TDBC6767",
        "name": "Loại TDBC6767"
      },
      "label": {
        "code": "L0508E8",
        "versionNo": 1
      },
      "expiryDate": "2020-12-31",
      "overdueDays": 2156,
      "isOnHold": false,
      "pendingExtension": null,
      "lastExclusionReason": null,
      "isDisposalEligible": true,
      "inBatch": true,
      "canMark": true
    },
    "… (còn 4 phần tử)"
  ]
}
```

<a id="api-65"></a>
### 65. `POST /api/retention/eligibility`

Đánh / bỏ dấu đủ điều kiện hủy. **Quyền:** RECORD.MARK_ELIGIBLE

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `recordCodes` | mảng string | có | ≥ 1 phần tử; ≤ 100 phần tử; mỗi phần tử: mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |
| `eligible` | boolean | có |  |

Trả về **200**, ví dụ:

```json
{
  "updated": [
    "HS-TF155E7C-2026-000001"
  ],
  "unchanged": []
}
```

<a id="nhom-7"></a>
## 7. Gia hạn

| # | Phương thức | Đường dẫn | Việc | Quyền |
|---|---|---|---|---|
| [66](#api-66) | `GET` | `/api/extensions` | Theo dõi đề xuất gia hạn | EXTENSION.VIEW |
| [67](#api-67) | `POST` | `/api/extensions` | Lập đề xuất gia hạn (BM03) | EXTENSION.REQUEST |
| [68](#api-68) | `GET` | `/api/extensions/{code}` | Chi tiết đề xuất gia hạn | EXTENSION.VIEW |
| [69](#api-69) | `POST` | `/api/extensions/{code}/approve` | Duyệt gia hạn – hồ sơ về Lưu trữ với hạn mới | EXTENSION.APPROVE |
| [70](#api-70) | `POST` | `/api/extensions/{code}/reject` | Từ chối gia hạn | EXTENSION.APPROVE |

<a id="api-66"></a>
### 66. `GET /api/extensions`

Theo dõi đề xuất gia hạn. **Quyền:** EXTENSION.VIEW

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `status` | query | string |  | `PENDING` / `APPROVED` / `REJECTED` |
| `departmentCode` | query | string |  | dài ≤ 10 |
| `recordCode` | query | string |  | dài ≤ 30 |
| `from` | query | string |  | ngày `YYYY-MM-DD` |
| `to` | query | string |  | ngày `YYYY-MM-DD` |
| `page` | query | integer |  | ≥ 1; mặc định `1` |

Trả về **200**, ví dụ:

```json
{
  "page": 1,
  "pageSize": 20,
  "total": 1,
  "items": [
    {
      "code": "GH-2026-0001",
      "status": "REJECTED",
      "recordCode": "HS-TACCFD10-2026-000001",
      "recordTitle": "Chứng từ kế toán",
      "department": "TACCFD10",
      "oldExpiryDate": "2021-12-31",
      "newExpiryDate": "2027-11-26",
      "extendBy": {
        "years": 5,
        "months": 10,
        "days": 26
      },
      "reason": "Còn cần đối chiếu thanh tra",
      "requestedBy": {
        "email": "nguoidung35@congty.vn",
        "fullName": "Người dùng test"
      },
      "requestedAt": "2026-11-26T09:14:14.312Z",
      "reviewedBy": {
        "email": "nguoidung36@congty.vn",
        "fullName": "Người dùng test"
      },
      "reviewedAt": "2026-11-26T09:14:14.351Z",
      "reviewComment": "Hồ sơ đã đối chiếu xong, không cần giữ",
      "waitingDays": null
    }
  ]
}
```

<a id="api-67"></a>
### 67. `POST /api/extensions`

Lập đề xuất gia hạn (BM03). **Quyền:** EXTENSION.REQUEST

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `recordCode` | string | có | mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |
| `newExpiryDate` | string | có | ngày `YYYY-MM-DD` |
| `reason` | string | có | dài ≥ 10; dài ≤ 500 |

Trả về **201**, ví dụ:

```json
{
  "code": "GH-2026-0001",
  "status": "PENDING",
  "recordCode": "HS-TACCFD10-2026-000001",
  "recordTitle": "Chứng từ kế toán",
  "department": "TACCFD10",
  "oldExpiryDate": "2021-12-31",
  "newExpiryDate": "2027-11-26",
  "extendBy": {
    "years": 5,
    "months": 10,
    "days": 26
  },
  "reason": "Còn cần đối chiếu thanh tra",
  "requestedBy": {
    "email": "nguoidung35@congty.vn",
    "fullName": "Người dùng test"
  },
  "requestedAt": "2026-11-26T09:14:14.312Z",
  "reviewedBy": null,
  "reviewedAt": null,
  "reviewComment": null,
  "waitingDays": 0
}
```

<a id="api-68"></a>
### 68. `GET /api/extensions/{code}`

Chi tiết đề xuất gia hạn. **Quyền:** EXTENSION.VIEW

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^GH-\d{4}-\d{4}$` |

Trả về **200**, ví dụ:

```json
{
  "code": "GH-2026-0002",
  "status": "APPROVED",
  "recordCode": "HS-TACCFD10-2026-000005",
  "recordTitle": "Chứng từ kế toán",
  "department": "TACCFD10",
  "oldExpiryDate": "2021-12-31",
  "newExpiryDate": "2028-11-26",
  "extendBy": {
    "years": 6,
    "months": 10,
    "days": 26
  },
  "reason": "Còn tranh chấp với khách hàng",
  "requestedBy": {
    "email": "nguoidung35@congty.vn",
    "fullName": "Người dùng test"
  },
  "requestedAt": "2026-11-26T09:14:14.441Z",
  "reviewedBy": {
    "email": "nguoidung36@congty.vn",
    "fullName": "Người dùng test"
  },
  "reviewedAt": "2026-11-26T09:14:14.456Z",
  "reviewComment": "Đồng ý",
  "waitingDays": null
}
```

<a id="api-69"></a>
### 69. `POST /api/extensions/{code}/approve`

Duyệt gia hạn – hồ sơ về Lưu trữ với hạn mới. **Quyền:** EXTENSION.APPROVE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^GH-\d{4}-\d{4}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `comment` | string \| null |  | dài ≤ 500 |

Trả về **200**, ví dụ:

```json
{
  "code": "GH-2026-0002",
  "status": "APPROVED",
  "recordCode": "HS-TACCFD10-2026-000005",
  "recordTitle": "Chứng từ kế toán",
  "department": "TACCFD10",
  "oldExpiryDate": "2021-12-31",
  "newExpiryDate": "2028-11-26",
  "extendBy": {
    "years": 6,
    "months": 10,
    "days": 26
  },
  "reason": "Còn tranh chấp với khách hàng",
  "requestedBy": {
    "email": "nguoidung35@congty.vn",
    "fullName": "Người dùng test"
  },
  "requestedAt": "2026-11-26T09:14:14.441Z",
  "reviewedBy": {
    "email": "nguoidung36@congty.vn",
    "fullName": "Người dùng test"
  },
  "reviewedAt": "2026-11-26T09:14:14.456Z",
  "reviewComment": "Đồng ý",
  "waitingDays": null
}
```

<a id="api-70"></a>
### 70. `POST /api/extensions/{code}/reject`

Từ chối gia hạn. **Quyền:** EXTENSION.APPROVE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^GH-\d{4}-\d{4}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `comment` | string | có | dài ≥ 10; dài ≤ 500 |

Trả về **200**, ví dụ:

```json
{
  "code": "GH-2026-0001",
  "status": "REJECTED",
  "recordCode": "HS-TACCFD10-2026-000001",
  "recordTitle": "Chứng từ kế toán",
  "department": "TACCFD10",
  "oldExpiryDate": "2021-12-31",
  "newExpiryDate": "2027-11-26",
  "extendBy": {
    "years": 5,
    "months": 10,
    "days": 26
  },
  "reason": "Còn cần đối chiếu thanh tra",
  "requestedBy": {
    "email": "nguoidung35@congty.vn",
    "fullName": "Người dùng test"
  },
  "requestedAt": "2026-11-26T09:14:14.312Z",
  "reviewedBy": {
    "email": "nguoidung36@congty.vn",
    "fullName": "Người dùng test"
  },
  "reviewedAt": "2026-11-26T09:14:14.351Z",
  "reviewComment": "Hồ sơ đã đối chiếu xong, không cần giữ",
  "waitingDays": null
}
```

<a id="nhom-8"></a>
## 8. Phong tỏa

| # | Phương thức | Đường dẫn | Việc | Quyền |
|---|---|---|---|---|
| [71](#api-71) | `GET` | `/api/holds` | Tra cứu lệnh phong tỏa | HOLD.MANAGE |
| [72](#api-72) | `POST` | `/api/holds` | Đặt phong tỏa (BM04), kèm tệp căn cứ tùy chọn | HOLD.MANAGE |
| [73](#api-73) | `GET` | `/api/holds/{code}` | Chi tiết lệnh phong tỏa | HOLD.MANAGE |
| [74](#api-74) | `GET` | `/api/holds/{code}/evidence` | Tải tệp căn cứ của lệnh | HOLD.MANAGE |
| [75](#api-75) | `POST` | `/api/holds/{code}/release` | Gỡ phong tỏa (cả lệnh hoặc từng hồ sơ) | HOLD.MANAGE |

<a id="api-71"></a>
### 71. `GET /api/holds`

Tra cứu lệnh phong tỏa. **Quyền:** HOLD.MANAGE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `status` | query | string |  | `ACTIVE` / `RELEASED` |
| `overdue` | query | string |  | `true` / `false` |
| `page` | query | integer |  | ≥ 1; mặc định `1` |

Trả về **200**, ví dụ:

```json
{
  "page": 1,
  "pageSize": 20,
  "total": 1,
  "items": [
    {
      "code": "PT-2026-0003",
      "reason": "Thanh tra thuế năm 2026",
      "legalBasis": "QĐ 12/QĐ-TTr",
      "expectedReleaseDate": "2026-11-26",
      "placedAt": "2026-11-26T09:14:14.565Z",
      "placedBy": "nguoidung14@congty.vn",
      "hasEvidence": false,
      "recordCount": 2,
      "activeCount": 0,
      "status": "RELEASED",
      "overdue": false
    }
  ]
}
```

<a id="api-72"></a>
### 72. `POST /api/holds`

Đặt phong tỏa (BM04), kèm tệp căn cứ tùy chọn. **Quyền:** HOLD.MANAGE

Gửi lên (multipart/form-data – dùng FormData):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `recordCodes` | mảng string | có | ≥ 1 phần tử; ≤ 200 phần tử; mỗi phần tử: mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |
| `reason` | string | có | dài ≥ 10; dài ≤ 1000 |
| `legalBasis` | string | có | dài ≥ 1; dài ≤ 255 |
| `expectedReleaseDate` | string \| null |  | ngày `YYYY-MM-DD` |
| `evidence` | file |  |  |

Trả về **201**, ví dụ:

```json
{
  "code": "PT-2026-0001",
  "reason": "Thanh tra thuế năm 2026",
  "legalBasis": "QĐ 12/QĐ-TTr",
  "expectedReleaseDate": null,
  "placedBy": {
    "email": "nguoidung14@congty.vn",
    "fullName": "Người dùng test"
  },
  "placedAt": "2026-11-26T09:14:12.180Z",
  "evidence": null,
  "status": "ACTIVE",
  "activeCount": 1,
  "overdue": false,
  "records": [
    {
      "code": "HS-TEDC8E01-2026-000015",
      "title": "Chứng từ cũ",
      "status": "EXPIRED",
      "department": "TEDC8E01",
      "holdStatus": "ACTIVE",
      "releasedBy": null,
      "releasedAt": null,
      "releaseReason": null
    }
  ]
}
```

<a id="api-73"></a>
### 73. `GET /api/holds/{code}`

Chi tiết lệnh phong tỏa. **Quyền:** HOLD.MANAGE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^PT-\d{4}-\d{4}$` |

Trả về **200**, ví dụ:

```json
{
  "code": "PT-2026-0004",
  "reason": "Tranh chấp hợp đồng mua bán",
  "legalBasis": "Thông báo thụ lý 05/TB-TA",
  "expectedReleaseDate": null,
  "placedBy": {
    "email": "nguoidung14@congty.vn",
    "fullName": "Người dùng test"
  },
  "placedAt": "2026-11-26T09:14:14.647Z",
  "evidence": {
    "originalName": "quyet-dinh.pdf",
    "sha256": "79370862c6cb54e96ed3125464c11e4ce3e8b08fb5048723695b6b9e9728d701"
  },
  "status": "RELEASED",
  "activeCount": 0,
  "overdue": false,
  "records": [
    {
      "code": "HS-TACCFD10-2026-000002",
      "title": "Chứng từ kế toán",
      "status": "ARCHIVED",
      "department": "TACCFD10",
      "holdStatus": "RELEASED",
      "releasedBy": "nguoidung14@congty.vn",
      "releasedAt": "2026-11-26T09:14:14.667Z",
      "releaseReason": "Tòa án đình chỉ vụ việc"
    },
    {
      "code": "HS-TACCFD10-2026-000003",
      "title": "Chứng từ kế toán",
      "status": "ARCHIVED",
      "department": "TACCFD10",
      "holdStatus": "RELEASED",
      "releasedBy": "nguoidung14@congty.vn",
      "releasedAt": "2026-11-26T09:14:14.669Z",
      "releaseReason": "Tòa án đình chỉ vụ việc"
    }
  ]
}
```

<a id="api-74"></a>
### 74. `GET /api/holds/{code}/evidence`

Tải tệp căn cứ của lệnh. **Quyền:** HOLD.MANAGE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^PT-\d{4}-\d{4}$` |

Trả về **200**: file nhị phân `application/pdf`, tên file trong `Content-Disposition` (ví dụ `attachment; filename="file"; filename*=UTF-8''quyet-dinh.pdf`).

<a id="api-75"></a>
### 75. `POST /api/holds/{code}/release`

Gỡ phong tỏa (cả lệnh hoặc từng hồ sơ). **Quyền:** HOLD.MANAGE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^PT-\d{4}-\d{4}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `recordCodes` | mảng string |  | ≥ 1 phần tử; ≤ 200 phần tử; mỗi phần tử: mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |
| `reason` | string | có | dài ≥ 10; dài ≤ 500 |

Trả về **200**, ví dụ:

```json
{
  "code": "PT-2026-0003",
  "reason": "Thanh tra thuế năm 2026",
  "legalBasis": "QĐ 12/QĐ-TTr",
  "expectedReleaseDate": "2026-11-26",
  "placedBy": {
    "email": "nguoidung14@congty.vn",
    "fullName": "Người dùng test"
  },
  "placedAt": "2026-11-26T09:14:14.565Z",
  "evidence": null,
  "status": "ACTIVE",
  "activeCount": 1,
  "overdue": false,
  "records": [
    {
      "code": "HS-TACCFD10-2026-000001",
      "title": "Chứng từ kế toán",
      "status": "EXPIRED",
      "department": "TACCFD10",
      "holdStatus": "ACTIVE",
      "releasedBy": null,
      "releasedAt": null,
      "releaseReason": null
    },
    {
      "code": "HS-TACCFD10-2026-000003",
      "title": "Chứng từ kế toán",
      "status": "ARCHIVED",
      "department": "TACCFD10",
      "holdStatus": "RELEASED",
      "releasedBy": "nguoidung14@congty.vn",
      "releasedAt": "2026-11-26T09:14:14.603Z",
      "releaseReason": "Đã đối chiếu xong hồ sơ này"
    }
  ]
}
```

<a id="nhom-9"></a>
## 9. Thông báo

| # | Phương thức | Đường dẫn | Việc | Quyền |
|---|---|---|---|---|
| [76](#api-76) | `GET` | `/api/notifications` | Thông báo của tôi | NOTIFICATION.VIEW |
| [77](#api-77) | `GET` | `/api/notifications/unread-count` | Số thông báo chưa đọc | NOTIFICATION.VIEW |
| [78](#api-78) | `POST` | `/api/notifications/read-all` | Đánh dấu tất cả đã đọc | NOTIFICATION.VIEW |
| [79](#api-79) | `POST` | `/api/notifications/{id}/read` | Đánh dấu một thông báo đã đọc | NOTIFICATION.VIEW |

<a id="api-76"></a>
### 76. `GET /api/notifications`

Thông báo của tôi. **Quyền:** NOTIFICATION.VIEW

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `unread` | query | string |  | `true` / `false` |
| `page` | query | integer |  | ≥ 1; mặc định `1` |

Trả về **200**, ví dụ:

```json
{
  "page": 1,
  "pageSize": 20,
  "total": 9,
  "unreadCount": 9,
  "items": [
    {
      "id": "349",
      "type": "REVIEW_RESULT",
      "message": "Đề xuất gia hạn GH-2026-0002 (hồ sơ HS-TACCFD10-2026-000005) đã được duyệt; hạn mới 26/11/2028",
      "objectType": "EXTENSION",
      "objectCode": "GH-2026-0002",
      "isRead": false,
      "createdAt": "2026-11-26T09:14:14.459Z",
      "readAt": null
    },
    {
      "id": "333",
      "type": "EXPIRY_WARNING",
      "message": "Hồ sơ HS-TACCFD10-2026-000005 đã hết hạn lưu trữ ngày 31/12/2021",
      "objectType": "RECORD",
      "objectCode": "HS-TACCFD10-2026-000005",
      "isRead": false,
      "createdAt": "2026-11-26T09:14:14.427Z",
      "readAt": null
    },
    "… (còn 7 phần tử)"
  ]
}
```

<a id="api-77"></a>
### 77. `GET /api/notifications/unread-count`

Số thông báo chưa đọc. **Quyền:** NOTIFICATION.VIEW

Trả về **200**, ví dụ:

```json
{
  "unreadCount": 0
}
```

<a id="api-78"></a>
### 78. `POST /api/notifications/read-all`

Đánh dấu tất cả đã đọc. **Quyền:** NOTIFICATION.VIEW

Trả về **200**, ví dụ:

```json
{
  "updated": 8,
  "unreadCount": 0
}
```

<a id="api-79"></a>
### 79. `POST /api/notifications/{id}/read`

Đánh dấu một thông báo đã đọc. **Quyền:** NOTIFICATION.VIEW

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `id` | đường dẫn | string | có | mẫu `^\d{1,19}$` |

Trả về **200**, ví dụ:

```json
{
  "unreadCount": 8
}
```

<a id="nhom-10"></a>
## 10. Đợt hủy, biên bản

| # | Phương thức | Đường dẫn | Việc | Quyền |
|---|---|---|---|---|
| [80](#api-80) | `GET` | `/api/disposals` | Theo dõi đợt hủy | DISPOSAL.VIEW |
| [81](#api-81) | `POST` | `/api/disposals` | Lập đợt hủy (BM05) | DISPOSAL.MANAGE |
| [82](#api-82) | `GET` | `/api/disposals/{code}` | Chi tiết đợt: danh mục, hồ sơ bị loại / rút, lịch sử, biên bản | DISPOSAL.VIEW |
| [83](#api-83) | `PATCH` | `/api/disposals/{code}` | Sửa đợt Nháp: lý do, thêm / bớt hồ sơ | DISPOSAL.MANAGE |
| [84](#api-84) | `POST` | `/api/disposals/{code}/cancel` | Hủy bỏ đợt Nháp | DISPOSAL.MANAGE |
| [85](#api-85) | `POST` | `/api/disposals/{code}/submit` | Gửi đợt duyệt cấp 1 | DISPOSAL.MANAGE |
| [86](#api-86) | `POST` | `/api/disposals/{code}/exclusions` | Trưởng phòng đề nghị loại một hồ sơ (BM12 phần B) | DISPOSAL.APPROVE_LEVEL_1 |
| [87](#api-87) | `POST` | `/api/disposals/{code}/exclusions/remove` | Bỏ đề nghị loại | DISPOSAL.APPROVE_LEVEL_1 |
| [88](#api-88) | `POST` | `/api/disposals/{code}/approve-level-1` | Đồng ý đợt (cấp 1) | DISPOSAL.APPROVE_LEVEL_1 |
| [89](#api-89) | `POST` | `/api/disposals/{code}/return-level-1` | Trả lại đợt (cấp 1) | DISPOSAL.APPROVE_LEVEL_1 |
| [90](#api-90) | `POST` | `/api/disposals/{code}/approve-level-2` | Phê duyệt đợt (cấp 2) – đặt giờ hủy | DISPOSAL.APPROVE_LEVEL_2 |
| [91](#api-91) | `POST` | `/api/disposals/{code}/return-level-2` | Trả lại đợt (cấp 2) | DISPOSAL.APPROVE_LEVEL_2 |
| [92](#api-92) | `POST` | `/api/disposals/{code}/revoke` | Thu hồi quyết định hủy (BM17) | DISPOSAL.REVOKE |
| [93](#api-93) | `GET` | `/api/disposals/{code}/certificate` | Tải biên bản hủy PDF (BM16), kiểm tra mã băm | CERTIFICATE.DOWNLOAD |
| [94](#api-94) | `GET` | `/api/disposals/{code}/export` | Xuất danh mục đề nghị hủy BM05 ra XLSX / PDF | DISPOSAL.EXPORT |

<a id="api-80"></a>
### 80. `GET /api/disposals`

Theo dõi đợt hủy. **Quyền:** DISPOSAL.VIEW

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `status` | query | string |  | `DRAFT` / `PENDING_LEVEL_1` / `PENDING_LEVEL_2` / `APPROVED` / `COMPLETED` / `CANCELLED` |
| `departmentCode` | query | string |  | dài ≤ 10 |
| `from` | query | string |  | ngày `YYYY-MM-DD` |
| `to` | query | string |  | ngày `YYYY-MM-DD` |
| `page` | query | integer |  | ≥ 1; mặc định `1` |

Trả về **200**, ví dụ:

```json
{
  "page": 1,
  "pageSize": 20,
  "total": 11,
  "items": [
    {
      "code": "DH-TEDC8E01-2026-011",
      "status": "DRAFT",
      "department": "TEDC8E01",
      "reason": "Hồ sơ kế toán quá hạn lưu trữ",
      "recordCount": 0,
      "createdBy": "nguoidung37@congty.vn",
      "createdAt": "2026-11-26T09:14:12.273Z",
      "submittedAt": "2026-11-26T09:14:12.283Z",
      "scheduledAt": null,
      "lastReturnReason": "Mọi hồ sơ trong đợt bị rút do phong tỏa"
    },
    {
      "code": "DH-TEDC8E01-2026-010",
      "status": "PENDING_LEVEL_1",
      "department": "TEDC8E01",
      "reason": "Hồ sơ kế toán quá hạn lưu trữ",
      "recordCount": 1,
      "createdBy": "nguoidung37@congty.vn",
      "createdAt": "2026-11-26T09:14:12.157Z",
      "submittedAt": "2026-11-26T09:14:12.167Z",
      "scheduledAt": null,
      "lastReturnReason": null
    },
    "… (còn 9 phần tử)"
  ]
}
```

<a id="api-81"></a>
### 81. `POST /api/disposals`

Lập đợt hủy (BM05). **Quyền:** DISPOSAL.MANAGE

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `departmentCode` | string | có | mẫu `^[A-Z0-9]{1,10}$` |
| `reason` | string | có | dài ≥ 10; dài ≤ 1000 |
| `recordCodes` | mảng string | có | ≤ 500 phần tử; mỗi phần tử: mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |

Trả về **201**, ví dụ:

```json
{
  "code": "DH-TF155E7C-2026-001",
  "status": "DRAFT",
  "department": "TF155E7C",
  "reason": "Hồ sơ nhân sự quá hạn lưu trữ",
  "recordCount": 1,
  "createdBy": "nguoidung32@congty.vn",
  "createdAt": "2026-11-26T09:14:08.578Z",
  "submittedAt": null,
  "scheduledAt": null,
  "lastReturnReason": null,
  "departmentName": "Phòng test TF155E7C",
  "cancelReason": null,
  "level1": null,
  "level2": null,
  "startedAt": null,
  "completedAt": null,
  "certificate": null,
  "records": [
    {
      "code": "HS-TF155E7C-2026-000001",
      "title": "Chờ hủy",
      "recordStatus": "EXPIRED",
      "documentType": {
        "code": "T3DA3046",
        "name": "Loại T3DA3046"
      },
      "label": {
        "code": "L5913A6",
        "versionNo": 1
      },
      "documentDate": "2019-03-01",
      "expiryDate": "2020-12-31",
      "isOnHold": false,
      "itemStatus": "INCLUDED",
      "exclusionRequested": false,
      "reason": null,
      "attemptCount": 0,
      "lastError": null,
      "disposedAt": null
    }
  ],
  "removed": [],
  "history": [
    {
      "seq": 101,
      "at": "2026-11-26T09:14:08.582Z",
      "action": "DISPOSAL_BATCH_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung32@congty.vn",
      "details": {
        "records": [
          "HS-TF155E7C-2026-000001"
        ],
        "department": "TF155E7C"
      }
    }
  ]
}
```

<a id="api-82"></a>
### 82. `GET /api/disposals/{code}`

Chi tiết đợt: danh mục, hồ sơ bị loại / rút, lịch sử, biên bản. **Quyền:** DISPOSAL.VIEW

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^DH-[A-Z0-9]{1,10}-\d{4}-\d{3}$` |

Trả về **200**, ví dụ:

```json
{
  "code": "DH-TF155E7C-2026-002",
  "status": "COMPLETED",
  "department": "TF155E7C",
  "reason": "Hồ sơ nhân sự quá hạn lưu trữ",
  "recordCount": 0,
  "createdBy": "nguoidung32@congty.vn",
  "createdAt": "2026-11-26T09:14:08.810Z",
  "submittedAt": "2026-11-26T09:14:08.822Z",
  "scheduledAt": "2026-11-26T09:14:07.858Z",
  "lastReturnReason": null,
  "departmentName": "Phòng test TF155E7C",
  "cancelReason": null,
  "level1": {
    "approver": "nguoidung31@congty.vn",
    "approvedAt": "2026-11-26T09:14:08.835Z",
    "comment": "Đồng ý"
  },
  "level2": {
    "approver": "nguoidung14@congty.vn",
    "approvedAt": "2026-11-22T09:14:08.851Z",
    "comment": "Đồng ý hủy"
  },
  "startedAt": "2026-11-26T09:14:08.870Z",
  "completedAt": "2026-11-26T09:14:09.068Z",
  "certificate": {
    "no": "BB-2026-0001",
    "issuedAt": "2026-11-26T09:14:09.067Z",
    "sha256": "5fb45e6d6837f5a383aeea97cb3fbd51eaea6a21b4e5074f35c6a56d4acd61e5"
  },
  "records": [
    {
      "code": "HS-TF155E7C-2026-000002",
      "title": "HS-TF155E7C-2026-000002",
      "recordStatus": "DISPOSED",
      "documentType": {
        "code": "TDCB8E6D",
        "name": "Loại TDCB8E6D"
      },
      "label": {
        "code": "L7FCA4C",
        "versionNo": 1
      },
      "documentDate": "2019-03-01",
      "expiryDate": "2020-12-31",
      "isOnHold": false,
      "itemStatus": "DISPOSED",
      "exclusionRequested": false,
      "reason": null,
      "attemptCount": 0,
      "lastError": null,
      "disposedAt": "2026-11-26T09:14:08.883Z"
    },
    {
      "code": "HS-TF155E7C-2026-000003",
      "title": "Bảng chấm công tháng 3",
      "recordStatus": "DISPOSED",
      "documentType": {
        "code": "T3DA3046",
        "name": "Loại T3DA3046"
      },
      "label": {
        "code": "L5913A6",
        "versionNo": 1
      },
      "documentDate": "2019-03-01",
      "expiryDate": "2020-12-31",
      "isOnHold": false,
      "itemStatus": "DISPOSED",
      "exclusionRequested": false,
      "reason": null,
      "attemptCount": 0,
      "lastError": null,
      "disposedAt": "2026-11-26T09:14:08.893Z"
    }
  ],
  "removed": [],
  "history": [
    {
      "seq": 121,
      "at": "2026-11-26T09:14:08.811Z",
      "action": "DISPOSAL_BATCH_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung32@congty.vn",
      "details": {
        "records": [
          "HS-TF155E7C-2026-000002",
          "HS-TF155E7C-2026-000003"
        ],
        "department": "TF155E7C"
      }
    },
    {
      "seq": 122,
      "at": "2026-11-26T09:14:08.823Z",
      "action": "DISPOSAL_BATCH_SUBMIT",
      "result": "SUCCESS",
      "by": "nguoidung32@congty.vn",
      "details": {
        "records": [
          "HS-TF155E7C-2026-000002",
          "HS-TF155E7C-2026-000003"
        ]
      }
    },
    "… (còn 4 phần tử)"
  ]
}
```

<a id="api-83"></a>
### 83. `PATCH /api/disposals/{code}`

Sửa đợt Nháp: lý do, thêm / bớt hồ sơ. **Quyền:** DISPOSAL.MANAGE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^DH-[A-Z0-9]{1,10}-\d{4}-\d{3}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `reason` | string |  | dài ≥ 10; dài ≤ 1000 |
| `addRecordCodes` | mảng string |  | ≤ 500 phần tử; mỗi phần tử: mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |
| `removeRecordCodes` | mảng string |  | ≤ 500 phần tử; mỗi phần tử: mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |
| `removeReason` | string |  | dài ≥ 10; dài ≤ 500 |

Trả về **200**, ví dụ:

```json
{
  "code": "DH-TEDC8E01-2026-002",
  "status": "DRAFT",
  "department": "TEDC8E01",
  "reason": "Hồ sơ kế toán quá hạn lưu trữ",
  "recordCount": 1,
  "createdBy": "nguoidung37@congty.vn",
  "createdAt": "2026-11-26T09:14:11.013Z",
  "submittedAt": null,
  "scheduledAt": null,
  "lastReturnReason": null,
  "departmentName": "Phòng test TEDC8E01",
  "cancelReason": null,
  "level1": null,
  "level2": null,
  "startedAt": null,
  "completedAt": null,
  "certificate": null,
  "records": [
    {
      "code": "HS-TEDC8E01-2026-000004",
      "title": "Chứng từ cũ",
      "recordStatus": "EXPIRED",
      "documentType": {
        "code": "TDBC6767",
        "name": "Loại TDBC6767"
      },
      "label": {
        "code": "L0508E8",
        "versionNo": 1
      },
      "documentDate": "2019-03-01",
      "expiryDate": "2020-12-31",
      "isOnHold": false,
      "itemStatus": "INCLUDED",
      "exclusionRequested": false,
      "reason": null,
      "attemptCount": 0,
      "lastError": null,
      "disposedAt": null
    }
  ],
  "removed": [
    {
      "code": "HS-TEDC8E01-2026-000005",
      "title": "Chứng từ cũ",
      "recordStatus": "EXPIRED",
      "documentType": {
        "code": "TDBC6767",
        "name": "Loại TDBC6767"
      },
      "label": {
        "code": "L0508E8",
        "versionNo": 1
      },
      "documentDate": "2019-03-01",
      "expiryDate": "2020-12-31",
      "isOnHold": false,
      "itemStatus": "WITHDRAWN",
      "exclusionRequested": false,
      "reason": "Bỏ khỏi đợt khi lập nháp"
    }
  ],
  "history": [
    {
      "seq": 229,
      "at": "2026-11-26T09:14:11.014Z",
      "action": "DISPOSAL_BATCH_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung37@congty.vn",
      "details": {
        "records": [
          "HS-TEDC8E01-2026-000004",
          "HS-TEDC8E01-2026-000005"
        ],
        "department": "TEDC8E01"
      }
    },
    {
      "seq": 230,
      "at": "2026-11-26T09:14:11.034Z",
      "action": "DISPOSAL_BATCH_UPDATE",
      "result": "SUCCESS",
      "by": "nguoidung37@congty.vn",
      "details": {
        "added": [],
        "removed": [
          "HS-TEDC8E01-2026-000005"
        ],
        "removeReason": "Bỏ khỏi đợt khi lập nháp",
        "reasonChanged": false
      }
    }
  ]
}
```

<a id="api-84"></a>
### 84. `POST /api/disposals/{code}/cancel`

Hủy bỏ đợt Nháp. **Quyền:** DISPOSAL.MANAGE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^DH-[A-Z0-9]{1,10}-\d{4}-\d{3}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `reason` | string | có | dài ≥ 10; dài ≤ 500 |

Trả về **200**, ví dụ:

```json
{
  "code": "DH-TEDC8E01-2026-003",
  "status": "CANCELLED",
  "department": "TEDC8E01",
  "reason": "Hồ sơ kế toán quá hạn lưu trữ",
  "recordCount": 0,
  "createdBy": "nguoidung37@congty.vn",
  "createdAt": "2026-11-26T09:14:11.125Z",
  "submittedAt": null,
  "scheduledAt": null,
  "lastReturnReason": null,
  "departmentName": "Phòng test TEDC8E01",
  "cancelReason": "Lập nhầm phòng ban, làm lại",
  "level1": null,
  "level2": null,
  "startedAt": null,
  "completedAt": null,
  "certificate": null,
  "records": [],
  "removed": [
    {
      "code": "HS-TEDC8E01-2026-000006",
      "title": "Chứng từ cũ",
      "recordStatus": "EXPIRED",
      "documentType": {
        "code": "TDBC6767",
        "name": "Loại TDBC6767"
      },
      "label": {
        "code": "L0508E8",
        "versionNo": 1
      },
      "documentDate": "2019-03-01",
      "expiryDate": "2020-12-31",
      "isOnHold": false,
      "itemStatus": "WITHDRAWN",
      "exclusionRequested": false,
      "reason": "Đợt bị hủy bỏ: Lập nhầm phòng ban, làm lại"
    }
  ],
  "history": [
    {
      "seq": 240,
      "at": "2026-11-26T09:14:11.126Z",
      "action": "DISPOSAL_BATCH_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung37@congty.vn",
      "details": {
        "records": [
          "HS-TEDC8E01-2026-000006"
        ],
        "department": "TEDC8E01"
      }
    },
    {
      "seq": 241,
      "at": "2026-11-26T09:14:11.145Z",
      "action": "DISPOSAL_BATCH_CANCEL",
      "result": "SUCCESS",
      "by": "nguoidung37@congty.vn",
      "details": {
        "reason": "Lập nhầm phòng ban, làm lại"
      }
    }
  ]
}
```

<a id="api-85"></a>
### 85. `POST /api/disposals/{code}/submit`

Gửi đợt duyệt cấp 1. **Quyền:** DISPOSAL.MANAGE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^DH-[A-Z0-9]{1,10}-\d{4}-\d{3}$` |

Trả về **200**, ví dụ:

```json
{
  "code": "DH-TF155E7C-2026-001",
  "status": "PENDING_LEVEL_1",
  "department": "TF155E7C",
  "reason": "Hồ sơ nhân sự quá hạn lưu trữ",
  "recordCount": 1,
  "createdBy": "nguoidung32@congty.vn",
  "createdAt": "2026-11-26T09:14:08.578Z",
  "submittedAt": "2026-11-26T09:14:08.598Z",
  "scheduledAt": null,
  "lastReturnReason": null,
  "departmentName": "Phòng test TF155E7C",
  "cancelReason": null,
  "level1": null,
  "level2": null,
  "startedAt": null,
  "completedAt": null,
  "certificate": null,
  "records": [
    {
      "code": "HS-TF155E7C-2026-000001",
      "title": "Chờ hủy",
      "recordStatus": "PENDING_DISPOSAL",
      "documentType": {
        "code": "T3DA3046",
        "name": "Loại T3DA3046"
      },
      "label": {
        "code": "L5913A6",
        "versionNo": 1
      },
      "documentDate": "2019-03-01",
      "expiryDate": "2020-12-31",
      "isOnHold": false,
      "itemStatus": "INCLUDED",
      "exclusionRequested": false,
      "reason": null,
      "attemptCount": 0,
      "lastError": null,
      "disposedAt": null
    }
  ],
  "removed": [],
  "history": [
    {
      "seq": 101,
      "at": "2026-11-26T09:14:08.582Z",
      "action": "DISPOSAL_BATCH_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung32@congty.vn",
      "details": {
        "records": [
          "HS-TF155E7C-2026-000001"
        ],
        "department": "TF155E7C"
      }
    },
    {
      "seq": 102,
      "at": "2026-11-26T09:14:08.600Z",
      "action": "DISPOSAL_BATCH_SUBMIT",
      "result": "SUCCESS",
      "by": "nguoidung32@congty.vn",
      "details": {
        "records": [
          "HS-TF155E7C-2026-000001"
        ]
      }
    }
  ]
}
```

<a id="api-86"></a>
### 86. `POST /api/disposals/{code}/exclusions`

Trưởng phòng đề nghị loại một hồ sơ (BM12 phần B). **Quyền:** DISPOSAL.APPROVE_LEVEL_1

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^DH-[A-Z0-9]{1,10}-\d{4}-\d{3}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `recordCode` | string | có | mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |
| `reason` | string | có | dài ≥ 10; dài ≤ 500 |

Trả về **200**, ví dụ:

```json
{
  "code": "DH-TEDC8E01-2026-005",
  "status": "PENDING_LEVEL_1",
  "department": "TEDC8E01",
  "reason": "Hồ sơ kế toán quá hạn lưu trữ",
  "recordCount": 3,
  "createdBy": "nguoidung37@congty.vn",
  "createdAt": "2026-11-26T09:14:11.324Z",
  "submittedAt": "2026-11-26T09:14:11.334Z",
  "scheduledAt": null,
  "lastReturnReason": null,
  "departmentName": "Phòng test TEDC8E01",
  "cancelReason": null,
  "level1": null,
  "level2": null,
  "startedAt": null,
  "completedAt": null,
  "certificate": null,
  "records": [
    {
      "code": "HS-TEDC8E01-2026-000007",
      "title": "Chứng từ cũ",
      "recordStatus": "PENDING_DISPOSAL",
      "documentType": {
        "code": "TDBC6767",
        "name": "Loại TDBC6767"
      },
      "label": {
        "code": "L0508E8",
        "versionNo": 1
      },
      "documentDate": "2019-03-01",
      "expiryDate": "2020-12-31",
      "isOnHold": false,
      "itemStatus": "INCLUDED",
      "exclusionRequested": true,
      "reason": "Còn cần cho kiểm toán",
      "attemptCount": 0,
      "lastError": null,
      "disposedAt": null
    },
    {
      "code": "HS-TEDC8E01-2026-000008",
      "title": "Chứng từ cũ",
      "recordStatus": "PENDING_DISPOSAL",
      "documentType": {
        "code": "TDBC6767",
        "name": "Loại TDBC6767"
      },
      "label": {
        "code": "L0508E8",
        "versionNo": 1
      },
      "documentDate": "2019-03-01",
      "expiryDate": "2020-12-31",
      "isOnHold": false,
      "itemStatus": "INCLUDED",
      "exclusionRequested": false,
      "reason": null,
      "attemptCount": 0,
      "lastError": null,
      "disposedAt": null
    },
    "… (còn 1 phần tử)"
  ],
  "removed": [],
  "history": [
    {
      "seq": 263,
      "at": "2026-11-26T09:14:11.325Z",
      "action": "DISPOSAL_BATCH_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung37@congty.vn",
      "details": {
        "records": [
          "HS-TEDC8E01-2026-000007",
          "HS-TEDC8E01-2026-000008",
          "… (còn 1 phần tử)"
        ],
        "department": "TEDC8E01"
      }
    },
    {
      "seq": 264,
      "at": "2026-11-26T09:14:11.335Z",
      "action": "DISPOSAL_BATCH_SUBMIT",
      "result": "SUCCESS",
      "by": "nguoidung37@congty.vn",
      "details": {
        "records": [
          "HS-TEDC8E01-2026-000007",
          "HS-TEDC8E01-2026-000008",
          "… (còn 1 phần tử)"
        ]
      }
    },
    "… (còn 1 phần tử)"
  ]
}
```

<a id="api-87"></a>
### 87. `POST /api/disposals/{code}/exclusions/remove`

Bỏ đề nghị loại. **Quyền:** DISPOSAL.APPROVE_LEVEL_1

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^DH-[A-Z0-9]{1,10}-\d{4}-\d{3}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `recordCode` | string | có | mẫu `^HS-[A-Z0-9]{1,10}-\d{4}-\d{6}$` |

Trả về **200**, ví dụ:

```json
{
  "code": "DH-TEDC8E01-2026-005",
  "status": "PENDING_LEVEL_1",
  "department": "TEDC8E01",
  "reason": "Hồ sơ kế toán quá hạn lưu trữ",
  "recordCount": 3,
  "createdBy": "nguoidung37@congty.vn",
  "createdAt": "2026-11-26T09:14:11.324Z",
  "submittedAt": "2026-11-26T09:14:11.334Z",
  "scheduledAt": null,
  "lastReturnReason": null,
  "departmentName": "Phòng test TEDC8E01",
  "cancelReason": null,
  "level1": null,
  "level2": null,
  "startedAt": null,
  "completedAt": null,
  "certificate": null,
  "records": [
    {
      "code": "HS-TEDC8E01-2026-000007",
      "title": "Chứng từ cũ",
      "recordStatus": "PENDING_DISPOSAL",
      "documentType": {
        "code": "TDBC6767",
        "name": "Loại TDBC6767"
      },
      "label": {
        "code": "L0508E8",
        "versionNo": 1
      },
      "documentDate": "2019-03-01",
      "expiryDate": "2020-12-31",
      "isOnHold": false,
      "itemStatus": "INCLUDED",
      "exclusionRequested": true,
      "reason": "Còn cần cho kiểm toán",
      "attemptCount": 0,
      "lastError": null,
      "disposedAt": null
    },
    {
      "code": "HS-TEDC8E01-2026-000008",
      "title": "Chứng từ cũ",
      "recordStatus": "PENDING_DISPOSAL",
      "documentType": {
        "code": "TDBC6767",
        "name": "Loại TDBC6767"
      },
      "label": {
        "code": "L0508E8",
        "versionNo": 1
      },
      "documentDate": "2019-03-01",
      "expiryDate": "2020-12-31",
      "isOnHold": false,
      "itemStatus": "INCLUDED",
      "exclusionRequested": false,
      "reason": null,
      "attemptCount": 0,
      "lastError": null,
      "disposedAt": null
    },
    "… (còn 1 phần tử)"
  ],
  "removed": [],
  "history": [
    {
      "seq": 263,
      "at": "2026-11-26T09:14:11.325Z",
      "action": "DISPOSAL_BATCH_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung37@congty.vn",
      "details": {
        "records": [
          "HS-TEDC8E01-2026-000007",
          "HS-TEDC8E01-2026-000008",
          "… (còn 1 phần tử)"
        ],
        "department": "TEDC8E01"
      }
    },
    {
      "seq": 264,
      "at": "2026-11-26T09:14:11.335Z",
      "action": "DISPOSAL_BATCH_SUBMIT",
      "result": "SUCCESS",
      "by": "nguoidung37@congty.vn",
      "details": {
        "records": [
          "HS-TEDC8E01-2026-000007",
          "HS-TEDC8E01-2026-000008",
          "… (còn 1 phần tử)"
        ]
      }
    },
    "… (còn 4 phần tử)"
  ]
}
```

<a id="api-88"></a>
### 88. `POST /api/disposals/{code}/approve-level-1`

Đồng ý đợt (cấp 1). **Quyền:** DISPOSAL.APPROVE_LEVEL_1

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^DH-[A-Z0-9]{1,10}-\d{4}-\d{3}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `comment` | string \| null |  | dài ≤ 500 |

Trả về **200**, ví dụ:

```json
{
  "code": "DH-TF155E7C-2026-001",
  "status": "PENDING_LEVEL_2",
  "department": "TF155E7C",
  "reason": "Hồ sơ nhân sự quá hạn lưu trữ",
  "recordCount": 1,
  "createdBy": "nguoidung32@congty.vn",
  "createdAt": "2026-11-26T09:14:08.578Z",
  "submittedAt": "2026-11-26T09:14:08.598Z",
  "scheduledAt": null,
  "lastReturnReason": null,
  "departmentName": "Phòng test TF155E7C",
  "cancelReason": null,
  "level1": {
    "approver": "nguoidung31@congty.vn",
    "approvedAt": "2026-11-26T09:14:08.614Z",
    "comment": null
  },
  "level2": null,
  "startedAt": null,
  "completedAt": null,
  "certificate": null,
  "records": [
    {
      "code": "HS-TF155E7C-2026-000001",
      "title": "Chờ hủy",
      "recordStatus": "PENDING_DISPOSAL",
      "documentType": {
        "code": "T3DA3046",
        "name": "Loại T3DA3046"
      },
      "label": {
        "code": "L5913A6",
        "versionNo": 1
      },
      "documentDate": "2019-03-01",
      "expiryDate": "2020-12-31",
      "isOnHold": false,
      "itemStatus": "INCLUDED",
      "exclusionRequested": false,
      "reason": null,
      "attemptCount": 0,
      "lastError": null,
      "disposedAt": null
    }
  ],
  "removed": [],
  "history": [
    {
      "seq": 101,
      "at": "2026-11-26T09:14:08.582Z",
      "action": "DISPOSAL_BATCH_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung32@congty.vn",
      "details": {
        "records": [
          "HS-TF155E7C-2026-000001"
        ],
        "department": "TF155E7C"
      }
    },
    {
      "seq": 102,
      "at": "2026-11-26T09:14:08.600Z",
      "action": "DISPOSAL_BATCH_SUBMIT",
      "result": "SUCCESS",
      "by": "nguoidung32@congty.vn",
      "details": {
        "records": [
          "HS-TF155E7C-2026-000001"
        ]
      }
    },
    "… (còn 1 phần tử)"
  ]
}
```

<a id="api-89"></a>
### 89. `POST /api/disposals/{code}/return-level-1`

Trả lại đợt (cấp 1). **Quyền:** DISPOSAL.APPROVE_LEVEL_1

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^DH-[A-Z0-9]{1,10}-\d{4}-\d{3}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `reason` | string | có | dài ≥ 10; dài ≤ 500 |

Trả về **200**, ví dụ:

```json
{
  "code": "DH-TEDC8E01-2026-006",
  "status": "DRAFT",
  "department": "TEDC8E01",
  "reason": "Hồ sơ kế toán quá hạn lưu trữ",
  "recordCount": 2,
  "createdBy": "nguoidung37@congty.vn",
  "createdAt": "2026-11-26T09:14:11.573Z",
  "submittedAt": "2026-11-26T09:14:11.588Z",
  "scheduledAt": null,
  "lastReturnReason": "Thiếu căn cứ đề nghị hủy",
  "departmentName": "Phòng test TEDC8E01",
  "cancelReason": null,
  "level1": null,
  "level2": null,
  "startedAt": null,
  "completedAt": null,
  "certificate": null,
  "records": [
    {
      "code": "HS-TEDC8E01-2026-000010",
      "title": "Chứng từ cũ",
      "recordStatus": "EXPIRED",
      "documentType": {
        "code": "TDBC6767",
        "name": "Loại TDBC6767"
      },
      "label": {
        "code": "L0508E8",
        "versionNo": 1
      },
      "documentDate": "2019-03-01",
      "expiryDate": "2020-12-31",
      "isOnHold": false,
      "itemStatus": "INCLUDED",
      "exclusionRequested": false,
      "reason": null,
      "attemptCount": 0,
      "lastError": null,
      "disposedAt": null
    },
    {
      "code": "HS-TEDC8E01-2026-000011",
      "title": "Chứng từ cũ",
      "recordStatus": "EXPIRED",
      "documentType": {
        "code": "TDBC6767",
        "name": "Loại TDBC6767"
      },
      "label": {
        "code": "L0508E8",
        "versionNo": 1
      },
      "documentDate": "2019-03-01",
      "expiryDate": "2020-12-31",
      "isOnHold": false,
      "itemStatus": "INCLUDED",
      "exclusionRequested": false,
      "reason": null,
      "attemptCount": 0,
      "lastError": null,
      "disposedAt": null
    }
  ],
  "removed": [],
  "history": [
    {
      "seq": 290,
      "at": "2026-11-26T09:14:11.575Z",
      "action": "DISPOSAL_BATCH_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung37@congty.vn",
      "details": {
        "records": [
          "HS-TEDC8E01-2026-000010",
          "HS-TEDC8E01-2026-000011"
        ],
        "department": "TEDC8E01"
      }
    },
    {
      "seq": 291,
      "at": "2026-11-26T09:14:11.589Z",
      "action": "DISPOSAL_BATCH_SUBMIT",
      "result": "SUCCESS",
      "by": "nguoidung37@congty.vn",
      "details": {
        "records": [
          "HS-TEDC8E01-2026-000010",
          "HS-TEDC8E01-2026-000011"
        ]
      }
    },
    "… (còn 2 phần tử)"
  ]
}
```

<a id="api-90"></a>
### 90. `POST /api/disposals/{code}/approve-level-2`

Phê duyệt đợt (cấp 2) – đặt giờ hủy. **Quyền:** DISPOSAL.APPROVE_LEVEL_2

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^DH-[A-Z0-9]{1,10}-\d{4}-\d{3}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `comment` | string \| null |  | dài ≤ 500 |

Trả về **200**, ví dụ:

```json
{
  "code": "DH-TF155E7C-2026-001",
  "status": "APPROVED",
  "department": "TF155E7C",
  "reason": "Hồ sơ nhân sự quá hạn lưu trữ",
  "recordCount": 1,
  "createdBy": "nguoidung32@congty.vn",
  "createdAt": "2026-11-26T09:14:08.578Z",
  "submittedAt": "2026-11-26T09:14:08.598Z",
  "scheduledAt": "2026-11-29T09:14:08.635Z",
  "lastReturnReason": null,
  "departmentName": "Phòng test TF155E7C",
  "cancelReason": null,
  "level1": {
    "approver": "nguoidung31@congty.vn",
    "approvedAt": "2026-11-26T09:14:08.614Z",
    "comment": null
  },
  "level2": {
    "approver": "nguoidung14@congty.vn",
    "approvedAt": "2026-11-26T09:14:08.635Z",
    "comment": null
  },
  "startedAt": null,
  "completedAt": null,
  "certificate": null,
  "records": [
    {
      "code": "HS-TF155E7C-2026-000001",
      "title": "Chờ hủy",
      "recordStatus": "PENDING_DISPOSAL",
      "documentType": {
        "code": "T3DA3046",
        "name": "Loại T3DA3046"
      },
      "label": {
        "code": "L5913A6",
        "versionNo": 1
      },
      "documentDate": "2019-03-01",
      "expiryDate": "2020-12-31",
      "isOnHold": false,
      "itemStatus": "INCLUDED",
      "exclusionRequested": false,
      "reason": null,
      "attemptCount": 0,
      "lastError": null,
      "disposedAt": null
    }
  ],
  "removed": [],
  "history": [
    {
      "seq": 101,
      "at": "2026-11-26T09:14:08.582Z",
      "action": "DISPOSAL_BATCH_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung32@congty.vn",
      "details": {
        "records": [
          "HS-TF155E7C-2026-000001"
        ],
        "department": "TF155E7C"
      }
    },
    {
      "seq": 102,
      "at": "2026-11-26T09:14:08.600Z",
      "action": "DISPOSAL_BATCH_SUBMIT",
      "result": "SUCCESS",
      "by": "nguoidung32@congty.vn",
      "details": {
        "records": [
          "HS-TF155E7C-2026-000001"
        ]
      }
    },
    "… (còn 2 phần tử)"
  ]
}
```

<a id="api-91"></a>
### 91. `POST /api/disposals/{code}/return-level-2`

Trả lại đợt (cấp 2). **Quyền:** DISPOSAL.APPROVE_LEVEL_2

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^DH-[A-Z0-9]{1,10}-\d{4}-\d{3}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `reason` | string | có | dài ≥ 10; dài ≤ 500 |

Trả về **200**, ví dụ:

```json
{
  "code": "DH-TEDC8E01-2026-009",
  "status": "DRAFT",
  "department": "TEDC8E01",
  "reason": "Hồ sơ kế toán quá hạn lưu trữ",
  "recordCount": 1,
  "createdBy": "nguoidung37@congty.vn",
  "createdAt": "2026-11-26T09:14:12.002Z",
  "submittedAt": "2026-11-26T09:14:12.013Z",
  "scheduledAt": null,
  "lastReturnReason": "Danh mục chưa đủ căn cứ pháp lý",
  "departmentName": "Phòng test TEDC8E01",
  "cancelReason": null,
  "level1": null,
  "level2": null,
  "startedAt": null,
  "completedAt": null,
  "certificate": null,
  "records": [
    {
      "code": "HS-TEDC8E01-2026-000014",
      "title": "Chứng từ cũ",
      "recordStatus": "EXPIRED",
      "documentType": {
        "code": "TDBC6767",
        "name": "Loại TDBC6767"
      },
      "label": {
        "code": "L0508E8",
        "versionNo": 1
      },
      "documentDate": "2019-03-01",
      "expiryDate": "2020-12-31",
      "isOnHold": false,
      "itemStatus": "INCLUDED",
      "exclusionRequested": false,
      "reason": null,
      "attemptCount": 0,
      "lastError": null,
      "disposedAt": null
    }
  ],
  "removed": [],
  "history": [
    {
      "seq": 340,
      "at": "2026-11-26T09:14:12.003Z",
      "action": "DISPOSAL_BATCH_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung37@congty.vn",
      "details": {
        "records": [
          "HS-TEDC8E01-2026-000014"
        ],
        "department": "TEDC8E01"
      }
    },
    {
      "seq": 341,
      "at": "2026-11-26T09:14:12.014Z",
      "action": "DISPOSAL_BATCH_SUBMIT",
      "result": "SUCCESS",
      "by": "nguoidung37@congty.vn",
      "details": {
        "records": [
          "HS-TEDC8E01-2026-000014"
        ]
      }
    },
    "… (còn 2 phần tử)"
  ]
}
```

<a id="api-92"></a>
### 92. `POST /api/disposals/{code}/revoke`

Thu hồi quyết định hủy (BM17). **Quyền:** DISPOSAL.REVOKE

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^DH-[A-Z0-9]{1,10}-\d{4}-\d{3}$` |

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `reason` | string | có | dài ≥ 10; dài ≤ 500 |
| `confirm` | boolean | có |  |

Trả về **200**, ví dụ:

```json
{
  "code": "DH-TEDC8E01-2026-008",
  "status": "DRAFT",
  "department": "TEDC8E01",
  "reason": "Hồ sơ kế toán quá hạn lưu trữ",
  "recordCount": 1,
  "createdBy": "nguoidung37@congty.vn",
  "createdAt": "2026-11-26T09:14:11.845Z",
  "submittedAt": "2026-11-26T09:14:11.856Z",
  "scheduledAt": null,
  "lastReturnReason": "Có yêu cầu thanh tra mới",
  "departmentName": "Phòng test TEDC8E01",
  "cancelReason": null,
  "level1": null,
  "level2": null,
  "startedAt": null,
  "completedAt": null,
  "certificate": null,
  "records": [
    {
      "code": "HS-TEDC8E01-2026-000013",
      "title": "Chứng từ cũ",
      "recordStatus": "EXPIRED",
      "documentType": {
        "code": "TDBC6767",
        "name": "Loại TDBC6767"
      },
      "label": {
        "code": "L0508E8",
        "versionNo": 1
      },
      "documentDate": "2019-03-01",
      "expiryDate": "2020-12-31",
      "isOnHold": false,
      "itemStatus": "INCLUDED",
      "exclusionRequested": false,
      "reason": null,
      "attemptCount": 0,
      "lastError": null,
      "disposedAt": null
    }
  ],
  "removed": [],
  "history": [
    {
      "seq": 323,
      "at": "2026-11-26T09:14:11.845Z",
      "action": "DISPOSAL_BATCH_CREATE",
      "result": "SUCCESS",
      "by": "nguoidung37@congty.vn",
      "details": {
        "records": [
          "HS-TEDC8E01-2026-000013"
        ],
        "department": "TEDC8E01"
      }
    },
    {
      "seq": 324,
      "at": "2026-11-26T09:14:11.857Z",
      "action": "DISPOSAL_BATCH_SUBMIT",
      "result": "SUCCESS",
      "by": "nguoidung37@congty.vn",
      "details": {
        "records": [
          "HS-TEDC8E01-2026-000013"
        ]
      }
    },
    "… (còn 3 phần tử)"
  ]
}
```

<a id="api-93"></a>
### 93. `GET /api/disposals/{code}/certificate`

Tải biên bản hủy PDF (BM16), kiểm tra mã băm. **Quyền:** CERTIFICATE.DOWNLOAD

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^DH-[A-Z0-9]{1,10}-\d{4}-\d{3}$` |

Trả về **200**: file nhị phân `application/pdf`, tên file trong `Content-Disposition` (ví dụ `attachment; filename="BB-2026-0001.pdf"`).

<a id="api-94"></a>
### 94. `GET /api/disposals/{code}/export`

Xuất danh mục đề nghị hủy BM05 ra XLSX / PDF. **Quyền:** DISPOSAL.EXPORT

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `code` | đường dẫn | string | có | mẫu `^DH-[A-Z0-9]{1,10}-\d{4}-\d{3}$` |
| `format` | query | string |  | `xlsx` / `pdf`; mặc định `xlsx` |

Trả về **200**: file nhị phân `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`, tên file trong `Content-Disposition` (ví dụ `attachment; filename="danh-muc-DH-TD9286D1-2026-001.xlsx"`).

<a id="nhom-11"></a>
## 11. Nhật ký

| # | Phương thức | Đường dẫn | Việc | Quyền |
|---|---|---|---|---|
| [95](#api-95) | `GET` | `/api/audit/logs` | Tra cứu nhật ký (BM18), 50 dòng/trang | AUDIT.VIEW |
| [96](#api-96) | `POST` | `/api/audit/verify` | Kiểm tra toàn vẹn chuỗi băm nhật ký (BM19) | AUDIT.VERIFY |
| [97](#api-97) | `GET` | `/api/audit/checks` | Lịch sử kiểm tra toàn vẹn | AUDIT.VERIFY |

<a id="api-95"></a>
### 95. `GET /api/audit/logs`

Tra cứu nhật ký (BM18), 50 dòng/trang. **Quyền:** AUDIT.VIEW

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `from` | query | string |  |  |
| `to` | query | string |  |  |
| `userEmail` | query | string |  | dài ≤ 255 |
| `actions` | query | mảng string |  | ≤ 50 phần tử; mỗi phần tử: mẫu `^[A-Z0-9_]{1,50}$`; nhiều giá trị: `actions=A,B` |
| `objectCode` | query | string |  | dài ≤ 50 |
| `result` | query | string |  | `SUCCESS` / `FAILURE` |
| `ip` | query | string |  | dài ≤ 45 |
| `page` | query | integer |  | ≥ 1; mặc định `1` |

Trả về **200**, ví dụ:

```json
{
  "from": "2026-11-19T09:14:09.643Z",
  "to": "2026-11-26T09:14:09.643Z",
  "page": 1,
  "pageSize": 50,
  "total": 3,
  "items": [
    {
      "seq": 159,
      "occurredAt": "2026-11-26T09:14:09.340Z",
      "user": null,
      "roles": "SYSTEM",
      "ip": null,
      "action": "RECORD_DISPOSE",
      "objectType": "RECORD",
      "objectCode": "HS-TF155E7C-2026-000004",
      "result": "SUCCESS",
      "details": {
        "batch": "DH-TF155E7C-2026-003",
        "titleMasked": false,
        "keysDestroyed": 1
      },
      "prevHash": "bdbfd1b1aa388ea2c959bf11f8cd663e7b6a88994105055c0f7bd2769e6ef45c",
      "hash": "b774f14ee607f41b67c730ad9adcd66b10fb75c3d16c970edbcbda13f33d34ca"
    },
    {
      "seq": 129,
      "occurredAt": "2026-11-26T09:14:08.893Z",
      "user": null,
      "roles": "SYSTEM",
      "ip": null,
      "action": "RECORD_DISPOSE",
      "objectType": "RECORD",
      "objectCode": "HS-TF155E7C-2026-000003",
      "result": "SUCCESS",
      "details": {
        "batch": "DH-TF155E7C-2026-002",
        "titleMasked": false,
        "keysDestroyed": 1
      },
      "prevHash": "58d5c4e2797cefa954e575093e70c35dec46fb9ec26301753c9a636884940fa0",
      "hash": "eaa7995669c80b0ae0f58edb1aedc3c7fb44927e7a52b2c485cdde2b7e963c26"
    },
    "… (còn 1 phần tử)"
  ]
}
```

<a id="api-96"></a>
### 96. `POST /api/audit/verify`

Kiểm tra toàn vẹn chuỗi băm nhật ký (BM19). **Quyền:** AUDIT.VERIFY

Gửi lên (JSON):

| Trường | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `fromSeq` | integer |  | ≥ 1 |
| `toSeq` | integer |  | ≥ 1 |

Trả về **200**, ví dụ:

```json
{
  "id": "1",
  "fromSeq": 1,
  "toSeq": 181,
  "checkedCount": 181,
  "result": "INTACT",
  "firstBad": null,
  "lastHash": "d26bc0a2f529566019e358ef18b5264fd7c6ed493402efe4c20678066cfce19e",
  "checkedBy": "nguoidung14@congty.vn",
  "checkedAt": "2026-11-26T09:14:09.673Z"
}
```

<a id="api-97"></a>
### 97. `GET /api/audit/checks`

Lịch sử kiểm tra toàn vẹn. **Quyền:** AUDIT.VERIFY

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `page` | query | integer |  | ≥ 1; mặc định `1` |

Trả về **200**, ví dụ:

```json
{
  "page": 1,
  "pageSize": 20,
  "total": 2,
  "items": [
    {
      "id": "2",
      "checkedBy": "nguoidung12@congty.vn",
      "checkedAt": "2026-11-26T09:14:09.679Z",
      "fromSeq": 2,
      "toSeq": 5,
      "checkedCount": 4,
      "result": "INTACT",
      "firstBadSeq": null,
      "issue": null,
      "lastHash": "6d472407450a8e8390e4d80ad6f3a745c335a9fcce177752b686abbd9e1d920a"
    },
    {
      "id": "1",
      "checkedBy": "nguoidung14@congty.vn",
      "checkedAt": "2026-11-26T09:14:09.671Z",
      "fromSeq": 1,
      "toSeq": 181,
      "checkedCount": 181,
      "result": "INTACT",
      "firstBadSeq": null,
      "issue": null,
      "lastHash": "d26bc0a2f529566019e358ef18b5264fd7c6ed493402efe4c20678066cfce19e"
    }
  ]
}
```

<a id="nhom-12"></a>
## 12. Thống kê

| # | Phương thức | Đường dẫn | Việc | Quyền |
|---|---|---|---|---|
| [98](#api-98) | `GET` | `/api/reports/summary` | Thống kê hồ sơ (BM13) theo phạm vi | REPORT.VIEW |

<a id="api-98"></a>
### 98. `GET /api/reports/summary`

Thống kê hồ sơ (BM13) theo phạm vi. **Quyền:** REPORT.VIEW

| Tham số | Ở đâu | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|---|
| `from` | query | string |  | ngày `YYYY-MM-DD` |
| `to` | query | string |  | ngày `YYYY-MM-DD` |

Trả về **200**, ví dụ:

```json
{
  "scope": "DEPARTMENT",
  "department": "TD9286D1",
  "asOf": "2026-11-26",
  "total": 3,
  "byStatus": {
    "IN_USE": 1,
    "PENDING_ARCHIVE": 0,
    "ARCHIVED": 0,
    "EXPIRED": 2,
    "PENDING_DISPOSAL": 0,
    "DISPOSED": 0,
    "CANCELLED": 0
  },
  "byGroup": [
    {
      "code": "G55AD58",
      "name": "Nhóm G55AD58",
      "count": 3
    }
  ],
  "onHold": 0,
  "expiringIn30Days": 0,
  "expiringIn90Days": 0,
  "undetermined": 0,
  "disposedByYear": []
}
```

<a id="nhom-13"></a>
## 13. Hệ thống

| # | Phương thức | Đường dẫn | Việc | Quyền |
|---|---|---|---|---|
| [99](#api-99) | `GET` | `/api/health` | Kiểm tra sống (không cần đăng nhập) | – (không cần đăng nhập) |

<a id="api-99"></a>
### 99. `GET /api/health`

Kiểm tra sống (không cần đăng nhập). **Quyền:** – (không cần đăng nhập)

Trả về **200**, ví dụ:

```json
{
  "status": "ok",
  "db": "ok",
  "time": "2026-11-26T09:14:22.957Z"
}
```
