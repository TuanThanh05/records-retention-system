// Tạo dữ liệu demo từ biểu mẫu seed/du-lieu-demo.md, gọi đúng API của hệ thống (có nhật ký, mã hóa file như thao tác thật).
// Cách chạy (thư mục backend/): npm run seed [-- đường-dẫn-biểu-mẫu.md]
// Mật khẩu Quản trị hiện tại: biến SEED_ADMIN_PASSWORD hoặc nhập khi script hỏi.
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';

// Ẩn nhật ký từng request của máy chủ chạy kèm (phải đặt trước khi nạp mã nguồn ứng dụng)
process.env.LOG_LEVEL ??= 'warn';
const { createApp } = await import('../src/app.js');
const { pool, closeDb } = await import('../src/config/database.js');
const { renderPdf } = await import('../src/core/pdf.js');
const { todayVN } = await import('../src/core/time.js');

const file = process.argv[2] ?? 'seed/du-lieu-demo.md';

// ---------- Đọc biểu mẫu ----------

// Bảng đầu tiên dưới mỗi mục "## N." → { N: [{ cột: giá trị }] }
function parseForm(text) {
  const sections = {};
  let current = null;
  let header = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    const h = /^##\s+(\d+)\./.exec(line);
    if (h) { current = h[1]; header = null; continue; }
    if (!current || sections[current]?.done) continue;
    if (!line.startsWith('|')) { if (header) sections[current].done = true; continue; }
    const cells = line.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
    if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
    if (!header) { header = cells; sections[current] = { rows: [] }; continue; }
    sections[current].rows.push(Object.fromEntries(header.map((k, i) => [k, cells[i] ?? ''])));
  }
  return Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, v.rows]));
}

const errors = [];
const fail = (msg) => errors.push(msg);
const yes = (v) => /^có$/i.test(v.trim());
const list = (v) => v.split(/[;,]/).map((s) => s.trim()).filter(Boolean);
const titles = (v) => v.split(';').map((s) => s.trim()).filter(Boolean);

// 'dd/mm/yyyy' → 'yyyy-mm-dd'; trống → null
function isoDate(v, where) {
  if (!v) return null;
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v);
  if (!m) { fail(`${where}: ngày "${v}" phải theo dạng dd/mm/yyyy`); return null; }
  return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
}

const ROLES = { 'giám đốc': 'DIRECTOR', 'trưởng phòng': 'DEPARTMENT_HEAD', 'nhân viên': 'EMPLOYEE', 'quản trị': 'SYSTEM_ADMIN' };
const TRIGGERS = { 'ngày lưu trữ': 'ARCHIVED_DATE', 'cuối năm tài chính': 'FISCAL_YEAR_END', 'kết thúc sự kiện': 'EVENT_END' };
const RECORD_STATES = ['đang sử dụng', 'chờ duyệt lưu trữ', 'bị từ chối', 'đã hủy bỏ', 'lưu trữ', 'hết hạn', 'chờ gia hạn', 'đã gia hạn', 'đủ điều kiện hủy'];
const BATCH_STATES = ['nháp', 'chờ phê duyệt', 'bị trả lại', 'đã phê duyệt', 'hoàn tất'];
const NEEDS_EXPIRED = ['hết hạn', 'chờ gia hạn', 'đã gia hạn', 'đủ điều kiện hủy'];
const NEEDS_SUBMIT = ['chờ duyệt lưu trữ', 'bị từ chối', 'lưu trữ', ...NEEDS_EXPIRED];
const NEEDS_APPROVE = ['lưu trữ', ...NEEDS_EXPIRED];

function readPlan(text) {
  const s = parseForm(text);
  for (const n of ['1', '2', '3', '4', '5', '6']) if (!s[n]) fail(`Không tìm thấy bảng của mục "## ${n}."`);
  if (errors.length) return null;
  const general = Object.fromEntries(s['1'].map((r) => [Object.values(r)[0], Object.values(r)[1]]));
  const ask = (prefix) => Object.entries(general).find(([k]) => k.startsWith(prefix))?.[1]?.trim() ?? '';
  const plan = {
    companyName: ask('Tên doanh nghiệp'),
    password: ask('Mật khẩu chung'),
    demoAfter: yes(ask('Bật chế độ demo')),
    demoWait: Number(ask('Số giây chờ hủy') || 60),
    extraPerDept: Number(ask('Số hồ sơ Lưu trữ sinh thêm') || 0),
  };
  if (plan.password.length < 12 || plan.password.length > 64) fail('Mục 1: mật khẩu chung phải dài 12–64 ký tự');
  if (!Number.isInteger(plan.demoWait) || plan.demoWait < 10 || plan.demoWait > 3600) fail('Mục 1: số giây chờ hủy phải từ 10 đến 3600');
  if (!Number.isInteger(plan.extraPerDept) || plan.extraPerDept < 0 || plan.extraPerDept > 50) fail('Mục 1: số hồ sơ sinh thêm phải từ 0 đến 50');

  plan.departments = s['2'].map((r) => ({ code: r['Mã phòng'].toUpperCase(), name: r['Tên phòng'] }));
  const deptCodes = new Set(plan.departments.map((d) => d.code));
  for (const d of plan.departments) {
    if (!/^[A-Z0-9]{1,10}$/.test(d.code) || d.code === 'BGD') fail(`Mục 2: mã phòng "${d.code}" không hợp lệ`);
  }

  plan.users = s['3'].map((r) => ({ email: r.Email.toLowerCase(), fullName: r['Họ tên'], role: ROLES[r['Vai trò'].toLowerCase()], dept: r['Phòng'].toUpperCase() || null }));
  for (const u of plan.users) {
    if (!u.role) fail(`Mục 3: ${u.email} có vai trò không hợp lệ`);
    if (u.role === 'DIRECTOR' && u.dept) fail(`Mục 3: Giám đốc ${u.email} phải để trống Phòng`);
    if (u.role !== 'DIRECTOR' && !deptCodes.has(u.dept)) fail(`Mục 3: ${u.email} thuộc phòng "${u.dept}" không có ở mục 2`);
    if (plan.password.toLowerCase().includes(u.email.split('@')[0])) fail(`Mục 1: mật khẩu chung chứa "${u.email.split('@')[0]}" (phần trước @ của ${u.email})`);
  }
  if (plan.users.filter((u) => u.role === 'DIRECTOR').length !== 1) fail('Mục 3: phải có đúng 1 Giám đốc');
  for (const d of deptCodes) {
    if (plan.users.filter((u) => u.role === 'DEPARTMENT_HEAD' && u.dept === d).length !== 1) fail(`Mục 3: phòng ${d} phải có đúng 1 Trưởng phòng`);
  }

  plan.types = s['4'].map((r) => ({ dept: r['Phòng'].toUpperCase(), group: r['Mã nhóm'].toUpperCase(), groupName: r['Tên nhóm'], code: r['Mã loại'].toUpperCase(), name: r['Tên loại'] }));
  for (const t of plan.types) if (!deptCodes.has(t.dept)) fail(`Mục 4: loại ${t.code} thuộc phòng "${t.dept}" không có ở mục 2`);
  const typeByCode = new Map(plan.types.map((t) => [t.code, t]));

  plan.labels = s['5'].map((r) => {
    const period = r['Thời hạn'].toLowerCase();
    const l = { code: r['Mã nhãn'].toUpperCase(), name: r['Tên nhãn'], dept: r['Phòng'].toUpperCase(), group: r['Mã nhóm'].toUpperCase(),
      eventName: r['Tên sự kiện'] || null, warningDays: Number(r['Cảnh báo trước (ngày)'] || 30), personal: yes(r['Có dữ liệu cá nhân']),
      types: list(r['Loại áp dụng']).map((c) => c.toUpperCase()), legalBasis: r['Căn cứ pháp lý'] || 'Quy chế lưu trữ nội bộ' };
    let m;
    if (/vĩnh viễn/.test(period)) l.permanent = true;
    else if ((m = /^(\d+)\s*năm$/.exec(period))) l.years = Number(m[1]);
    else if ((m = /^(\d+)\s*giây$/.exec(period))) l.seconds = Number(m[1]);
    else fail(`Mục 5: nhãn ${l.code} có thời hạn "${r['Thời hạn']}" không hợp lệ`);
    if (!l.permanent) {
      l.trigger = TRIGGERS[r['Mốc tính'].toLowerCase()];
      if (!l.trigger) fail(`Mục 5: nhãn ${l.code} có mốc tính "${r['Mốc tính']}" không hợp lệ`);
      if (l.seconds && l.trigger !== 'ARCHIVED_DATE') fail(`Mục 5: nhãn ${l.code} tính theo giây thì mốc tính phải là Ngày lưu trữ`);
      if (l.trigger === 'EVENT_END' && !l.eventName) fail(`Mục 5: nhãn ${l.code} cần Tên sự kiện`);
    }
    for (const c of l.types) {
      const t = typeByCode.get(c);
      if (!t) fail(`Mục 5: nhãn ${l.code} áp dụng loại ${c} không có ở mục 4`);
      else if (t.group !== l.group) fail(`Mục 5: loại ${c} không thuộc nhóm ${l.group}`);
      else t.label = l;
    }
    return l;
  });

  const userByEmail = new Map(plan.users.map((u) => [u.email, u]));
  plan.records = s['6'].map((r, i) => {
    const where = `Mục 6 dòng ${i + 1} (${r['Tiêu đề']})`;
    const rec = { title: r['Tiêu đề'], type: r['Mã loại'].toUpperCase(), creator: r['Người tạo'].toLowerCase(),
      documentDate: isoDate(r['Ngày tài liệu'], where), eventEndDate: isoDate(r['Ngày kết thúc sự kiện'], where),
      endedDate: isoDate(r['Đánh dấu hết hiệu lực ngày'], where), state: r['Trạng thái cuối'].toLowerCase(),
      reason: r['Lý do'] || null, description: r['Mô tả'] || null };
    const t = typeByCode.get(rec.type);
    const u = userByEmail.get(rec.creator);
    if (!t) fail(`${where}: loại ${rec.type} không có ở mục 4`);
    else if (!t.label) fail(`${where}: loại ${rec.type} chưa có nhãn ở mục 5`);
    if (!u || !['EMPLOYEE', 'DEPARTMENT_HEAD'].includes(u.role)) fail(`${where}: người tạo phải là Nhân viên hoặc Trưởng phòng ở mục 3`);
    else if (t && u.dept !== t.dept) fail(`${where}: người tạo không cùng phòng với loại tài liệu`);
    if (!r['Ngày tài liệu']) fail(`${where}: thiếu Ngày tài liệu`);
    if (!RECORD_STATES.includes(rec.state)) fail(`${where}: trạng thái "${r['Trạng thái cuối']}" không hợp lệ`);
    if (['bị từ chối', 'đã hủy bỏ', 'chờ gia hạn', 'đã gia hạn'].includes(rec.state) && (!rec.reason || rec.reason.length < 10)) fail(`${where}: cần Lý do từ 10 ký tự`);
    if (rec.endedDate && (t?.label?.trigger !== 'EVENT_END' || rec.eventEndDate)) fail(`${where}: chỉ đánh dấu hết hiệu lực cho nhãn mốc Kết thúc sự kiện khi chưa khai Ngày kết thúc sự kiện`);
    if (rec.endedDate && !NEEDS_APPROVE.includes(rec.state)) fail(`${where}: đánh dấu hết hiệu lực cần hồ sơ đã Lưu trữ`);
    if (rec.state === 'chờ gia hạn' || rec.state === 'đã gia hạn') {
      if (!plan.users.some((x) => x.role === 'EMPLOYEE' && x.dept === u?.dept)) fail(`${where}: phòng cần có Nhân viên để lập đề xuất gia hạn`);
    }
    return rec;
  });
  const recByTitle = new Map();
  for (const r of plan.records) {
    if (recByTitle.has(r.title)) fail(`Mục 6: tiêu đề "${r.title}" bị trùng`);
    recByTitle.set(r.title, r);
  }

  plan.batches = (s['7'] ?? []).map((r, i) => {
    const where = `Mục 7 dòng ${i + 1}`;
    const b = { dept: r['Phòng'].toUpperCase(), reason: r['Lý do đề xuất hủy'], records: titles(r['Hồ sơ (tiêu đề, cách nhau bằng dấu ;)']),
      state: r['Trạng thái cuối'].toLowerCase(), returnReason: r['Lý do trả lại'] || null };
    if (!BATCH_STATES.includes(b.state)) fail(`${where}: trạng thái "${r['Trạng thái cuối']}" không hợp lệ`);
    if (!b.reason || b.reason.length < 10) fail(`${where}: lý do đề xuất hủy từ 10 ký tự`);
    if (b.state === 'bị trả lại' && (!b.returnReason || b.returnReason.length < 10)) fail(`${where}: cần Lý do trả lại từ 10 ký tự`);
    for (const t of b.records) {
      const rec = recByTitle.get(t);
      if (!rec) fail(`${where}: không có hồ sơ "${t}" ở mục 6`);
      else if (rec.state !== 'hết hạn' && rec.state !== 'đủ điều kiện hủy') fail(`${where}: hồ sơ "${t}" phải ở trạng thái Hết hạn`);
      else if (typeByCode.get(rec.type)?.dept !== b.dept) fail(`${where}: hồ sơ "${t}" không thuộc phòng ${b.dept}`);
      else if (rec.batch) fail(`${where}: hồ sơ "${t}" đã nằm trong đợt khác`);
      else rec.batch = b;
    }
    return b;
  });

  plan.holds = (s['8'] ?? []).map((r, i) => {
    const where = `Mục 8 dòng ${i + 1}`;
    const h = { records: titles(r['Hồ sơ (tiêu đề, cách nhau bằng dấu ;)']), reason: r['Lý do'], legalBasis: r['Căn cứ'], release: isoDate(r['Ngày dự kiến gỡ'], where) };
    if (!h.reason || h.reason.length < 10) fail(`${where}: lý do từ 10 ký tự`);
    if (!h.legalBasis) fail(`${where}: thiếu Căn cứ`);
    for (const t of h.records) {
      const rec = recByTitle.get(t);
      if (!rec) fail(`${where}: không có hồ sơ "${t}" ở mục 6`);
      else if (!['lưu trữ', 'hết hạn'].includes(rec.state) || rec.batch) fail(`${where}: hồ sơ "${t}" phải Lưu trữ hoặc Hết hạn và không nằm trong đợt hủy`);
      else rec.hold = true;
    }
    return h;
  });
  plan.needsDemo = plan.labels.some((l) => l.seconds) || plan.batches.some((b) => b.state === 'hoàn tất');
  return plan;
}

// ---------- Gọi API ----------

let base;
async function call(session, method, path, body, { expect = [200, 201, 204], form } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { ...(session?.cookie && { cookie: session.cookie }), ...(body && !form && { 'content-type': 'application/json' }) },
    body: form ?? (body ? JSON.stringify(body) : undefined),
  });
  const cookie = res.headers.getSetCookie?.().find((c) => c.startsWith('rr_session='));
  if (cookie && session) session.cookie = cookie.split(';')[0];
  const data = res.headers.get('content-type')?.includes('json') ? await res.json() : null;
  if (!expect.includes(res.status)) {
    const detail = data?.error ? `${data.error.message}${data.error.details ? ' ' + JSON.stringify(data.error.details) : ''}` : res.status;
    throw new Error(`${method} ${path} → ${res.status}: ${detail}`);
  }
  return { status: res.status, data };
}

// Đăng nhập; tài khoản phải đổi mật khẩu thì đổi sang mật khẩu chung
async function signIn(email, password, common) {
  const s = { email };
  const { data } = await call(s, 'POST', '/auth/login', { email, password });
  if (data.mustChangePassword) {
    await call(s, 'POST', '/auth/change-password', { currentPassword: password, newPassword: common, confirmPassword: common });
  }
  return s;
}

const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });
const addYear = (iso) => `${Number(iso.slice(0, 4)) + 1}${iso.slice(4)}`;
const step = (msg) => console.log(`  • ${msg}`);

// File PDF của hồ sơ: một trang ghi thông tin khai báo
async function recordPdf(rec, code, typeName) {
  return renderPdf({ content: [
    { text: rec.title, fontSize: 16, bold: true, margin: [0, 0, 0, 12] },
    { text: `Mã hồ sơ: ${code}` }, { text: `Loại tài liệu: ${typeName}` }, { text: `Ngày tài liệu: ${rec.documentDate.split('-').reverse().join('/')}` },
    ...(rec.description ? [{ text: rec.description, margin: [0, 12, 0, 0] }] : []),
    { text: 'Tài liệu mẫu tạo cho bộ dữ liệu demo.', italics: true, margin: [0, 24, 0, 0] },
  ] });
}

async function main() {
  const plan = readPlan(readFileSync(file, 'utf8'));
  if (errors.length) {
    console.error(`Biểu mẫu ${file} có ${errors.length} lỗi, chưa tạo dữ liệu nào:`);
    for (const e of errors) console.error('  - ' + e);
    process.exitCode = 1;
    return;
  }

  const [[{ n }]] = await pool.query('SELECT COUNT(*) AS n FROM users');
  if (Number(n) !== 1) {
    console.error('CSDL đã có dữ liệu khác ngoài tài khoản Quản trị. Tạo lại CSDL rồi chạy init-admin:');
    console.error('  docker compose down -v && docker compose up -d   (thư mục gốc)');
    console.error('  npm run init-admin -- --email ... --name ... --dept-code ... --dept-name ...');
    process.exitCode = 1;
    return;
  }
  const [[adm]] = await pool.query('SELECT email FROM users LIMIT 1');

  let adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminPassword) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    adminPassword = (await rl.question(`Mật khẩu hiện tại của ${adm.email} (mật khẩu tạm của init-admin): `)).trim();
    rl.close();
  }

  const server = createApp().listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
  try {
    await seed(plan, adm.email, adminPassword);
  } finally {
    server.close();
  }
}

async function seed(plan, adminEmail, adminPassword) {
  const pw = plan.password;
  console.log('1. Quản trị: tham số, phòng ban, tài khoản');
  const qt = await signIn(adminEmail, adminPassword, pw);
  const { data: settings } = await call(qt, 'GET', '/admin/settings');
  const hasDemo = settings.items.some((x) => x.key === 'DEMO_MODE');
  if ((plan.needsDemo || plan.demoAfter) && !hasDemo) {
    throw new Error('Biểu mẫu dùng thời hạn theo giây hoặc đợt hủy Hoàn tất / bật chế độ demo, nhưng hệ thống chưa áp bản vá chế độ demo');
  }
  const setSetting = (key, value) => call(qt, 'PATCH', `/admin/settings/${key}`, { value });
  if (plan.companyName) await setSetting('COMPANY_NAME', plan.companyName);
  if (hasDemo) await setSetting('DEMO_MODE', plan.labels.some((l) => l.seconds) ? 1 : 0);
  for (const d of plan.departments) await call(qt, 'POST', '/admin/departments', d);
  const sessions = new Map();
  for (const u of plan.users) {
    const { data } = await call(qt, 'POST', '/admin/users', { email: u.email, fullName: u.fullName, role: u.role, ...(u.dept && { departmentCode: u.dept }) });
    sessions.set(u.email, await signIn(u.email, data.tempPassword, pw));
  }
  step(`${plan.departments.length} phòng, ${plan.users.length} tài khoản`);
  const user = (email) => sessions.get(email);
  const director = user(plan.users.find((u) => u.role === 'DIRECTOR').email);
  const headOf = (dept) => user(plan.users.find((u) => u.role === 'DEPARTMENT_HEAD' && u.dept === dept).email);
  const employeeOf = (dept) => user(plan.users.find((u) => u.role === 'EMPLOYEE' && u.dept === dept).email);
  const roleOf = (email) => plan.users.find((u) => u.email === email).role;

  console.log('2. Trưởng phòng: nhóm hồ sơ, loại tài liệu; nhãn (Giám đốc duyệt)');
  const groupsDone = new Set();
  for (const t of plan.types) {
    if (!groupsDone.has(t.group)) {
      await call(headOf(t.dept), 'POST', '/catalog/groups', { code: t.group, name: t.groupName });
      groupsDone.add(t.group);
    }
    await call(headOf(t.dept), 'POST', '/catalog/document-types', { code: t.code, name: t.name, groupCode: t.group });
  }
  for (const l of plan.labels) {
    const { data: p } = await call(headOf(l.dept), 'POST', '/labels/proposals', {
      proposalType: 'CREATE', labelCode: l.code, groupCode: l.group, labelName: l.name, legalBasis: l.legalBasis,
      retentionType: l.permanent ? 'PERMANENT' : 'FIXED', retentionYears: l.years ?? null, ...(l.seconds && { retentionSeconds: l.seconds }),
      startTrigger: l.trigger ?? null, eventName: l.trigger === 'EVENT_END' ? l.eventName : null, warningDays: l.permanent ? null : l.warningDays,
      containsPersonalData: l.personal, documentTypeCodes: l.types, proposalReason: `Ban hành nhãn ${l.name} cho phòng`,
    });
    await call(headOf(l.dept), 'POST', `/labels/proposals/${p.id}/submit`);
    await call(director, 'POST', `/labels/proposals/${p.id}/approve`);
  }
  step(`${groupsDone.size} nhóm, ${plan.types.length} loại tài liệu, ${plan.labels.length} nhãn`);

  console.log('3. Hồ sơ: tạo, tải file, gửi, duyệt / từ chối / hủy bỏ');
  const typeByCode = new Map(plan.types.map((t) => [t.code, t]));
  // Hồ sơ sinh thêm: ngày tài liệu trong năm nay (đầu các tháng đã qua) để vẫn còn hạn sau khi quét
  const extra = [];
  const [yy, mm] = todayVN().split('-').map(Number);
  for (const d of plan.departments) {
    const usable = plan.types.filter((t) => t.dept === d.code && t.label && !t.label.seconds && t.label.trigger !== 'EVENT_END');
    const creator = plan.users.find((u) => u.role === 'EMPLOYEE' && u.dept === d.code) ?? plan.users.find((u) => u.role === 'DEPARTMENT_HEAD' && u.dept === d.code);
    for (let i = 0; usable.length && i < plan.extraPerDept; i++) {
      const t = usable[i % usable.length];
      extra.push({ title: `${t.name} số ${String(i + 1).padStart(3, '0')}/${yy}`, type: t.code, creator: creator.email,
        documentDate: `${yy}-${String((i % mm) + 1).padStart(2, '0')}-01`, state: 'lưu trữ', description: 'Hồ sơ sinh thêm cho thống kê', extra: true });
    }
  }
  const all = [...plan.records, ...extra];
  for (const rec of all) {
    const t = typeByCode.get(rec.type);
    const s = user(rec.creator);
    const { data } = await call(s, 'POST', '/records', { title: rec.title, documentTypeCode: rec.type, documentDate: rec.documentDate,
      ...(rec.eventEndDate && { eventEndDate: rec.eventEndDate }), ...(rec.description && { description: rec.description }) });
    rec.code = data.code;
    const form = new FormData();
    form.append('file', new Blob([await recordPdf(rec, rec.code, t.name)], { type: 'application/pdf' }), `${rec.code}.pdf`);
    await call(s, 'POST', `/records/${rec.code}/files`, null, { form });
    if (rec.state === 'đã hủy bỏ') { await call(s, 'POST', `/records/${rec.code}/cancel`, { reason: rec.reason, confirm: true }); continue; }
    if (!NEEDS_SUBMIT.includes(rec.state)) continue;
    await call(s, 'POST', `/records/${rec.code}/submit`);
    const approver = roleOf(rec.creator) === 'DEPARTMENT_HEAD' ? director : headOf(t.dept);
    if (rec.state === 'bị từ chối') { await call(approver, 'POST', `/records/${rec.code}/reject`, { reason: rec.reason }); continue; }
    if (!NEEDS_APPROVE.includes(rec.state)) continue;
    await call(approver, 'POST', `/records/${rec.code}/approve`);
    if (rec.endedDate) await call(headOf(t.dept), 'POST', `/records/${rec.code}/mark-ended`, { eventEndDate: rec.endedDate, eventNote: 'Chấm dứt theo quyết định của doanh nghiệp' });
  }
  step(`${plan.records.length} hồ sơ theo biểu mẫu, ${extra.length} hồ sơ sinh thêm`);

  console.log('4. Quét hạn');
  if (plan.labels.some((l) => l.seconds)) await sleep(Math.max(...plan.labels.filter((l) => l.seconds).map((l) => l.seconds)) * 1000 + 500);
  await call(qt, 'POST', '/admin/jobs/expiry-scan/run');
  const late = [];
  for (const rec of plan.records.filter((r) => NEEDS_EXPIRED.includes(r.state))) {
    const { data } = await call(user(rec.creator), 'GET', `/records/${rec.code}`);
    if (data.status !== 'EXPIRED') late.push(`"${rec.title}" (hạn ${data.expiry?.expiryDate ?? 'chưa xác định'})`);
  }
  if (late.length) throw new Error(`Các hồ sơ sau chưa hết hạn nên không đưa về Hết hạn được: ${late.join(', ')}. Sửa ngày tài liệu hoặc nhãn trong biểu mẫu`);

  console.log('5. Gia hạn, phong tỏa, đánh dấu đủ điều kiện hủy');
  const newExpiry = addYear(todayVN());
  for (const rec of plan.records.filter((r) => r.state === 'chờ gia hạn' || r.state === 'đã gia hạn')) {
    const dept = typeByCode.get(rec.type).dept;
    const requester = roleOf(rec.creator) === 'EMPLOYEE' ? user(rec.creator) : employeeOf(dept);
    const { data } = await call(requester, 'POST', '/extensions', { recordCode: rec.code, newExpiryDate: newExpiry, reason: rec.reason });
    if (rec.state === 'đã gia hạn') await call(headOf(dept), 'POST', `/extensions/${data.code}/approve`, {});
  }
  const byTitle = new Map(plan.records.map((r) => [r.title, r]));
  for (const h of plan.holds) {
    await call(director, 'POST', '/holds', { recordCodes: h.records.map((t) => byTitle.get(t).code), reason: h.reason, legalBasis: h.legalBasis,
      ...(h.release && { expectedReleaseDate: h.release }) });
  }
  const eligible = plan.records.filter((r) => r.state === 'đủ điều kiện hủy' || r.batch);
  for (const d of plan.departments) {
    const codes = eligible.filter((r) => typeByCode.get(r.type).dept === d.code).map((r) => r.code);
    if (codes.length) await call(headOf(d.code), 'POST', '/retention/eligibility', { recordCodes: codes, eligible: true });
  }

  console.log('6. Đợt hủy');
  for (const b of plan.batches) {
    const tp = headOf(b.dept);
    const { data } = await call(tp, 'POST', '/disposals', { reason: b.reason, recordCodes: b.records.map((t) => byTitle.get(t).code) });
    b.code = data.code;
    if (b.state === 'nháp') continue;
    await call(tp, 'POST', `/disposals/${b.code}/submit`);
    if (b.state === 'chờ phê duyệt') continue;
    if (b.state === 'bị trả lại') { await call(director, 'POST', `/disposals/${b.code}/return`, { reason: b.returnReason }); continue; }
    if (b.state === 'hoàn tất') {
      await setSetting('DEMO_MODE', 1);
      await setSetting('DISPOSAL_WAIT_SECONDS', 10);
    } else if (hasDemo) await setSetting('DEMO_MODE', 0);
    const { data: ok } = await call(director, 'POST', `/disposals/${b.code}/approve`, { comment: 'Đồng ý hủy' });
    if (b.state !== 'hoàn tất') continue;
    const wait = Date.parse(ok.scheduledAt) - Date.now();
    step(`chờ ${Math.ceil(wait / 1000)} giây đến giờ hủy đợt ${b.code}`);
    await sleep(Math.max(0, wait) + 1500);
    await call(qt, 'POST', '/admin/jobs/disposal-execution/run');
    const { data: done } = await call(tp, 'GET', `/disposals/${b.code}`);
    if (done.status !== 'COMPLETED') throw new Error(`Đợt ${b.code} chưa hoàn tất (trạng thái ${done.status}); xem Quản trị → Tác vụ định kỳ`);
  }

  if (hasDemo) {
    await setSetting('DISPOSAL_WAIT_SECONDS', plan.demoWait);
    await setSetting('DEMO_MODE', plan.demoAfter ? 1 : 0);
  }

  console.log('\nXong. Tài khoản (mật khẩu chung: ' + pw + '):');
  const roleVN = Object.fromEntries(Object.entries(ROLES).map(([k, v]) => [v, k]));
  console.table([{ email: adminEmail, vaiTro: 'quản trị' }, ...plan.users.map((u) => ({ email: u.email, vaiTro: roleVN[u.role], phong: u.dept ?? 'BGD' }))]);
  console.table(plan.records.map((r) => ({ ma: r.code, tieuDe: r.title, trangThai: r.state })));
  if (plan.batches.length) console.table(plan.batches.map((b) => ({ ma: b.code, phong: b.dept, trangThai: b.state })));
  console.log(`Chế độ demo: ${hasDemo && plan.demoAfter ? 'BẬT' : 'tắt'}`);
}

main().catch((err) => {
  console.error('\nDừng do lỗi:', err.message);
  console.error('Dữ liệu đã tạo một phần. Tạo lại CSDL (docker compose down -v && docker compose up -d, rồi init-admin) trước khi chạy lại.');
  process.exitCode = 1;
}).finally(() => closeDb());
