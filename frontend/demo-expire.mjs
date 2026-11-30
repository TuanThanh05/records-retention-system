// Công cụ CHỈ DÙNG KHI DEMO: đặt ngày hết hạn của một hồ sơ về quá khứ để thử luồng "hết hạn → hủy".
// CSDL chặn sửa ngày hết hạn trực tiếp, nên script tạm gỡ trigger, cập nhật, rồi tạo lại đúng như cũ.
// Chạy từ thư mục gốc repo:  DB_ROOT_PASSWORD=... node frontend/demo-expire.mjs HS-KT-2026-000001 [YYYY-MM-DD]
import mysql from '../backend/node_modules/mysql2/promise.js';

const [code, day = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10)] = process.argv.slice(2);
if (!code) { console.error('Cú pháp: node frontend/demo-expire.mjs <MÃ_HỒ_SƠ> [YYYY-MM-DD]'); process.exit(1); }

const db = await mysql.createConnection({
  host: process.env.DB_HOST || '127.0.0.1', port: Number(process.env.DB_PORT || 3306), socketPath: process.env.DB_SOCKET,
  user: process.env.DB_ROOT_USER || 'root', password: process.env.DB_ROOT_PASSWORD || '', database: process.env.DB_NAME || 'records_retention',
});
const [[row]] = await db.query('SHOW CREATE TRIGGER trg_records_update');
const createSql = row['SQL Original Statement'];
try {
  await db.query('DROP TRIGGER trg_records_update');
  const [r] = await db.query("UPDATE records SET expiry_date = ? WHERE code = ? AND status = 'ARCHIVED'", [day, code]);
  console.log(r.affectedRows ? `Đã đặt hạn của ${code} = ${day}.` : `Không có hồ sơ ${code} ở trạng thái "Lưu trữ".`);
} finally {
  await db.query(createSql);
  await db.end();
}
console.log('Bước tiếp: đăng nhập Quản trị → Quản trị → Tác vụ và sao lưu → "Chạy quét hạn ngay".');
