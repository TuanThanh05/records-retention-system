import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createApp } from '../src/app.js';
import { pool, closeDb } from '../src/config/database.js';
import { ROLE, createUser, login, adminSession, directorSession, lastAudit } from './helpers/fixtures.js';
import { createUsableType, departmentWithHead } from './helpers/catalog.js';

const app = createApp();
const pdf = readFileSync(path.join('tests/fixtures', 'sample.pdf'));

// Gọi API bằng cookie cho trước
const as = (cookie) => ({
  get: (url, query) => request(app).get(url).query(query ?? {}).set('Cookie', cookie),
  post: (url, body) => request(app).post(url).set('Cookie', cookie).send(body),
  patch: (url, body) => request(app).patch(url).set('Cookie', cookie).send(body),
  upload: (url) => request(app).post(url).set('Cookie', cookie).attach('file', pdf, 'chung-tu.pdf'),
});

// Đăng nhập người dùng mới với vai trò và phòng ban cho trước
async function userIn(departmentId, roles) {
  const user = await createUser({ roles, departmentId });
  const { cookie } = await login(app, user.email, user.password);
  return { user, api: as(cookie) };
}

// Số thông báo người nhận có về một đối tượng
async function notesFor(userId, objectCode) {
  const [[row]] = await pool.query('SELECT COUNT(*) AS n FROM notifications WHERE recipient_id = ? AND object_code = ?', [userId, objectCode]);
  return Number(row.n);
}

// Trạng thái hồ sơ trong CSDL
async function rec(code) {
  const [[r]] = await pool.query('SELECT status, is_on_hold, is_disposal_eligible FROM records WHERE code = ?', [code]);
  return { status: r.status, onHold: Boolean(Number(r.is_on_hold)), eligible: Boolean(Number(r.is_disposal_eligible)) };
}

let dept;
let emp;
let head;
let director;
let admin;
let type;

// Tạo n hồ sơ Hết hạn (đã duyệt lưu trữ, đã quét hạn) và có dấu đủ điều kiện hủy do Trưởng phòng đặt
async function eligibleRecords(n) {
  const codes = [];
  for (let i = 0; i < n; i++) {
    const r = await emp.api.post('/api/records', { title: 'Chứng từ cũ', documentTypeCode: type, documentDate: '2019-03-01' });
    await emp.api.upload(`/api/records/${r.body.code}/files`).expect(201);
    await emp.api.post(`/api/records/${r.body.code}/submit`).expect(200);
    await head.api.post(`/api/records/${r.body.code}/approve`).expect(200);
    codes.push(r.body.code);
  }
  await admin.post('/api/admin/jobs/expiry-scan/run').expect(200);
  await head.api.post('/api/retention/eligibility', { recordCodes: codes, eligible: true }).expect(200);
  return codes;
}

// Trưởng phòng lập đợt cho phòng mình
async function newBatch(codes) {
  const r = await head.api.post('/api/disposals', { reason: 'Hồ sơ kế toán quá hạn lưu trữ', recordCodes: codes });
  expect(r.status).toBe(201);
  return r.body.code;
}

// Đợt đã gửi, đang Chờ phê duyệt
async function submitted(n = 1) {
  const list = await eligibleRecords(n);
  const c = await newBatch(list);
  await head.api.post(`/api/disposals/${c}/submit`).expect(200);
  return { c, list };
}

beforeAll(async () => {
  const t = await createUsableType(app, { retentionYears: 1, warningDays: 30 });
  type = t.type;
  dept = t.department;
  head = { user: t.head.user, api: as(t.head.cookie) };
  emp = await userIn(dept.id, [ROLE.EMPLOYEE]);
  admin = as((await adminSession(app)).cookie);
  const d = await directorSession(app);
  director = { user: d.director, api: as(d.cookie) };
});
afterAll(() => closeDb());

describe('Rà soát hết hạn theo phòng', () => {
  it('Trưởng phòng chỉ thấy và đánh dấu được hồ sơ phòng mình; Nhân viên không có quyền', async () => {
    const [a] = await eligibleRecords(1);
    expect((await head.api.get('/api/retention/expired')).body.items.some((i) => i.code === a)).toBe(true);
    const other = await departmentWithHead(app);
    const otherHead = as(other.head.cookie);
    expect((await otherHead.get('/api/retention/expired')).body.items.some((i) => i.code === a)).toBe(false);
    const r = await otherHead.post('/api/retention/eligibility', { recordCodes: [a], eligible: false });
    expect(r.status).toBe(422);
    expect(r.body.error.details[0]).toEqual({ field: a, message: 'Không tìm thấy hồ sơ' });
    expect((await emp.api.get('/api/retention/expired')).status).toBe(403);
  });
});

describe('Trưởng phòng lập, sửa, hủy bỏ đợt (BM05)', () => {
  it('đợt thuộc phòng của người lập; chỉ nhận hồ sơ Hết hạn có dấu hủy; báo lỗi theo từng mã', async () => {
    const [a, b] = await eligibleRecords(2);
    const fresh = (await emp.api.post('/api/records', { title: 'Mới', documentTypeCode: type, documentDate: '2026-01-01' })).body.code;
    const bad = await head.api.post('/api/disposals', { reason: 'Hồ sơ kế toán quá hạn lưu trữ', recordCodes: [a, fresh] });
    expect(bad.status).toBe(422);
    expect(bad.body.error.details).toEqual([{ field: fresh, message: 'Hồ sơ không ở trạng thái Hết hạn' }]);
    expect((await head.api.post('/api/disposals', { departmentCode: dept.code, reason: 'Gửi kèm mã phòng ban', recordCodes: [a] })).status).toBe(422);
    const other = await departmentWithHead(app);
    const foreign = await as(other.head.cookie).post('/api/disposals', { reason: 'Lập đợt cho hồ sơ phòng khác', recordCodes: [a] });
    expect(foreign.body.error.details[0].message).toBe('Hồ sơ không thuộc phòng ban của đợt');
    expect((await emp.api.post('/api/disposals', { reason: 'Nhân viên lập đợt hủy', recordCodes: [a] })).status).toBe(403);
    expect((await director.api.post('/api/disposals', { reason: 'Giám đốc lập đợt hủy', recordCodes: [a] })).status).toBe(403);

    const code = await newBatch([a, b]);
    expect(code).toMatch(new RegExp(`^DH-${dept.code}-\\d{4}-\\d{3}$`));
    const again = await head.api.post('/api/disposals', { reason: 'Lập trùng hồ sơ đã trong đợt', recordCodes: [a] });
    expect(again.body.error.details[0].message).toContain(code);
    expect((await rec(a)).status).toBe('EXPIRED');
  });

  it('sửa Nháp: bớt (ghi rút kèm lý do), thêm lại; không bớt hết', async () => {
    const [a, b] = await eligibleRecords(2);
    const code = await newBatch([a, b]);
    const r1 = await head.api.patch(`/api/disposals/${code}`, { removeRecordCodes: [b] });
    expect(r1.body.records.map((x) => x.code)).toEqual([a]);
    expect(r1.body.removed[0]).toMatchObject({ code: b, itemStatus: 'WITHDRAWN', reason: 'Bỏ khỏi đợt khi lập nháp' });
    expect((await head.api.patch(`/api/disposals/${code}`, { removeRecordCodes: [a] })).status).toBe(409);
    const r2 = await head.api.patch(`/api/disposals/${code}`, { addRecordCodes: [b], reason: 'Lý do mới cho đợt hủy' });
    expect(r2.body.records).toHaveLength(2);
    expect(r2.body.reason).toBe('Lý do mới cho đợt hủy');
  });

  it('hủy bỏ đợt: trạng thái cuối, hồ sơ giữ Hết hạn và dấu hủy, đưa được vào đợt khác', async () => {
    const [a] = await eligibleRecords(1);
    const code = await newBatch([a]);
    expect((await head.api.post(`/api/disposals/${code}/cancel`, { reason: 'ngắn' })).status).toBe(422);
    const r = await head.api.post(`/api/disposals/${code}/cancel`, { reason: 'Lập nhầm danh mục, làm lại' });
    expect(r.body.status).toBe('CANCELLED');
    expect(await rec(a)).toMatchObject({ status: 'EXPIRED', eligible: true });
    expect((await head.api.post(`/api/disposals/${code}/submit`)).status).toBe(409);
    await newBatch([a]);
  });
});

describe('Gửi đợt cho Giám đốc', () => {
  it('gửi: hồ sơ sang Chờ duyệt hủy, khóa danh mục, báo Giám đốc, có trong hàng chờ của Giám đốc', async () => {
    const { c, list } = await submitted(3);
    const d = (await head.api.get(`/api/disposals/${c}`)).body;
    expect(d).toMatchObject({ status: 'PENDING_APPROVAL', approval: null });
    expect((await rec(list[0])).status).toBe('PENDING_DISPOSAL');
    expect(await notesFor(director.user.id, c)).toBe(1);
    expect((await head.api.patch(`/api/disposals/${c}`, { reason: 'Sửa sau khi gửi duyệt' })).status).toBe(409);
    const q = await director.api.get('/api/records/approvals');
    expect(q.body.disposalsPending.find((x) => x.code === c)).toMatchObject({ recordCount: 3, waitingDays: 0, department: dept.code });
    expect((await head.api.get('/api/records/approvals')).body.disposals).toBeUndefined();
    expect((await emp.api.post('/api/extensions', { recordCode: list[0], newExpiryDate: '2027-12-31', reason: 'Đang trong đợt hủy' })).status).toBe(409);
  });
});

describe('Giám đốc phê duyệt, trả lại, thu hồi (BM12, BM17)', () => {
  it('phê duyệt: thời điểm hủy = lúc duyệt + DISPOSAL_WAIT_DAYS; chỉ Giám đốc; báo Trưởng phòng lập đợt', async () => {
    const { c } = await submitted();
    expect((await head.api.post(`/api/disposals/${c}/approve`, {})).status).toBe(403);
    const r = await director.api.post(`/api/disposals/${c}/approve`, { comment: 'Đồng ý hủy' });
    expect(r.body.status).toBe('APPROVED');
    expect(r.body.approval).toMatchObject({ approver: director.user.email, comment: 'Đồng ý hủy' });
    const [[b]] = await pool.query('SELECT TIMESTAMPDIFF(HOUR, approved_at, scheduled_at) AS h FROM disposal_batches WHERE code = ?', [c]);
    const [[{ value }]] = await pool.query("SELECT value FROM system_settings WHERE setting_key = 'DISPOSAL_WAIT_DAYS'");
    expect(Number(b.h)).toBe(Number(value) * 24);
    const [[n]] = await pool.query("SELECT COUNT(*) AS n FROM notifications WHERE recipient_id = ? AND object_code = ? AND type = 'REVIEW_RESULT'", [head.user.id, c]);
    expect(Number(n.n)).toBe(1);
    expect((await director.api.get('/api/records/approvals')).body.disposalsScheduled.some((x) => x.code === c)).toBe(true);
    expect((await director.api.post(`/api/disposals/${c}/approve`, {})).status).toBe(409);
    expect((await lastAudit('DISPOSAL_BATCH_APPROVE', c)).details.comment).toBe('Đồng ý hủy');
  });

  it('người lập không tự phê duyệt được (CHECK trong CSDL)', async () => {
    const { c } = await submitted();
    const [[b]] = await pool.query('SELECT id FROM disposal_batches WHERE code = ?', [c]);
    await expect(pool.query(
      "UPDATE disposal_batches SET status = 'APPROVED', approver_id = created_by, approved_at = UTC_TIMESTAMP(3), scheduled_at = UTC_TIMESTAMP(3) + INTERVAL 1 DAY WHERE id = ?",
      [b.id])).rejects.toThrow();
  });

  it('thu hồi: phải xác nhận; về Nháp, xóa kết quả phê duyệt, hồ sơ về Hết hạn; gửi lại phải được phê duyệt lại', async () => {
    const { c, list } = await submitted();
    await director.api.post(`/api/disposals/${c}/approve`, {}).expect(200);
    expect((await director.api.post(`/api/disposals/${c}/revoke`, { reason: 'Có yêu cầu thanh tra mới' })).status).toBe(422);
    const r = await director.api.post(`/api/disposals/${c}/revoke`, { reason: 'Có yêu cầu thanh tra mới', confirm: true });
    expect(r.body).toMatchObject({ status: 'DRAFT', approval: null, scheduledAt: null, lastReturnReason: 'Có yêu cầu thanh tra mới' });
    expect((await rec(list[0])).status).toBe('EXPIRED');
    expect((await lastAudit('DISPOSAL_BATCH_REVOKE', c)).details.reason).toBe('Có yêu cầu thanh tra mới');
    expect(await notesFor(head.user.id, c)).toBeGreaterThanOrEqual(2);
    expect((await head.api.post(`/api/disposals/${c}/submit`)).body.status).toBe('PENDING_APPROVAL');
  });

  it('trả lại: bắt buộc lý do; về Nháp kèm lý do, báo Trưởng phòng; không còn API duyệt cấp 1', async () => {
    const { c } = await submitted();
    expect((await director.api.post(`/api/disposals/${c}/return`, { reason: 'ngắn' })).status).toBe(422);
    const r = await director.api.post(`/api/disposals/${c}/return`, { reason: 'Danh mục chưa đủ căn cứ pháp lý' });
    expect(r.body).toMatchObject({ status: 'DRAFT', lastReturnReason: 'Danh mục chưa đủ căn cứ pháp lý' });
    expect(r.body.history.map((h) => h.action)).toContain('DISPOSAL_BATCH_RETURN');
    expect((await head.api.post(`/api/disposals/${c}/approve-level-1`, {})).status).toBe(404);
  });
});

describe('Phong tỏa rút hồ sơ khỏi đợt', () => {
  it('đợt còn hồ sơ khác: rút hồ sơ bị phong tỏa, đợt giữ trạng thái', async () => {
    const { c, list } = await submitted(2);
    const h = await director.api.post('/api/holds', { recordCodes: [list[0]], reason: 'Thanh tra thuế năm 2026', legalBasis: 'QĐ 12/QĐ-TTr' });
    expect(h.status).toBe(201);
    const d = (await head.api.get(`/api/disposals/${c}`)).body;
    expect(d.status).toBe('PENDING_APPROVAL');
    expect(d.removed[0]).toMatchObject({ code: list[0], itemStatus: 'WITHDRAWN', reason: `Rút do phong tỏa theo lệnh ${h.body.code}` });
    expect(await rec(list[0])).toMatchObject({ status: 'EXPIRED', onHold: true, eligible: false });
  });

  it('đợt đã phê duyệt hết hồ sơ: tự về Nháp, báo người lập', async () => {
    const { c, list } = await submitted(1);
    await director.api.post(`/api/disposals/${c}/approve`, {}).expect(200);
    await director.api.post('/api/holds', { recordCodes: list, reason: 'Tranh chấp hợp đồng mua bán', legalBasis: 'TB 05/TB-TA' }).expect(201);
    const d = (await head.api.get(`/api/disposals/${c}`)).body;
    expect(d).toMatchObject({ status: 'DRAFT', lastReturnReason: 'Mọi hồ sơ trong đợt bị rút do phong tỏa', recordCount: 0, approval: null });
    expect((await lastAudit('DISPOSAL_BATCH_WITHDRAW', c)).details.backToDraft).toBe(true);
  });
});

describe('Theo dõi đợt hủy', () => {
  it('Trưởng phòng chỉ thấy phòng mình (kể cả xuất BM05); Giám đốc thấy tất cả; Nhân viên không xem được', async () => {
    const mine = await head.api.get('/api/disposals');
    expect(mine.body.total).toBeGreaterThan(0);
    const other = await departmentWithHead(app);
    const otherHead = as(other.head.cookie);
    expect((await otherHead.get('/api/disposals', { departmentCode: dept.code })).body.total).toBe(0);
    const code = mine.body.items[0].code;
    expect((await otherHead.get(`/api/disposals/${code}`)).status).toBe(404);
    expect((await otherHead.get(`/api/disposals/${code}/export`)).status).toBe(404);
    expect((await head.api.get(`/api/disposals/${code}/export`)).status).toBe(200);
    expect((await director.api.get('/api/disposals', { departmentCode: dept.code })).body.total).toBe(mine.body.total);
    expect((await emp.api.get('/api/disposals')).status).toBe(403);
  });
});
