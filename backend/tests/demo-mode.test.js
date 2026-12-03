import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createApp } from '../src/app.js';
import { pool, closeDb } from '../src/config/database.js';
import { ROLE, createUser, createDepartment, login, adminSession, directorSession, rand } from './helpers/fixtures.js';
import { tick } from '../src/jobs/scheduler.js';

const app = createApp();
const pdf = readFileSync(path.join('tests/fixtures', 'sample.pdf'));
const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });

// Gọi API bằng cookie cho trước; kiểm tra mã trạng thái mong đợi
const as = (cookie) => {
  const call = (method, url, body, expected) => {
    let r = request(app)[method](url).set('Cookie', cookie);
    if (body !== undefined) r = r.send(body);
    return r.then((res) => {
      if (expected) expect(res.status, `${method.toUpperCase()} ${url}: ${JSON.stringify(res.body)}`).toBe(expected);
      return res;
    });
  };
  return {
    get: (url, expected = 200) => call('get', url, undefined, expected),
    post: (url, body = {}, expected = 200) => call('post', url, body, expected),
    patch: (url, body = {}, expected = 200) => call('patch', url, body, expected),
    upload: (url) => request(app).post(url).set('Cookie', cookie).attach('file', pdf, 'chung-tu.pdf').expect(201),
  };
};

let gd;
let tp;
let nv;
let qt;
const setDemo = (on) => qt.patch('/api/admin/settings/DEMO_MODE', { value: on ? 1 : 0 });

// Nhóm + loại tài liệu của phòng; trả về mã
async function newType() {
  const g = 'DG' + rand(5);
  const t = 'DT' + rand(5);
  await tp.post('/api/catalog/groups', { code: g, name: `Nhóm ${g}` }, 201);
  await tp.post('/api/catalog/document-types', { code: t, name: `Loại ${t}`, groupCode: g }, 201);
  return { g, t };
}

const secondsRule = (g, t, seconds) => ({
  proposalType: 'CREATE', labelCode: 'DL' + rand(6), groupCode: g, labelName: 'Nhãn demo theo giây', legalBasis: 'Chỉ dùng để demo',
  retentionType: 'FIXED', retentionYears: null, retentionSeconds: seconds, startTrigger: 'ARCHIVED_DATE', containsPersonalData: false,
  documentTypeCodes: [t], proposalReason: 'Nhãn tính theo giây phục vụ demo',
});

// Hồ sơ đã được duyệt lưu trữ với loại tài liệu t
async function archivedRecord(t) {
  const code = (await nv.post('/api/records', { title: 'Chứng từ demo', documentTypeCode: t, documentDate: '2026-01-02' }, 201)).body.code;
  await nv.upload(`/api/records/${code}/files`);
  await nv.post(`/api/records/${code}/submit`);
  return { code, archived: (await tp.post(`/api/records/${code}/approve`)).body };
}

beforeAll(async () => {
  const dept = await createDepartment();
  const mk = async (roles) => { const u = await createUser({ roles, departmentId: dept.id }); return as((await login(app, u.email, u.password)).cookie); };
  nv = await mk([ROLE.EMPLOYEE]);
  tp = await mk([ROLE.DEPARTMENT_HEAD]);
  gd = as((await directorSession(app)).cookie);
  qt = as((await adminSession(app)).cookie);
});
afterAll(async () => {
  await setDemo(false);
  await closeDb();
});

describe('Chế độ demo: thời hạn và thời gian chờ hủy tính theo giây', () => {
  it('tắt chế độ demo: không lập được nhãn theo giây; /auth/me báo demoMode = false', async () => {
    await setDemo(false);
    expect((await tp.get('/api/auth/me')).body.demoMode).toBe(false);
    const { g, t } = await newType();
    const r = await tp.post('/api/labels/proposals', secondsRule(g, t, 5), 422);
    expect(r.body.error.details.map((d) => d.field)).toContain('retentionSeconds');
  });

  it('bật chế độ demo: nhãn theo giây phải dùng mốc ngày lưu trữ, 1–86.400 giây', async () => {
    await setDemo(true);
    expect((await tp.get('/api/auth/me')).body.demoMode).toBe(true);
    const { g, t } = await newType();
    const bad = await tp.post('/api/labels/proposals', { ...secondsRule(g, t, 5), startTrigger: 'FISCAL_YEAR_END' }, 422);
    expect(bad.body.error.details.map((d) => d.field)).toContain('startTrigger');
    await tp.post('/api/labels/proposals', secondsRule(g, t, 90000), 422);
    const ok = (await tp.post('/api/labels/proposals', secondsRule(g, t, 5), 201)).body;
    expect(ok).toMatchObject({ retentionSeconds: 5, retentionYears: null });
  });

  it('hồ sơ hết hạn sau T giây; bộ hẹn giờ tự quét hạn; CSDL chặn chuyển Hết hạn trước thời điểm hết hạn', async () => {
    await setDemo(true);
    const { g, t } = await newType();
    const p = (await tp.post('/api/labels/proposals', secondsRule(g, t, 2), 201)).body;
    await tp.post(`/api/labels/proposals/${p.id}/submit`);
    await gd.post(`/api/labels/proposals/${p.id}/approve`);
    const { code, archived } = await archivedRecord(t);
    expect(archived.expiry.expiresAt).toBeTruthy();
    const left = new Date(archived.expiry.expiresAt).getTime() - Date.now();
    expect(left).toBeGreaterThan(0);
    expect(left).toBeLessThanOrEqual(2000);

    await expect(pool.query("UPDATE records SET status = 'EXPIRED' WHERE code = ?", [code])).rejects.toThrow(/chua den han/);
    await sleep(left + 300);
    await tick();
    expect((await nv.get(`/api/records/${code}`)).body.status).toBe('EXPIRED');
  });

  it('phê duyệt đợt hủy ở chế độ demo: giờ hủy = lúc duyệt + DISPOSAL_WAIT_SECONDS giây', async () => {
    await setDemo(true);
    await qt.patch('/api/admin/settings/DISPOSAL_WAIT_SECONDS', { value: 30 });
    const { g, t } = await newType();
    const p = (await tp.post('/api/labels/proposals', secondsRule(g, t, 1), 201)).body;
    await tp.post(`/api/labels/proposals/${p.id}/submit`);
    await gd.post(`/api/labels/proposals/${p.id}/approve`);
    const { code } = await archivedRecord(t);
    await sleep(1200);
    await qt.post('/api/admin/jobs/expiry-scan/run');
    await tp.post('/api/retention/eligibility', { recordCodes: [code], eligible: true });
    const batch = (await tp.post('/api/disposals', { reason: 'Hủy hồ sơ demo theo giây', recordCodes: [code] }, 201)).body.code;
    await tp.post(`/api/disposals/${batch}/submit`);
    await gd.post(`/api/disposals/${batch}/approve`, {});
    const [[b]] = await pool.query('SELECT TIMESTAMPDIFF(SECOND, approved_at, scheduled_at) AS s FROM disposal_batches WHERE code = ?', [batch]);
    expect(Number(b.s)).toBe(30);
  });

  it('tắt lại chế độ demo: không phê duyệt nhãn theo giây, không duyệt lưu trữ hồ sơ của nhãn theo giây', async () => {
    await setDemo(true);
    const { g, t } = await newType();
    const p = (await tp.post('/api/labels/proposals', secondsRule(g, t, 60), 201)).body;
    await tp.post(`/api/labels/proposals/${p.id}/submit`);
    await gd.post(`/api/labels/proposals/${p.id}/approve`);
    const code = (await nv.post('/api/records', { title: 'Chứng từ demo', documentTypeCode: t, documentDate: '2026-01-02' }, 201)).body.code;
    await nv.upload(`/api/records/${code}/files`);
    await nv.post(`/api/records/${code}/submit`);

    const x = await newType();
    const p2 = (await tp.post('/api/labels/proposals', secondsRule(x.g, x.t, 60), 201)).body;
    await tp.post(`/api/labels/proposals/${p2.id}/submit`);

    await setDemo(false);
    await tp.post(`/api/records/${code}/approve`, {}, 409);
    await gd.post(`/api/labels/proposals/${p2.id}/approve`, {}, 422);
  });
});
