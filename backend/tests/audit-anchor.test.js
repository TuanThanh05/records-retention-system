import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { readFile, appendFile, writeFile, rm } from 'node:fs/promises';
import { createApp } from '../src/app.js';
import { pool, closeDb } from '../src/config/database.js';
import { ANCHOR_FILE } from '../src/jobs/auditAnchor.js';
import { tick, ANCHOR_TIME } from '../src/jobs/scheduler.js';
import { todayVN } from '../src/core/time.js';
import { ROLE, sessionWithRoles, adminSession, directorSession } from './helpers/fixtures.js';

const app = createApp();
const as = (cookie) => ({
  get: (url) => request(app).get(url).set('Cookie', cookie),
  post: (url, body) => request(app).post(url).set('Cookie', cookie).send(body),
});
const lines = async () => (await readFile(ANCHOR_FILE, 'utf8')).split('\n').filter(Boolean).map((l) => JSON.parse(l));
const head = async () => {
  const [[h]] = await pool.query('SELECT last_seq, last_hash FROM audit_chain_head WHERE id = 1');
  return { seq: Number(h.last_seq), hash: h.last_hash };
};

let admin;
let director;
let directorId;

beforeAll(async () => {
  await rm(ANCHOR_FILE, { force: true });
  admin = as((await adminSession(app)).cookie);
  const d = await directorSession(app);
  director = as(d.cookie);
  directorId = d.director.id;
});

afterAll(async () => {
  await rm(ANCHOR_FILE, { force: true });
  await closeDb();
});

describe('Điểm neo nhật ký', () => {
  it('chưa có tệp neo: danh sách rỗng, đối chiếu và tải về báo 404', async () => {
    expect((await director.get('/api/audit/anchors')).body).toEqual({ total: 0, items: [] });
    expect((await director.post('/api/audit/anchors/verify')).status).toBe(404);
    expect((await director.get('/api/audit/anchors/file')).status).toBe(404);
  });

  it('Quản trị viên chạy tay tác vụ neo: ghi đầu chuỗi ra tệp, ghi job_runs và nhật ký', async () => {
    const before = await head();
    const r = await admin.post('/api/admin/jobs/audit-anchor/run');
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ result: 'SUCCESS', processedCount: 1 });
    const [a] = await lines();
    expect(a).toMatchObject({ seq: before.seq, hash: before.hash, source: 'MANUAL' });
    const [[run]] = await pool.query("SELECT run_type, result FROM job_runs WHERE job_name = 'AUDIT_ANCHOR' ORDER BY id DESC LIMIT 1");
    expect(run).toMatchObject({ run_type: 'MANUAL', result: 'SUCCESS' });
    const [[log]] = await pool.query("SELECT details FROM audit_logs WHERE action = 'AUDIT_ANCHOR' ORDER BY seq DESC LIMIT 1");
    expect(typeof log.details === 'string' ? JSON.parse(log.details) : log.details).toMatchObject({ seq: before.seq, hash: before.hash });
  });

  it('kiểm tra toàn vẹn toàn bộ ra INTACT thì neo ngay giá trị vừa kiểm tra', async () => {
    const v = await director.post('/api/audit/verify', {});
    expect(v.body.result).toBe('INTACT');
    const all = await lines();
    expect(all.at(-1)).toMatchObject({ seq: v.body.toSeq, hash: v.body.lastHash, source: 'AFTER_VERIFY' });
  });

  it('kiểm tra một đoạn giữa chuỗi thì không neo', async () => {
    const n = (await lines()).length;
    const v = await director.post('/api/audit/verify', { fromSeq: 1, toSeq: 2 });
    expect(v.body.result).toBe('INTACT');
    expect((await lines()).length).toBe(n);
  });

  it('đối chiếu điểm neo khớp với chuỗi hiện tại; danh sách mới nhất trước', async () => {
    const r = await director.post('/api/audit/anchors/verify');
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ result: 'INTACT', firstMismatch: null });
    expect(r.body.matched).toBe(r.body.total);
    const list = await director.get('/api/audit/anchors');
    expect(list.body.items[0].source).toBe('AFTER_VERIFY');
  });

  it('tải tệp neo: đúng nội dung, ghi nhật ký lượt tải', async () => {
    const r = await director.get('/api/audit/anchors/file');
    expect(r.status).toBe(200);
    expect(r.headers['content-disposition']).toMatch(/attachment; filename="?audit-anchors\.log"?/);
    expect(r.text).toBe(await readFile(ANCHOR_FILE, 'utf8'));
    const [[log]] = await pool.query("SELECT user_id FROM audit_logs WHERE action = 'AUDIT_ANCHOR_DOWNLOAD' ORDER BY seq DESC LIMIT 1");
    expect(String(log.user_id)).toBe(String(directorId));
  });

  it('mã băm tại mốc neo không khớp (chuỗi bị viết lại) thì báo TAMPERED, cảnh báo Giám đốc', async () => {
    const original = await readFile(ANCHOR_FILE, 'utf8');
    const [first] = await lines();
    await appendFile(ANCHOR_FILE, `${JSON.stringify({ ...first, hash: 'f'.repeat(64), source: 'MANUAL' })}\n`);
    const r = await director.post('/api/audit/anchors/verify');
    expect(r.body.result).toBe('TAMPERED');
    expect(r.body.firstMismatch).toMatchObject({ seq: first.seq, issue: 'HASH_MISMATCH', expected: 'f'.repeat(64), actual: first.hash });
    const [[note]] = await pool.query(
      "SELECT message FROM notifications WHERE recipient_id = ? AND type = 'SECURITY_ALERT' ORDER BY id DESC LIMIT 1", [directorId]);
    expect(note.message).toMatch(/điểm neo/);

    await writeFile(ANCHOR_FILE, `${original}${JSON.stringify({ seq: 999999999, hash: 'a'.repeat(64) })}\n`);
    expect((await director.post('/api/audit/anchors/verify')).body.firstMismatch.issue).toBe('MISSING_RECORD');
    await writeFile(ANCHOR_FILE, `${original}khong-phai-json\n`);
    expect((await director.post('/api/audit/anchors/verify')).body.firstMismatch.issue).toBe('INVALID_LINE');
    await writeFile(ANCHOR_FILE, original);
  });

  it('chỉ người có quyền kiểm tra toàn vẹn dùng được', async () => {
    const { cookie } = await sessionWithRoles(app, [ROLE.EMPLOYEE]);
    expect((await as(cookie).get('/api/audit/anchors')).status).toBe(403);
    expect((await as(cookie).post('/api/audit/anchors/verify')).status).toBe(403);
    expect((await as(cookie).get('/api/audit/anchors/file')).status).toBe(403);
  });

  it(`bộ hẹn giờ: từ ${ANCHOR_TIME} giờ VN thì neo theo lịch, mỗi ngày một lần`, async () => {
    const count = async () => {
      const [[{ n }]] = await pool.query(
        `SELECT COUNT(*) AS n FROM job_runs WHERE job_name = 'AUDIT_ANCHOR' AND run_type = 'SCHEDULED' AND result <> 'SKIPPED'
           AND started_at >= TIMESTAMP(?) - INTERVAL 7 HOUR`, [todayVN()]);
      return Number(n);
    };
    const before = await count();
    const at = new Date(`${todayVN()}T23:56:00+07:00`);
    await tick(at);
    await tick(at);
    expect(await count()).toBe(1);
    if (before === 0) expect((await lines()).at(-1).source).toBe('SCHEDULED');
  });
});
