import request from 'supertest';
import { rand, ROLE, createDepartment, createUser, login, directorSession } from './fixtures.js';

// Phòng test kèm Trưởng phòng đã đăng nhập (mỗi phòng chỉ 1 Trưởng phòng)
export async function departmentWithHead(app) {
  const dept = await createDepartment();
  const user = await createUser({ roles: [ROLE.DEPARTMENT_HEAD], departmentId: dept.id });
  const { cookie } = await login(app, user.email, user.password);
  return { department: { id: String(dept.id), code: dept.code }, head: { user, cookie } };
}

// Trưởng phòng tạo nhóm + loại tài liệu + đề xuất nhãn của phòng mình, Giám đốc duyệt; trả về mã loại dùng được để tạo hồ sơ
// owner: { department, head } của departmentWithHead; bỏ trống thì tạo phòng mới
export async function createUsableType(app, rule = {}, owner = null) {
  const o = owner ?? await departmentWithHead(app);
  const cb = o.head.cookie;
  const { cookie: gd } = await directorSession(app);
  const group = 'G' + rand(6);
  const type = 'T' + rand(7);
  await request(app).post('/api/catalog/groups').set('Cookie', cb).send({ code: group, name: `Nhóm ${group}` }).expect(201);
  await request(app).post('/api/catalog/document-types').set('Cookie', cb).send({ code: type, name: `Loại ${type}`, groupCode: group }).expect(201);
  const p = await request(app).post('/api/labels/proposals').set('Cookie', cb).send({
    proposalType: 'CREATE', labelCode: 'L' + rand(6), groupCode: group, labelName: 'Nhãn test', legalBasis: 'Quy định nội bộ',
    retentionType: 'FIXED', retentionYears: 10, startTrigger: 'FISCAL_YEAR_END', containsPersonalData: false,
    documentTypeCodes: [type], proposalReason: 'Tạo nhãn phục vụ kiểm thử', ...rule,
  }).expect(201);
  await request(app).post(`/api/labels/proposals/${p.body.id}/submit`).set('Cookie', cb).expect(200);
  await request(app).post(`/api/labels/proposals/${p.body.id}/approve`).set('Cookie', gd).expect(200);
  return { type, group, labelCode: p.body.labelCode, department: o.department, head: o.head };
}
